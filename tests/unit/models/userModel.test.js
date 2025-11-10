import User from '../../../src/models/User.js';

describe('User Model', () => {
  test('hashPassword returns hash', async () => {
    const h = await User.hashPassword('Password123');
    expect(typeof h).toBe('string');
    expect(h).not.toBe('Password123');
  });

  test('verifyPassword passes with correct password', async () => {
    const pw = 'Password123';
    const hash = await User.hashPassword(pw);
    const u = new User({ username: 'userExample', email: 'userExample@e.com', passwordHash: hash });
    const ok = await u.verifyPassword(pw);
    expect(ok).toBe(true);
  });

  test('verifyPassword fails with wrong password', async () => {
    const pw = 'Password123';
    const hash = await User.hashPassword(pw);
    const u = new User({ username: 'userExample', email: 'userExample@e.com', passwordHash: hash });
    const ok = await u.verifyPassword('Wrong');
    expect(ok).toBe(false);
  });
});
