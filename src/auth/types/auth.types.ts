import { User, Role } from '@prisma/client';


export interface JwtPayload {
  sub: string;
  email: string;
  username: string;
  role: Role;
  iat?: number;
  exp?: number;
}


export interface TokenPair {
  accessToken: string;
  refreshToken: string;
}


export interface AuthResponse {
  user: Omit<User, 'password'>;
  tokens: TokenPair;
}


export interface UserWithRole extends Omit<User, 'password'> {
  role: Role;
}


export interface RoleUser {
  id: string;
  email: string;
  username: string;
  firstName: string | null;
  lastName: string | null;
  phoneNumber: string | null;
  profileImage: string | null;
  role: Role;
  isActive: boolean;
  isVerified: boolean;
  createdAt: Date;
  updatedAt: Date;
}
