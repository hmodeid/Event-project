import { Injectable, Logger } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';
import { PrismaService } from '../common/prisma/prisma.service';
import { BookingGateway } from './gateways/booking.gateway';
import { NotificationsService } from '../notifications/notifications.service';
import { AiService } from '../ai/ai.service';

export const CONFIRMATION_QUEUE = 'confirmation';
export const TIMEOUT_JOB = 'vendor-timeout';
export const WARNING_JOB = 'vendor-warning';

const TIMEOUT_MINUTES = parseInt(process.env.VENDOR_RESPONSE_TIMEOUT_MINUTES ?? '120');
const WARNING_MINUTES = 30;

@Injectable()
export class ConfirmationService {
  private readonly logger = new Logger(ConfirmationService.name);

  constructor(
    @InjectQueue(CONFIRMATION_QUEUE) private confirmationQueue: Queue,
    private prisma: PrismaService,
    private bookingGateway: BookingGateway,
    private notificationsService: NotificationsService,
    private aiService: AiService,
  ) {}

  async scheduleConfirmationJobs(bookingItemId: string, vendorId: string, bookingId: string) {
    const warningDelay = WARNING_MINUTES * 60 * 1000;
    const timeoutDelay = TIMEOUT_MINUTES * 60 * 1000;

    await this.confirmationQueue.add(
      WARNING_JOB,
      { bookingItemId, vendorId, bookingId },
      { delay: warningDelay, jobId: `warning-${bookingItemId}` },
    );

    await this.confirmationQueue.add(
      TIMEOUT_JOB,
      { bookingItemId, vendorId, bookingId },
      { delay: timeoutDelay, jobId: `timeout-${bookingItemId}` },
    );

    this.logger.log(`Scheduled confirmation jobs for item ${bookingItemId}`);
  }

  async cancelJobs(bookingItemId: string) {
    const warningJob = await this.confirmationQueue.getJob(`warning-${bookingItemId}`);
    const timeoutJob = await this.confirmationQueue.getJob(`timeout-${bookingItemId}`);
    if (warningJob) await warningJob.remove();
    if (timeoutJob) await timeoutJob.remove();
  }

  async handleVendorWarning(bookingItemId: string, vendorId: string, bookingId: string) {
    const item = await this.prisma.bookingItem.findUnique({ where: { id: bookingItemId } });
    if (!item || item.confirmationStatus !== 'PENDING') return;

    const vendor = await this.prisma.vendorProfile.findUnique({
      where: { id: vendorId },
      include: { user: true },
    });
    if (!vendor) return;

    await this.notificationsService.send(vendor.userId, {
      type: 'REQUEST_WARNING_30MIN',
      titleAr: 'تحذير: 30 دقيقة متبقية',
      titleEn: 'Warning: 30 minutes remaining',
      bodyAr: 'لديك 30 دقيقة فقط للرد على طلب الحجز وإلا سيتم رفضه تلقائيًا.',
      bodyEn: 'You have 30 minutes left to respond to the booking request or it will be auto-declined.',
      data: { bookingId, bookingItemId },
    });
  }

  async handleVendorTimeout(bookingItemId: string, vendorId: string, bookingId: string) {
    const item = await this.prisma.bookingItem.findUnique({
      where: { id: bookingItemId },
      include: { booking: true },
    });

    if (!item || item.confirmationStatus !== 'PENDING') return;

    await this.prisma.bookingItem.update({
      where: { id: bookingItemId },
      data: {
        confirmationStatus: 'TIMEOUT',
        respondedAt: new Date(),
        declineReason: 'Auto-declined: vendor did not respond within 2 hours',
      },
    });

    await this.issueStrike(vendorId, bookingId, 'Did not respond within 2-hour window');

    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { items: true, customer: true },
    });
    if (!booking) return;

    const timedOutItem = booking.items.find((i) => i.id === bookingItemId);
    const allResolved = booking.items.every(
      (i) => i.id === bookingItemId || i.confirmationStatus !== 'PENDING',
    );

    const replacement = await this.aiService.suggestReplacementVendor(
      bookingId,
      timedOutItem!.category,
      booking.eventDate,
    );

    await this.notificationsService.send(booking.customerId, {
      type: 'VENDOR_DECLINED',
      titleAr: 'انتهى وقت الرد من أحد مزودي الخدمة',
      titleEn: 'A vendor did not respond in time',
      bodyAr: `لم يرد أحد مزودي الخدمة في الوقت المحدد. ${replacement ? 'لدينا بديل مقترح لك.' : ''}`,
      bodyEn: `A vendor did not respond within 2 hours. ${replacement ? 'We have a suggested replacement for you.' : ''}`,
      data: {
        bookingId,
        bookingItemId,
        replacement: replacement ? JSON.stringify(replacement) : undefined,
      },
    });

    this.bookingGateway.emitConfirmationUpdate(bookingId, {
      bookingItemId,
      vendorId,
      status: 'TIMEOUT',
      replacement,
    });

    if (allResolved) {
      await this.finalizeBookingStatus(bookingId);
    }
  }

  async processVendorResponse(
    bookingItemId: string,
    response: 'CONFIRMED' | 'DECLINED',
    declineReason?: string,
  ) {
    const item = await this.prisma.bookingItem.findUnique({
      where: { id: bookingItemId },
      include: { booking: { include: { items: true } } },
    });

    if (!item || item.confirmationStatus !== 'PENDING') return null;

    await this.cancelJobs(bookingItemId);

    const updated = await this.prisma.bookingItem.update({
      where: { id: bookingItemId },
      data: {
        confirmationStatus: response,
        respondedAt: new Date(),
        declineReason: response === 'DECLINED' ? declineReason : undefined,
      },
    });

    const allItems = item.booking.items.map((i) =>
      i.id === bookingItemId ? { ...i, confirmationStatus: response } : i,
    );
    const allResolved = allItems.every((i) => i.confirmationStatus !== 'PENDING');

    this.bookingGateway.emitConfirmationUpdate(item.bookingId, {
      bookingItemId,
      vendorId: item.vendorId,
      status: response,
    });

    const customer = await this.prisma.user.findUnique({
      where: { id: item.booking.customerId },
    });

    if (response === 'CONFIRMED') {
      await this.notificationsService.send(item.booking.customerId, {
        type: 'VENDOR_CONFIRMED',
        titleAr: 'تم تأكيد مزود الخدمة',
        titleEn: 'Vendor confirmed',
        bodyAr: 'قبل مزود الخدمة طلبك.',
        bodyEn: 'A vendor has confirmed your request.',
        data: { bookingId: item.bookingId, bookingItemId },
      });
    } else {
      const replacement = await this.aiService.suggestReplacementVendor(
        item.bookingId,
        item.category,
        item.booking.eventDate,
      );
      await this.notificationsService.send(item.booking.customerId, {
        type: 'VENDOR_DECLINED',
        titleAr: 'رفض مزود الخدمة',
        titleEn: 'Vendor declined',
        bodyAr: 'رفض مزود الخدمة طلبك.',
        bodyEn: 'A vendor has declined your request.',
        data: {
          bookingId: item.bookingId,
          bookingItemId,
          replacement: replacement ? JSON.stringify(replacement) : undefined,
        },
      });
    }

    if (allResolved) {
      await this.finalizeBookingStatus(item.bookingId);
    }

    return updated;
  }

  async finalizeBookingStatus(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { items: true, customer: true },
    });
    if (!booking) return;

    const confirmedItems = booking.items.filter((i) => i.confirmationStatus === 'CONFIRMED');
    const hasDeclined = booking.items.some(
      (i) => i.confirmationStatus === 'DECLINED' || i.confirmationStatus === 'TIMEOUT',
    );

    if (confirmedItems.length === 0) {
      await this.prisma.booking.update({
        where: { id: bookingId },
        data: { status: 'CANCELLED' },
      });
      return;
    }

    const newStatus = hasDeclined ? 'PARTIALLY_CONFIRMED' : 'FULLY_CONFIRMED';
    const totalAmount = confirmedItems.reduce((sum, i) => sum + Number(i.agreedPrice), 0);

    await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: newStatus, totalAmount },
    });

    if (newStatus === 'FULLY_CONFIRMED') {
      await this.notificationsService.send(booking.customerId, {
        type: 'ALL_VENDORS_CONFIRMED',
        titleAr: 'تم تأكيد جميع مزودي الخدمة!',
        titleEn: 'All vendors confirmed!',
        bodyAr: 'جميع مزودي الخدمة وافقوا. يمكنك الآن المتابعة للدفع.',
        bodyEn: 'All vendors have confirmed. You can now proceed to payment.',
        data: { bookingId },
      });
    }
  }

  async releaseAllHolds(bookingId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: { items: true },
    });
    if (!booking) return;

    for (const item of booking.items) {
      await this.cancelJobs(item.id);
    }

    const confirmedVendors = booking.items.filter((i) => i.confirmationStatus === 'CONFIRMED');
    for (const item of confirmedVendors) {
      const vendor = await this.prisma.vendorProfile.findUnique({
        where: { id: item.vendorId },
        include: { user: true },
      });
      if (vendor) {
        await this.notificationsService.send(vendor.userId, {
          type: 'BOOKING_CANCELLED_VENDOR',
          titleAr: 'تم إلغاء الحجز',
          titleEn: 'Booking cancelled',
          bodyAr: 'تم إلغاء الحجز من قِبل العميل. تم تحرير التاريخ في تقويمك.',
          bodyEn: 'The booking was cancelled by the customer. The date has been released in your calendar.',
          data: { bookingId },
        });
      }
    }

    await this.prisma.booking.update({
      where: { id: bookingId },
      data: { status: 'CANCELLED' },
    });
  }

  private async issueStrike(vendorId: string, bookingId: string, reason: string) {
    const vendor = await this.prisma.vendorProfile.findUnique({
      where: { id: vendorId },
    });
    if (!vendor) return;

    await this.prisma.strike.create({
      data: { vendorId, reason, bookingId },
    });

    const newStrikeCount = vendor.strikeCount + 1;
    const shouldSuspend = newStrikeCount >= 3;

    await this.prisma.vendorProfile.update({
      where: { id: vendorId },
      data: {
        strikeCount: newStrikeCount,
        isSuspended: shouldSuspend,
      },
    });

    await this.notificationsService.send(vendor.userId, {
      type: shouldSuspend ? 'ACCOUNT_SUSPENDED' : 'STRIKE_ISSUED',
      titleAr: shouldSuspend ? 'تم تعليق حسابك' : `تحذير: إنذار ${newStrikeCount}/3`,
      titleEn: shouldSuspend ? 'Account suspended' : `Warning: Strike ${newStrikeCount}/3`,
      bodyAr: shouldSuspend
        ? 'تم تعليق حسابك بسبب 3 إنذارات. تواصل مع الدعم.'
        : `تلقيت إنذارًا بسبب عدم الرد على طلب الحجز في الوقت المحدد.`,
      bodyEn: shouldSuspend
        ? 'Your account has been suspended due to 3 strikes. Contact support.'
        : `You received a strike for not responding to a booking request in time.`,
      data: { bookingId, strikeCount: String(newStrikeCount) },
    });
  }
}
