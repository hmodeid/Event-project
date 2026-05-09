import { Processor, Process } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { CONFIRMATION_QUEUE, TIMEOUT_JOB, WARNING_JOB } from './confirmation.service';
import { ConfirmationService } from './confirmation.service';

@Processor(CONFIRMATION_QUEUE)
export class ConfirmationProcessor {
  private readonly logger = new Logger(ConfirmationProcessor.name);

  constructor(private confirmationService: ConfirmationService) {}

  @Process(WARNING_JOB)
  async processWarning(job: Job<{ bookingItemId: string; vendorId: string; bookingId: string }>) {
    this.logger.log(`Processing warning for item ${job.data.bookingItemId}`);
    await this.confirmationService.handleVendorWarning(
      job.data.bookingItemId,
      job.data.vendorId,
      job.data.bookingId,
    );
  }

  @Process(TIMEOUT_JOB)
  async processTimeout(job: Job<{ bookingItemId: string; vendorId: string; bookingId: string }>) {
    this.logger.log(`Processing timeout for item ${job.data.bookingItemId}`);
    await this.confirmationService.handleVendorTimeout(
      job.data.bookingItemId,
      job.data.vendorId,
      job.data.bookingId,
    );
  }
}
