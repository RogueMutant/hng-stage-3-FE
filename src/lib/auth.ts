import type { User, Session, SignupPayload, LoginPayload } from '@/types';
import { validateEmail, validatePassword } from './validators';
import { getUserByEmail, saveUser, saveSession, getSession, clearSession } from './storage';

/**
 * Signup: validate input, check duplicate email, store user, create session
 */
export function signup(payload: SignupPayload): {
  success: boolean;
  error: string | null;
  user: User | null;
} {
  // Validate email
  const emailValidation = validateEmail(payload.email);
  if (!emailValidation.valid) {
    return { success: false, error: emailValidation.error, user: null };
  }

  // Validate password
  const passwordValidation = validatePassword(payload.password);
  if (!passwordValidation.valid) {
    return { success: false, error: passwordValidation.error, user: null };
  }

  // Check for duplicate email
  const existingUser = getUserByEmail(emailValidation.value);
  if (existingUser) {
    return { success: false, error: 'User already exists', user: null };
  }

  // Create new user
  const user: User = {
    id: crypto.randomUUID?.() || `user-${Date.now()}-${Math.random().toString(36).slice(2)}`,
    email: emailValidation.value,
    password: passwordValidation.value,
    createdAt: new Date().toISOString(),
  };

  // Save user
  saveUser(user);

  // Create session
  const session: Session = {
    userId: user.id,
    email: user.email,
  };
  saveSession(session);

  return { success: true, error: null, user };
}

/**
 * Login: validate credentials, store session
 */
export function login(payload: LoginPayload): {
  success: boolean;
  error: string | null;
  user: User | null;
} {
  // Validate email
  const emailValidation = validateEmail(payload.email);
  if (!emailValidation.valid) {
    return { success: false, error: emailValidation.error, user: null };
  }

  // Validate password
  const passwordValidation = validatePassword(payload.password);
  if (!passwordValidation.valid) {
    return { success: false, error: passwordValidation.error, user: null };
  }

  // Find user by email
  const user = getUserByEmail(emailValidation.value);
  if (!user) {
    return { success: false, error: 'Invalid email or password', user: null };
  }

  // Check password (in production, this should use bcrypt or similar)
  if (user.password !== passwordValidation.value) {
    return { success: false, error: 'Invalid email or password', user: null };
  }

  // Create session
  const session: Session = {
    userId: user.id,
    email: user.email,
  };
  saveSession(session);

  return { success: true, error: null, user };
}

/**
 * Logout: clear session
 */
export function logout(): void {
  clearSession();
}

/**
 * Get current session
 */
export function getCurrentSession(): Session | null {
  const session = getSession();
  if (!session) {
    return null;
  }

  const user = getUserByEmail(session.email);
  return user?.id === session.userId ? session : null;
}

/**
 * Check if user is logged in
 */
export function isLoggedIn(): boolean {
  return getCurrentSession() !== null;
}
