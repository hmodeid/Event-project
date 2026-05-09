import { IsArray, IsString, IsOptional, Matches } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class BlockDatesDto {
  @ApiProperty({ type: [String], example: ['2024-12-25', '2024-12-26'] })
  @IsArray()
  @IsString({ each: true })
  @Matches(/^\d{4}-\d{2}-\d{2}$/, { each: true, message: 'Date must be YYYY-MM-DD' })
  dates: string[];

  @ApiProperty({ required: false })
  @IsOptional()
  @IsString()
  reason?: string;
}
