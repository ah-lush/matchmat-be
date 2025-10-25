import { IsEnum, IsNotEmpty } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { Role } from '@prisma/client';

export class ChangeRoleDto {
  @ApiProperty({
    description: 'New role to assign to the user',
    enum: ['SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'],
    example: 'COACH',
  })
  @IsEnum(['SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'], {
    message: 'Role must be one of: SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR',
  })
  @IsNotEmpty()
  role: Role;
}
