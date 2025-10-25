import { IsOptional, IsString, IsNumber, Min, Max } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Type } from 'class-transformer';


export class SimpleQueryDto {
  @ApiProperty({
    description: 'Filter by user role',
    required: false,
    example: 'COACH',
  })
  @IsOptional()
  @IsString()
  role?: string;

  @ApiProperty({
    description: 'Filter by active status (true/false)',
    required: false,
    example: 'true',
  })
  @IsOptional()
  @IsString()
  isActive?: string;

  @ApiProperty({
    description: 'Filter by verification status (true/false)',
    required: false,
    example: 'true',
  })
  @IsOptional()
  @IsString()
  isVerified?: string;

  @ApiProperty({
    description: 'Filter by country',
    required: false,
    example: 'Canada',
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Search by email, username, firstName, or lastName',
    required: false,
    example: 'john',
  })
  @IsOptional()
  @IsString()
  search?: string;

  @ApiProperty({
    description: 'Number of records to skip (pagination)',
    required: false,
    example: 0,
    minimum: 0,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(0)
  skip?: number;

  @ApiProperty({
    description: 'Number of records to return per page',
    required: false,
    example: 10,
    minimum: 1,
    maximum: 100,
  })
  @IsOptional()
  @Type(() => Number)
  @Min(1)
  @Max(100)
  limit?: number;

  @ApiProperty({
    description: 'Sort field',
    required: false,
    example: 'createdAt',
  })
  @IsOptional()
  @IsString()
  sortBy?: string;

  @ApiProperty({
    description: 'Sort order (asc or desc)',
    required: false,
    example: 'desc',
  })
  @IsOptional()
  @IsString()
  sortOrder?: string;

  @ApiProperty({
    description: 'Select specific fields (comma-separated)',
    required: false,
    example: 'id,email,username,role',
  })
  @IsOptional()
  @IsString()
  fields?: string;
}
