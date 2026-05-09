import {
  Controller,
  Post,
  Get,
  Patch,
  Delete,
  Body,
  Param,
  UseGuards,
} from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { BookingsService } from './bookings.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { RespondToRequestDto } from './dto/respond-to-request.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('Bookings')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('bookings')
export class BookingsController {
  constructor(private bookingsService: BookingsService) {}

  @UseGuards(RolesGuard)
  @Roles('CUSTOMER')
  @Post()
  createBooking(@CurrentUser() user: User, @Body() dto: CreateBookingDto) {
    return this.bookingsService.createBooking(user.id, dto);
  }

  @Get('my')
  getMyBookings(@CurrentUser() user: User) {
    if (user.role === 'VENDOR') {
      return this.bookingsService.getVendorRequests(user.id);
    }
    return this.bookingsService.getCustomerBookings(user.id);
  }

  @Get(':id')
  getBooking(@CurrentUser() user: User, @Param('id') id: string) {
    return this.bookingsService.getBooking(id, user.id);
  }

  @UseGuards(RolesGuard)
  @Roles('VENDOR')
  @Patch('items/:itemId/respond')
  respondToRequest(
    @CurrentUser() user: User,
    @Param('itemId') itemId: string,
    @Body() dto: RespondToRequestDto,
  ) {
    return this.bookingsService.respondToRequest(itemId, user.id, dto);
  }

  @UseGuards(RolesGuard)
  @Roles('CUSTOMER')
  @Delete(':id')
  cancelBooking(@CurrentUser() user: User, @Param('id') id: string) {
    return this.bookingsService.cancelBooking(id, user.id);
  }
}
