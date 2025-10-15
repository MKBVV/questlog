import { Router } from 'express';
import Character from '../models/Character.js';
import { validate } from '../middleware/validateRequest.js';
import { characterIdSchema, characterSchema } from '../utils/validators.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
const SUCCESS_NO_CONTENT = 204;

const charactersRouter = Router();

charactersRouter.get('/', async (req, res) => {
  const characters = await Character.find({ player: req.session.userId }).exec();
  res.json(characters);
});

charactersRouter.get('/:id', validate(characterIdSchema), async (req, res) => {
  const character = await Character.findOne({
    _id: req.params.id,
    player: req.session.userId
  }).exec();

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.json(character);
});

charactersRouter.post('/', validate(characterSchema), async (req, res) => {
  const { name, class: charClass, race, level, campaign } = req.body;

  const character = await Character.create({
    name,
    class: charClass,
    race,
    level,
    player: req.session.userId,
    campaign
  });

  res.status(201).json(character);
});

charactersRouter.delete('/:id', validate(characterIdSchema), async (req, res) => {
  const result = await Character.findOneAndDelete({
    _id: req.params.id,
    player: req.session.userId
  }).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.status(SUCCESS_NO_CONTENT).end();
});

export default charactersRouter;
