export type ValidationErrors<T extends Record<string, string>> = Partial<Record<keyof T, string>>;

export function required(value: string, label: string): string | undefined {
  if (value.trim() === '') {
    return `${label} is required.`;
  }
  return undefined;
}

export function validateName(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Name is required.';
  if (trimmed.length < 2) return 'Name must contain at least 2 characters.';
  return undefined;
}

export function validateEmail(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Email is required.';
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) return 'Enter a valid email address.';
  return undefined;
}

export function validatePhone(value: string): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return 'Phone number is required.';
  if (!/^[0-9+\-()\s]{8,15}$/.test(trimmed)) return 'Enter a valid phone number.';
  return undefined;
}

export function validatePassword(value: string, minLength = 6): string | undefined {
  if (!value) return 'Password is required.';
  if (value.length < minLength) return `Password must contain at least ${minLength} characters.`;
  return undefined;
}

export function validateConfirmPassword(password: string, confirmPassword: string): string | undefined {
  if (!confirmPassword) return 'Please confirm your password.';
  if (password !== confirmPassword) return 'Passwords do not match.';
  return undefined;
}

export function validateProductPrice(value: string): string | undefined {
  if (!value || Number(value) <= 0) return 'Price must be greater than zero.';
  return undefined;
}

export function validatePositiveInteger(value: string, label: string): string | undefined {
  const parsed = Number(value);
  if (!value || Number.isNaN(parsed) || !Number.isInteger(parsed) || parsed < 0) {
    return `${label} must be a valid non-negative number.`;
  }
  return undefined;
}

export function validateRequiredText(value: string, label: string, minLength = 1): string | undefined {
  const trimmed = value.trim();
  if (!trimmed) return `${label} is required.`;
  if (trimmed.length < minLength) return `${label} must contain at least ${minLength} characters.`;
  return undefined;
}
