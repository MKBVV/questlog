//unit tests for authentication middleware
import { jest } from '@jest/globals';
import { requireAuth, requireRole } from '../../../src/middleware/auth.js';
import { HttpError } from '../../../src/utils/HttpError.js';

describe('Auth Middleware', () => {
  //test that requireauth throws error when no session exists
  test('requireAuth calls next with error when no session', async () => {
    //create fake request with no user session
    const req = {};
    const next = jest.fn();
    await requireAuth(req, {}, next);
    //make sure next was called with httperror
    expect(next).toHaveBeenCalledWith(expect.any(HttpError));
    expect(next.mock.calls[0][0].message).toBe('Authentication required');
  });

  //test that requirerole allows user with correct role
  test('requireRole allows correct role', async () => {
    //create fake request with user role dm
    const req = { user: { role: 'dm' } };
    const next = jest.fn();
    const mw = requireRole('dm');
    await mw(req, {}, next);
    //make sure next was called with no error
    expect(next).toHaveBeenCalledWith(); // no error
  });

  //test that requirerole throws error when user has wrong role
  test('requireRole calls next with error for wrong role', async () => {
    //create fake request with user role player
    const req = { user: { role: 'player' } };
    const next = jest.fn();
    const mw = requireRole('dm');
    await mw(req, {}, next);
    //make sure next was called with httperror
    expect(next).toHaveBeenCalledWith(expect.any(HttpError));
    expect(next.mock.calls[0][0].message).toBe('Insufficient permissions');
  });
});
