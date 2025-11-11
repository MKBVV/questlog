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

describe('Dice Roller API', () => {
  test('rolls a d20', async () => {
    const res = await request(app).get('/api/dice/d20');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('dieType', 'd20');
    expect(res.body).toHaveProperty('rolls');
    expect(res.body.rolls[0]).toBeGreaterThanOrEqual(1);
    expect(res.body.rolls[0]).toBeLessThanOrEqual(20);
  });

  test('returns error for invalid die type', async () => {
    const res = await request(app).get('/api/dice/roll?type=d99');
    expect(res.status).toBe(400);
  });
});
