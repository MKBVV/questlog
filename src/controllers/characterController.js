import { Router } from 'express';
import Character from '../models/Character.js';
import { validate } from '../middleware/validateRequest.js';
import { characterIdSchema, characterSchema } from '../utils/validator.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
import Campaign from '../models/Campaign.js';

const router = Router();

router.get('/', async (req, res) => {
  const characters = await Character.find({ player: req.session.userId })
    .populate('campaign', 'title')
    .exec();
  res.json(characters);
});

router.get('/:id', validate(characterIdSchema), async (req, res) => {
  const character = await Character.findOne({
    _id: req.params.id,
    player: req.session.userId
  })
    .populate('campaign', 'title dm players')
    .exec();

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.json(character);
});

router.post('/', validate(characterSchema), async (req, res) => {
  const { name, class: charClass, race, level, campaign: campaignId } = req.body;

  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Campaign not found');
  }

  if (
    String(campaign.dm) !== String(req.session.userId) &&
    !campaign.players.includes(req.session.userId)
  ) {
    throw new HttpError(403, 'You must be a member of the campaign to create a character');
  }

  const character = await Character.create({
    name,
    class: charClass,
    race,
    level,
    player: req.session.userId,
    campaign: campaignId
  });

  res.status(201).json(await character.populate('campaign', 'title'));
});

router.put('/:id', validate(characterIdSchema), async (req, res) => {
  const updates = req.body;
  delete updates.player;

  const character = await Character.findOneAndUpdate(
    { _id: req.params.id, player: req.session.userId },
    updates,
    { new: true }
  ).populate('campaign', 'title');

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.json(character);
});

router.delete('/:id', validate(characterIdSchema), async (req, res) => {
  const result = await Character.findOneAndDelete({
    _id: req.params.id,
    player: req.session.userId
  }).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.status(204).end();
});

export default router;
