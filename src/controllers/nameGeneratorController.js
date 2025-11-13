//handles fantasy name generation for dnd characters
import { Router } from 'express';
import {
  generateFantasyName,
  getAvailableRaces,
  generateMultipleNames
} from '../utils/fantasyNameGenerator.js';
import { HttpError, BAD_REQUEST } from '../utils/HttpError.js';

const router = Router();

//generate single fantasy name
router.get('/generate', async (req, res) => {
  const { race, gender = 'neutral' } = req.query;

  if (!race) {
    throw new HttpError(BAD_REQUEST, 'Race parameter is required');
  }

  try {
    const name = generateFantasyName(race, gender);
    res.json({
      race,
      gender,
      ...name
    });
  } catch (error) {
    throw new HttpError(BAD_REQUEST, error.message);
  }
});

//generate multiple fantasy names at once
router.get('/generate/multiple', async (req, res) => {
  const { race, gender = 'neutral', count = '5' } = req.query;

  if (!race) {
    throw new HttpError(BAD_REQUEST, 'Race parameter is required');
  }

  const nameCount = parseInt(count);
  if (isNaN(nameCount)) {
    throw new HttpError(BAD_REQUEST, 'Count must be a valid number');
  }

  try {
    const names = generateMultipleNames(race, gender, nameCount);
    res.json({
      race,
      gender,
      count: names.length,
      names
    });
  } catch (error) {
    throw new HttpError(BAD_REQUEST, error.message);
  }
});

//get list of all available races for name generation
router.get('/races', async (_req, res) => {
  const races = getAvailableRaces();
  res.json({
    count: races.length,
    races
  });
});

export default router;
