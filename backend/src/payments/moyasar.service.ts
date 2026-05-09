import { Injectable, Logger, BadRequestException } from '@nestjs/common';
import axios from 'axios';
import * as crypto from 'crypto';

const MOYASAR_API = process.env.MOYASAR_API_URL ?? 'https://api.moyasar.com/v1';
const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';
const BACKEND_URL = process.env.BACKEND_URL ?? 'http://localhost:3000';

@Injectable()
export class MoyasarService {
  private readonly logger = new Logger(MoyasarService.name);

  private get authHeader() {
    const key = Buffer.from(`${process.env.MOYASAR_SECRET_KEY}:`).toString('base64');
    return `Basic ${key}`;
  }

  async createPayment(params: {
    amount: number;
    currency: string;
    description: string;
    callbackUrl: string;
    metadata?: Record<string, string>;
  }) {
    if (DEMO_MODE) {
      const mockId = `demo_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      this.logger.log(`[DEMO] Mock Moyasar payment created: ${mockId} for SAR ${params.amount}`);
      return {
        id: mockId,
        status: 'initiated',
        amount: Math.round(params.amount * 100),
        currency: params.currency,
        description: params.description,
        metadata: params.metadata,
        invoice_url: `${BACKEND_URL}/payments/demo/pay/${mockId}`,
      };
    }

    try {
      const res = await axios.post(
        `${MOYASAR_API}/payments`,
        {
          amount: Math.round(params.amount * 100),
          currency: params.currency,
          description: params.description,
          callback_url: params.callbackUrl,
          source: { type: 'invoiceurl' },
          metadata: params.metadata,
        },
        { headers: { Authorization: this.authHeader, 'Content-Type': 'application/json' } },
      );
      return res.data;
    } catch (err: any) {
      this.logger.error('Moyasar createPayment failed', err?.response?.data);
      throw new BadRequestException('Payment initiation failed');
    }
  }

  async getPayment(moyasarId: string) {
    if (DEMO_MODE) {
      this.logger.log(`[DEMO] Mock getPayment: ${moyasarId}`);
      return { id: moyasarId, status: 'paid' };
    }
    const res = await axios.get(`${MOYASAR_API}/payments/${moyasarId}`, {
      headers: { Authorization: this.authHeader },
    });
    return res.data;
  }

  verifyWebhookSignature(payload: string, signature: string): boolean {
    if (DEMO_MODE) return true;
    const secret = process.env.MOYASAR_WEBHOOK_SECRET ?? '';
    const expected = crypto
      .createHmac('sha256', secret)
      .update(payload)
      .digest('hex');
    return crypto.timingSafeEqual(Buffer.from(signature), Buffer.from(expected));
  }
}
