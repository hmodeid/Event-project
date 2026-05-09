import { Injectable, NotFoundException, BadRequestException, Logger } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { MoyasarService } from './moyasar.service';
import { NotificationsService } from '../notifications/notifications.service';

const FULL_REFUND_HOURS = parseInt(process.env.CANCELLATION_FULL_REFUND_HOURS ?? '72');
const HALF_REFUND_HOURS = parseInt(process.env.CANCELLATION_HALF_REFUND_HOURS ?? '24');

@Injectable()
export class PaymentsService {
  private readonly logger = new Logger(PaymentsService.name);

  constructor(
    private prisma: PrismaService,
    private moyasar: MoyasarService,
    private notificationsService: NotificationsService,
  ) {}

  async initiatePayment(bookingId: string, customerId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { items: { where: { confirmationStatus: 'CONFIRMED' } } },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new BadRequestException('Forbidden');
    if (!['FULLY_CONFIRMED', 'PARTIALLY_CONFIRMED'].includes(booking.status)) {
      throw new BadRequestException('Booking is not ready for payment');
    }

    const totalAmount = booking.items.reduce((sum, i) => sum + Number(i.agreedPrice), 0);
    if (totalAmount <= 0) throw new BadRequestException('No confirmed items to pay for');

    const moyasarResult = await this.moyasar.createPayment({
      amount: totalAmount,
      currency: 'SAR',
      description: `Eventful booking ${bookingId}`,
      callbackUrl: `${process.env.BACKEND_URL ?? 'https://api.eventful.sa'}/payments/callback`,
      metadata: { bookingId, customerId },
    });

    const payment = await this.prisma.payment.upsert({
      where: { bookingId },
      create: {
        bookingId,
        moyasarId: moyasarResult.id,
        amount: totalAmount,
        currency: 'SAR',
        status: 'INITIATED',
        metadata: moyasarResult,
      },
      update: {
        moyasarId: moyasarResult.id,
        amount: totalAmount,
        status: 'INITIATED',
        metadata: moyasarResult,
      },
    });

    await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'PAYMENT_PENDING' },
    });

    return {
      paymentId: payment.id,
      checkoutUrl: moyasarResult.invoice_url ?? moyasarResult.source?.transaction_url,
      amount: totalAmount,
      currency: 'SAR',
    };
  }

  async handleWebhook(payload: string, signature: string) {
    if (!this.moyasar.verifyWebhookSignature(payload, signature)) {
      throw new BadRequestException('Invalid webhook signature');
    }

    const event = JSON.parse(payload);
    this.logger.log(`Moyasar webhook: ${event.type} for ${event.data?.id}`);

    if (event.type === 'payment_paid') {
      await this.capturePayment(event.data.id, event.data.metadata?.bookingId);
    }

    return { received: true };
  }

  async capturePayment(moyasarId: string, bookingId?: string) {
    const payment = await this.prisma.payment.findFirst({
      where: bookingId ? { bookingId } : { moyasarId },
      include: { booking: { include: { items: { where: { confirmationStatus: 'CONFIRMED' } } } } },
    });

    if (!payment) throw new NotFoundException('Payment not found');

    await this.prisma.payment.update({
      where: { id: payment.id },
      data: { status: 'CAPTURED' },
    });

    await this.prisma.booking.update({
      where: { id: payment.bookingId },
      data: { status: 'PAID' },
    });

    await this.createPaymentSplits(payment.id, payment.booking.items);

    await this.notificationsService.send(payment.booking.customerId, {
      type: 'PAYMENT_CONFIRMED',
      titleAr: 'تم تأكيد الدفع',
      titleEn: 'Payment confirmed',
      bodyAr: 'تم استلام دفعتك بنجاح. حجزك مؤكد!',
      bodyEn: 'Your payment has been received. Your booking is confirmed!',
      data: { bookingId: payment.bookingId },
    });
  }

  private async createPaymentSplits(paymentId: string, items: any[]) {
    const configs = await this.prisma.platformConfig.findMany({
      where: { key: { startsWith: 'commission_' } },
    });

    const defaultCommission = parseFloat(
      configs.find((c) => c.key === 'commission_default')?.value ?? '15',
    );

    for (const item of items) {
      const categoryKey = `commission_${item.category.toLowerCase()}`;
      const commissionRate =
        parseFloat(configs.find((c) => c.key === categoryKey)?.value ?? String(defaultCommission));

      const grossAmount = Number(item.agreedPrice);
      const commissionAmount = (grossAmount * commissionRate) / 100;
      const netAmount = grossAmount - commissionAmount;

      await this.prisma.paymentSplit.create({
        data: {
          paymentId,
          vendorId: item.vendorId,
          grossAmount,
          commissionRate,
          commissionAmount,
          netAmount,
        },
      });

      const vendor = await this.prisma.vendorProfile.findUnique({
        where: { id: item.vendorId },
        include: { user: true },
      });

      if (vendor) {
        await this.notificationsService.send(vendor.userId, {
          type: 'BOOKING_CONFIRMED_VENDOR',
          titleAr: 'تم تأكيد الحجز ودفع الأموال',
          titleEn: 'Booking paid and confirmed',
          bodyAr: `تم دفع مبلغ ${netAmount.toFixed(2)} ريال للحجز.`,
          bodyEn: `SAR ${netAmount.toFixed(2)} has been allocated for your booking.`,
          data: { bookingId: item.bookingId },
        });
      }
    }
  }

  calculateRefund(eventDateStr: string, totalAmount: number) {
    const eventDate = new Date(eventDateStr);
    const now = new Date();
    const hoursBeforeEvent = (eventDate.getTime() - now.getTime()) / (1000 * 60 * 60);

    let refundPercent: number;
    let tier: string;

    if (hoursBeforeEvent >= FULL_REFUND_HOURS) {
      refundPercent = 100;
      tier = 'FULL';
    } else if (hoursBeforeEvent >= HALF_REFUND_HOURS) {
      refundPercent = 50;
      tier = 'HALF';
    } else {
      refundPercent = 0;
      tier = 'NONE';
    }

    return {
      tier,
      customerRefundAmount: (totalAmount * refundPercent) / 100,
      vendorRetentionAmount: totalAmount - (totalAmount * refundPercent) / 100,
      hoursBeforeEvent: Math.round(hoursBeforeEvent),
    };
  }

  async getPaymentDetails(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== userId) throw new BadRequestException('Forbidden');

    return this.prisma.payment.findUnique({
      where: { bookingId },
      include: { splits: { include: { vendor: true } } },
    });
  }
}
