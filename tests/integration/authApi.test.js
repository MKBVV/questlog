//integration tests for authentication endpoints
process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import createApp from '../../src/app.js';
import request from 'supertest';
import mongoose from 'mongoose';
import User from '../../src/models/User.js';

describe('Auth API', () => {
  let app;

  //connect to test database before all tests
  beforeAll(async () => {
    await mongoose.connect(process.env.MONGODB_URI);
    app = createApp();
  });

  //cleanup database after all tests complete
  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  //clear users collection after each test for isolation
  afterEach(async () => {
    await User.deleteMany({});
  });

  //test user registration with valid data
  test('registers a new user', async () => {
    //agent maintains session cookies across requests
    const agent = request.agent(app);
    //unique timestamp prevents duplicate email conflicts
    const unique = Date.now();

    const res = await agent.post('/api/auth/register').send({
      username: `user_${unique}`,
      email: `user_${unique}@example.com`,
      password: 'Password123',
      role: 'player'
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'User created successfully');
    expect(res.body.user).toHaveProperty('username', `user_${unique}`);
    expect(res.body.user).toHaveProperty('email', `user_${unique}@example.com`);
    expect(res.body.user).toHaveProperty('role', 'player');
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  //test duplicate email rejection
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
    expect(res.body).toHaveProperty('error', 'Email already exists');
  });

  //test invalid email format validation
  test('rejects invalid email format', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    const res = await agent.post('/api/auth/register').send({
      username: `testuser_${unique}`,
      email: 'not-an-email',
      password: 'Password123',
      role: 'player'
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test password requires uppercase letter
  test('rejects weak password without uppercase', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    const res = await agent.post('/api/auth/register').send({
      username: `testuser_${unique}`,
      email: `test_${unique}@example.com`,
      password: 'password123',
      role: 'player'
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test password requires numbers
  test('rejects weak password without numbers', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    const res = await agent.post('/api/auth/register').send({
      username: `testuser_${unique}`,
      email: `test_${unique}@example.com`,
      password: 'PasswordOnly',
      role: 'player'
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test missing required fields validation
  test('rejects missing required fields', async () => {
    const agent = request.agent(app);

    const res = await agent.post('/api/auth/register').send({
      email: 'test@example.com',
      password: 'Password123'
    });

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test successful login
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
    expect(res.body.user).toHaveProperty('username', username);
    expect(res.body.user).toHaveProperty('email', email);
    expect(res.body.user).not.toHaveProperty('passwordHash');
  });

  //test login fails for nonexistent user
  test('rejects invalid login', async () => {
    const agent = request.agent(app);

    const res = await agent.post('/api/auth/login').send({
      username: 'fakeuser',
      password: 'wrong'
    });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error', 'Invalid credentials');
  });

  //test login fails with wrong password
  test('rejects login with wrong password', async () => {
    const agent = request.agent(app);
    const unique = Date.now();
    const username = `realuser_${unique}`;

    await agent.post('/api/auth/register').send({
      username,
      email: `realuser_${unique}@example.com`,
      password: 'CorrectPassword123',
      role: 'player'
    });

    const res = await agent.post('/api/auth/login').send({
      username,
      password: 'WrongPassword123'
    });

    expect(res.status).toBe(401);
    expect(res.body).toHaveProperty('error', 'Invalid credentials');
  });

  //test me endpoint returns user data when authenticated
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

    //small delay for session to be saved
    await new Promise((r) => setTimeout(r, 50));

    const res = await agent.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.user).toHaveProperty('username', username);
    expect(res.body.user).toHaveProperty('email', email);
    expect(res.body.user).toHaveProperty('role', 'player');
  });
});
