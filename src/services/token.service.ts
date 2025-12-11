import jwt from 'jsonwebtoken';
import config from '../config/env';
import prisma from '../config/database';

export interface TokenPayload {
  userId: string;
  email: string;
  username: string;
}

/**
 * Generate access token (short-lived)
 */
export const generateAccessToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.accessExpiration,
  } as jwt.SignOptions);
};

/**
 * Generate refresh token (long-lived)
 */
export const generateRefreshToken = (payload: TokenPayload): string => {
  return jwt.sign(payload, config.jwt.secret, {
    expiresIn: config.jwt.refreshExpiration,
  } as jwt.SignOptions);
};

/**
 * Verify and decode access token
 */
export const verifyAccessToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, config.jwt.secret) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired token');
  }
};

/**
 * Verify and decode refresh token
 */
export const verifyRefreshToken = (token: string): TokenPayload => {
  try {
    return jwt.verify(token, config.jwt.secret) as TokenPayload;
  } catch (error) {
    throw new Error('Invalid or expired refresh token');
  }
};

/**
 * Store refresh token in database
 */
export const storeRefreshToken = async (
  userId: string,
  token: string
): Promise<void> => {
  const expiresAt = new Date();
  expiresAt.setDate(expiresAt.getDate() + 7); // 7 days from now

  await prisma.refreshToken.create({
    data: {
      userId,
      token,
      expiresAt,
    },
  });
};

/**
 * Verify refresh token exists in database and is not revoked
 */
export const validateRefreshToken = async (
  token: string
): Promise<boolean> => {
  const refreshToken = await prisma.refreshToken.findUnique({
    where: { token },
  });

  if (!refreshToken) {
    return false;
  }

  return (
    refreshToken.expiresAt > new Date() &&
    !refreshToken.revoked
  );
};

/**
 * Revoke refresh token (logout)
 */
export const revokeRefreshToken = async (token: string): Promise<void> => {
  await prisma.refreshToken.updateMany({
    where: { token },
    data: { revoked: true },
  });
};

/**
 * Revoke all refresh tokens for a user
 */
export const revokeAllUserTokens = async (userId: string): Promise<void> => {
  await prisma.refreshToken.updateMany({
    where: { userId },
    data: { revoked: true },
  });
};

/**
 * Generate password reset token
 */
export const generatePasswordResetToken = async (
  userId: string
): Promise<string> => {
  const token = jwt.sign({ userId, type: 'password_reset' }, config.jwt.secret, {
    expiresIn: '1h', // Password reset tokens expire in 1 hour
  } as jwt.SignOptions);

  const expiresAt = new Date();
  expiresAt.setHours(expiresAt.getHours() + 1);

  await prisma.passwordResetToken.create({
    data: {
      userId,
      token,
      expiresAt,
    },
  });

  return token;
};

/**
 * Verify password reset token
 */
export const verifyPasswordResetToken = async (
  token: string
): Promise<string | null> => {
  try {
    const decoded = jwt.verify(token, config.jwt.secret) as any;

    if (decoded.type !== 'password_reset') {
      return null;
    }

    const resetToken = await prisma.passwordResetToken.findUnique({
      where: { token },
    });

    if (!resetToken || resetToken.expiresAt < new Date() || resetToken.used) {
      return null;
    }

    return resetToken.userId;
  } catch (error) {
    return null;
  }
};

/**
 * Mark password reset token as used
 */
export const markPasswordResetTokenUsed = async (
  token: string
): Promise<void> => {
  await prisma.passwordResetToken.updateMany({
    where: { token },
    data: { used: true },
  });
};
