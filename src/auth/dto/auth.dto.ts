import {
  IsEmail,
  IsString,
  MinLength,
  IsOptional,
  Matches,
  IsNotEmpty,
  IsEnum,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class RegisterDto {
  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'Unique username (letters, numbers, underscores only)',
    example: 'johndoe123',
    minLength: 3,
    pattern: '^[a-zA-Z0-9_]+$',
  })
  @IsString()
  @IsNotEmpty()
  @MinLength(3)
  @Matches(/^[a-zA-Z0-9_]+$/, {
    message: 'Username can only contain letters, numbers, and underscores',
  })
  username: string;

  @ApiProperty({
    description:
      'Password with at least 8 characters, one uppercase, one lowercase, and one number',
    example: 'StrongPass123',
    minLength: 8,
    pattern: '^(?=.*[a-z])(?=.*[A-Z])(?=.*\\d)',
  })
  @IsString()
  @MinLength(8)
  @Matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)/, {
    message:
      'Password must contain at least one uppercase letter, one lowercase letter, and one number',
  })
  password: string;

  @ApiProperty({
    description: 'User first name',
    example: 'John',
    required: false,
  })
  @IsOptional()
  @IsString()
  firstName?: string;

  @ApiProperty({
    description: 'User last name',
    example: 'Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  lastName?: string;

  @ApiProperty({
    description: 'User role (COACH, REFEREE, HEAD_REFEREE, ORGANIZER, or COMPETITOR). SUPERADMIN cannot be assigned during registration.',
    enum: ['COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'],
    example: 'COMPETITOR',
  })
  @IsEnum(['COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'], {
    message: 'Role must be one of: COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR. SUPERADMIN cannot be assigned during registration.',
  })
  @IsNotEmpty()
  role: 'COACH' | 'REFEREE' | 'HEAD_REFEREE' | 'ORGANIZER' | 'COMPETITOR';
}

export class LoginDto {
  @ApiProperty({
    description: 'User email address',
    example: 'john.doe@example.com',
    format: 'email',
  })
  @IsEmail()
  @IsNotEmpty()
  email: string;

  @ApiProperty({
    description: 'User password',
    example: 'StrongPass123',
  })
  @IsString()
  @IsNotEmpty()
  password: string;
}

export class RefreshTokenDto {
  @ApiProperty({
    description: 'JWT refresh token',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString()
  @IsNotEmpty()
  refreshToken: string;
}

export class SelectRoleDto {
  @ApiProperty({
    description: 'The ID of the user whose role is being changed',
    example: 'user-id-123',
  })
  @IsString()
  @IsNotEmpty()
  userId: string;

  @ApiProperty({
    description: 'The new role to assign to the user',
    enum: ['COMPETITOR', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'SUPERADMIN'],
    example: 'COMPETITOR',
  })
  @IsEnum(['COMPETITOR', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'SUPERADMIN'], {
    message: 'Role must be one of: COMPETITOR, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, SUPERADMIN',
  })
  @IsNotEmpty()
  role: Role;
}
