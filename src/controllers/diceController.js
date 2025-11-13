//handles dice rolling functionality for dnd gameplay
import { Router } from 'express';
import { rollDice } from '../utils/diceRoller.js';
import { HttpError, BAD_REQUEST } from '../utils/HttpError.js';

const router = Router();

//creates endpoint handler for specific die size
const createDieEndpoint = (dieSize) => {
  return async (req, res) => {
    const diceAmount = req.query.diceAmount ? parseInt(req.query.diceAmount) : 1;

    if (isNaN(diceAmount) || diceAmount < 1) {
      throw new HttpError(BAD_REQUEST, 'Dice amount must be a positive number');
    }

    try {
      const result = rollDice(dieSize, diceAmount);
      res.json(result);
    } catch (error) {
      throw new HttpError(BAD_REQUEST, error.message);
    }
  };
};

//individual endpoints for each die type
router.get('/d4', createDieEndpoint(4));
router.get('/d6', createDieEndpoint(6));
router.get('/d8', createDieEndpoint(8));
router.get('/d10', createDieEndpoint(10));
router.get('/d12', createDieEndpoint(12));
router.get('/d20', createDieEndpoint(20));
router.get('/d100', createDieEndpoint(100));

//generic roll endpoint accepts any die type as query param
router.get('/roll', async (req, res) => {
  const { type, diceAmount } = req.query;

  if (!type) {
    throw new HttpError(BAD_REQUEST, 'Missing required parameter: type (e.g., d20)');
  }

  //regex extracts number from die type string like d20
  const match = type.match(/^d(\d+)$/i);
  if (!match) {
    throw new HttpError(
      BAD_REQUEST,
      'Invalid die type format. Use d4, d6, d8, d10, d12, d20, or d100'
    );
  }

  const dieSize = parseInt(match[1]);
  const amount = diceAmount ? parseInt(diceAmount) : 1;

  if (isNaN(amount) || amount < 1) {
    throw new HttpError(BAD_REQUEST, 'Dice amount must be a positive number');
  }

  try {
    const result = rollDice(dieSize, amount);
    res.json(result);
  } catch (error) {
    throw new HttpError(BAD_REQUEST, error.message);
  }
});

export default router;
