import {
  IsString,
  IsOptional,
  IsEnum,
  IsInt,
  IsPhoneNumber,
  Min,
  Max,
  IsArray,
  IsDateString,
  IsNumber,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { MartialArt, GenderType, RefereeLevel } from '@prisma/client';

// ============== COMPETITOR PROFILE COMPLETION ==============
export class CreateCompetitorProfileDto {
  @ApiProperty({
    description: 'Competitor gender',
    enum: GenderType,
    example: 'MALE',
  })
  @IsEnum(GenderType)
  @IsNotEmpty()
  gender: GenderType;

  @ApiProperty({
    description: 'Date of birth (ISO 8601 format)',
    example: '2000-01-15',
    required: false,
  })
  @IsOptional()
  @IsDateString()
  dateOfBirth?: string;

  @ApiProperty({
    description: 'Nationality',
    example: 'Indian',
    required: false,
  })
  @IsOptional()
  @IsString()
  nationality?: string;

  @ApiProperty({
    description: 'Country',
    example: 'India',
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'State/Province',
    example: 'Maharashtra',
    required: false,
  })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({
    description: 'City',
    example: 'Mumbai',
    required: false,
  })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({
    description: 'Height in cm',
    example: 175,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(50)
  @Max(300)
  height?: number;

  @ApiProperty({
    description: 'Weight in kg',
    example: 75,
    required: false,
  })
  @IsOptional()
  @IsNumber()
  @Min(20)
  @Max(300)
  weight?: number;

  @ApiProperty({
    description: 'Blood type',
    example: 'O+',
    required: false,
  })
  @IsOptional()
  @IsString()
  bloodType?: string;

  @ApiProperty({
    description: 'Emergency contact name',
    example: 'Jane Doe',
    required: false,
  })
  @IsOptional()
  @IsString()
  emergencyContact?: string;

  @ApiProperty({
    description: 'Emergency contact phone',
    example: '+1234567890',
    required: false,
  })
  @IsOptional()
  @IsPhoneNumber()
  emergencyPhone?: string;

  @ApiProperty({
    description: 'Primary martial art(s)',
    enum: MartialArt,
    isArray: true,
    example: ['JUDO'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  martialArts?: MartialArt[];

  @ApiProperty({
    description: 'Skill level',
    enum: ['BEGINNER', 'INTERMEDIATE', 'ADVANCED', 'PROFESSIONAL'],
    example: 'INTERMEDIATE',
    required: false,
  })
  @IsOptional()
  @IsString()
  skillLevel?: string;

  @ApiProperty({
    description: 'Is independent competitor',
    example: true,
    required: false,
  })
  @IsOptional()
  isIndependent?: boolean;

  @ApiProperty({
    description: 'Club ID if part of a club',
    example: 'clm123abc',
    required: false,
  })
  @IsOptional()
  @IsString()
  clubId?: string;

  @ApiProperty({
    description: 'Coach ID if has a coach',
    example: 'clm123def',
    required: false,
  })
  @IsOptional()
  @IsString()
  coachId?: string;
}

// ============== COACH PROFILE COMPLETION ==============
export class CreateCoachProfileDto {
  @ApiProperty({
    description: 'Coach biography',
    example: 'Experienced judo coach with 10 years of training',
    required: false,
  })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({
    description: 'Years of experience',
    example: 10,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @ApiProperty({
    description: 'Martial art specializations',
    enum: MartialArt,
    isArray: true,
    example: ['JUDO', 'KARATE'],
    required: false,
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  specializations?: MartialArt[];

  @ApiProperty({
    description: 'Certifications (JSON stringified)',
    example: '["IJF_Level_1", "Advanced_Sports_Medicine"]',
    required: false,
  })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({
    description: 'Belt ranks per martial art (JSON)',
    example: '{"JUDO": "BLACK", "KARATE": "BROWN"}',
    required: false,
  })
  @IsOptional()
  @IsString()
  beltRanks?: string;

  @ApiProperty({
    description: 'Bank account number',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({
    description: 'Bank code/IFSC',
    example: 'HDFC0001234',
    required: false,
  })
  @IsOptional()
  @IsString()
  bankCode?: string;

  @ApiProperty({
    description: 'Tax ID',
    example: '12ABCDE1234F1Z5',
    required: false,
  })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({
    description: 'Club ID if affiliated',
    example: 'clm123abc',
    required: false,
  })
  @IsOptional()
  @IsString()
  clubId?: string;
}

// ============== REFEREE PROFILE COMPLETION ==============
export class CreateRefereeProfileDto {
  @ApiProperty({
    description: 'License number',
    example: 'REF-2024-001',
  })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({
    description: 'Martial arts they can referee',
    enum: MartialArt,
    isArray: true,
    example: ['JUDO'],
  })
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  @IsNotEmpty()
  martialArts: MartialArt[];

  @ApiProperty({
    description: 'Years of experience',
    example: 5,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @ApiProperty({
    description: 'Certifications (JSON stringified)',
    example: '["IJRF_Level_2", "Sports_Ethics"]',
    required: false,
  })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({
    description: 'Referee level',
    enum: RefereeLevel,
    example: 'REGIONAL',
    required: false,
  })
  @IsOptional()
  @IsEnum(RefereeLevel)
  level?: RefereeLevel;

  @ApiProperty({
    description: 'Assigned region',
    example: 'Maharashtra',
    required: false,
  })
  @IsOptional()
  @IsString()
  assignedRegion?: string;

  @ApiProperty({
    description: 'Country',
    example: 'India',
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Bank account number',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({
    description: 'Bank code/IFSC',
    example: 'HDFC0001234',
    required: false,
  })
  @IsOptional()
  @IsString()
  bankCode?: string;

  @ApiProperty({
    description: 'Tax ID',
    example: '12ABCDE1234F1Z5',
    required: false,
  })
  @IsOptional()
  @IsString()
  taxId?: string;
}

// ============== HEAD REFEREE PROFILE COMPLETION ==============
export class CreateHeadRefereeProfileDto {
  @ApiProperty({
    description: 'License number',
    example: 'HEAD-REF-2024-001',
  })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({
    description: 'Martial arts they supervise',
    enum: MartialArt,
    isArray: true,
    example: ['JUDO', 'KARATE'],
  })
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  @IsNotEmpty()
  martialArts: MartialArt[];

  @ApiProperty({
    description: 'Years of experience',
    example: 15,
    required: false,
  })
  @IsOptional()
  @IsInt()
  @Min(0)
  yearsExperience?: number;

  @ApiProperty({
    description: 'Certifications (JSON stringified)',
    example: '["IJRF_Master_Level", "International_Sports_Law"]',
    required: false,
  })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({
    description: 'Assigned region',
    example: 'North India',
    required: false,
  })
  @IsOptional()
  @IsString()
  assignedRegion?: string;

  @ApiProperty({
    description: 'Country',
    example: 'India',
    required: false,
  })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({
    description: 'Bank account number',
    example: '1234567890',
    required: false,
  })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({
    description: 'Bank code/IFSC',
    example: 'HDFC0001234',
    required: false,
  })
  @IsOptional()
  @IsString()
  bankCode?: string;

  @ApiProperty({
    description: 'Tax ID',
    example: '12ABCDE1234F1Z5',
    required: false,
  })
  @IsOptional()
  @IsString()
  taxId?: string;
}

// ============== ORGANIZER PROFILE COMPLETION ==============
export class CreateOrganizerProfileDto {
  // Organizers don't have role-specific profile at registration
  // They create club information separately
}
