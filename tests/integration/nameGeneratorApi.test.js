//integration tests for fantasy name generator endpoints
process.env.NODE_ENV = 'test';
import dotenv from 'dotenv';
dotenv.config({ path: '.env.test' });

import request from 'supertest';
import createApp from '../../src/app.js';

let app;

beforeAll(() => {
  app = createApp();
});

describe('Fantasy Name Generator API', () => {
  //test name generation for specific race and gender
  test('generates a name for Elf with male gender', async () => {
    const res = await request(app).get('/api/names/generate?race=Elf&gender=male');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('race', 'Elf');
    expect(res.body).toHaveProperty('gender', 'male');
    expect(res.body).toHaveProperty('firstName');
    expect(res.body).toHaveProperty('lastName');
    expect(res.body).toHaveProperty('fullName');
    expect(res.body.firstName).toBeTruthy();
  });

  //test name generation with different gender
  test('generates a name for Human with female gender', async () => {
    const res = await request(app).get('/api/names/generate?race=Human&gender=female');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('race', 'Human');
    expect(res.body).toHaveProperty('gender', 'female');
    expect(res.body).toHaveProperty('firstName');
    expect(res.body).toHaveProperty('fullName');
  });

  //test neutral gender randomly picks male or female
  test('generates a name with neutral gender (randomly picks male or female)', async () => {
    const res = await request(app).get('/api/names/generate?race=Dwarf&gender=neutral');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('race', 'Dwarf');
    expect(res.body).toHaveProperty('gender', 'neutral');
    expect(res.body).toHaveProperty('firstName');
    expect(res.body).toHaveProperty('fullName');
  });

  //test default gender is neutral
  test('generates a name without gender parameter (defaults to neutral)', async () => {
    const res = await request(app).get('/api/names/generate?race=Halfling');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('race', 'Halfling');
    expect(res.body).toHaveProperty('firstName');
    expect(res.body).toHaveProperty('fullName');
  });

  //test all supported races work correctly
  test('generates names for all supported races', async () => {
    const races = [
      'Human',
      'Elf',
      'Dwarf',
      'Halfling',
      'Dragonborn',
      'Gnome',
      'Half-Elf',
      'Half-Orc',
      'Tiefling'
    ];

    for (const race of races) {
      const res = await request(app).get(`/api/names/generate?race=${race}&gender=male`);

      if (res.status !== 200) {
        console.log(
          `Failed for race: ${race}, Status: ${res.status}, Error: ${JSON.stringify(res.body)}`
        );
      }

      expect(res.status).toBe(200);
      expect(res.body).toHaveProperty('race', race);
      expect(res.body).toHaveProperty('firstName');
      expect(res.body.firstName).toBeTruthy();
    }
  });

  //test missing race parameter returns error
  test('returns error for missing race parameter', async () => {
    const res = await request(app).get('/api/names/generate');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error', 'Race parameter is required');
  });

  //test invalid race returns error
  test('returns error for invalid race', async () => {
    const res = await request(app).get('/api/names/generate?race=InvalidRace&gender=male');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test multiple names generation with specific count
  test('generates multiple names', async () => {
    const res = await request(app).get(
      '/api/names/generate/multiple?race=Elf&gender=female&count=3'
    );

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('race', 'Elf');
    expect(res.body).toHaveProperty('gender', 'female');
    expect(res.body).toHaveProperty('count', 3);
    expect(res.body).toHaveProperty('names');
    expect(Array.isArray(res.body.names)).toBe(true);
    expect(res.body.names.length).toBe(3);
    res.body.names.forEach((name) => {
      expect(name).toHaveProperty('firstName');
      expect(name).toHaveProperty('lastName');
      expect(name).toHaveProperty('fullName');
    });
  });

  //test default count is 5
  test('generates multiple names with default count of 5', async () => {
    const res = await request(app).get('/api/names/generate/multiple?race=Human&gender=male');

    expect(res.status).toBe(200);
    expect(res.body.count).toBe(5);
    expect(res.body.names.length).toBe(5);
  });

  //test count over 20 returns error
  test('returns error for count over 20', async () => {
    const res = await request(app).get('/api/names/generate/multiple?race=Dwarf&count=25');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test count less than 1 returns error
  test('returns error for count less than 1', async () => {
    const res = await request(app).get('/api/names/generate/multiple?race=Gnome&count=0');

    expect(res.status).toBe(400);
    expect(res.body).toHaveProperty('error');
  });

  //test races endpoint returns all available races
  test('lists all available races', async () => {
    const res = await request(app).get('/api/names/races');

    expect(res.status).toBe(200);
    expect(res.body).toHaveProperty('count');
    expect(res.body).toHaveProperty('races');
    expect(Array.isArray(res.body.races)).toBe(true);
    expect(res.body.races).toContain('Human');
    expect(res.body.races).toContain('Elf');
    expect(res.body.races).toContain('Dwarf');
    expect(res.body.races).toContain('Halfling');
    expect(res.body.races).toContain('Dragonborn');
    expect(res.body.races).toContain('Gnome');
    expect(res.body.races).toContain('Half-Elf');
    expect(res.body.races).toContain('Half-Orc');
    expect(res.body.races).toContain('Tiefling');
    expect(res.body.count).toBe(9);
  });
});
