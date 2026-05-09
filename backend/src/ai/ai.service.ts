import { Injectable, Logger } from '@nestjs/common';
import Anthropic from '@anthropic-ai/sdk';
import { PrismaService } from '../common/prisma/prisma.service';
import { ServiceCategory } from '@prisma/client';

const MODEL = 'claude-sonnet-4-6';

@Injectable()
export class AiService {
  private readonly logger = new Logger(AiService.name);
  private client: Anthropic;

  constructor(private prisma: PrismaService) {
    this.client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  }

  async suggestReplacementVendor(
    bookingId: string,
    category: ServiceCategory,
    eventDate: string,
  ): Promise<{ vendorId: string; businessName: string; basePrice: number; reasoning: string } | null> {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: { items: { select: { vendorId: true } } },
      });

      const excludeVendorIds = booking?.items.map((i) => i.vendorId) ?? [];

      const candidates = await this.prisma.vendorProfile.findMany({
        where: {
          category,
          status: 'APPROVED',
          isSuspended: false,
          id: { notIn: excludeVendorIds },
        },
        include: {
          availabilityBlocks: { where: { date: eventDate } },
        },
        orderBy: { overallRating: 'desc' },
        take: 10,
      });

      const available = candidates
        .filter((v) => v.availabilityBlocks.length === 0)
        .map((v) => ({
          id: v.id,
          name: v.businessName,
          rating: Number(v.overallRating),
          reviews: v.totalReviews,
          price: Number(v.basePrice),
        }));

      if (available.length === 0) return null;

      const prompt = `You are an event planning assistant for a Saudi Arabian marketplace called Eventful.

A vendor in the ${category} category has declined or timed out for a booking on ${eventDate}.

Here are available replacement vendors (sorted by rating):
${JSON.stringify(available, null, 2)}

Select the BEST replacement and explain why in 1-2 sentences (in English). Consider rating, number of reviews, and price value.

Respond with JSON only:
{"vendorId": "...", "reasoning": "..."}`;

      const response = await this.client.messages.create({
        model: MODEL,
        max_tokens: 256,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = response.content[0].type === 'text' ? response.content[0].text : '{}';
      const parsed = JSON.parse(text.trim());
      const selected = available.find((v) => v.id === parsed.vendorId);

      if (!selected) return null;

      return {
        vendorId: selected.id,
        businessName: selected.name,
        basePrice: selected.price,
        reasoning: parsed.reasoning,
      };
    } catch (err) {
      this.logger.error('AI replacement suggestion failed', err);
      return null;
    }
  }

  async detectServiceConflicts(
    vendorIds: string[],
  ): Promise<Array<{ conflict: string; vendors: string[] }>> {
    try {
      const vendors = await this.prisma.vendorProfile.findMany({
        where: { id: { in: vendorIds } },
        select: {
          id: true,
          businessName: true,
          category: true,
          description: true,
        },
      });

      const prompt = `You are reviewing a customer's selected vendors for an event in Saudi Arabia.

Selected vendors:
${JSON.stringify(vendors, null, 2)}

Identify any potential conflicts or issues (e.g., duplicate categories, service overlaps, incompatibilities). If none, return empty array.

Respond with JSON only:
[{"conflict": "description of conflict", "vendors": ["vendor_id_1", "vendor_id_2"]}]`;

      const response = await this.client.messages.create({
        model: MODEL,
        max_tokens: 512,
        messages: [{ role: 'user', content: prompt }],
      });

      const text = response.content[0].type === 'text' ? response.content[0].text : '[]';
      return JSON.parse(text.trim());
    } catch (err) {
      this.logger.error('AI conflict detection failed', err);
      return [];
    }
  }

  async generatePostEventSummary(bookingId: string): Promise<{ summaryAr: string; summaryEn: string }> {
    try {
      const booking = await this.prisma.booking.findUnique({
        where: { id: bookingId },
        include: {
          items: {
            include: {
              vendor: true,
              review: true,
            },
          },
        },
      });

      if (!booking) return { summaryAr: '', summaryEn: '' };

      const eventData = {
        eventType: booking.eventType,
        eventDate: booking.eventDate,
        services: booking.items.map((i) => ({
          category: i.category,
          vendor: i.vendor.businessName,
          rating: i.review?.ratingOverall,
          review: i.review?.comment,
        })),
      };

      const response = await this.client.messages.create({
        model: MODEL,
        max_tokens: 1024,
        messages: [
          {
            role: 'user',
            content: `Generate a warm, personalized post-event summary for a customer in Saudi Arabia.

Event data: ${JSON.stringify(eventData, null, 2)}

Write a 2-3 sentence summary in both English and Arabic.

Respond with JSON:
{"summaryEn": "...", "summaryAr": "..."}`,
          },
        ],
      });

      const text = response.content[0].type === 'text' ? response.content[0].text : '{}';
      return JSON.parse(text.trim());
    } catch (err) {
      this.logger.error('Post-event summary generation failed', err);
      return { summaryAr: '', summaryEn: '' };
    }
  }

  async analyzeVendorResponsePatterns(vendorId: string): Promise<{
    averageResponseMinutes: number;
    timeoutRate: number;
    reliabilityScore: number;
    flagForAdmin: boolean;
    analysis: string;
  }> {
    try {
      const items = await this.prisma.bookingItem.findMany({
        where: { vendorId },
        select: {
          confirmationStatus: true,
          confirmationDeadline: true,
          respondedAt: true,
          createdAt: true,
        },
        orderBy: { createdAt: 'desc' },
        take: 50,
      });

      if (items.length === 0) {
        return {
          averageResponseMinutes: 0,
          timeoutRate: 0,
          reliabilityScore: 100,
          flagForAdmin: false,
          analysis: 'Insufficient data',
        };
      }

      const timedOut = items.filter((i) => i.confirmationStatus === 'TIMEOUT').length;
      const responded = items.filter((i) => i.respondedAt);
      const avgMinutes =
        responded.length > 0
          ? responded.reduce((sum, i) => {
              const mins =
                (i.respondedAt!.getTime() - i.createdAt.getTime()) / (1000 * 60);
              return sum + mins;
            }, 0) / responded.length
          : 0;

      const timeoutRate = (timedOut / items.length) * 100;
      const reliabilityScore = Math.max(0, 100 - timeoutRate * 2);
      const flagForAdmin = timeoutRate > 30 || reliabilityScore < 60;

      return {
        averageResponseMinutes: Math.round(avgMinutes),
        timeoutRate: Math.round(timeoutRate),
        reliabilityScore: Math.round(reliabilityScore),
        flagForAdmin,
        analysis: flagForAdmin
          ? `Vendor has a ${timeoutRate.toFixed(0)}% timeout rate — recommend review.`
          : `Vendor is responding reliably (${timeoutRate.toFixed(0)}% timeout rate).`,
      };
    } catch (err) {
      this.logger.error('Vendor pattern analysis failed', err);
      return {
        averageResponseMinutes: 0,
        timeoutRate: 0,
        reliabilityScore: 100,
        flagForAdmin: false,
        analysis: 'Analysis failed',
      };
    }
  }
}
