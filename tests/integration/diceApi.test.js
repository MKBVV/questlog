//integration tests for dice roller endpoints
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
  //test rolling single d20
  test('rolls a d20', async () => {
    const res = await request(app).get('/api/roll/d20');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('dieType', 'd20');
    expect(res.body).toHaveProperty('diceAmount', 1);
    expect(res.body).toHaveProperty('rolls');
    expect(res.body).toHaveProperty('total');
    expect(res.body.rolls[0]).toBeGreaterThanOrEqual(1);
    expect(res.body.rolls[0]).toBeLessThanOrEqual(20);
    expect(res.body.total).toBe(res.body.rolls[0]);
  });

  //test rolling multiple dice with query parameter
  test('rolls multiple dice with diceAmount parameter', async () => {
    const res = await request(app).get('/api/roll/d6?diceAmount=4');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('dieType', 'd6');
    expect(res.body).toHaveProperty('diceAmount', 4);
    expect(res.body.rolls).toHaveLength(4);
    expect(res.body.rolls.every((r) => r >= 1 && r <= 6)).toBe(true);
    const expectedTotal = res.body.rolls.reduce((sum, r) => sum + r, 0);
    expect(res.body.total).toBe(expectedTotal);
  });

  //test invalid die type returns error
  test('returns error for invalid die type', async () => {
    const res = await request(app).get('/api/roll/roll?type=d99');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test validation rejects dice amount over limit
  test('returns error for diceAmount over 100', async () => {
    const res = await request(app).get('/api/roll/d6?diceAmount=101');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test validation rejects zero dice amount
  test('returns error for diceAmount of 0', async () => {
    const res = await request(app).get('/api/roll/d20?diceAmount=0');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test generic roll endpoint requires type parameter
  test('returns error for missing type in generic roll', async () => {
    const res = await request(app).get('/api/roll/roll');
    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });
});
