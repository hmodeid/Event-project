import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

export interface CreateReviewDto {
  bookingItemId: string;
  ratingOverall: number;
  ratingPunctuality: number;
  ratingQuality: number;
  ratingValue: number;
  comment?: string;
  commentAr?: string;
}

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async createReview(customerId: string, dto: CreateReviewDto) {
    const item = await this.prisma.bookingItem.findUnique({
      where: { id: dto.bookingItemId },
      include: { booking: true },
    });

    if (!item) throw new NotFoundException('Booking item not found');
    if (item.booking.customerId !== customerId) throw new ForbiddenException();
    if (item.booking.status !== 'COMPLETED') {
      throw new BadRequestException('You can only review after the event is completed');
    }
    if (item.confirmationStatus !== 'CONFIRMED') {
      throw new BadRequestException('You can only review confirmed vendors');
    }

    const existing = await this.prisma.review.findUnique({
      where: { bookingItemId: dto.bookingItemId },
    });
    if (existing) throw new BadRequestException('You have already reviewed this vendor');

    const ratings = [
      dto.ratingOverall,
      dto.ratingPunctuality,
      dto.ratingQuality,
      dto.ratingValue,
    ];
    if (ratings.some((r) => r < 1 || r > 5)) {
      throw new BadRequestException('Ratings must be between 1 and 5');
    }

    const review = await this.prisma.review.create({
      data: {
        bookingItemId: dto.bookingItemId,
        customerId,
        vendorId: item.vendorId,
        ratingOverall: dto.ratingOverall,
        ratingPunctuality: dto.ratingPunctuality,
        ratingQuality: dto.ratingQuality,
        ratingValue: dto.ratingValue,
        comment: dto.comment,
        commentAr: dto.commentAr,
        isVerified: true,
      },
    });

    await this.recalculateVendorRating(item.vendorId);
    return review;
  }

  async respondToReview(reviewId: string, vendorUserId: string, response: string, responseAr?: string) {
    const review = await this.prisma.review.findUnique({
      where: { id: reviewId },
      include: { vendor: true },
    });

    if (!review) throw new NotFoundException('Review not found');
    if (review.vendor.userId !== vendorUserId) throw new ForbiddenException();

    return this.prisma.review.update({
      where: { id: reviewId },
      data: {
        vendorResponse: response,
        vendorResponseAr: responseAr,
        vendorRespondedAt: new Date(),
      },
    });
  }

  async getVendorReviews(vendorId: string, page = 1, limit = 20) {
    const skip = (page - 1) * limit;
    const [reviews, total] = await Promise.all([
      this.prisma.review.findMany({
        where: { vendorId, isFlagged: false },
        include: { customer: { include: { customerProfile: true } } },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.review.count({ where: { vendorId, isFlagged: false } }),
    ]);

    return { reviews, total, page, limit };
  }

  private async recalculateVendorRating(vendorId: string) {
    const reviews = await this.prisma.review.findMany({
      where: { vendorId, isFlagged: false },
      select: { ratingOverall: true },
    });

    if (reviews.length === 0) return;

    const avg = reviews.reduce((sum, r) => sum + r.ratingOverall, 0) / reviews.length;

    await this.prisma.vendorProfile.update({
      where: { id: vendorId },
      data: {
        overallRating: Math.round(avg * 100) / 100,
        totalReviews: reviews.length,
      },
    });
  }
}
