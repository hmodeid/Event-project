import { Controller, Get, Post, Patch, Body, Param, Query, UseGuards, ParseIntPipe, DefaultValuePipe } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { AdminService } from './admin.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('Admin')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard, RolesGuard)
@Roles('ADMIN')
@Controller('admin')
export class AdminController {
  constructor(private adminService: AdminService) {}

  @Get('analytics')
  getAnalytics() {
    return this.adminService.getAnalytics();
  }

  @Get('vendors/pending')
  getPendingVendors(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
  ) {
    return this.adminService.getPendingVendors(page);
  }

  @Patch('vendors/:id/approve')
  approveVendor(@CurrentUser() user: User, @Param('id') id: string) {
    return this.adminService.approveVendor(user.id, id);
  }

  @Patch('vendors/:id/reject')
  rejectVendor(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.rejectVendor(user.id, id, reason);
  }

  @Patch('vendors/:id/suspend')
  suspendVendor(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body('reason') reason: string,
  ) {
    return this.adminService.suspendVendor(user.id, id, reason);
  }

  @Get('bookings')
  getAllBookings(
    @Query('page', new DefaultValuePipe(1), ParseIntPipe) page: number,
    @Query('status') status?: string,
  ) {
    return this.adminService.getAllBookings(page, 20, status);
  }

  @Patch('disputes/:id/resolve')
  resolveDispute(
    @CurrentUser() user: User,
    @Param('id') id: string,
    @Body('resolution') resolution: string,
  ) {
    return this.adminService.resolveDispute(user.id, id, resolution);
  }

  @Post('commission')
  setCommission(
    @CurrentUser() user: User,
    @Body() body: { category: string; rate: number },
  ) {
    return this.adminService.setCommissionRate(user.id, body.category, body.rate);
  }

  @Get('config')
  getConfig() {
    return this.adminService.getConfig();
  }

  @Post('broadcast')
  broadcastNotification(
    @CurrentUser() user: User,
    @Body() body: { titleAr: string; titleEn: string; bodyAr: string; bodyEn: string },
  ) {
    return this.adminService.broadcastNotification(
      user.id,
      body.titleAr,
      body.titleEn,
      body.bodyAr,
      body.bodyEn,
    );
  }
}
