import { IsEnum, IsOptional, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class RespondToRequestDto {
  @ApiProperty({ enum: ['CONFIRMED', 'DECLINED'] })
  @IsEnum(['CONFIRMED', 'DECLINED'])
  response: 'CONFIRMED' | 'DECLINED';

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  declineReason?: string;
}
