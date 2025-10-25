import {
  IsEnum,
  IsNotEmpty,
  ValidateNested,
  IsString,
  IsOptional,
  IsNumber,
  IsArray,
  IsDate,
} from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role, MartialArt, GenderType, BeltRank, RefereeLevel, CompetitorStatus } from '@prisma/client';
import { Type } from 'class-transformer';

// Competitor Profile Data
export class CompetitorProfileDataDto {
  @ApiProperty({ enum: GenderType, example: 'MALE' })
  @IsEnum(GenderType)
  @IsNotEmpty()
  gender: GenderType;

  @ApiProperty({ type: Date, required: false, example: '1990-01-15' })
  @IsOptional()
  @IsDate()
  @Type(() => Date)
  dateOfBirth?: Date;

  @ApiProperty({ type: String, required: false, example: 'Canadian' })
  @IsOptional()
  @IsString()
  nationality?: string;

  @ApiProperty({ type: String, required: false, example: 'Canada' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ type: String, required: false, example: 'Ontario' })
  @IsOptional()
  @IsString()
  state?: string;

  @ApiProperty({ type: String, required: false, example: 'Toronto' })
  @IsOptional()
  @IsString()
  city?: string;

  @ApiProperty({ type: Number, required: false, example: 180 })
  @IsOptional()
  @IsNumber()
  height?: number;

  @ApiProperty({ type: Number, required: false, example: 75 })
  @IsOptional()
  @IsNumber()
  weight?: number;

  @ApiProperty({ type: String, required: false, example: 'O+' })
  @IsOptional()
  @IsString()
  bloodType?: string;

  @ApiProperty({ type: String, required: false, example: 'John Smith' })
  @IsOptional()
  @IsString()
  emergencyContact?: string;

  @ApiProperty({ type: String, required: false, example: '+1-613-555-0100' })
  @IsOptional()
  @IsString()
  emergencyPhone?: string;

  @ApiProperty({
    type: [String],
    enum: ['JUDO', 'KARATE', 'TAEKWONDO'],
    required: false,
    example: ['JUDO', 'KARATE'],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  martialArts?: MartialArt[];

  @ApiProperty({ type: String, required: false, example: 'BLUE' })
  @IsOptional()
  @IsEnum(BeltRank)
  beltRank?: BeltRank;

  @ApiProperty({ type: String, required: false, example: 'Advanced' })
  @IsOptional()
  @IsString()
  skillLevel?: string;

  @ApiProperty({ type: String, required: false, example: '1st place in nationals' })
  @IsOptional()
  @IsString()
  achievements?: string;

  @ApiProperty({ type: String, required: false, example: 'REG-001' })
  @IsOptional()
  @IsString()
  registrationNumber?: string;

  @ApiProperty({ enum: CompetitorStatus, required: false, example: 'ACTIVE' })
  @IsOptional()
  @IsEnum(CompetitorStatus)
  status?: CompetitorStatus;

  @ApiProperty({ type: Boolean, required: false, example: false })
  @IsOptional()
  isIndependent?: boolean;

  @ApiProperty({ type: String, required: false, example: 'club-id-123' })
  @IsOptional()
  @IsString()
  clubId?: string;

  @ApiProperty({ type: String, required: false, example: 'coach-id-456' })
  @IsOptional()
  @IsString()
  coachId?: string;
}

// Coach Profile Data
export class CoachProfileDataDto {
  @ApiProperty({ type: String, required: false, example: 'Expert coach with 15 years experience' })
  @IsOptional()
  @IsString()
  bio?: string;

  @ApiProperty({ type: Number, required: false, example: 15 })
  @IsOptional()
  @IsNumber()
  yearsExperience?: number;

  @ApiProperty({
    type: [String],
    enum: ['JUDO', 'KARATE', 'TAEKWONDO'],
    required: false,
    example: ['JUDO'],
  })
  @IsOptional()
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  specializations?: MartialArt[];

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({ type: String, required: false, example: 'BLACK' })
  @IsOptional()
  @IsEnum(BeltRank)
  beltRank?: BeltRank;

  @ApiProperty({ type: String, required: false, example: '1234567890' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({ type: String, required: false, example: 'BANK001' })
  @IsOptional()
  @IsString()
  bankCode?: string;

  @ApiProperty({ type: String, required: false, example: 'TAX123456' })
  @IsOptional()
  @IsString()
  taxId?: string;

  @ApiProperty({ type: String, required: false, example: 'club-id-123' })
  @IsOptional()
  @IsString()
  clubId?: string;
}

// Referee Profile Data
export class RefereeProfileDataDto {
  @ApiProperty({ type: String, example: 'REF-001' })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({
    type: [String],
    enum: ['JUDO', 'KARATE', 'TAEKWONDO'],
    example: ['JUDO'],
  })
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  @IsNotEmpty()
  martialArts: MartialArt[];

  @ApiProperty({ type: Number, required: false, example: 10 })
  @IsOptional()
  @IsNumber()
  yearsExperience?: number;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({ enum: RefereeLevel, example: 'NATIONAL' })
  @IsEnum(RefereeLevel)
  @IsNotEmpty()
  level: RefereeLevel;

  @ApiProperty({ type: String, required: false, example: 'Ontario' })
  @IsOptional()
  @IsString()
  assignedRegion?: string;

  @ApiProperty({ type: String, required: false, example: 'Canada' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ type: String, required: false, example: '1234567890' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({ type: String, required: false, example: 'BANK001' })
  @IsOptional()
  @IsString()
  bankCode?: string;

  @ApiProperty({ type: String, required: false, example: 'TAX123456' })
  @IsOptional()
  @IsString()
  taxId?: string;
}

// Head Referee Profile Data
export class HeadRefereeProfileDataDto {
  @ApiProperty({ type: String, example: 'HEAD-REF-001' })
  @IsString()
  @IsNotEmpty()
  licenseNumber: string;

  @ApiProperty({
    type: [String],
    enum: ['JUDO', 'KARATE', 'TAEKWONDO'],
    example: ['JUDO'],
  })
  @IsArray()
  @IsEnum(MartialArt, { each: true })
  @IsNotEmpty()
  martialArts: MartialArt[];

  @ApiProperty({ type: Number, required: false, example: 15 })
  @IsOptional()
  @IsNumber()
  yearsExperience?: number;

  @ApiProperty({ type: String, required: false })
  @IsOptional()
  @IsString()
  certifications?: string;

  @ApiProperty({ type: String, required: false, example: 'Ontario' })
  @IsOptional()
  @IsString()
  assignedRegion?: string;

  @ApiProperty({ type: String, required: false, example: 'Canada' })
  @IsOptional()
  @IsString()
  country?: string;

  @ApiProperty({ type: String, required: false, example: '1234567890' })
  @IsOptional()
  @IsString()
  bankAccountNumber?: string;

  @ApiProperty({ type: String, required: false, example: 'BANK001' })
  @IsOptional()
  @IsString()
  bankCode?: string;

  @ApiProperty({ type: String, required: false, example: 'TAX123456' })
  @IsOptional()
  @IsString()
  taxId?: string;
}

// Main Update Profile DTO
export class UpdateProfileDto {
  @ApiProperty({
    description: 'User role to update',
    enum: ['COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'],
    example: 'COMPETITOR',
  })
  @IsEnum(['COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'])
  @IsNotEmpty()
  role: Role;

  @ApiProperty({
    description: 'Role-specific profile data',
    oneOf: [
      { $ref: '#/components/schemas/CompetitorProfileDataDto' },
      { $ref: '#/components/schemas/CoachProfileDataDto' },
      { $ref: '#/components/schemas/RefereeProfileDataDto' },
      { $ref: '#/components/schemas/HeadRefereeProfileDataDto' },
    ],
  })
  @ValidateNested()
  data:
    | CompetitorProfileDataDto
    | CoachProfileDataDto
    | RefereeProfileDataDto
    | HeadRefereeProfileDataDto;
}
