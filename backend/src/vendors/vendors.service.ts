import {
  Injectable,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';
import { AvailabilityService } from './availability.service';
import { RegisterVendorDto } from './dto/register-vendor.dto';
import { BlockDatesDto } from './dto/block-dates.dto';
import { ServiceCategory } from '@prisma/client';

@Injectable()
export class VendorsService {
  constructor(
    private prisma: PrismaService,
    private availabilityService: AvailabilityService,
  ) {}

  async register(userId: string, dto: RegisterVendorDto) {
    const existing = await this.prisma.vendorProfile.findUnique({ where: { userId } });
    if (existing) throw new ConflictException('Vendor profile already exists');

    const crExists = await this.prisma.vendorProfile.findUnique({
      where: { commercialRegistration: dto.commercialRegistration },
    });
    if (crExists) throw new ConflictException('Commercial registration already registered');

    return this.prisma.vendorProfile.create({
      data: {
        userId,
        businessName: dto.businessName,
        businessNameAr: dto.businessNameAr,
        category: dto.category,
        description: dto.description,
        descriptionAr: dto.descriptionAr,
        commercialRegistration: dto.commercialRegistration,
        basePrice: dto.basePrice,
        serviceArea: dto.serviceArea,
        status: 'PENDING_APPROVAL',
      },
    });
  }

  async getMyProfile(userId: string) {
    const profile = await this.prisma.vendorProfile.findUnique({
      where: { userId },
      include: { photos: { orderBy: { order: 'asc' } } },
    });
    if (!profile) throw new NotFoundException('Vendor profile not found');
    return profile;
  }

  async updateProfile(userId: string, data: Partial<RegisterVendorDto>) {
    const profile = await this.prisma.vendorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Vendor profile not found');

    return this.prisma.vendorProfile.update({
      where: { userId },
      data,
    });
  }

  async listAvailableVendors(date: string, category?: ServiceCategory) {
    const where: any = { status: 'APPROVED', isSuspended: false };
    if (category) where.category = category;

    const vendors = await this.prisma.vendorProfile.findMany({
      where,
      include: {
        photos: { where: { isPrimary: true }, take: 1 },
      },
      orderBy: { overallRating: 'desc' },
    });

    const availableVendors = await Promise.all(
      vendors.map(async (v) => {
        const available = await this.availabilityService.isVendorAvailable(v.id, date);
        return available ? v : null;
      }),
    );

    return availableVendors.filter(Boolean).map((v) => ({
      id: v!.id,
      businessName: v!.businessName,
      businessNameAr: v!.businessNameAr,
      category: v!.category,
      basePrice: v!.basePrice,
      overallRating: v!.overallRating,
      totalReviews: v!.totalReviews,
      primaryPhoto: v!.photos[0]?.url ?? null,
      serviceArea: v!.serviceArea,
    }));
  }

  async getVendorById(id: string) {
    const vendor = await this.prisma.vendorProfile.findUnique({
      where: { id },
      include: {
        photos: { orderBy: { order: 'asc' } },
        reviews: {
          where: { isFlagged: false },
          include: { customer: { include: { customerProfile: true } } },
          orderBy: { createdAt: 'desc' },
          take: 20,
        },
      },
    });
    if (!vendor) throw new NotFoundException('Vendor not found');
    return vendor;
  }

  async blockDates(userId: string, dto: BlockDatesDto) {
    const profile = await this.prisma.vendorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Vendor profile not found');
    await this.availabilityService.blockDates(profile.id, dto.dates, dto.reason);
    return { message: 'Dates blocked successfully' };
  }

  async unblockDates(userId: string, dates: string[]) {
    const profile = await this.prisma.vendorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Vendor profile not found');
    await this.availabilityService.unblockDates(profile.id, dates);
    return { message: 'Dates unblocked successfully' };
  }

  async getBlockedDates(userId: string) {
    const profile = await this.prisma.vendorProfile.findUnique({ where: { userId } });
    if (!profile) throw new NotFoundException('Vendor profile not found');
    return this.availabilityService.getBlockedDates(profile.id);
  }
}
