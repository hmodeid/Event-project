import { Controller, Post, Get, Body, Param, UseGuards, Headers, RawBodyRequest, Req } from '@nestjs/common';
import { Request } from 'express';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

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
}
