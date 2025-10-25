import {
  Controller,
  Get,
  Post,
  Put,
  Delete,
  Patch,
  Param,
  Body,
  Query,
  UseGuards,
  HttpCode,
  HttpStatus,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBearerAuth,
  ApiBody,
  ApiQuery,
} from '@nestjs/swagger';
import { UsersService } from './users.service';
import { UpdateUserDto } from './dto/update-user.dto';
import { SimpleQueryDto } from './dto/simple-query.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';
import { ChangeRoleDto } from './dto/change-role.dto';
import { UserStatusDto } from './dto/user-status.dto';
import { UserResponseDto, PaginatedUsersResponseDto } from './dto/user-response.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { Role } from '@prisma/client';

@ApiTags('User Management')
@Controller('users')
export class UsersController {
  constructor(private usersService: UsersService) {}

  // ============== CORE USER ENDPOINTS ==============

  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'List all users (Advanced Filtering)',
    description: 'Get paginated list of all users with advanced filtering, searching, sorting, and field selection. SUPERADMIN only. All filter parameters are optional.',
  })
  @ApiQuery({ name: 'role', required: false, type: String, description: 'Filter by role (SUPERADMIN, COACH, REFEREE, HEAD_REFEREE, ORGANIZER, COMPETITOR)' })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean, description: 'Filter by active status' })
  @ApiQuery({ name: 'isVerified', required: false, type: Boolean, description: 'Filter by verification status' })
  @ApiQuery({ name: 'country', required: false, type: String, description: 'Filter by country' })
  @ApiQuery({ name: 'search', required: false, type: String, description: 'Search in email, username, firstName, lastName' })
  @ApiQuery({ name: 'skip', required: false, type: Number, example: 0, description: 'Pagination offset' })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10, description: 'Records per page (max 100)' })
  @ApiQuery({ name: 'sortBy', required: false, type: String, description: 'Sort field (createdAt, updatedAt, firstName, email)' })
  @ApiQuery({ name: 'sortOrder', required: false, type: String, description: 'Sort order (asc or desc)' })
  @ApiQuery({ name: 'fields', required: false, type: String, description: 'Select specific fields (comma-separated)' })
  @ApiResponse({
    status: 200,
    description: 'List of users retrieved successfully',
    type: PaginatedUsersResponseDto,
  })
  @ApiResponse({
    status: 400,
    description: 'Invalid filter value',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only SUPERADMIN can access this endpoint',
  })
  async getAllUsers(@Query() query: SimpleQueryDto) {
    return await this.usersService.getUsersWithFilters(query);
  }

  @Get(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get user details',
    description: 'Retrieve details of a specific user by ID',
  })
  @ApiResponse({
    status: 200,
    description: 'User details retrieved successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async getUserById(@Param('id') userId: string) {
    return await this.usersService.getUserById(userId);
  }

  @Get(':id/profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get user with role-specific profile',
    description: 'Retrieve user details along with their role-specific profile data',
  })
  @ApiResponse({
    status: 200,
    description: 'User profile retrieved successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User or profile not found',
  })
  async getUserWithProfile(@Param('id') userId: string) {
    return await this.usersService.getUserWithProfile(userId);
  }

  @Put(':id')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Update user information',
    description: 'Update basic user information (firstName, lastName, phoneNumber, profileImage)',
  })
  @ApiBody({ type: UpdateUserDto })
  @ApiResponse({
    status: 200,
    description: 'User updated successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async updateUser(
    @Param('id') userId: string,
    @Body() updateUserDto: UpdateUserDto,
  ) {
    return await this.usersService.updateUser(userId, updateUserDto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Delete user',
    description: 'Soft delete a user (sets isActive to false). SUPERADMIN only.',
  })
  @ApiResponse({
    status: 204,
    description: 'User deleted successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async deleteUser(@Param('id') userId: string) {
    return await this.usersService.deleteUser(userId);
  }

  @Patch(':id/status')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Toggle user status',
    description: 'Activate, ban, or suspend a user. SUPERADMIN only.',
  })
  @ApiBody({ type: UserStatusDto })
  @ApiResponse({
    status: 200,
    description: 'User status updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  async toggleUserStatus(
    @Param('id') userId: string,
    @Body() statusDto: UserStatusDto,
  ) {
    return await this.usersService.toggleUserStatus(userId, statusDto);
  }

  // ============== PROFILE MANAGEMENT ENDPOINTS ==============

  @Put(':id/profile')
  @UseGuards(JwtAuthGuard)
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Update user profile',
    description: 'Update role-specific profile data (competitor, coach, referee, etc.)',
  })
  @ApiBody({ type: UpdateProfileDto })
  @ApiResponse({
    status: 200,
    description: 'User profile updated successfully',
  })
  @ApiResponse({
    status: 404,
    description: 'User or profile not found',
  })
  async updateUserProfile(
    @Param('id') userId: string,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return await this.usersService.updateUserProfile(userId, updateProfileDto);
  }

  // ============== ADMIN OPERATIONS ==============

  @Get('role/:role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Get users by role',
    description: 'List all users with a specific role. SUPERADMIN only.',
  })
  @ApiQuery({ name: 'skip', required: false, type: Number, example: 0 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Users retrieved successfully',
    type: PaginatedUsersResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only SUPERADMIN can access this endpoint',
  })
  async getUsersByRole(
    @Param('role') role: Role,
    @Query('skip') skip: string = '0',
    @Query('limit') limit: string = '10',
  ) {
    return await this.usersService.getUsersByRole(
      role,
      parseInt(skip),
      parseInt(limit),
    );
  }

  @Patch(':id/role')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Change user role',
    description: 'Change a user role. SUPERADMIN only.',
  })
  @ApiBody({ type: ChangeRoleDto })
  @ApiResponse({
    status: 200,
    description: 'User role changed successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only SUPERADMIN can access this endpoint',
  })
  async changeUserRole(
    @Param('id') userId: string,
    @Body() changeRoleDto: ChangeRoleDto,
  ) {
    return await this.usersService.changeUserRole(userId, changeRoleDto);
  }

  @Patch(':id/verify')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Verify user',
    description: 'Mark a user as verified. SUPERADMIN only.',
  })
  @ApiResponse({
    status: 200,
    description: 'User verified successfully',
    type: UserResponseDto,
  })
  @ApiResponse({
    status: 404,
    description: 'User not found',
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only SUPERADMIN can access this endpoint',
  })
  async verifyUser(@Param('id') userId: string) {
    return await this.usersService.verifyUser(userId);
  }

  @Post('search')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('SUPERADMIN')
  @ApiBearerAuth('access-token')
  @ApiOperation({
    summary: 'Search users',
    description: 'Advanced search users by multiple criteria. SUPERADMIN only.',
  })
  @ApiQuery({ name: 'email', required: false, type: String })
  @ApiQuery({ name: 'username', required: false, type: String })
  @ApiQuery({ name: 'role', required: false, enum: ['SUPERADMIN', 'COACH', 'REFEREE', 'HEAD_REFEREE', 'ORGANIZER', 'COMPETITOR'] })
  @ApiQuery({ name: 'isActive', required: false, type: Boolean })
  @ApiQuery({ name: 'skip', required: false, type: Number, example: 0 })
  @ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })
  @ApiResponse({
    status: 200,
    description: 'Search results retrieved successfully',
    type: PaginatedUsersResponseDto,
  })
  @ApiResponse({
    status: 403,
    description: 'Forbidden: Only SUPERADMIN can access this endpoint',
  })
  async searchUsers(
    @Query('email') email?: string,
    @Query('username') username?: string,
    @Query('role') role?: Role,
    @Query('isActive') isActive?: string,
    @Query('skip') skip: string = '0',
    @Query('limit') limit: string = '10',
  ) {
    return await this.usersService.searchUsers(
      email,
      username,
      role,
      isActive === 'true',
      parseInt(skip),
      parseInt(limit),
    );
  }
}
