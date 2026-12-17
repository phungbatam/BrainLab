/**
 * Create an account hash for a browser-managed, static account list.
 * Format: SHA-256(password + ":" + salt).
 * This is suitable for a demo client. Production should use bcrypt/Argon2 on a backend.
 */
export async function hashPassword(password: string, salt: string): Promise<string> {
  const bytes = new TextEncoder().encode(`${password}:${salt}`)
  const digest = await crypto.subtle.digest('SHA-256', bytes)
  return Array.from(new Uint8Array(digest), (byte) =>
    byte.toString(16).padStart(2, '0'),
  ).join('')
}

export async function verifyPassword(password: string, salt: string, expectedHash: string): Promise<boolean> {
  const actualHash = await hashPassword(password, salt)
  return actualHash === expectedHash.toLowerCase()
}
