export interface User {
  id: string;
  email: string;
  username: string;
  displayName?: string;
  avatarUrl?: string;
  learningGoal?: string;
  createdAt: Date;
  updatedAt: Date;
  lastLogin?: Date;
  emailVerified: boolean;
  isActive: boolean;
}

export interface UserWithPassword extends User {
  passwordHash: string;
}

export interface CreateUserDTO {
  email: string;
  password: string;
  username: string;
  displayName?: string;
}

export interface UpdateUserDTO {
  displayName?: string;
  avatarUrl?: string;
  learningGoal?: string;
}

export interface LoginDTO {
  email: string;
  password: string;
}

export interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export interface RefreshTokenDTO {
  refreshToken: string;
}

export interface ChangePasswordDTO {
  currentPassword: string;
  newPassword: string;
}

export interface ResetPasswordDTO {
  token: string;
  newPassword: string;
}
