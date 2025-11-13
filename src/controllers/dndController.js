//handles fetching data from external dnd 5e api
import { Router } from 'express';
import axios from 'axios';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';

const router = Router();
const DND_API_BASE = 'https://www.dnd5eapi.co/api';

//helper function to fetch from dnd api with error handling
const fetchFromDnDApi = async (endpoint) => {
  try {
    const response = await axios.get(`${DND_API_BASE}${endpoint}`);
    return response.data;
  } catch (error) {
    if (error.response) {
      throw new HttpError(error.response.status, `D&D API error: ${error.response.statusText}`);
    }
    throw new HttpError(500, 'Failed to fetch from D&D API');
  }
};

//get all spells list
router.get('/spells', async (req, res) => {
  const data = await fetchFromDnDApi('/spells');
  res.json({
    count: data.count,
    spells: data.results
  });
});

//get specific spell by index
router.get('/spells/:index', async (req, res) => {
  const { index } = req.params;
  const spell = await fetchFromDnDApi(`/spells/${index}`);
  res.json(spell);
});

//get spells filtered by level
router.get('/spells/level/:level', async (req, res) => {
  const { level } = req.params;
  const allSpells = await fetchFromDnDApi('/spells');

  //fetch all spell details then filter by level using promise.all for concurrent requests
  const spellPromises = allSpells.results.map((spell) => fetchFromDnDApi(`/spells/${spell.index}`));
  const spellDetails = await Promise.all(spellPromises);

  const filteredSpells = spellDetails.filter((spell) => spell.level === parseInt(level));

  res.json({
    level: parseInt(level),
    count: filteredSpells.length,
    spells: filteredSpells
  });
});

//get all monsters list
router.get('/monsters', async (req, res) => {
  const data = await fetchFromDnDApi('/monsters');
  res.json({
    count: data.count,
    monsters: data.results
  });
});

//get specific monster by index
router.get('/monsters/:index', async (req, res) => {
  const { index } = req.params;
  const monster = await fetchFromDnDApi(`/monsters/${index}`);
  res.json(monster);
});

//get monsters filtered by challenge rating
router.get('/monsters/cr/:challengeRating', async (req, res) => {
  const { challengeRating } = req.params;
  const allMonsters = await fetchFromDnDApi('/monsters');

  //fetch all monster details then filter by challenge rating
  const monsterPromises = allMonsters.results.map((monster) =>
    fetchFromDnDApi(`/monsters/${monster.index}`)
  );
  const monsterDetails = await Promise.all(monsterPromises);

  //handles missing challenge_rating field
  const filteredMonsters = monsterDetails.filter(
    (monster) => monster.challenge_rating?.toString() === challengeRating
  );

  res.json({
    challenge_rating: challengeRating,
    count: filteredMonsters.length,
    monsters: filteredMonsters
  });
});

//get all rule sections
router.get('/rules', async (req, res) => {
  const data = await fetchFromDnDApi('/rule-sections');
  res.json({
    count: data.count,
    sections: data.results
  });
});

//get specific rule section by index
router.get('/rules/:index', async (req, res) => {
  const { index } = req.params;
  const rule = await fetchFromDnDApi(`/rule-sections/${index}`);
  res.json(rule);
});

//get all conditions list
router.get('/conditions', async (req, res) => {
  const data = await fetchFromDnDApi('/conditions');
  res.json({
    count: data.count,
    conditions: data.results
  });
});

//get specific condition by index
router.get('/conditions/:index', async (req, res) => {
  const { index } = req.params;
  const condition = await fetchFromDnDApi(`/conditions/${index}`);
  res.json(condition);
});

//get all character classes
router.get('/classes', async (req, res) => {
  const data = await fetchFromDnDApi('/classes');
  res.json({
    count: data.count,
    classes: data.results
  });
});

//get specific class by index
router.get('/classes/:index', async (req, res) => {
  const { index } = req.params;
  const classData = await fetchFromDnDApi(`/classes/${index}`);
  res.json(classData);
});

//get all races list
router.get('/races', async (req, res) => {
  const data = await fetchFromDnDApi('/races');
  res.json({
    count: data.count,
    races: data.results
  });
});

//get specific race by index
router.get('/races/:index', async (req, res) => {
  const { index } = req.params;
  const race = await fetchFromDnDApi(`/races/${index}`);
  res.json(race);
});

//get all equipment list
router.get('/equipment', async (req, res) => {
  const data = await fetchFromDnDApi('/equipment');
  res.json({
    count: data.count,
    equipment: data.results
  });
});

//get specific equipment by index
router.get('/equipment/:index', async (req, res) => {
  const { index } = req.params;
  const equipment = await fetchFromDnDApi(`/equipment/${index}`);
  res.json(equipment);
});

//search across spells monsters and equipment by name
router.get('/search', async (req, res) => {
  const { name } = req.query;

  if (!name) {
    throw new HttpError(400, 'Search query parameter "name" is required');
  }

  const searchTerm = name.toLowerCase();

  //fetch all three categories concurrently using promise.all
  const [spells, monsters, equipment] = await Promise.all([
    fetchFromDnDApi('/spells'),
    fetchFromDnDApi('/monsters'),
    fetchFromDnDApi('/equipment')
  ]);

  //filter each category by checking if name includes search term
  const results = {
    spells: spells.results.filter((item) => item.name.toLowerCase().includes(searchTerm)),
    monsters: monsters.results.filter((item) => item.name.toLowerCase().includes(searchTerm)),
    equipment: equipment.results.filter((item) => item.name.toLowerCase().includes(searchTerm))
  };

  res.json({
    query: name,
    results,
    total: results.spells.length + results.monsters.length + results.equipment.length
  });
});

export default router;
