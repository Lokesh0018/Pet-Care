export type Rule<T> = (value: string, all: T) => string | null;

export const required = (label: string): Rule<unknown> => (v) => (v.trim() ? null : `${label} is required`);
export const email: Rule<unknown> = (v) =>
  !v.trim() || /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim()) ? null : 'Enter a valid email address';
export const phone: Rule<unknown> = (v) =>
  !v.trim() || /^\+?[\d\s()-]{8,18}$/.test(v.trim()) ? null : 'Enter a valid phone number';
export const minLen = (n: number, label: string): Rule<unknown> => (v) =>
  !v.trim() || v.trim().length >= n ? null : `${label} should be at least ${n} characters`;
export const maxLen = (n: number): Rule<unknown> => (v) => (v.length <= n ? null : `Keep this under ${n} characters`);
export const futureDate: Rule<unknown> = (v) => {
  if (!v) return null;
  const today = new Date().toISOString().slice(0, 10);
  return v >= today ? null : 'Choose today or a future date';
};

export function validate<T extends object>(
  values: T,
  schema: Partial<Record<keyof T, Rule<T>[]>>,
): Partial<Record<keyof T, string>> {
  const errors: Partial<Record<keyof T, string>> = {};
  for (const key in schema) {
    const rules = schema[key] ?? [];
    const raw = values[key];
    const v = raw == null ? '' : String(raw);
    for (const rule of rules) {
      const err = rule(v, values);
      if (err) { errors[key] = err; break; }
    }
  }
  return errors;
}
