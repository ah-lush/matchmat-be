import { IsBoolean, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class UserStatusDto {
  @ApiProperty({
    description: 'Active status of the user',
    type: Boolean,
    example: false,
  })
  @IsBoolean()
  @IsNotEmpty()
  isActive: boolean;

  @ApiProperty({
    description: 'Reason for status change (e.g., ban, suspension)',
    type: String,
    required: false,
    example: 'Violation of community guidelines',
  })
  @IsOptional()
  @IsString()
  reason?: string;
}
