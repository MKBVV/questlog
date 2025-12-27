//handles character management for players in campaigns
import { Router } from 'express';
import Character from '../models/Character.js';
import { validate } from '../middleware/validateRequest.js';
import { characterIdSchema, characterSchema } from '../utils/validator.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
import Campaign from '../models/Campaign.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

//get all characters owned by the authenticated user
router.get('/', requireAuth, async (req, res) => {
  const characters = await Character.find({ player: req.user._id })
    .populate('campaign', 'title dm')
    .populate('player', 'username email')
    .exec();
  res.json(characters);
});

//get single character by id if user owns it or is the campaign dm
router.get('/:id', requireAuth, validate(characterIdSchema), async (req, res) => {
  const character = await Character.findById(req.params.id)
    .populate('campaign', 'title dm players')
    .populate('player', 'username email')
    .exec();

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  const isOwner = String(character.player._id || character.player) === String(req.user._id);
  const isDm = character.campaign && String(character.campaign.dm) === String(req.user._id);
  if (!isOwner && !isDm) {
    throw new HttpError(403, 'You do not have access to this character');
  }

  res.json(character);
});

//create new character; allowed if user is dm or player of the campaign. DM can create for campaign players.
router.post('/', requireAuth, validate(characterSchema), async (req, res) => {
  const {
    name,
    class: charClass,
    race,
    level,
    campaign: campaignId,
    player: playerId,
    gender
  } = req.body;

  //verify campaign exists before creating character
  let campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Campaign not found');
  }

  const requesterIsDm = String(campaign.dm) === String(req.user._id);
  const targetPlayerId = playerId || req.user._id;
  // Ensure players array exists to avoid push/map errors
  if (!Array.isArray(campaign.players)) {
    campaign.players = [];
  }
  const campaignPlayers = campaign.players.map(String);
  const requesterIdStr = String(req.user._id);
  const targetIdStr = String(targetPlayerId);

  // non-DM can only create for themselves
  if (!requesterIsDm && targetIdStr !== requesterIdStr) {
    throw new HttpError(403, 'You can only create your own characters');
  }

  // auto-add target player to campaign if not already in it
  if (!campaignPlayers.includes(targetIdStr)) {
    console.log(`Adding player ${targetIdStr} to campaign ${campaignId}`);
    campaign.players.push(targetPlayerId);
    await campaign.save();
    console.log(`Campaign players after save:`, campaign.players);
  } else {
    console.log(`Player ${targetIdStr} already in campaign`);
  }

  const character = await Character.create({
    name,
    class: charClass,
    race,
    level,
    gender,
    player: targetPlayerId,
    campaign: campaignId
  });

  const populatedCharacter = await Character.findById(character._id)
    .populate('campaign', 'title dm players')
    .populate('player', 'username email')
    .exec();

  res.status(201).json({
    message: 'Character created successfully',
    character: populatedCharacter
  });
});

//update character if user owns it or is campaign dm
router.put('/:id', requireAuth, validate(characterIdSchema), async (req, res) => {
  const character = await Character.findById(req.params.id).populate('campaign', 'title dm');

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  const isOwner = String(character.player) === String(req.user._id);
  const isDm = character.campaign && String(character.campaign.dm) === String(req.user._id);
  if (!isOwner && !isDm) {
    throw new HttpError(403, 'You do not have permission to update this character');
  }

  const updates = req.body;
  delete updates.player;
  delete updates.campaign;

  Object.assign(character, updates);
  await character.save();

  const populatedCharacter = await Character.findById(character._id)
    .populate('campaign', 'title dm players')
    .populate('player', 'username email')
    .exec();

  res.json({
    message: 'Character updated successfully',
    character: populatedCharacter
  });
});

//delete character if user owns it or is campaign dm
router.delete('/:id', requireAuth, validate(characterIdSchema), async (req, res) => {
  const character = await Character.findById(req.params.id).populate('campaign', 'dm');

  if (!character) {
    throw new HttpError(NOT_FOUND, 'Could not find character');
  }

  const isOwner = String(character.player) === String(req.user._id);
  const isDm = character.campaign && String(character.campaign.dm) === String(req.user._id);
  if (!isOwner && !isDm) {
    throw new HttpError(403, 'You do not have permission to delete this character');
  }

  await Character.deleteOne({ _id: req.params.id });

  res.status(204).end();
});

export default router;
