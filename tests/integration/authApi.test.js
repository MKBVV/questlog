process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import createApp from '../../src/app.js';
import request from 'supertest';
import mongoose from 'mongoose';
import User from '../../src/models/User.js';

describe('Auth API', () => {
  let app;

  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    app = createApp();
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  afterEach(async () => {
    await User.deleteMany({});
  });

  test('registers a new user', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    const res = await agent.post('/api/auth/register').send({
      username: `user_${unique}`,
      email: `user_${unique}@example.com`,
      password: 'Password123',
      role: 'player'
    });

    expect(res.status).toBe(201);
  });

  test('rejects duplicate email', async () => {
    const agent = request.agent(app);
    const unique = Date.now();
    const email = `dup_${unique}@example.com`;

    await agent.post('/api/auth/register').send({
      username: `dupuser_${unique}`,
      email,
      password: 'Password123',
      role: 'player'
    });

    const res = await agent.post('/api/auth/register').send({
      username: `dupuser2_${unique}`,
      email,
      password: 'Password123',
      role: 'player'
    });

    expect(res.status).toBe(400);
  });

  test('logs in valid user', async () => {
    const agent = request.agent(app);
    const unique = Date.now();
    const username = `loginuser_${unique}`;
    const email = `loginuser_${unique}@example.com`;

    await agent.post('/api/auth/register').send({
      username,
      email,
      password: 'Password123',
      role: 'player'
    });

    const res = await agent.post('/api/auth/login').send({
      username,
      password: 'Password123'
    });

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('message', 'Login successful');
  });

  test('rejects invalid login', async () => {
    const agent = request.agent(app);

    const res = await agent.post('/api/auth/login').send({
      username: 'fakeuser',
      password: 'wrong'
    });

    expect(res.status).toBe(401);
  });

  test('returns user info with session', async () => {
    const agent = request.agent(app);
    const unique = Date.now();
    const username = `infouser_${unique}`;
    const email = `infouser_${unique}@example.com`;

    await agent.post('/api/auth/register').send({
      username,
      email,
      password: 'Password123',
      role: 'player'
    });

    await agent.post('/api/auth/login').send({
      username,
      password: 'Password123'
    });

    await new Promise((r) => setTimeout(r, 50)); // session delay

    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty('username', username);
  });
});
