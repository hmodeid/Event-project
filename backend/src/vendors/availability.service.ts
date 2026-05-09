import { Injectable, Logger } from '@nestjs/common';
import { InjectRedis } from '@nestjs-modules/ioredis';
import Redis from 'ioredis';
import { PrismaService } from '../common/prisma/prisma.service';

const CACHE_TTL = 300;

@Injectable()
export class AvailabilityService {
  private readonly logger = new Logger(AvailabilityService.name);

  constructor(private prisma: PrismaService) {}

  async isVendorAvailable(vendorId: string, date: string): Promise<boolean> {
    const block = await this.prisma.availabilityBlock.findUnique({
      where: { vendorId_date: { vendorId, date } },
    });
    if (block) return false;

    const confirmedBookingOnDate = await this.prisma.bookingItem.findFirst({
      where: {
        vendorId,
        confirmationStatus: 'CONFIRMED',
        booking: { eventDate: date, status: { notIn: ['CANCELLED'] } },
      },
    });
    return !confirmedBookingOnDate;
  }

  async getAvailableVendorIds(vendorIds: string[], date: string): Promise<string[]> {
    const results = await Promise.all(
      vendorIds.map(async (id) => ({
        id,
        available: await this.isVendorAvailable(id, date),
      })),
    );
    return results.filter((r) => r.available).map((r) => r.id);
  }

  async blockDates(vendorId: string, dates: string[], reason?: string): Promise<void> {
    await this.prisma.availabilityBlock.createMany({
      data: dates.map((date) => ({ vendorId, date, reason })),
      skipDuplicates: true,
    });
  }

  async unblockDates(vendorId: string, dates: string[]): Promise<void> {
    await this.prisma.availabilityBlock.deleteMany({
      where: { vendorId, date: { in: dates } },
    });
  }

  async getBlockedDates(vendorId: string): Promise<string[]> {
    const blocks = await this.prisma.availabilityBlock.findMany({
      where: { vendorId },
      select: { date: true },
      orderBy: { date: 'asc' },
    });
    return blocks.map((b) => b.date);
  }
}
