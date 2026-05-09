import { IsString, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RequestOtpDto {
  @ApiProperty({ example: '+966501234567' })
  @IsString()
  @Matches(/^(\+966|966|0)?5\d{8}$/, {
    message: 'Phone must be a valid Saudi mobile number',
  })
  phone: string;

  @ApiProperty({ enum: ['CUSTOMER', 'VENDOR'] })
  @IsString()
  role: 'CUSTOMER' | 'VENDOR';
}
