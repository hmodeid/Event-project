import { Controller, Get, BadRequestException } from '@nestjs/common';
import { ApiTags } from '@nestjs/swagger';
import { PrismaService } from '../common/prisma/prisma.service';

const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';

@ApiTags('Demo')
@Controller('demo')
export class DemoController {
  constructor(private prisma: PrismaService) {}

  @Get('state')
  async getState() {
    if (!DEMO_MODE) throw new BadRequestException('Not available outside demo mode');

    const [
      userCounts,
      vendorSummary,
      bookingSummary,
      paymentSummary,
      reviewCount,
      recentNotifications,
    ] = await Promise.all([
      this.prisma.user.groupBy({ by: ['role'], _count: { id: true } }),
      this.prisma.vendorProfile.groupBy({ by: ['category', 'status'], _count: { id: true } }),
      this.prisma.booking.groupBy({ by: ['status'], _count: { id: true } }),
      this.prisma.payment.groupBy({ by: ['status'], _count: { id: true } }),
      this.prisma.review.count(),
      this.prisma.notification.findMany({
        orderBy: { createdAt: 'desc' },
        take: 5,
        select: { type: true, titleEn: true, createdAt: true, isRead: true },
      }),
    ]);

    const bookings = await this.prisma.booking.findMany({
      select: {
        id: true,
        status: true,
        eventDate: true,
        eventType: true,
        totalAmount: true,
        _count: { select: { items: true } },
      },
      orderBy: { createdAt: 'asc' },
    });

    return {
      demoMode: true,
      testAccounts: {
        otp: '123456',
        admin: '+966500000000',
        customers: ['+966501111111', '+966502222222', '+966503333333'],
        vendors: {
          decoration: ['+966511111111', '+966511111112'],
          catering: ['+966511222221', '+966511222222'],
          cake: ['+966511333331', '+966511333332'],
          dj: ['+966511444441', '+966511444442'],
          photography: ['+966511555551', '+966511555552'],
          flowers: ['+966511666661', '+966511666662'],
        },
      },
      counts: {
        users: Object.fromEntries(userCounts.map((r) => [r.role, r._count.id])),
        vendors: vendorSummary.reduce(
          (acc, r) => {
            const key = `${r.category}_${r.status}`;
            acc[key] = r._count.id;
            return acc;
          },
          {} as Record<string, number>,
        ),
        bookings: Object.fromEntries(bookingSummary.map((r) => [r.status, r._count.id])),
        payments: Object.fromEntries(paymentSummary.map((r) => [r.status, r._count.id])),
        reviews: reviewCount,
      },
      bookings,
      recentNotifications,
      endpoints: {
        requestOtp: 'POST /auth/request-otp (returns demoCode in response)',
        verifyOtp: 'POST /auth/verify-otp',
        demoPayPage: 'GET /payments/demo/pay/:paymentId',
        demoCapturePayment: 'POST /payments/demo/capture/:paymentId',
        demoNotificationStream: 'GET /notifications/demo/stream?userId=<id>',
        demoState: 'GET /demo/state',
      },
    };
  }
}
