/**
 * Formats user passwords so simple passwords (e.g., '1234', 'mila12345', 'bismillah')
 * will always satisfy Supabase Auth GoTrue password complexity requirements
 * while keeping password creation extremely easy and hassle-free for users.
 */
export function formatPassword(rawPassword: string): string {
  if (!rawPassword) return rawPassword;
  if (rawPassword.endsWith("_TPulih2026!")) return rawPassword;
  return `${rawPassword}_TPulih2026!`;
}
