import { jest } from '@jest/globals';
import { requireAuth, requireRole } from '../../../src/middleware/auth.js';
import { HttpError } from '../../../src/utils/HttpError.js';

describe('Auth Middleware', () => {
  test('requireAuth calls next with error when no session', async () => {
    const req = {};
    const next = jest.fn();
    await requireAuth(req, {}, next);
    expect(next).toHaveBeenCalledWith(expect.any(HttpError));
    expect(next.mock.calls[0][0].message).toBe('Authentication required');
  });

  test('requireRole allows correct role', async () => {
    const req = { user: { role: 'dm' } };
    const next = jest.fn();
    const mw = requireRole('dm');
    await mw(req, {}, next);
    expect(next).toHaveBeenCalledWith(); // no error
  });

  test('requireRole calls next with error for wrong role', async () => {
    const req = { user: { role: 'player' } };
    const next = jest.fn();
    const mw = requireRole('dm');
    await mw(req, {}, next);
    expect(next).toHaveBeenCalledWith(expect.any(HttpError));
    expect(next.mock.calls[0][0].message).toBe('Insufficient permissions');
  });
});
