import {
  Injectable,
  BadRequestException,
  UnauthorizedException,
  Logger,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { PrismaService } from '../common/prisma/prisma.service';
import { OtpService, DEMO_OTP_CODE } from './otp.service';
import { RequestOtpDto } from './dto/request-otp.dto';
import { VerifyOtpDto } from './dto/verify-otp.dto';

const OTP_TTL_MS = (parseInt(process.env.OTP_TTL_SECONDS ?? '300')) * 1000;
const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private prisma: PrismaService,
    private jwtService: JwtService,
    private otpService: OtpService,
  ) {}

  async requestOtp(dto: RequestOtpDto): Promise<{ message: string; demoCode?: string }> {
    const normalizedPhone = this.normalizePhone(dto.phone);

    let user = await this.prisma.user.findUnique({
      where: { phone: normalizedPhone },
    });

    if (!user) {
      user = await this.prisma.user.create({
        data: {
          phone: normalizedPhone,
          role: dto.role as any,
          status: 'PENDING_VERIFICATION',
        },
      });
    }

    const code = this.otpService.generateCode();
    const expiresAt = new Date(Date.now() + OTP_TTL_MS);

    await this.prisma.otpCode.create({
      data: { userId: user.id, code, expiresAt },
    });

    await this.otpService.sendOtp(normalizedPhone, code, user.language as any);

    return {
      message: 'OTP sent successfully',
      ...(DEMO_MODE && { demoCode: DEMO_OTP_CODE }),
    };
  }

  async verifyOtp(dto: VerifyOtpDto): Promise<{ accessToken: string; user: any }> {
    const normalizedPhone = this.normalizePhone(dto.phone);

    const user = await this.prisma.user.findUnique({
      where: { phone: normalizedPhone },
      include: { customerProfile: true, vendorProfile: true },
    });

    if (!user) throw new UnauthorizedException('User not found');

    const otpRecord = await this.prisma.otpCode.findFirst({
      where: {
        userId: user.id,
        code: dto.code,
        usedAt: null,
        expiresAt: { gte: new Date() },
      },
      orderBy: { createdAt: 'desc' },
    });

    if (!otpRecord) throw new BadRequestException('Invalid or expired OTP');

    await this.prisma.otpCode.update({
      where: { id: otpRecord.id },
      data: { usedAt: new Date() },
    });

    if (user.status === 'PENDING_VERIFICATION') {
      await this.prisma.user.update({
        where: { id: user.id },
        data: { status: 'ACTIVE' },
      });
    }

    const payload = { sub: user.id, phone: user.phone, role: user.role };
    const accessToken = this.jwtService.sign(payload);

    return {
      accessToken,
      user: {
        id: user.id,
        phone: user.phone,
        role: user.role,
        status: user.status,
        language: user.language,
        hasProfile: !!(user.customerProfile || user.vendorProfile),
      },
    };
  }

  async updateFcmToken(userId: string, fcmToken: string): Promise<void> {
    await this.prisma.user.update({
      where: { id: userId },
      data: { fcmToken },
    });
  }

  private normalizePhone(phone: string): string {
    const digits = phone.replace(/\D/g, '');
    if (digits.startsWith('966')) return `+${digits}`;
    if (digits.startsWith('0')) return `+966${digits.slice(1)}`;
    if (digits.startsWith('5')) return `+966${digits}`;
    return `+${digits}`;
  }
}
