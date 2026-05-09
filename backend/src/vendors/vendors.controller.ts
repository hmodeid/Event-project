import { Controller, Get, Post, Put, Delete, Body, Param, Query, UseGuards } from '@nestjs/common';
import { ApiTags, ApiBearerAuth, ApiQuery } from '@nestjs/swagger';
import { VendorsService } from './vendors.service';
import { RegisterVendorDto } from './dto/register-vendor.dto';
import { BlockDatesDto } from './dto/block-dates.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('Vendors')
@Controller('vendors')
export class VendorsController {
  constructor(private vendorsService: VendorsService) {}

  @ApiQuery({ name: 'date', required: true, example: '2024-12-25' })
  @ApiQuery({ name: 'category', required: false })
  @Get()
  listAvailable(@Query('date') date: string, @Query('category') category?: any) {
    return this.vendorsService.listAvailableVendors(date, category);
  }

  @Get(':id')
  getVendor(@Param('id') id: string) {
    return this.vendorsService.getVendorById(id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  @Post('register')
  register(@CurrentUser() user: User, @Body() dto: RegisterVendorDto) {
    return this.vendorsService.register(user.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  @Get('me/profile')
  getMyProfile(@CurrentUser() user: User) {
    return this.vendorsService.getMyProfile(user.id);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  @Put('me/profile')
  updateProfile(@CurrentUser() user: User, @Body() dto: Partial<RegisterVendorDto>) {
    return this.vendorsService.updateProfile(user.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  @Post('me/availability/block')
  blockDates(@CurrentUser() user: User, @Body() dto: BlockDatesDto) {
    return this.vendorsService.blockDates(user.id, dto);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  @Delete('me/availability/unblock')
  unblockDates(@CurrentUser() user: User, @Body('dates') dates: string[]) {
    return this.vendorsService.unblockDates(user.id, dates);
  }

  @ApiBearerAuth()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('VENDOR')
  @Get('me/availability')
  getBlockedDates(@CurrentUser() user: User) {
    return this.vendorsService.getBlockedDates(user.id);
  }
}
