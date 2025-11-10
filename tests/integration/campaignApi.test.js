process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import mongoose from 'mongoose';
import request from 'supertest';
import createApp from '../../src/app.js';
import User from '../../src/models/User.js';
import Campaign from '../../src/models/Campaign.js';

let app;

beforeAll(async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  app = createApp();
}, 10000);

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.connection.close();
}, 10000);

afterEach(async () => {
  await Campaign.deleteMany({});
  await User.deleteMany({});
});

describe('Campaigns API', () => {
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
    expect(res.body.title).toBe('Test Campaign');
  });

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
  });
});
