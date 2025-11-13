//handles character management for players in campaigns
import { Router } from 'express';
import Character from '../models/Character.js';
import { validate } from '../middleware/validateRequest.js';
import { characterIdSchema, characterSchema } from '../utils/validator.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
import Campaign from '../models/Campaign.js';

const router = Router();

//get all characters owned by the authenticated user
router.get('/', async (req, res) => {
  const characters = await Character.find({ player: req.user._id })
    .populate('campaign', 'title')
    .exec();
  res.json(characters);
});

//get single character by id only if user owns it
router.get('/:id', validate(characterIdSchema), async (req, res) => {
  const character = await Character.findOne({
    _id: req.params.id,
    player: req.user._id
  })
    .populate('campaign', 'title dm players')
    .exec();

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.json(character);
});

//create new character if user is part of the campaign
router.post('/', validate(characterSchema), async (req, res) => {
  const { name, class: charClass, race, level, campaign: campaignId } = req.body;

  //verify campaign exists before creating character
  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Campaign not found');
  }

  //check if user is dm or player in the campaign using string comparison
  if (String(campaign.dm) !== String(req.user._id) && !campaign.players.includes(req.user._id)) {
    throw new HttpError(403, 'You must be a member of the campaign to create a character');
  }

  const character = await Character.create({
    name,
    class: charClass,
    race,
    level,
    player: req.user._id,
    campaign: campaignId
  });

  const populatedCharacter = await character.populate('campaign', 'title');
  res.status(201).json({
    message: 'Character created successfully',
    character: populatedCharacter
  });
});

//update character but only if user owns it
router.put('/:id', validate(characterIdSchema), async (req, res) => {
  const updates = req.body;
  //prevent changing the player field
  delete updates.player;

  const character = await Character.findOneAndUpdate(
    { _id: req.params.id, player: req.user._id },
    updates,
    { new: true }
  ).populate('campaign', 'title');

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.json({
    message: 'Character updated successfully',
    character
  });
});

//delete character but only if user owns it
router.delete('/:id', validate(characterIdSchema), async (req, res) => {
  const result = await Character.findOneAndDelete({
    _id: req.params.id,
    player: req.user._id
  }).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  res.status(204).end();
});

export default router;
