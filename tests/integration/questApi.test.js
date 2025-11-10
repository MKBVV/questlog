process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import mongoose from 'mongoose';
import request from 'supertest';
import createApp from '../../src/app.js';
import User from '../../src/models/User.js';
import Campaign from '../../src/models/Campaign.js';
import Quest from '../../src/models/Quest.js';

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
  await Promise.all([Quest.deleteMany({}), Campaign.deleteMany({}), User.deleteMany({})]);
});

describe('Quests API', () => {
  test('DM can create quest', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    await agent.post('/api/auth/register').send({
      username: `dm_${unique}`,
      email: `dm_${unique}@example.com`,
      password: 'Password123',
      role: 'dm'
    });

    await agent.post('/api/auth/login').send({
      username: `dm_${unique}`,
      password: 'Password123'
    });

    const c = await agent.post('/api/campaigns').send({ title: 'Test Campaign' });
    const campaignId = c.body._id || c.body.id;
    expect(campaignId).toBeDefined();

    const res = await agent.post('/api/quests').send({
      title: 'Find Treasure',
      description: 'Retrieve the lost gem',
      status: 'active',
      campaign: campaignId
    });

    expect(res.status).toBe(201);
  }, 10000);

  test('player cannot create quest', async () => {
    const dmAgent = request.agent(app);
    const playerAgent = request.agent(app);
    const unique = Date.now();

    await dmAgent.post('/api/auth/register').send({
      username: `dm_${unique}`,
      email: `dm_${unique}@example.com`,
      password: 'Password123',
      role: 'dm'
    });

    await dmAgent.post('/api/auth/login').send({
      username: `dm_${unique}`,
      password: 'Password123'
    });

    const c = await dmAgent.post('/api/campaigns').send({ title: 'QuestWorld' });
    const campaignId = c.body._id || c.body.id;
    expect(campaignId).toBeDefined();

    await playerAgent.post('/api/auth/register').send({
      username: `player_${unique}`,
      email: `player_${unique}@example.com`,
      password: 'Password123',
      role: 'player'
    });

    await playerAgent.post('/api/auth/login').send({
      username: `player_${unique}`,
      password: 'Password123'
    });

    const res = await playerAgent.post('/api/quests').send({
      title: 'Fail Quest',
      description: 'Should be blocked',
      campaign: campaignId
    });

    expect(res.status).toBe(403);
  }, 10000);
});
