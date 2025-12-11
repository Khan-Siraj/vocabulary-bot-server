import prisma from '../config/database';
import { User } from '@prisma/client';
import { hashPassword } from '../utils/password';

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

/**
 * Create a new user
 */
export const createUser = async (userData: CreateUserDTO): Promise<Omit<User, 'passwordHash'>> => {
  const passwordHash = await hashPassword(userData.password);

  const user = await prisma.user.create({
    data: {
      email: userData.email,
      passwordHash,
      username: userData.username,
      displayName: userData.displayName || userData.username,
    },
  });

  // Return user without password hash
  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Find user by email (with password hash for authentication)
 */
export const findUserByEmail = async (email: string): Promise<User | null> => {
  return prisma.user.findUnique({
    where: { email },
  });
};

/**
 * Find user by ID (without password hash)
 */
export const findUserById = async (id: string): Promise<Omit<User, 'passwordHash'> | null> => {
  const user = await prisma.user.findUnique({
    where: { id },
  });

  if (!user) {
    return null;
  }

  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Find user by username
 */
export const findUserByUsername = async (username: string): Promise<Omit<User, 'passwordHash'> | null> => {
  const user = await prisma.user.findUnique({
    where: { username },
  });

  if (!user) {
    return null;
  }

  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Update user profile
 */
export const updateUser = async (userId: string, updates: UpdateUserDTO): Promise<Omit<User, 'passwordHash'>> => {
  const user = await prisma.user.update({
    where: { id: userId },
    data: updates,
  });

  const { passwordHash: _, ...userWithoutPassword } = user;
  return userWithoutPassword;
};

/**
 * Update user password
 */
export const updateUserPassword = async (userId: string, newPassword: string): Promise<void> => {
  const passwordHash = await hashPassword(newPassword);

  await prisma.user.update({
    where: { id: userId },
    data: { passwordHash },
  });
};

/**
 * Update last login timestamp
 */
export const updateLastLogin = async (userId: string): Promise<void> => {
  await prisma.user.update({
    where: { id: userId },
    data: { lastLogin: new Date() },
  });
};

/**
 * Delete user account
 */
export const deleteUser = async (userId: string): Promise<void> => {
  await prisma.user.delete({
    where: { id: userId },
  });
};

/**
 * Check if email exists
 */
export const emailExists = async (email: string): Promise<boolean> => {
  const count = await prisma.user.count({
    where: { email },
  });
  return count > 0;
};

/**
 * Check if username exists
 */
export const usernameExists = async (username: string): Promise<boolean> => {
  const count = await prisma.user.count({
    where: { username },
  });
  return count > 0;
};
