//integration tests for quest endpoints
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

//clear all quest campaign and user data after each test
afterEach(async () => {
  await Promise.all([Quest.deleteMany({}), Campaign.deleteMany({}), User.deleteMany({})]);
});

describe('Quests API', () => {
  //test dm can create quest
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
    const campaignId = c.body.campaign?._id || c.body.campaign?.id;
    expect(campaignId).toBeDefined();

    const res = await agent.post('/api/quests').send({
      title: 'Find Treasure',
      description: 'Retrieve the lost gem',
      status: 'active',
      campaign: campaignId
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Quest created successfully');
    expect(res.body.quest).toHaveProperty('title', 'Find Treasure');
    expect(res.body.quest).toHaveProperty('description', 'Retrieve the lost gem');
    expect(res.body.quest).toHaveProperty('status', 'active');
  }, 10000);

  //test only dm can create quests not players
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
    const campaignId = c.body.campaign?._id || c.body.campaign?.id;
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
    expect(res.body).toHaveProperty('error', 'Only the DM can create quests');
  }, 10000);

  //test authentication is required
  test('requires authentication to create quest', async () => {
    const res = await request(app).post('/api/quests').send({
      title: 'Unauthorized Quest',
      description: 'Should fail',
      campaign: '507f1f77bcf86cd799439011'
    });

    expect(res.status).toBe(401);
  });

  //test quest requires valid campaign
  test('rejects quest with non-existent campaign', async () => {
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

    const res = await agent.post('/api/quests').send({
      title: 'Lost Quest',
      description: 'No campaign',
      campaign: '507f1f77bcf86cd799439011'
    });

    expect(res.status).toBe(404);
    expect(res.body).toHaveProperty('error', 'Campaign not found');
  }, 10000);

  //test 404 for nonexistent quest
  test('returns 404 for non-existent quest', async () => {
    const res = await request(app).get('/api/quests/507f1f77bcf86cd799439011');
    expect(res.status).toBe(404);
  });

  //test validation rejects invalid objectid format
  test('returns 400 for invalid quest ID format', async () => {
    const res = await request(app).get('/api/quests/invalid-quest-id');
    expect(res.status).toBe(400);
  });
});
