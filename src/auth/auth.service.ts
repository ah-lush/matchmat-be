import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtTokenService, TokenPair } from './jwt.service';
import * as bcrypt from 'bcrypt';
import type { User, Role } from '@prisma/client';
import {
  CreateCompetitorProfileDto,
  CreateCoachProfileDto,
  CreateRefereeProfileDto,
  CreateHeadRefereeProfileDto,
} from './dto/role-profile.dto';
import { RegisterDto, LoginDto } from './dto/auth.dto';

export interface AuthResponse {
  user: Omit<User, 'password'>;
  tokens: TokenPair;
}

@Injectable()
export class AuthService {
  constructor(
    private prisma: PrismaService,
    private jwtTokenService: JwtTokenService,
  ) {}

  async register(registerDto: RegisterDto): Promise<AuthResponse> {
    const { email, username, password, firstName, lastName, role } = registerDto;

    const existingUser = await this.prisma.user.findFirst({
      where: {
        OR: [{ email }, { username }],
      },
    });

    if (existingUser) {
      throw new ConflictException(
        'User with this email or username already exists',
      );
    }

    const saltRounds = 12;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    const user = await this.prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
        firstName,
        lastName,
        role: role as Role,
      },
    });

    const tokens = await this.jwtTokenService.generateTokenPair({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    await this.storeRefreshToken(user.id, tokens.refreshToken);

    const { password: _password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      tokens,
    };
  }

  async login(loginDto: LoginDto): Promise<AuthResponse> {
    const { email, password } = loginDto;

    const user = await this.prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      throw new UnauthorizedException('Invalid credentials');
    }

    if (!user.isActive) {
      throw new UnauthorizedException('Account is disabled');
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);

    if (!isPasswordValid) {
      throw new UnauthorizedException('Invalid credentials');
    }

    const tokens = await this.jwtTokenService.generateTokenPair({
      sub: user.id,
      email: user.email,
      username: user.username,
      role: user.role,
    });

    await this.storeRefreshToken(user.id, tokens.refreshToken);

    const { password: _password, ...userWithoutPassword } = user;

    return {
      user: userWithoutPassword,
      tokens,
    };
  }

  async refreshTokens(refreshToken: string): Promise<TokenPair> {
    try {
      await this.jwtTokenService.verifyRefreshToken(refreshToken);

      const storedToken = await this.prisma.refreshToken.findUnique({
        where: { token: refreshToken },
        include: { user: true },
      });

      if (!storedToken || storedToken.expiresAt < new Date()) {
        throw new UnauthorizedException('Invalid or expired refresh token');
      }

      if (!storedToken.user.isActive) {
        throw new UnauthorizedException('Account is disabled');
      }

      const tokens = await this.jwtTokenService.generateTokenPair({
        sub: storedToken.user.id,
        email: storedToken.user.email,
        username: storedToken.user.username,
        role: storedToken.user.role,
      });

      await this.prisma.refreshToken.delete({
        where: { token: refreshToken },
      });

      await this.storeRefreshToken(storedToken.user.id, tokens.refreshToken);

      return tokens;
    } catch (error) {
      throw new UnauthorizedException('Invalid refresh token');
    }
  }

  async logout(refreshToken: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { token: refreshToken },
    });
  }

  async logoutAll(userId: string): Promise<void> {
    await this.prisma.refreshToken.deleteMany({
      where: { userId },
    });
  }

  async getUserById(id: string): Promise<Omit<User, 'password'> | null> {
    const user = await this.prisma.user.findUnique({
      where: { id },
    });

    if (!user) {
      return null;
    }

    const { password, ...userWithoutPassword } = user;
    return userWithoutPassword;
  }

  async updateUserRole(
    userId: string,
    role: Role,
  ): Promise<Omit<User, 'password'>> {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { role },
    });

    const { password, ...userWithoutPassword } = updatedUser;
    return userWithoutPassword;
  }

  private async storeRefreshToken(
    userId: string,
    token: string,
  ): Promise<void> {
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    await this.prisma.refreshToken.create({
      data: {
        token,
        userId,
        expiresAt,
      },
    });
  }

  async cleanupExpiredTokens(): Promise<void> {
    try {
      await this.prisma.refreshToken.deleteMany({
        where: {
          expiresAt: {
            lt: new Date(),
          },
        },
      });
    } catch (_error) {
    }
  }

  // ============== ROLE-SPECIFIC PROFILE CREATION ==============

  /**
   * Create competitor profile after registration
   */
  async createCompetitorProfile(
    userId: string,
    profileData: CreateCompetitorProfileDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'COMPETITOR') {
      throw new BadRequestException(
        'User role must be COMPETITOR to create competitor profile',
      );
    }

    const registrationNumber = `COMP-${Date.now()}`;

    const competitorProfile = await this.prisma.competitorProfile.create({
      data: {
        userId,
        registrationNumber,
        gender: profileData.gender,
        dateOfBirth: profileData.dateOfBirth
          ? new Date(profileData.dateOfBirth)
          : undefined,
        nationality: profileData.nationality,
        country: profileData.country,
        state: profileData.state,
        city: profileData.city,
        height: profileData.height,
        weight: profileData.weight,
        bloodType: profileData.bloodType,
        emergencyContact: profileData.emergencyContact,
        emergencyPhone: profileData.emergencyPhone,
        martialArts: profileData.martialArts || [],
        skillLevel: profileData.skillLevel,
        isIndependent: profileData.isIndependent ?? true,
        clubId: profileData.clubId,
        coachId: profileData.coachId,
        profileComplete: true,
      },
    });

    return competitorProfile;
  }

  /**
   * Create coach profile after registration
   */
  async createCoachProfile(userId: string, profileData: CreateCoachProfileDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'COACH') {
      throw new BadRequestException(
        'User role must be COACH to create coach profile',
      );
    }

    const coachProfile = await this.prisma.coachProfile.create({
      data: {
        userId,
        bio: profileData.bio,
        yearsExperience: profileData.yearsExperience || 0,
        specializations: profileData.specializations || [],
        certifications: profileData.certifications,
        beltRanks: profileData.beltRanks,
        bankAccountNumber: profileData.bankAccountNumber,
        bankCode: profileData.bankCode,
        taxId: profileData.taxId,
        clubId: profileData.clubId,
        profileComplete: true,
      },
    });

    return coachProfile;
  }

  /**
   * Create referee profile after registration
   */
  async createRefereeProfile(
    userId: string,
    profileData: CreateRefereeProfileDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'REFEREE') {
      throw new BadRequestException(
        'User role must be REFEREE to create referee profile',
      );
    }

    // Check if license number already exists
    const existingLicense = await this.prisma.refereeProfile.findUnique({
      where: { licenseNumber: profileData.licenseNumber },
    });

    if (existingLicense) {
      throw new ConflictException('License number already exists');
    }

    const refereeProfile = await this.prisma.refereeProfile.create({
      data: {
        userId,
        licenseNumber: profileData.licenseNumber,
        martialArts: profileData.martialArts,
        yearsExperience: profileData.yearsExperience || 0,
        certifications: profileData.certifications,
        level: profileData.level || 'REGIONAL',
        assignedRegion: profileData.assignedRegion,
        country: profileData.country,
        bankAccountNumber: profileData.bankAccountNumber,
        bankCode: profileData.bankCode,
        taxId: profileData.taxId,
        profileComplete: true,
      },
    });

    return refereeProfile;
  }

  /**
   * Create head referee profile after registration
   */
  async createHeadRefereeProfile(
    userId: string,
    profileData: CreateHeadRefereeProfileDto,
  ) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    if (user.role !== 'HEAD_REFEREE') {
      throw new BadRequestException(
        'User role must be HEAD_REFEREE to create head referee profile',
      );
    }

    // Check if license number already exists
    const existingLicense = await this.prisma.headRefereeProfile.findUnique({
      where: { licenseNumber: profileData.licenseNumber },
    });

    if (existingLicense) {
      throw new ConflictException('License number already exists');
    }

    const headRefereeProfile =
      await this.prisma.headRefereeProfile.create({
        data: {
          userId,
          licenseNumber: profileData.licenseNumber,
          martialArts: profileData.martialArts,
          yearsExperience: profileData.yearsExperience || 0,
          certifications: profileData.certifications,
          assignedRegion: profileData.assignedRegion,
          country: profileData.country,
          bankAccountNumber: profileData.bankAccountNumber,
          bankCode: profileData.bankCode,
          taxId: profileData.taxId,
          profileComplete: true,
        },
      });

    return headRefereeProfile;
  }
}
