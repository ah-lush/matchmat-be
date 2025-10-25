import {
  Injectable,
  BadRequestException,
  NotFoundException,
  ConflictException,
  ForbiddenException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { UserQueryDto } from './dto/user-query.dto';
import { SimpleQueryDto } from './dto/simple-query.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { UserStatusDto } from './dto/user-status.dto';
import { Role } from '@prisma/client';
import { ApiFeatures, FilterBuilder } from '../common/utils/api-features';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  // ============== USER CRUD OPERATIONS ==============
  async getUsersWithFilters(query: SimpleQueryDto) {
    try {
      const apiFeatures = new ApiFeatures(query)
        .filter([
          FilterBuilder.enum('role', ['SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR']),
          FilterBuilder.boolean('isActive'),
          FilterBuilder.boolean('isVerified'),
          FilterBuilder.string('country'),
        ])
        .search(['email', 'username', 'firstName', 'lastName'])
        .sort('createdAt')
        .selectFields(['id', 'email', 'username', 'firstName', 'lastName', 'phoneNumber', 'profileImage', 'role', 'isActive', 'isVerified', 'createdAt', 'updatedAt'])
        .paginate();

      const builtQuery = apiFeatures.build();

      const total = await this.prisma.user.count({ where: builtQuery.where });

      const users = await this.prisma.user.findMany({
        where: builtQuery.where,
        select: builtQuery.select || {
          id: true,
          email: true,
          username: true,
          firstName: true,
          lastName: true,
          phoneNumber: true,
          profileImage: true,
          role: true,
          isActive: true,
          isVerified: true,
          createdAt: true,
          updatedAt: true,
        },
        orderBy: builtQuery.orderBy,
        skip: builtQuery.skip,
        take: builtQuery.take,
      });

      return {
        data: users,
        ...apiFeatures.getPaginationMeta(total),
      };
    } catch (error) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }
      throw error;
    }
  }


  async getAllUsers(query: UserQueryDto) {
    const {
      role,
      isActive,
      isVerified,
      country,
      search,
      skip = 0,
      limit = 10,
      sortBy = 'createdAt',
      sortOrder = 'desc',
    } = query;

    const whereConditions: any = {};

    if (role) {
      whereConditions.role = role;
    }

    if (isActive !== undefined) {
      whereConditions.isActive = isActive;
    }

    if (isVerified !== undefined) {
      whereConditions.isVerified = isVerified;
    }

    if (search) {
      whereConditions.OR = [
        { email: { contains: search, mode: 'insensitive' } },
        { username: { contains: search, mode: 'insensitive' } },
        { firstName: { contains: search, mode: 'insensitive' } },
        { lastName: { contains: search, mode: 'insensitive' } },
      ];
    }

    const orderBy: any = {};
    orderBy[sortBy] = sortOrder;

    const total = await this.prisma.user.count({ where: whereConditions });

    const users = await this.prisma.user.findMany({
      where: whereConditions,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        profileImage: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
      skip,
      take: limit,
      orderBy,
    });

    return {
      data: users,
      total,
      skip,
      limit,
      hasMore: skip + limit < total,
    };
  }


  async getUserById(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        profileImage: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return user;
  }


  async getUserWithProfile(userId: string) {
    const user = await this.getUserById(userId);

    let profile: any = null;

    switch (user.role) {
      case 'COMPETITOR':
        profile = await this.prisma.competitorProfile.findUnique({
          where: { userId },
        });
        break;
      case 'COACH':
        profile = await this.prisma.coachProfile.findUnique({
          where: { userId },
        });
        break;
      case 'REFEREE':
        profile = await this.prisma.refereeProfile.findUnique({
          where: { userId },
        });
        break;
      case 'HEAD_REFEREE':
        profile = await this.prisma.headRefereeProfile.findUnique({
          where: { userId },
        });
        break;
    }

    return { user, profile };
  }


  async updateUser(userId: string, updateUserDto: UpdateUserDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: updateUserDto,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        phoneNumber: true,
        profileImage: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }


  async deleteUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: false },
    });

    return { message: `User ${userId} has been deleted (deactivated)` };
  }


  async toggleUserStatus(userId: string, statusDto: UserStatusDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { isActive: statusDto.isActive },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
      },
    });

    return {
      user: updatedUser,
      reason: statusDto.reason,
      changedAt: new Date(),
    };
  }

  // ============== ROLE-SPECIFIC PROFILE MANAGEMENT ==============

  async updateUserProfile(userId: string, updateProfileDto: UpdateProfileDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const { role, data } = updateProfileDto;

    switch (role) {
      case 'COMPETITOR':
        return await this.updateCompetitorProfile(userId, data);
      case 'COACH':
        return await this.updateCoachProfile(userId, data);
      case 'REFEREE':
        return await this.updateRefereeProfile(userId, data);
      case 'HEAD_REFEREE':
        return await this.updateHeadRefereeProfile(userId, data);
      default:
        throw new BadRequestException('Invalid role');
    }
  }

  private async updateCompetitorProfile(userId: string, data: any) {
    const existingProfile = await this.prisma.competitorProfile.findUnique({
      where: { userId },
    });

    if (!existingProfile) {
      throw new NotFoundException('Competitor profile not found');
    }

    return await this.prisma.competitorProfile.update({
      where: { userId },
      data: {
        ...data,
        profileComplete: true,
      },
    });
  }

  private async updateCoachProfile(userId: string, data: any) {
    const existingProfile = await this.prisma.coachProfile.findUnique({
      where: { userId },
    });

    if (!existingProfile) {
      throw new NotFoundException('Coach profile not found');
    }

    return await this.prisma.coachProfile.update({
      where: { userId },
      data: {
        ...data,
        profileComplete: true,
      },
    });
  }

  private async updateRefereeProfile(userId: string, data: any) {
    if (data.licenseNumber) {
      const existingLicense = await this.prisma.refereeProfile.findFirst({
        where: {
          licenseNumber: data.licenseNumber,
          userId: { not: userId },
        },
      });

      if (existingLicense) {
        throw new ConflictException('License number already exists');
      }
    }

    const existingProfile = await this.prisma.refereeProfile.findUnique({
      where: { userId },
    });

    if (!existingProfile) {
      throw new NotFoundException('Referee profile not found');
    }

    return await this.prisma.refereeProfile.update({
      where: { userId },
      data: {
        ...data,
        profileComplete: true,
      },
    });
  }

  private async updateHeadRefereeProfile(userId: string, data: any) {
    if (data.licenseNumber) {
      const existingLicense = await this.prisma.headRefereeProfile.findFirst({
        where: {
          licenseNumber: data.licenseNumber,
          userId: { not: userId },
        },
      });

      if (existingLicense) {
        throw new ConflictException('License number already exists');
      }
    }

    const existingProfile = await this.prisma.headRefereeProfile.findUnique({
      where: { userId },
    });

    if (!existingProfile) {
      throw new NotFoundException('Head referee profile not found');
    }

    return await this.prisma.headRefereeProfile.update({
      where: { userId },
      data: {
        ...data,
        profileComplete: true,
      },
    });
  }

  // ============== ADMIN OPERATIONS ==============

  async getUsersByRole(role: Role, skip = 0, limit = 10) {
    const total = await this.prisma.user.count({ where: { role } });

    const users = await this.prisma.user.findMany({
      where: { role },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: users,
      total,
      skip,
      limit,
      hasMore: skip + limit < total,
    };
  }

  async changeUserRole(userId: string, changeRoleDto: ChangeRoleDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role: changeRoleDto.role },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  async verifyUser(userId: string) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    const verifiedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { isVerified: true },
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isVerified: true,
      },
    });

    return verifiedUser;
  }
  
  async searchUsers(
    email?: string,
    username?: string,
    role?: Role,
    isActive?: boolean,
    skip = 0,
    limit = 10,
  ) {
    const whereConditions: any = {};

    if (email) whereConditions.email = { contains: email, mode: 'insensitive' };
    if (username) whereConditions.username = { contains: username, mode: 'insensitive' };
    if (role) whereConditions.role = role;
    if (isActive !== undefined) whereConditions.isActive = isActive;

    const total = await this.prisma.user.count({ where: whereConditions });

    const users = await this.prisma.user.findMany({
      where: whereConditions,
      select: {
        id: true,
        email: true,
        username: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        isVerified: true,
        createdAt: true,
      },
      skip,
      take: limit,
      orderBy: { createdAt: 'desc' },
    });

    return {
      data: users,
      total,
      skip,
      limit,
      hasMore: skip + limit < total,
    };
  }
}
