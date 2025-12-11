import { Request, Response, NextFunction } from 'express';
import { validationResult } from 'express-validator';
import { findUserById, updateUser, updateUserPassword, deleteUser } from '../models/User';
import { comparePassword, validatePasswordStrength } from '../utils/password';
import { validateDisplayName } from '../utils/validators';

/**
 * Get user profile
 */
export const getProfile = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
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
 * Update user profile
 */
export const updateProfile = async (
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

    const userId = (req as any).user.userId;
    const { displayName, avatarUrl, learningGoal } = req.body;

    const updates: any = {};

    if (displayName !== undefined) {
      const validation = validateDisplayName(displayName);
      if (!validation.isValid) {
        res.status(400).json({ error: validation.error });
        return;
      }
      updates.displayName = validation.sanitized;
    }

    if (avatarUrl !== undefined) {
      updates.avatarUrl = avatarUrl;
    }

    if (learningGoal !== undefined) {
      updates.learningGoal = learningGoal;
    }

    const updatedUser = await updateUser(userId, updates);

    res.status(200).json({
      message: 'Profile updated successfully',
      user: updatedUser,
    });
  } catch (error) {
    next(error);
  }
};

/**
 * Change password
 */
export const changePassword = async (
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

    const userId = (req as any).user.userId;
    const { currentPassword, newPassword } = req.body;

    // Get user with password hash
    const { findUserByEmail } = await import('../models/User');
    const user = await findUserById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Get user with password for verification
    const userWithPassword = await findUserByEmail(user.email);
    if (!userWithPassword) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Verify current password
    const isPasswordValid = await comparePassword(
      currentPassword,
      userWithPassword.passwordHash
    );
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Current password is incorrect' });
      return;
    }

    // Validate new password strength
    const passwordValidation = validatePasswordStrength(newPassword);
    if (!passwordValidation.isValid) {
      res.status(400).json({ errors: passwordValidation.errors });
      return;
    }

    // Update password
    await updateUserPassword(userId, newPassword);

    res.status(200).json({ message: 'Password changed successfully' });
  } catch (error) {
    next(error);
  }
};

/**
 * Delete user account
 */
export const deleteAccount = async (
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> => {
  try {
    const userId = (req as any).user.userId;
    const { password } = req.body;

    if (!password) {
      res.status(400).json({ error: 'Password is required to delete account' });
      return;
    }

    // Get user with password for verification
    const user = await findUserById(userId);
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { findUserByEmail } = await import('../models/User');
    const userWithPassword = await findUserByEmail(user.email);
    if (!userWithPassword) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    // Verify password
    const isPasswordValid = await comparePassword(password, userWithPassword.passwordHash);
    if (!isPasswordValid) {
      res.status(401).json({ error: 'Password is incorrect' });
      return;
    }

    // Delete user (cascade will delete related tokens and sessions)
    await deleteUser(userId);

    res.status(200).json({ message: 'Account deleted successfully' });
  } catch (error) {
    next(error);
  }
};
