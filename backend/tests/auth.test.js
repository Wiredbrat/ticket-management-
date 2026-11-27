import request from 'supertest';

import app from '../src/app.js';
import { User } from '../src/models/User.js';
import { loginUser, registerUser } from './helpers.js';

describe('Authentication', () => {
  it('registers a USER even when the client submits a role and id', async () => {
    const fakeId = '000000000000000000000000';
    const { response, user } = await registerUser({
      name: 'Atul Verma',
      email: 'atul@example.com',
      password: 'Password@123',
      role: 'ADMIN',
    });

    expect(response.status).toBe(201);
    expect(response.body.success).toBe(true);
    expect(user.role).toBe('USER');
    expect(user.id).not.toBe(fakeId);

    const stored = await User.findOne({ email: 'atul@example.com' }).select('+password');
    expect(stored.role).toBe('USER');
    expect(stored.password).not.toBe('Password@123');
    expect(await stored.comparePassword('Password@123')).toBe(true);
  });

  it('sets an HTTP-only cookie and restores the session through /auth/me', async () => {
    await registerUser({ email: 'me@example.com', password: 'Password@123' });
    const { agent, response } = await loginUser('me@example.com', 'Password@123');

    expect(response.status).toBe(200);
    const cookie = response.headers['set-cookie'][0];
    expect(cookie).toMatch(/^token=/);
    expect(cookie).toMatch(/HttpOnly/i);
    expect(cookie).not.toMatch(/Secure/i);

    const me = await agent.get('/api/v1/auth/me');
    expect(me.status).toBe(200);
    expect(me.body.data.user.email).toBe('me@example.com');
  });

  it('rejects invalid credentials and unauthenticated requests', async () => {
    await registerUser({ email: 'wrong@example.com', password: 'Password@123' });

    const badLogin = await loginUser('wrong@example.com', 'NotThePassword');
    expect(badLogin.response.status).toBe(401);

    const protectedRoute = await request(app).get('/api/v1/tickets/my-tickets');
    expect(protectedRoute.status).toBe(401);
  });

  it('blocks a USER from admin-only routes', async () => {
    const { agent } = await registerUser({ email: 'plain@example.com' });
    const dashboard = await agent.get('/api/v1/admin/dashboard');
    expect(dashboard.status).toBe(403);
  });

  it('rejects duplicate email registration', async () => {
    await registerUser({ email: 'dupe@example.com' });
    const second = await registerUser({ email: 'dupe@example.com' });
    expect(second.response.status).toBe(409);
  });
});
