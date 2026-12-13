/** Shared input validation. Treat all browser and database input as untrusted. */
export function normaliseText(value: string, maxLength = 200): string {
  return value.trim().replace(/[\\u0000-\\u001f\\u007f]/g, "").slice(0, maxLength);
}

export function isValidEmail(value: string): boolean {
  return /^[^\\s@]+@[^\\s@]+\\.[^\\s@]+$/.test(value.trim());
}

export function isStrongPassword(value: string): boolean {
  return value.length >= 12 && /[a-z]/.test(value) && /[A-Z]/.test(value) && /\\d/.test(value);
}
