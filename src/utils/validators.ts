/**
 * Validate email format
 */
export const isValidEmail = (email: string): boolean => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
};

/**
 * Validate username format
 * Requirements:
 * - 3-30 characters
 * - Alphanumeric and underscores only
 * - Must start with a letter
 */
export const isValidUsername = (username: string): boolean => {
  const usernameRegex = /^[a-zA-Z][a-zA-Z0-9_]{2,29}$/;
  return usernameRegex.test(username);
};

/**
 * Sanitize user input to prevent XSS
 */
export const sanitizeInput = (input: string): string => {
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;');
};

/**
 * Validate and sanitize display name
 */
export const validateDisplayName = (displayName: string): {
  isValid: boolean;
  sanitized: string;
  error?: string;
} => {
  if (!displayName || displayName.trim().length === 0) {
    return {
      isValid: false,
      sanitized: '',
      error: 'Display name cannot be empty',
    };
  }

  if (displayName.length > 255) {
    return {
      isValid: false,
      sanitized: '',
      error: 'Display name cannot exceed 255 characters',
    };
  }

  return {
    isValid: true,
    sanitized: sanitizeInput(displayName.trim()),
  };
};
