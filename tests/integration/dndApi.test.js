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
  //import axios module
  const axiosModule = await import('axios');
  originalAxios = axiosModule.default;

  //axios get method to return fake dnd api data
  axiosModule.default.get = jest.fn((url) => {
    //return fake spell list if requesting spells endpoint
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
    //return fake specific spell if requesting spell by index
    if (url.includes('/api/spells/fireball')) {
      return Promise.resolve({
        data: { index: 'fireball', name: 'Fireball', level: 3 }
      });
    }
    //return fake monster list if requesting monsters endpoint
    if (url.endsWith('/api/monsters')) {
      return Promise.resolve({
        data: { count: 1, results: [{ index: 'aboleth', name: 'Aboleth' }] }
      });
    }
    //return fake specific monster if requesting monster by index
    if (url.includes('/api/monsters/aboleth')) {
      return Promise.resolve({
        data: { index: 'aboleth', name: 'Aboleth', challenge_rating: 10 }
      });
    }
    //return fake rule section list if requesting rule sections endpoint
    if (url.endsWith('/api/rule-sections')) {
      return Promise.resolve({
        data: { count: 1, results: [{ index: 'ability-checks', name: 'Ability Checks' }] }
      });
    }
    //return fake specific rule section if requesting rule by index
    if (url.includes('/api/rule-sections/ability-checks')) {
      return Promise.resolve({
        data: {
          index: 'ability-checks',
          name: 'Ability Checks',
          desc: ['A check is a test...']
        }
      });
    }
    //return fake equipment list if requesting equipment endpoint
    if (url.endsWith('/api/equipment')) {
      return Promise.resolve({
        data: { count: 1, results: [{ index: 'rope', name: 'Hempen Rope' }] }
      });
    }

    //return 404 error for any other url not mocked above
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

  //test fetching specific spell by index from dnd api
  test('gets a specific spell by index', async () => {
    const res = await request(app).get('/api/dnd/spells/fireball');
    //make sure it returns successful status code
    expect(res.status).toBe(200);
    //check spell properties exist
    expect(res.body).toHaveProperty('name', 'Fireball');
    expect(res.body).toHaveProperty('level', 3);
  });

  //test fetching monster list from dnd api
  test('lists monsters', async () => {
    const res = await request(app).get('/api/dnd/monsters');
    //make sure it returns successful status code
    expect(res.status).toBe(200);
    //check monster count exists
    expect(res.body.count).toBe(1);
  });

  //test fetching specific rule section from dnd api
  test('gets a rule section', async () => {
    const res = await request(app).get('/api/dnd/rules/ability-checks');
    //make sure it returns successful status code
    expect(res.status).toBe(200);
    //check rule section index exists
    expect(res.body).toHaveProperty('index', 'ability-checks');
  });
});
