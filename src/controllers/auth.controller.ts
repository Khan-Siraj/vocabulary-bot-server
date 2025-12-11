import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import {
  createUser,
  findUserByEmail,
  findUserById,
  emailExists,
  usernameExists,
  updateLastLogin,
} from '../models/User';
import {
  generateAccessToken,
  generateRefreshToken,
  storeRefreshToken,
  verifyRefreshToken,
  validateRefreshToken,
  revokeRefreshToken,
  generatePasswordResetToken,
  verifyPasswordResetToken,
  markPasswordResetTokenUsed,
} from '../services/token.service';
import { comparePassword, validatePasswordStrength } from '../utils/password';
import { isValidEmail, isValidUsername } from '../utils/validators';

/**
 * Register a new user
 */
export const register = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // Validate request
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, password, username, displayName } = req.body;

    // Validate email format
    if (!isValidEmail(email)) {
      res.status(400).json({ error: 'Invalid email format' });
      return;
    }

    // Validate username format
    if (!isValidUsername(username)) {
      res.status(400).json({
        error: 'Username must be 3-30 characters, start with a letter, and contain only letters, numbers, and underscores',
      });
      return;
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(password);
    if (!passwordValidation.isValid) {
      res.status(400).json({ errors: passwordValidation.errors });
      return;
    }

    // Check if email already exists
    if (await emailExists(email)) {
      res.status(409).json({ error: 'Email already registered' });
      return;
    }

    // Check if username already exists
    if (await usernameExists(username)) {
      res.status(409).json({ error: 'Username already taken' });
      return;
    }

    // Create user
    const user = await createUser({
      email,
      password,
      username,
      displayName,
    });

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    // Update last login
    await updateLastLogin(user.id);

    res.status(201).json({
      message: 'User registered successfully',
      user,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Login user
 */
export const login = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      res.status(400).json({ errors: errors.array() });
      return;
    }

    const { email, password } = req.body;

    // Find user by email
    const user = await findUserByEmail(email);
    if (!user) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Check if user is active
    if (!user.isActive) {
      res.status(403).json({ error: 'Account is deactivated' });
      return;
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, user.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Invalid email or password' });
      return;
    }

    // Generate tokens
    const accessToken = generateAccessToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    const refreshToken = generateRefreshToken({
      userId: user.id,
      email: user.email,
      username: user.username,
    });

    // Store refresh token
    await storeRefreshToken(user.id, refreshToken);

    // Update last login
    await updateLastLogin(user.id);

    // Remove password hash from response
    const { passwordHash: _, ...userWithoutPassword } = user;

    res.status(200).json({
      message: 'Login successful',
      user: userWithoutPassword,
      accessToken,
      refreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Refresh access token
 */
export const refreshAccessToken = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh token is required' });
      return;
    }

    // Validate refresh token in database
    const isValid = await validateRefreshToken(refreshToken);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid or expired refresh token' });
      return;
    }

    // Verify and decode token
    const decoded = verifyRefreshToken(refreshToken);

    // Generate new tokens
    const newAccessToken = generateAccessToken({
      userId: decoded.userId,
      email: decoded.email,
      username: decoded.username,
    });

    const newRefreshToken = generateRefreshToken({
      userId: decoded.userId,
      email: decoded.email,
      username: decoded.username,
    });

    // Revoke old refresh token
    await revokeRefreshToken(refreshToken);

    // Store new refresh token
    await storeRefreshToken(decoded.userId, newRefreshToken);

    res.status(200).json({
      accessToken: newAccessToken,
      refreshToken: newRefreshToken,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Logout user
 */
export const logout = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { refreshToken } = req.body;

    if (!refreshToken) {
      res.status(400).json({ error: 'Refresh token is required' });
      return;
    }

    // Revoke refresh token
    await revokeRefreshToken(refreshToken);

    res.status(200).json({ message: 'Logout successful' });
  } catch (error) {
    next(error);
  }
};

/**
 * Get current user
 */
export const getCurrentUser = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    // User ID is set by auth middleware
    const userId = (req as any).user.userId;

    const user = await findUserById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    res.status(200).json({ user });
  } catch (error) {
    next(error);
  }
};

/**
 * Request password reset
 */
export const forgotPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { email } = req.body;

    if (!email) {
      res.status(400).json({ error: 'Email is required' });
      return;
    }

    const user = await findUserByEmail(email);
    if (!user) {
      // Don't reveal if email exists or not (security best practice)
      res.status(200).json({
        message: 'If the email exists, a password reset link has been sent',
      });
      return;
    }

    // Generate password reset token
    const resetToken = await generatePasswordResetToken(user.id);

    // TODO: Send email with reset token
    // For now, log it to console (development only)
    console.log('🔐 Password Reset Token:', resetToken);
    console.log('🔗 Reset URL:', `http://localhost:3000/reset-password?token=${resetToken}`);

    res.status(200).json({
      message: 'If the email exists, a password reset link has been sent',
      // Remove this in production - only for development
      ...(process.env.NODE_ENV === 'development' && { resetToken }),
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Reset password
 */
export const resetPassword = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      res.status(400).json({ error: 'Token and new password are required' });
      return;
    }

    // Validate password strength
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      res.status(400).json({ errors: passwordValidation.errors });
      return;
    }

    // Verify reset token
    const userId = await verifyPasswordResetToken(token);
    if (!userId) {
      res.status(401).json({ error: 'Invalid or expired reset token' });
      return;
    }

    // Update password
    const { updateUserPassword } = await import('../models/User');
    await updateUserPassword(userId, newPassword);

    // Mark token as used
    await markPasswordResetTokenUsed(token);

    res.status(200).json({ message: 'Password reset successful' });
  } catch (error) {
    next(error);
  }
};
