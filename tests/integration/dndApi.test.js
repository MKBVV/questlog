//integration tests for dnd 5e api endpoints
process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import mongoose from 'mongoose';
import { jest } from '@jest/globals';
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

let originalAxios;

//axios calls to dnd api with fake data
beforeEach(async () => {
  const axiosModule = await import('axios');
  originalAxios = axiosModule.default;

  //axios get method to return fake dnd api data
  axiosModule.default.get = jest.fn((url) => {
    if (url.endsWith('/api/spells')) {
      return Promise.resolve({
        data: {
          count: 2,
          results: [
            { index: 'fireball', name: 'Fireball' },
            { index: 'acid-arrow', name: 'Acid Arrow' }
          ]
        }
      });
    }
    if (url.includes('/api/spells/fireball')) {
      return Promise.resolve({
        data: { index: 'fireball', name: 'Fireball', level: 3 }
      });
    }
    if (url.endsWith('/api/monsters')) {
      return Promise.resolve({
        data: { count: 1, results: [{ index: 'aboleth', name: 'Aboleth' }] }
      });
    }
    if (url.includes('/api/monsters/aboleth')) {
      return Promise.resolve({
        data: { index: 'aboleth', name: 'Aboleth', challenge_rating: 10 }
      });
    }
    if (url.endsWith('/api/rule-sections')) {
      return Promise.resolve({
        data: { count: 1, results: [{ index: 'ability-checks', name: 'Ability Checks' }] }
      });
    }
    if (url.includes('/api/rule-sections/ability-checks')) {
      return Promise.resolve({
        data: {
          index: 'ability-checks',
          name: 'Ability Checks',
          desc: ['A check is a test...']
        }
      });
    }
    if (url.endsWith('/api/equipment')) {
      return Promise.resolve({
        data: { count: 1, results: [{ index: 'rope', name: 'Hempen Rope' }] }
      });
    }

    return Promise.reject({
      response: { status: 404, statusText: 'Not found' }
    });
  });
});

describe('D&D 5e Public API Proxy', () => {
  //test fetching spell list from dnd api
  test('lists spells', async () => {
    const res = await request(app).get('/api/dnd/spells');
    //make sure it returns successful status code
    expect(res.status).toBe(200);
    //check spell count and spells array exist
    expect(res.body.count).toBe(2);
    expect(Array.isArray(res.body.spells)).toBe(true);
  });

  test('gets a specific spell by index', async () => {
    const res = await request(app).get('/api/dnd/spells/fireball');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('name', 'Fireball');
    expect(res.body).toHaveProperty('level', 3);
  });

  test('lists monsters', async () => {
    const res = await request(app).get('/api/dnd/monsters');
    expect(res.status).toBe(200);
    expect(res.body.count).toBe(1);
  });

  test('gets a rule section', async () => {
    const res = await request(app).get('/api/dnd/rules/ability-checks');
    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('index', 'ability-checks');
  });
});
