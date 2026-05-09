import { Module } from '@nestjs/common';
import { VendorsController } from './vendors.controller';
import { VendorsService } from './vendors.service';
import { AvailabilityService } from './availability.service';

@Module({
  controllers: [VendorsController],
  providers: [VendorsService, AvailabilityService],
  exports: [VendorsService, AvailabilityService],
})
export class VendorsModule {}
