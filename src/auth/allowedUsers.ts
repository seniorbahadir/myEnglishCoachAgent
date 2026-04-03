/** Sabit kullanıcı listesi — giriş için (demo). */
export const ALLOWED_USERNAMES = new Set([
  "simay",
  "sema",
  "bahadir",
  "hilal",
  "eylül",
]);

const EXPECTED_PASSWORD = "123";

export function normalizeUsername(input: string): string {
  return input.trim().toLocaleLowerCase("tr-TR");
}

export function validateCredentials(username: string, password: string): boolean {
  const u = normalizeUsername(username);
  if (!ALLOWED_USERNAMES.has(u)) return false;
  return password === EXPECTED_PASSWORD;
}
