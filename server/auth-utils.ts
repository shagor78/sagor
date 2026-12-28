import crypto from 'node:crypto';

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, storedHash: string): boolean {
  const parts = storedHash.split(':');
  if (parts.length !== 2) return false;
  const [salt, originalHex] = parts;
  if (!salt || !originalHex) return false;
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const original = Buffer.from(originalHex, 'hex');
    if (derived.length !== original.length) return false;
    return crypto.timingSafeEqual(derived, original);
  } catch {
    return false;
  }
}

export function constantTimeEqualString(a: string, b: string): boolean {
  const bufA = Buffer.from(a, 'utf8');
  const bufB = Buffer.from(b, 'utf8');
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export interface SessionPayload {
  email: string;
  role: 'admin';
  iat: number;
  exp: number;
}

function base64UrlEncode(input: Buffer | string): string {
  return Buffer.from(input)
    .toString('base64')
    .replace(/=/g, '')
    .replace(/\+/g, '-')
    .replace(/\//g, '_');
}

function base64UrlDecode(input: string): string {
  const padded = input + '='.repeat((4 - (input.length % 4)) % 4);
  return Buffer.from(padded.replace(/-/g, '+').replace(/_/g, '/'), 'base64').toString('utf8');
}

export function signSessionToken(
  email: string,
  secret: string,
  ttlMs: number = 1000 * 60 * 60 * 8,
): string {
  const now = Date.now();
  const payload: SessionPayload = {
    email,
    role: 'admin',
    iat: now,
    exp: now + ttlMs,
  };
  const body = base64UrlEncode(JSON.stringify(payload));
  const signature = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(body).digest(),
  );
  return `${body}.${signature}`;
}

export function verifySessionToken(
  token: string,
  secret: string,
  nowMs: number = Date.now(),
): SessionPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [body, sig] = parts;
  if (!body || !sig) return null;

  const expectedSig = base64UrlEncode(
    crypto.createHmac('sha256', secret).update(body).digest(),
  );
  if (!constantTimeEqualString(sig, expectedSig)) return null;

  try {
    const payload = JSON.parse(base64UrlDecode(body)) as SessionPayload;
    if (
      payload.role !== 'admin' ||
      typeof payload.email !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }
    if (nowMs >= payload.exp) return null;
    return payload;
  } catch {
    return null;
  }
}

export interface RateLimiter {
  check: (key: string, nowMs?: number) => { allowed: boolean; retryAfterSeconds: number };
  reset: (key: string) => void;
}

export function createRateLimiter(maxAttempts: number, windowMs: number): RateLimiter {
  const buckets = new Map<string, number[]>();

  return {
    check(key: string, nowMs: number = Date.now()) {
      const cutoff = nowMs - windowMs;
      const existing = (buckets.get(key) || []).filter((ts) => ts > cutoff);
      if (existing.length >= maxAttempts) {
        const oldest = existing[0] ?? nowMs;
        const retryAfterSeconds = Math.max(1, Math.ceil((oldest + windowMs - nowMs) / 1000));
        buckets.set(key, existing);
        return { allowed: false, retryAfterSeconds };
      }
      existing.push(nowMs);
      buckets.set(key, existing);
      return { allowed: true, retryAfterSeconds: 0 };
    },
    reset(key: string) {
      buckets.delete(key);
    },
  };
}
