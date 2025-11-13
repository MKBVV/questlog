//unit tests for user model
import User from '../../../src/models/User.js';

describe('User Model', () => {
  //test that hashpassword returns hashed string
  test('hashPassword returns hash', async () => {
    const h = await User.hashPassword('Password123');
    //make sure hash is string and not plaintext password
    expect(typeof h).toBe('string');
    expect(h).not.toBe('Password123');
  });

  //test that verifypassword works with correct password
  test('verifyPassword passes with correct password', async () => {
    const pw = 'Password123';
    const hash = await User.hashPassword(pw);
    //create fake user with hashed password
    const u = new User({ username: 'userExample', email: 'userExample@e.com', passwordHash: hash });
    const ok = await u.verifyPassword(pw);
    //make sure verifypassword returns true
    expect(ok).toBe(true);
  });

  //test that verifypassword fails with wrong password
  test('verifyPassword fails with wrong password', async () => {
    const pw = 'Password123';
    const hash = await User.hashPassword(pw);
    //create fake user with hashed password
    const u = new User({ username: 'userExample', email: 'userExample@e.com', passwordHash: hash });
    const ok = await u.verifyPassword('Wrong');
    //make sure verifypassword returns false for wrong password
    expect(ok).toBe(false);
  });
});
