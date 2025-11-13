//integration tests for campaign endpoints
process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import mongoose from 'mongoose';
import request from 'supertest';
import createApp from '../../src/app.js';
import User from '../../src/models/User.js';
import Campaign from '../../src/models/Campaign.js';

let app;

//connect to test database with extended timeout
beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  app = createApp();
}, 10000);

//cleanup after all tests
afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}, 10000);

//clear collections after each test for isolation
afterEach(async () => {
  await Campaign.deleteMany({});
  await User.deleteMany({});
});

describe('Campaigns API', () => {
  //test authenticated user can create campaign
  test('creates a campaign as DM', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    await agent.post('/api/auth/register').send({
      email: `dm_${unique}@example.com`,
      username: `dmuser_${unique}`,
      password: 'Password123',
      role: 'dm'
    });

    await agent.post('/api/auth/login').send({
      username: `dmuser_${unique}`,
      password: 'Password123'
    });

    const res = await agent.post('/api/campaigns').send({
      title: 'Test Campaign',
      description: 'Adventure campaign test'
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Campaign created successfully');
    expect(res.body.campaign).toHaveProperty('title', 'Test Campaign');
    expect(res.body.campaign).toHaveProperty('description', 'Adventure campaign test');
    expect(res.body.campaign).toHaveProperty('dm');
  });

  //test unauthenticated request is rejected
  test('requires authentication to create campaign', async () => {
    const res = await request(app).post('/api/campaigns').send({
      title: 'Unauthorized Campaign',
      description: 'Should fail'
    });

    expect(res.status).toBe(401);
  });

  //test validation rejects missing required fields
  test('rejects campaign with missing title', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    await agent.post('/api/auth/register').send({
      email: `dm_${unique}@example.com`,
      username: `dmuser_${unique}`,
      password: 'Password123',
      role: 'dm'
    });

    await agent.post('/api/auth/login').send({
      username: `dmuser_${unique}`,
      password: 'Password123'
    });

    const res = await agent.post('/api/campaigns').send({
      description: 'Missing title'
    });

    expect(res.status).toBe(400);
  });

  //test get all campaigns endpoint
  test('lists all campaigns', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    await agent.post('/api/auth/register').send({
      email: `dm2_${unique}@example.com`,
      username: `dm2user_${unique}`,
      password: 'Password123',
      role: 'dm'
    });

    await agent.post('/api/auth/login').send({
      username: `dm2user_${unique}`,
      password: 'Password123'
    });

    await agent.post('/api/campaigns').send({ title: 'Campaign A' });
    await agent.post('/api/campaigns').send({ title: 'Campaign B' });

    const res = await agent.get('/api/campaigns');
    expect(res.status).toBe(200);
    expect(Array.isArray(res.body)).toBe(true);
    expect(res.body.length).toBeGreaterThanOrEqual(2);
    expect(res.body.some((c) => c.title === 'Campaign A')).toBe(true);
    expect(res.body.some((c) => c.title === 'Campaign B')).toBe(true);
  });

  //test 404 for nonexistent campaign
  test('returns 404 for non-existent campaign', async () => {
    const validId = '507f1f77bcf86cd799439011';
    const res = await request(app).get(`/api/campaigns/${validId}`);
    expect(res.status).toBe(404);
  });

  //test validation rejects invalid objectid format
  test('returns 400 for invalid campaign ID format', async () => {
    const res = await request(app).get('/api/campaigns/invalid-id-format');
    expect(res.status).toBe(400);
  });
});
