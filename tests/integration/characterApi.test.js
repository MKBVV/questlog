process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import mongoose from 'mongoose';
import request from 'supertest';
import createApp from '../../src/app.js';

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
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

describe('Characters API', () => {
  test('creates a character successfully', async () => {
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

    const campaignRes = await agent.post('/api/campaigns').send({
      title: 'Campaign X',
      description: 'Sample campaign'
    });

    const campaignId = campaignRes.body._id || campaignRes.body.id;
    expect(campaignId).toBeDefined();

    const res = await agent.post('/api/characters').send({
      name: 'Hero',
      class: 'Fighter',
      race: 'Human',
      level: 1,
      campaign: campaignId
    });

    expect(res.status).toBe(201);
    expect(res.body.name).toBe('Hero');
  }, 10000);
});
