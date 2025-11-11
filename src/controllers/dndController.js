import { Router } from 'express';
import axios from 'axios';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';

const router = Router();
const DND_API_BASE = 'https://www.dnd5eapi.co/api';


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

router.get('/spells', async (req, res) => {
  const data = await fetchFromDnDApi('/spells');
  res.json({
    count: data.count,
    spells: data.results
  });
});

router.get('/spells/:index', async (req, res) => {
  const { index } = req.params;
  const spell = await fetchFromDnDApi(`/spells/${index}`);
  res.json(spell);
});

router.get('/spells/level/:level', async (req, res) => {
  const { level } = req.params;
  const allSpells = await fetchFromDnDApi('/spells');

  const spellPromises = allSpells.results.map((spell) => fetchFromDnDApi(`/spells/${spell.index}`));
  const spellDetails = await Promise.all(spellPromises);

  const filteredSpells = spellDetails.filter((spell) => spell.level === parseInt(level));

  res.json({
    level: parseInt(level),
    count: filteredSpells.length,
    spells: filteredSpells
  });
});

router.get('/monsters', async (req, res) => {
  const data = await fetchFromDnDApi('/monsters');
  res.json({
    count: data.count,
    monsters: data.results
  });
});

router.get('/monsters/:index', async (req, res) => {
  const { index } = req.params;
  const monster = await fetchFromDnDApi(`/monsters/${index}`);
  res.json(monster);
});

router.get('/monsters/cr/:challengeRating', async (req, res) => {
  const { challengeRating } = req.params;
  const allMonsters = await fetchFromDnDApi('/monsters');

  const monsterPromises = allMonsters.results.map((monster) =>
    fetchFromDnDApi(`/monsters/${monster.index}`)
  );
  const monsterDetails = await Promise.all(monsterPromises);

  const filteredMonsters = monsterDetails.filter(
    (monster) => monster.challenge_rating?.toString() === challengeRating
  );

  res.json({
    challenge_rating: challengeRating,
    count: filteredMonsters.length,
    monsters: filteredMonsters
  });
});

router.get('/rules', async (req, res) => {
  const data = await fetchFromDnDApi('/rule-sections');
  res.json({
    count: data.count,
    sections: data.results
  });
});

router.get('/rules/:index', async (req, res) => {
  const { index } = req.params;
  const rule = await fetchFromDnDApi(`/rule-sections/${index}`);
  res.json(rule);
});

router.get('/conditions', async (req, res) => {
  const data = await fetchFromDnDApi('/conditions');
  res.json({
    count: data.count,
    conditions: data.results
  });
});

router.get('/conditions/:index', async (req, res) => {
  const { index } = req.params;
  const condition = await fetchFromDnDApi(`/conditions/${index}`);
  res.json(condition);
});

router.get('/classes', async (req, res) => {
  const data = await fetchFromDnDApi('/classes');
  res.json({
    count: data.count,
    classes: data.results
  });
});

router.get('/classes/:index', async (req, res) => {
  const { index } = req.params;
  const classData = await fetchFromDnDApi(`/classes/${index}`);
  res.json(classData);
});

router.get('/races', async (req, res) => {
  const data = await fetchFromDnDApi('/races');
  res.json({
    count: data.count,
    races: data.results
  });
});

router.get('/races/:index', async (req, res) => {
  const { index } = req.params;
  const race = await fetchFromDnDApi(`/races/${index}`);
  res.json(race);
});

router.get('/equipment', async (req, res) => {
  const data = await fetchFromDnDApi('/equipment');
  res.json({
    count: data.count,
    equipment: data.results
  });
});

router.get('/equipment/:index', async (req, res) => {
  const { index } = req.params;
  const equipment = await fetchFromDnDApi(`/equipment/${index}`);
  res.json(equipment);
});

router.get('/search', async (req, res) => {
  const { name } = req.query;

  if (!name) {
    throw new HttpError(400, 'Search query parameter "name" is required');
  }

  const searchTerm = name.toLowerCase();

  const [spells, monsters, equipment] = await Promise.all([
    fetchFromDnDApi('/spells'),
    fetchFromDnDApi('/monsters'),
    fetchFromDnDApi('/equipment')
  ]);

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
