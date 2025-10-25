import { IsEnum, IsBoolean, IsOptional, IsString, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';
import { Type } from 'class-transformer';

export class UserQueryDto {
  @ApiProperty({
    description: 'Filter by user role',
    enum: ['SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'],
    required: false,
    example: 'COACH',
  })
  @IsOptional()
  @IsEnum(['SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'])
  role?: Role;

  @ApiProperty({
    description: 'Filter by active status',
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isActive?: boolean;

  @ApiProperty({
    description: 'Filter by verification status',
    type: Boolean,
    required: false,
    example: true,
  })
  @IsOptional()
  @IsBoolean()
  @Type(() => Boolean)
  isVerified?: boolean;

  @ApiProperty({
    description: 'Filter by country',
    type: String,
    required: false,
    example: 'Canada',
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Search by email or username',
    type: String,
    required: false,
    example: 'john',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    description: 'Number of records to skip (pagination)',
    type: Number,
    required: false,
    example: 0,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  skip?: number = 0;

  @ApiProperty({
    description: 'Number of records to return (pagination)',
    type: Number,
    required: false,
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number = 10;

  @ApiProperty({
    description: 'Sort field',
    enum: ['createdAt', 'updatedAt', 'firstName', 'email'],
    required: false,
    example: 'createdAt',
  })
  @IsOptional()
  @IsEnum(['createdAt', 'updatedAt', 'firstName', 'email'])
  sortBy?: string = 'createdAt';

  @ApiProperty({
    description: 'Sort order',
    enum: ['asc', 'desc'],
    required: false,
    example: 'desc',
  })
  @IsOptional()
  @IsEnum(['asc', 'desc'])
  sortOrder?: 'asc' | 'desc' = 'desc';
}
