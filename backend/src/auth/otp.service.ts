import { Injectable, Logger } from '@nestjs/common';
import axios from 'axios';

@Injectable()
export class OtpService {
  private readonly logger = new Logger(OtpService.name);

  async sendOtp(phone: string, code: string, language: 'ar' | 'en' = 'ar'): Promise<boolean> {
    const message =
      language === 'ar'
        ? `رمز التحقق الخاص بك في إيفينتفول هو: ${code}. صالح لمدة 5 دقائق.`
        : `Your Eventful verification code is: ${code}. Valid for 5 minutes.`;

    if (process.env.NODE_ENV === 'development') {
      this.logger.log(`[DEV] OTP for ${phone}: ${code}`);
      return true;
    }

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
    return Math.floor(100000 + Math.random() * 900000).toString();
  }
}
