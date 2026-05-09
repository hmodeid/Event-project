import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { ConfirmationService } from './confirmation.service';
import { NotificationsService } from '../notifications/notifications.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { RespondToRequestDto } from './dto/respond-to-request.dto';
import { AvailabilityService } from '../vendors/availability.service';

const TIMEOUT_MINUTES = parseInt(process.env.VENDOR_RESPONSE_TIMEOUT_MINUTES ?? '120');

@Injectable()
export class BookingsService {
  constructor(
    private prisma: PrismaService,
    private confirmationService: ConfirmationService,
    private notificationsService: NotificationsService,
    private availabilityService: AvailabilityService,
  ) {}

  async createBooking(customerId: string, dto: CreateBookingDto) {
    const eventDate = new Date(dto.eventDate);
    if (eventDate <= new Date()) {
      throw new BadRequestException('Event date must be in the future');
    }

    for (const item of dto.items) {
      const vendor = await this.prisma.vendorProfile.findUnique({
        where: { id: item.vendorId },
      });
      if (!vendor || vendor.status !== 'APPROVED' || vendor.isSuspended) {
        throw new BadRequestException(`Vendor ${item.vendorId} is not available`);
      }
      const available = await this.availabilityService.isVendorAvailable(
        item.vendorId,
        dto.eventDate,
      );
      if (!available) {
        throw new BadRequestException(
          `Vendor ${vendor.businessName} is not available on ${dto.eventDate}`,
        );
      }
    }

    const deadline = new Date(Date.now() + TIMEOUT_MINUTES * 60 * 1000);

    const booking = await this.prisma.booking.create({
      data: {
        customerId,
        eventDate: dto.eventDate,
        eventType: dto.eventType,
        guestCount: dto.guestCount,
        notes: dto.notes,
        status: 'PENDING_CONFIRMATION',
        items: {
          create: dto.items.map((item) => ({
            vendorId: item.vendorId,
            category: item.category,
            agreedPrice: item.agreedPrice,
            confirmationStatus: 'PENDING',
            confirmationDeadline: deadline,
          })),
        },
      },
      include: {
        items: { include: { vendor: { include: { user: true } } } },
      },
    });

    for (const item of booking.items) {
      await this.confirmationService.scheduleConfirmationJobs(
        item.id,
        item.vendorId,
        booking.id,
      );

      await this.notificationsService.send(item.vendor.userId, {
        type: 'NEW_REQUEST',
        titleAr: 'طلب حجز جديد',
        titleEn: 'New booking request',
        bodyAr: `لديك طلب حجز جديد ليوم ${dto.eventDate}. لديك ساعتان للرد.`,
        bodyEn: `You have a new booking request for ${dto.eventDate}. You have 2 hours to respond.`,
        data: { bookingId: booking.id, bookingItemId: item.id },
      });
    }

    return {
      bookingId: booking.id,
      status: booking.status,
      eventDate: booking.eventDate,
      items: booking.items.map((i) => ({
        id: i.id,
        vendorId: i.vendorId,
        category: i.category,
        agreedPrice: i.agreedPrice,
        confirmationStatus: i.confirmationStatus,
        confirmationDeadline: i.confirmationDeadline,
      })),
    };
  }

  async getBooking(bookingId: string, userId: string) {
    const booking = await this.prisma.booking.findUnique({
      where: { id: bookingId },
      include: {
        items: {
          include: {
            vendor: {
              include: { photos: { where: { isPrimary: true }, take: 1 } },
            },
          },
        },
        payment: true,
      },
    });

    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== userId) throw new ForbiddenException();

    return booking;
  }

  async getCustomerBookings(customerId: string) {
    return this.prisma.booking.findMany({
      where: { customerId },
      include: {
        items: {
          include: { vendor: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async getVendorRequests(vendorUserId: string) {
    const vendor = await this.prisma.vendorProfile.findUnique({
      where: { userId: vendorUserId },
    });
    if (!vendor) throw new NotFoundException('Vendor profile not found');

    return this.prisma.bookingItem.findMany({
      where: { vendorId: vendor.id },
      include: {
        booking: {
          include: {
            customer: { include: { customerProfile: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async respondToRequest(bookingItemId: string, vendorUserId: string, dto: RespondToRequestDto) {
    const item = await this.prisma.bookingItem.findUnique({
      where: { id: bookingItemId },
      include: { vendor: true },
    });

    if (!item) throw new NotFoundException('Booking item not found');
    if (item.vendor.userId !== vendorUserId) throw new ForbiddenException();
    if (item.confirmationStatus !== 'PENDING') {
      throw new BadRequestException('This request has already been resolved');
    }

    return this.confirmationService.processVendorResponse(
      bookingItemId,
      dto.response,
      dto.declineReason,
    );
  }

  async cancelBooking(bookingId: string, customerId: string) {
    const booking = await this.prisma.booking.findUnique({ where: { id: bookingId } });
    if (!booking) throw new NotFoundException('Booking not found');
    if (booking.customerId !== customerId) throw new ForbiddenException();
    if (['CANCELLED', 'COMPLETED'].includes(booking.status)) {
      throw new BadRequestException('Booking cannot be cancelled');
    }

    await this.confirmationService.releaseAllHolds(bookingId);
    return { message: 'Booking cancelled', bookingId };
  }
}
