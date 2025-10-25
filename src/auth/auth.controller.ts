import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get,
  UseGuards,
  UnauthorizedException,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
} from '@nestjs/swagger';
import { AuthService } from './auth.service';
import { RegisterDto, LoginDto, RefreshTokenDto, SelectRoleDto } from './dto/auth.dto';
import {
  AuthResponseDto,
  TokenPairDto,
  UserResponseDto,
  ErrorResponseDto,
} from './dto/auth-response.dto';
import {
  CreateCompetitorProfileDto,
  CreateCoachProfileDto,
  CreateRefereeProfileDto,
  CreateHeadRefereeProfileDto,
} from './dto/role-profile.dto';
import { JwtAuthGuard } from './guards/jwt-auth.guard';
import { RolesGuard } from './guards/roles.guard';
import { Roles } from './decorators/roles.decorator';
import { GetUser } from './decorators/user.decorator';
import { Role } from '@prisma/client';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private authService: AuthService) {}

  @Post('register')
  @ApiOperation({
    summary: 'Register new user with role',
    description:
      'Create a new user account with email, username, password, and role. User must select one of: COACH, REFEREE, HEAD_REFEREE, ORGANIZER, or COMPETITOR. SUPERADMIN role cannot be assigned during registration. Returns user info and JWT tokens.',
  })
  @ApiResponse({
    status: 201,
    description: 'User successfully registered',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 409,
    description: 'Email or username already exists',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Validation failed or invalid role',
    type: ErrorResponseDto,
  })
  @ApiBody({ type: RegisterDto })
  async register(@Body() registerDto: RegisterDto) {
    return await this.authService.register(registerDto);
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'User login',
    description:
      'Authenticate user with email and password. Returns user info and JWT tokens.',
  })
  @ApiResponse({
    status: 200,
    description: 'User successfully authenticated',
    type: AuthResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid credentials or account disabled',
    type: ErrorResponseDto,
  })
  @ApiBody({ type: LoginDto })
  async login(@Body() loginDto: LoginDto) {
    return await this.authService.login(loginDto);
  }

  @Post('refresh')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Refresh access token',
    description:
      'Generate new access and refresh tokens using a valid refresh token.',
  })
  @ApiResponse({
    status: 200,
    description: 'Tokens successfully refreshed',
    type: TokenPairDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or expired refresh token',
    type: ErrorResponseDto,
  })
  @ApiBody({ type: RefreshTokenDto })
  async refresh(@Body() refreshTokenDto: RefreshTokenDto) {
    return await this.authService.refreshTokens(refreshTokenDto.refreshToken);
  }

  @Post('logout')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Logout user',
    description:
      'Invalidate a specific refresh token to logout from a single device.',
  })
  @ApiResponse({
    status: 204,
    description: 'Successfully logged out',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  @ApiBody({ type: RefreshTokenDto })
  async logout(@Body() refreshTokenDto: RefreshTokenDto) {
    await this.authService.logout(refreshTokenDto.refreshToken);
  }

  @Post('logout-all')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard)
  @Roles("SUPERADMIN")
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Logout from all devices',
    description: 'Invalidate all refresh tokens for the authenticated user.',
  })
  @ApiResponse({
    status: 204,
    description: 'Successfully logged out from all devices',
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  async logoutAll(@GetUser('id') userId: string) {
    await this.authService.logoutAll(userId);
  }

  @Get('me')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get current user profile',
    description: "Retrieve the authenticated user's profile information.",
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  async getProfile(@GetUser('id') userId: string) {
    const user = await this.authService.getUserById(userId);
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }



  @Post('role/select')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Admin: Change user role',
    description:
      'SUPERADMIN only: Change a user role after registration. Useful for role corrections or admin overrides. Available roles: COMPETITOR, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, SUPERADMIN',
  })
  @ApiBody({ type: SelectRoleDto })
  @ApiResponse({
    status: 200,
    description: 'User role changed successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid request body or user not found',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only SUPERADMIN can access this endpoint',
    type: ErrorResponseDto,
  })
  async selectRole(
    @Body() selectRoleDto: SelectRoleDto,
  ) {
    return await this.authService.updateUserRole(selectRoleDto.userId, selectRoleDto.role);
  }

  @Post('profile/competitor')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.COMPETITOR)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Create competitor profile',
    description:
      'Complete competitor profile with personal and physical details. Must be a COMPETITOR role user.',
  })
  @ApiBody({ type: CreateCompetitorProfileDto })
  @ApiResponse({
    status: 201,
    description: 'Competitor profile created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data or user is not a competitor',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  async createCompetitorProfile(
    @GetUser('id') userId: string,
    @Body() profileDto: CreateCompetitorProfileDto,
  ) {
    return await this.authService.createCompetitorProfile(userId, profileDto);
  }

  @Post('profile/coach')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.COACH)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Create coach profile',
    description:
      'Complete coach profile with specializations and certifications. Must be a COACH role user.',
  })
  @ApiBody({ type: CreateCoachProfileDto })
  @ApiResponse({
    status: 201,
    description: 'Coach profile created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data or user is not a coach',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  async createCoachProfile(
    @GetUser('id') userId: string,
    @Body() profileDto: CreateCoachProfileDto,
  ) {
    return await this.authService.createCoachProfile(userId, profileDto);
  }

  @Post('profile/referee')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.REFEREE)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Create referee profile',
    description:
      'Complete referee profile with license and qualifications. Must be a REFEREE role user.',
  })
  @ApiBody({ type: CreateRefereeProfileDto })
  @ApiResponse({
    status: 201,
    description: 'Referee profile created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data or user is not a referee',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  async createRefereeProfile(
    @GetUser('id') userId: string,
    @Body() profileDto: CreateRefereeProfileDto,
  ) {
    return await this.authService.createRefereeProfile(userId, profileDto);
  }

  @Post('profile/head-referee')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.HEAD_REFEREE)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Create head referee profile',
    description:
      'Complete head referee profile with license and qualifications. Must be a HEAD_REFEREE role user.',
  })
  @ApiBody({ type: CreateHeadRefereeProfileDto })
  @ApiResponse({
    status: 201,
    description: 'Head referee profile created successfully',
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid data or user is not a head referee',
    type: ErrorResponseDto,
  })
  @ApiResponse({
    status: 401,
    description: 'Invalid or missing access token',
    type: ErrorResponseDto,
  })
  async createHeadRefereeProfile(
    @GetUser('id') userId: string,
    @Body() profileDto: CreateHeadRefereeProfileDto,
  ) {
    return await this.authService.createHeadRefereeProfile(userId, profileDto);
  }
}
