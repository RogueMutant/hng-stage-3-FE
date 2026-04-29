export type { User, Session } from './auth';
export type { Habit } from './habit';

export type ValidatorResult = {
  valid: boolean;
  value: string;
  error: string | null;
};

export type SignupPayload = {
  email: string;
  password: string;
};

export type LoginPayload = {
  email: string;
  password: string;
};
