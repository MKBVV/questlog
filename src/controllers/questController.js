import { Router } from 'express';
import Quest from '../models/Quest.js';
import Campaign from '../models/Campaign.js';
import { validate } from '../middleware/validateRequest.js';
import { questSchema, questIdSchema } from '../utils/validator.js';
import { HttpError, NOT_FOUND, FORBIDDEN } from '../utils/HttpError.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.get('/', async (req, res) => {
  const quests = await Quest.find().populate('campaign', 'title dm').exec();
  res.json(quests);
});

router.get('/:id', validate(questIdSchema), async (req, res) => {
  const quest = await Quest.findById(req.params.id).populate('campaign', 'title dm players').exec();

  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Could not find quest');
  }

  res.json(quest);
});

router.post('/', requireAuth, validate(questSchema), async (req, res) => {
  const { title, description, status, campaign: campaignId } = req.body;

  const campaign = await Campaign.findById(campaignId);
  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Campaign not found');
  }

  if (String(campaign.dm) !== String(req.user._id)) {
    throw new HttpError(FORBIDDEN, 'Only the DM can create quests');
  }

  const quest = await Quest.create({
    title,
    description,
    status,
    campaign: campaignId
  });

  campaign.quests.push(quest._id);
  await campaign.save();

  const populatedQuest = await quest.populate('campaign', 'title');
  res.status(201).json({
    message: 'Quest created successfully',
    quest: populatedQuest
  });
});

router.put('/:id', requireAuth, validate(questIdSchema), async (req, res) => {
  const quest = await Quest.findById(req.params.id);
  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Quest not found');
  }

  const campaign = await Campaign.findById(quest.campaign);
  if (String(campaign.dm) !== String(req.user._id)) {
    throw new HttpError(FORBIDDEN, 'Only the DM can update quests');
  }

  Object.assign(quest, req.body);
  await quest.save();

  const populatedQuest = await quest.populate('campaign', 'title');
  res.json({
    message: 'Quest updated successfully',
    quest: populatedQuest
  });
});

router.delete('/:id', requireAuth, validate(questIdSchema), async (req, res) => {
  const quest = await Quest.findById(req.params.id);
  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Quest not found');
  }

  const campaign = await Campaign.findById(quest.campaign);
  if (String(campaign.dm) !== String(req.user._id)) {
    throw new HttpError(FORBIDDEN, 'Only the DM can delete quests');
  }

  await Quest.deleteOne({ _id: req.params.id });

  campaign.quests = campaign.quests.filter((q) => String(q) !== String(req.params.id));
  await campaign.save();

  res.status(204).end();
});

export default router;
