export function isValidPhone(value: string): boolean {
  const digits = value.replace(/\D/g, '');
  return digits.length >= 7 && digits.length <= 15;
}

export function isValidEmail(value: string): boolean {
  if (!value.trim()) return true;
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/i.test(value.trim());
}

export function isNonEmpty(value: string, minLength = 2): boolean {
  return value.trim().length >= minLength;
}

export function normalizePhone(value: string): string {
  return value.replace(/[^\d+]/g, '');
}
