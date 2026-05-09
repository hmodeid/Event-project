import { Module, forwardRef } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { BookingsController } from './bookings.controller';
import { BookingsService } from './bookings.service';
import { ConfirmationService, CONFIRMATION_QUEUE } from './confirmation.service';
import { ConfirmationProcessor } from './confirmation.processor';
import { BookingGateway } from './gateways/booking.gateway';
import { VendorsModule } from '../vendors/vendors.module';
import { NotificationsModule } from '../notifications/notifications.module';
import { AiModule } from '../ai/ai.module';

@Module({
  imports: [
    BullModule.registerQueue({ name: CONFIRMATION_QUEUE }),
    VendorsModule,
    NotificationsModule,
    AiModule,
  ],
  controllers: [BookingsController],
  providers: [BookingsService, ConfirmationService, ConfirmationProcessor, BookingGateway],
  exports: [BookingsService, ConfirmationService],
})
export class BookingsModule {}
