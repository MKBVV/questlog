//integration tests for character endpoints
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

//clear all collections after each test
afterEach(async () => {
  const collections = mongoose.connection.collections;
  for (const key in collections) {
    await collections[key].deleteMany({});
  }
});

describe('Characters API', () => {
  //test creating character with valid data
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

    const campaignId = campaignRes.body.campaign?._id || campaignRes.body.campaign?.id;
    expect(campaignId).toBeDefined();

    const res = await agent.post('/api/characters').send({
      name: 'Hero',
      class: 'Fighter',
      race: 'Human',
      level: 1,
      campaign: campaignId
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Character created successfully');
    expect(res.body.character).toHaveProperty('name', 'Hero');
    expect(res.body.character).toHaveProperty('class', 'Fighter');
    expect(res.body.character).toHaveProperty('race', 'Human');
    expect(res.body.character).toHaveProperty('level', 1);
  }, 10000);

  //test authentication is required
  test('requires authentication to create character', async () => {
    const res = await request(app).post('/api/characters').send({
      name: 'Unauthorized Hero',
      class: 'Rogue',
      race: 'Elf',
      level: 1,
      campaign: '507f1f77bcf86cd799439011'
    });

    expect(res.status).toBe(401);
  });

  //test character requires valid campaign
  test('rejects character with non-existent campaign', async () => {
    const agent = request.agent(app);
    const unique = Date.now();

    await agent.post('/api/auth/register').send({
      email: `player_${unique}@example.com`,
      username: `player_${unique}`,
      password: 'Password123',
      role: 'player'
    });

    await agent.post('/api/auth/login').send({
      username: `player_${unique}`,
      password: 'Password123'
    });

    const res = await agent.post('/api/characters').send({
      name: 'Lost Hero',
      class: 'Wizard',
      race: 'Elf',
      level: 1,
      campaign: '507f1f77bcf86cd799439011'
    });

    expect(res.status).toBe(404);
  }, 10000);

  //test validation rejects missing required fields
  test('rejects character with missing required fields', async () => {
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
      title: 'Test Campaign'
    });

    const campaignId = campaignRes.body.campaign?._id || campaignRes.body.campaign?.id;

    const res = await agent.post('/api/characters').send({
      name: 'Incomplete Hero',
      campaign: campaignId
    });

    expect(res.status).toBe(400);
  }, 10000);

  //test default level is 1 when not specified
  test('creates character with default level of 1 when not specified', async () => {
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
      title: 'Campaign Y',
      description: 'Default level test'
    });

    const campaignId = campaignRes.body.campaign?._id || campaignRes.body.campaign?.id;
    expect(campaignId).toBeDefined();

    const res = await agent.post('/api/characters').send({
      name: 'Novice Hero',
      class: 'Wizard',
      race: 'Elf',
      campaign: campaignId
      //level not specified should default to 1
    });

    expect(res.status).toBe(201);
    expect(res.body).toHaveProperty('message', 'Character created successfully');
    expect(res.body.character).toHaveProperty('name', 'Novice Hero');
    expect(res.body.character).toHaveProperty('level', 1);
  }, 10000);
});
