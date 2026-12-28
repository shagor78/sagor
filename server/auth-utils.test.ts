import test from 'node:test';
import assert from 'node:assert/strict';
import {
  createRateLimiter,
  hashPassword,
  signSessionToken,
  verifyPassword,
  verifySessionToken,
} from './auth-utils';

test('hashPassword and verifyPassword securely validate matching and wrong passwords', () => {
  const hash = hashPassword('StrongPass#2026');
  assert.equal(verifyPassword('StrongPass#2026', hash), true);
  assert.equal(verifyPassword('WrongPass', hash), false);
  assert.notEqual(hash, hashPassword('StrongPass#2026')); // Unique random salt
});

test('signSessionToken and verifySessionToken reject tampered and expired tokens', () => {
  const secret = 'test-signing-secret-12345';
  const token = signSessionToken('admin@example.com', secret, 60_000);
  const payload = verifySessionToken(token, secret);
  assert.equal(payload?.email, 'admin@example.com');
  assert.equal(payload?.role, 'admin');

  assert.equal(verifySessionToken(token, 'wrong-secret'), null);
  assert.equal(verifySessionToken(`${token}x`, secret), null);
  assert.equal(verifySessionToken(token, secret, Date.now() + 120_000), null);
});

test('createRateLimiter enforces window cap and resets cleanly', () => {
  const limiter = createRateLimiter(2, 10_000);
  assert.equal(limiter.check('ip-1', 1000).allowed, true);
  assert.equal(limiter.check('ip-1', 2000).allowed, true);
  const blocked = limiter.check('ip-1', 3000);
  assert.equal(blocked.allowed, false);
  assert.ok(blocked.retryAfterSeconds > 0);
  assert.equal(limiter.check('ip-1', 12_000).allowed, true);
  limiter.reset('ip-1');
  assert.equal(limiter.check('ip-1', 12_001).allowed, true);
});
