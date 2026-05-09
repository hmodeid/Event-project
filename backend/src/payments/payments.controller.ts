import { Controller, Post, Get, Body, Param, UseGuards, Headers, RawBodyRequest, Req, Res, BadRequestException } from '@nestjs/common';
import { Request, Response } from 'express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

const DEMO_MODE = process.env.DEMO_MODE === 'true' || process.env.NODE_ENV === 'development';

@ApiTags('Payments')
@Controller('payments')
export class PaymentsController {
  constructor(private paymentsService: PaymentsService) {}

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Post(':bookingId/initiate')
  initiatePayment(@CurrentUser() user: User, @Param('bookingId') bookingId: string) {
    return this.paymentsService.initiatePayment(bookingId, user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard)
  @Get(':bookingId')
  getPaymentDetails(@CurrentUser() user: User, @Param('bookingId') bookingId: string) {
    return this.paymentsService.getPaymentDetails(bookingId, user.id);
  }

  @Post('webhook')
  webhook(
    @Req() req: RawBodyRequest<Request>,
    @Headers('x-moyasar-signature') signature: string,
  ) {
    const payload = req.rawBody?.toString('utf8') ?? '';
    return this.paymentsService.handleWebhook(payload, signature);
  }

  @Get('demo/pay/:paymentId')
  demoPayPage(@Param('paymentId') paymentId: string, @Res() res: Response) {
    if (!DEMO_MODE) throw new BadRequestException('Not available outside demo mode');
    const html = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Demo Payment — Eventful</title>
  <style>
    body { font-family: system-ui, sans-serif; max-width: 480px; margin: 60px auto; padding: 24px; }
    h1 { color: #1A1F36; }
    .badge { display:inline-block; background:#C9A84C; color:#fff; padding:4px 12px; border-radius:20px; font-size:13px; margin-bottom:16px; }
    .card { border:1px solid #e2e8f0; border-radius:12px; padding:24px; margin:24px 0; }
    .id { font-family:monospace; background:#f7f7f7; padding:8px; border-radius:6px; font-size:13px; word-break:break-all; }
    button { width:100%; padding:14px; border:none; border-radius:8px; font-size:16px; cursor:pointer; margin-top:12px; font-weight:600; }
    .btn-success { background:#16a34a; color:#fff; }
    .btn-fail { background:#dc2626; color:#fff; }
    .btn-success:hover { background:#15803d; }
    .btn-fail:hover { background:#b91c1c; }
    .status { text-align:center; padding:20px; font-size:18px; font-weight:600; }
  </style>
</head>
<body>
  <span class="badge">DEMO MODE</span>
  <h1>Eventful Demo Payment</h1>
  <div class="card">
    <p><strong>Payment ID:</strong></p>
    <div class="id">${paymentId}</div>
    <p style="color:#64748b; font-size:14px; margin-top:16px;">
      This is a simulated payment page. In production this would redirect to Moyasar's hosted checkout.
    </p>
    <button class="btn-success" onclick="capture('success')">✓ Simulate Successful Payment</button>
    <button class="btn-fail" onclick="capture('fail')">✗ Simulate Failed Payment</button>
  </div>
  <div id="result"></div>
  <script>
    async function capture(outcome) {
      document.getElementById('result').innerHTML = '<div class="status">Processing...</div>';
      try {
        const res = await fetch('/payments/demo/capture/${paymentId}', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ outcome }),
        });
        const data = await res.json();
        document.getElementById('result').innerHTML =
          outcome === 'success'
            ? '<div class="status" style="color:#16a34a">✓ Payment captured! Booking is now PAID.</div>'
            : '<div class="status" style="color:#dc2626">✗ Payment failed. Booking remains in PAYMENT_PENDING.</div>';
      } catch(e) {
        document.getElementById('result').innerHTML = '<div class="status" style="color:#dc2626">Error: ' + e.message + '</div>';
      }
    }
  </script>
</body>
</html>`;
    res.setHeader('Content-Type', 'text/html');
    res.send(html);
  }

  @Post('demo/capture/:paymentId')
  async demoCapturePayment(
    @Param('paymentId') paymentId: string,
    @Body() body: { outcome: 'success' | 'fail' },
  ) {
    if (!DEMO_MODE) throw new BadRequestException('Not available outside demo mode');
    if (body.outcome === 'success') {
      await this.paymentsService.capturePayment(paymentId);
      return { captured: true, paymentId };
    }
    return { captured: false, paymentId, reason: 'simulated failure' };
  }
}
