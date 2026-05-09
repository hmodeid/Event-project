import { Controller, Get, Put, Body, UseGuards, Patch } from '@nestjs/common';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';
import { UsersService } from './users.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CurrentUser } from '../auth/decorators/current-user.decorator';
import { User } from '@prisma/client';

@ApiTags('Users')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  @Get('me')
  getProfile(@CurrentUser() user: User) {
    return this.usersService.getProfile(user.id);
  }

  @Put('profile')
  upsertProfile(
    @CurrentUser() user: User,
    @Body() body: { fullName: string; email?: string },
  ) {
    return this.usersService.upsertCustomerProfile(user.id, body);
  }

  @Patch('language')
  updateLanguage(@CurrentUser() user: User, @Body('language') language: 'ar' | 'en') {
    return this.usersService.updateLanguage(user.id, language);
  }
}
