import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { NotificationsService } from '../notifications/notifications.service';

@Injectable()
export class AdminService {
  constructor(
    private prisma: PrismaService,
    private notificationsService: NotificationsService,
  ) {}

  async approveVendor(adminId: string, vendorId: string) {
    const vendor = await this.prisma.vendorProfile.findUnique({
      where: { id: vendorId },
      include: { user: true },
    });
    if (!vendor) throw new NotFoundException('Vendor not found');

    await this.prisma.vendorProfile.update({
      where: { id: vendorId },
      data: { status: 'APPROVED' },
    });

    await this.logAction(adminId, 'APPROVE_VENDOR', 'VendorProfile', vendorId);

    await this.notificationsService.send(vendor.userId, {
      type: 'NEW_VENDOR_REGISTRATION',
      titleAr: 'تم اعتماد حسابك!',
      titleEn: 'Your account is approved!',
      bodyAr: 'تم اعتماد حسابك كمزود خدمة. يمكنك الآن استقبال الطلبات.',
      bodyEn: 'Your vendor account has been approved. You can now receive booking requests.',
      data: { vendorId },
    });

    return { message: 'Vendor approved' };
  }

  async rejectVendor(adminId: string, vendorId: string, reason: string) {
    const vendor = await this.prisma.vendorProfile.findUnique({
      where: { id: vendorId },
      include: { user: true },
    });
    if (!vendor) throw new NotFoundException('Vendor not found');

    await this.prisma.vendorProfile.update({
      where: { id: vendorId },
      data: { status: 'REJECTED' },
    });

    await this.logAction(adminId, 'REJECT_VENDOR', 'VendorProfile', vendorId, reason);
    return { message: 'Vendor rejected' };
  }

  async getPendingVendors(page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [vendors, total] = await Promise.all([
      this.prisma.vendorProfile.findMany({
        where: { status: 'PENDING_APPROVAL' },
        include: { user: true },
        skip,
        take: limit,
        orderBy: { createdAt: 'asc' },
      }),
      this.prisma.vendorProfile.count({ where: { status: 'PENDING_APPROVAL' } }),
    ]);
    return { vendors, total, page, limit };
  }

  async getAnalytics() {
    const [
      totalBookings,
      completedBookings,
      totalRevenue,
      totalVendors,
      activeCustomers,
      popularCategories,
      topVendors,
    ] = await Promise.all([
      this.prisma.booking.count(),
      this.prisma.booking.count({ where: { status: 'COMPLETED' } }),
      this.prisma.paymentSplit.aggregate({ _sum: { commissionAmount: true } }),
      this.prisma.vendorProfile.count({ where: { status: 'APPROVED' } }),
      this.prisma.user.count({ where: { role: 'CUSTOMER', status: 'ACTIVE' } }),
      this.prisma.bookingItem.groupBy({
        by: ['category'],
        _count: { id: true },
        orderBy: { _count: { id: 'desc' } },
        take: 5,
      }),
      this.prisma.vendorProfile.findMany({
        where: { status: 'APPROVED' },
        orderBy: { overallRating: 'desc' },
        take: 10,
        select: {
          id: true,
          businessName: true,
          category: true,
          overallRating: true,
          totalReviews: true,
        },
      }),
    ]);

    return {
      totalBookings,
      completedBookings,
      platformRevenue: totalRevenue._sum.commissionAmount ?? 0,
      totalVendors,
      activeCustomers,
      popularCategories: popularCategories.map((c) => ({
        category: c.category,
        count: c._count.id,
      })),
      topVendors,
    };
  }

  async setCommissionRate(adminId: string, category: string, rate: number) {
    if (rate < 0 || rate > 100) throw new BadRequestException('Rate must be 0-100');

    const key = `commission_${category.toLowerCase()}`;
    await this.prisma.platformConfig.upsert({
      where: { key },
      create: { key, value: String(rate), description: `Commission for ${category}` },
      update: { value: String(rate) },
    });

    await this.logAction(adminId, 'SET_COMMISSION', 'PlatformConfig', key, `rate=${rate}`);
    return { message: 'Commission rate updated', key, rate };
  }

  async getConfig() {
    return this.prisma.platformConfig.findMany();
  }

  async getAllBookings(page = 1, limit = 20, status?: string) {
    const skip = (page - 1) * limit;
    const where: any = {};
    if (status) where.status = status;

    const [bookings, total] = await Promise.all([
      this.prisma.booking.findMany({
        where,
        include: {
          customer: { include: { customerProfile: true } },
          items: { include: { vendor: true } },
          payment: true,
          dispute: true,
        },
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.booking.count({ where }),
    ]);

    return { bookings, total, page, limit };
  }

  async resolveDispute(adminId: string, disputeId: string, resolution: string) {
    const dispute = await this.prisma.dispute.findUnique({ where: { id: disputeId } });
    if (!dispute) throw new NotFoundException('Dispute not found');

    await this.prisma.dispute.update({
      where: { id: disputeId },
      data: { status: 'RESOLVED', resolution, resolvedAt: new Date() },
    });

    await this.logAction(adminId, 'RESOLVE_DISPUTE', 'Dispute', disputeId, resolution);
    return { message: 'Dispute resolved' };
  }

  async suspendVendor(adminId: string, vendorId: string, reason: string) {
    await this.prisma.vendorProfile.update({
      where: { id: vendorId },
      data: { isSuspended: true, status: 'SUSPENDED' },
    });
    await this.logAction(adminId, 'SUSPEND_VENDOR', 'VendorProfile', vendorId, reason);
    return { message: 'Vendor suspended' };
  }

  async broadcastNotification(adminId: string, titleAr: string, titleEn: string, bodyAr: string, bodyEn: string) {
    const users = await this.prisma.user.findMany({
      where: { status: 'ACTIVE' },
      select: { id: true },
    });

    for (const user of users) {
      await this.notificationsService.send(user.id, {
        type: 'PLATFORM_ANNOUNCEMENT',
        titleAr,
        titleEn,
        bodyAr,
        bodyEn,
      });
    }

    await this.logAction(adminId, 'BROADCAST', 'Platform', 'all', titleEn);
    return { message: `Notification sent to ${users.length} users` };
  }

  private async logAction(
    adminId: string,
    action: string,
    targetType: string,
    targetId: string,
    description?: string,
  ) {
    await this.prisma.adminAction.create({
      data: { adminId, action, targetType, targetId, description },
    });
  }
}
