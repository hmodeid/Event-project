import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { BullModule } from '@nestjs/bull';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { VendorsModule } from './vendors/vendors.module';
import { BookingsModule } from './bookings/bookings.module';
import { PaymentsModule } from './payments/payments.module';
import { ReviewsModule } from './reviews/reviews.module';
import { NotificationsModule } from './notifications/notifications.module';
import { AdminModule } from './admin/admin.module';
import { AiModule } from './ai/ai.module';
import { DemoModule } from './demo/demo.module';
import { PrismaModule } from './common/prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    ScheduleModule.forRoot(),
    BullModule.forRoot({
      redis: {
        host: new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').hostname,
        port: parseInt(
          new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').port || '6379',
        ),
        password: new URL(process.env.REDIS_URL ?? 'redis://localhost:6379').password || undefined,
      },
    }),
    PrismaModule,
    AuthModule,
    UsersModule,
    VendorsModule,
    BookingsModule,
    PaymentsModule,
    ReviewsModule,
    NotificationsModule,
    AdminModule,
    AiModule,
    DemoModule,
  ],
})
export class AppModule {}
