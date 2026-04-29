import type { ValidatorResult } from '@/types';

/**
 * Validate email format
 */
export function validateEmail(email: string): ValidatorResult {
  const trimmed = email.trim();
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (!trimmed) {
    return {
      valid: false,
      value: trimmed,
      error: 'Email is required',
    };
  }

  if (!emailRegex.test(trimmed)) {
    return {
      valid: false,
      value: trimmed,
      error: 'Invalid email format',
    };
  }

  return {
    valid: true,
    value: trimmed,
    error: null,
  };
}

/**
 * Validate password
 */
export function validatePassword(password: string): ValidatorResult {
  if (!password) {
    return {
      valid: false,
      value: password,
      error: 'Password is required',
    };
  }

  return {
    valid: true,
    value: password,
    error: null,
  };
}

/**
 * Validate name
 */
export function validateName(name: string): ValidatorResult {
  const trimmed = name.trim();

  if (!trimmed) {
    return {
      valid: false,
      value: trimmed,
      error: 'Name is required',
    };
  }

  if (trimmed.length < 2) {
    return {
      valid: false,
      value: trimmed,
      error: 'Name must be at least 2 characters',
    };
  }

  return {
    valid: true,
    value: trimmed,
    error: null,
  };
}

/**
 * Validate habit name
 */
export function validateHabitName(name: string): ValidatorResult {
  const trimmed = name.trim();

  if (!trimmed) {
    return {
      valid: false,
      value: trimmed,
      error: 'Habit name is required',
    };
  }

  if (trimmed.length > 60) {
    return {
      valid: false,
      value: trimmed,
      error: 'Habit name must be 60 characters or fewer',
    };
  }

  return {
    valid: true,
    value: trimmed,
    error: null,
  };
}
