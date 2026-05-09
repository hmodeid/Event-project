import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../common/prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      include: { customerProfile: true },
    });
    if (!user) throw new NotFoundException('User not found');
    return user;
  }

  async upsertCustomerProfile(userId: string, data: { fullName: string; email?: string }) {
    return this.prisma.customerProfile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
    });
  }

  async updateLanguage(userId: string, language: 'ar' | 'en') {
    return this.prisma.user.update({
      where: { id: userId },
      data: { language: language as any },
    });
  }
}
