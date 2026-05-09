import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';
// In demo mode every phone uses this fixed PIN so testers never need a real SMS.
export const DEMO_OTP_CODE = '123456';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  async sendOtp(phone: string, code: string, language: 'ar' | 'en' = 'ar'): Promise<boolean> {
    if (DEMO_MODE) {
      this.logger.log(
        `\n┌─ DEMO OTP ──────────────────────────────────\n` +
        `│  Phone : ${phone}\n` +
        `│  Code  : ${code}  ← use this in the app\n` +
        `└─────────────────────────────────────────────`,
      );
      return true;
    }

    const message =
      language === 'ar'
        ? `رمز التحقق الخاص بك في إيفينتفول هو: ${code}. صالح لمدة 5 دقائق.`
        : `Your Eventful verification code is: ${code}. Valid for 5 minutes.`;

    try {
      await axios.post(
        'https://api.unifonic.com/rest/SMS/Messages',
        new URLSearchParams({
          AppSid: process.env.UNIFONIC_APP_SID ?? '',
          SenderID: process.env.UNIFONIC_SENDER_ID ?? 'Eventful',
          Body: message,
          Recipient: phone.replace(/^\+/, ''),
        }),
        { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } },
      );
      return true;
    } catch (err) {
      this.logger.error(`Failed to send OTP to ${phone}`, err);
      return false;
    }
  }

  generateCode(): string {
    // Demo mode always produces the fixed PIN so tests are deterministic.
    if (DEMO_MODE) return DEMO_OTP_CODE;
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
