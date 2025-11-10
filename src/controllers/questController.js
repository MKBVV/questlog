// src/controllers/questController.js (router-style example)
import { Router } from 'express';
import { body, param } from 'express-validator';
import Quest from '../models/Quest.js';
import Campaign from '../models/Campaign.js';
import { validate } from '../middleware/validateRequest.js';
import { requireAuth, requireRole } from '../middleware/auth.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
const SUCCESS_NO_CONTENT = 204;

const router = Router();

// public
router.get('/', async (req, res) => {
  const quests = await Quest.find().populate('campaign').exec();
  res.json(quests);
});

router.get('/:id', param('id').isMongoId(), validate, async (req, res) => {
  const quest = await Quest.findById(req.params.id).populate('campaign').exec();
  if (!quest) throw new HttpError(NOT_FOUND, 'Could not find quest');
  res.json(quest);
});

// create: only for campaign DM or players 
router.post(
  '/',
  requireAuth,
  body('title').isString().isLength({ min: 3 }),
  body('campaign').isMongoId(),
  validate,
  async (req, res) => {
    const { title, description, status, campaign } = req.body;
    const userId = req.session.userId;
    let campaignDoc = await Campaign.findOne({ _id: campaign, dm: userId }).exec();
    if (!campaignDoc) {
      campaignDoc = await Campaign.findOne({ _id: campaign, players: userId }).exec();
    }
    if (!campaignDoc) throw new HttpError(NOT_FOUND, 'You are not part of this campaign');
    const quest = await Quest.create({ title, description, status, campaign });
    res.status(201).json(quest);
  }
);

// update: only DM or admin
router.put(
  '/:id',
  requireAuth,
  param('id').isMongoId(),
  body('status').optional().isIn(['active', 'completed']),
  validate,
  async (req, res) => {
    const quest = await Quest.findById(req.params.id).exec();
    if (!quest) throw new HttpError(NOT_FOUND, 'Quest not found');
    const camp = await Campaign.findById(quest.campaign).exec();
    if (req.user.role !== 'admin' && String(camp.dm) !== String(req.user._id)) {
      throw new HttpError(403, 'Not allowed to update this quest');
    }
    Object.assign(quest, req.body);
    await quest.save();
    res.json(quest);
  }
);

// delete: only DM or admin
router.delete('/:id', requireAuth, param('id').isMongoId(), validate, async (req, res) => {
  const quest = await Quest.findById(req.params.id).exec();
  if (!quest) throw new HttpError(NOT_FOUND, 'Could not find quest');
  const camp = await Campaign.findById(quest.campaign).exec();
  if (req.user.role !== 'admin' && String(camp.dm) !== String(req.user._id)) {
    throw new HttpError(403, 'Not allowed to delete this quest');
  }
  await Quest.deleteOne({ _id: req.params.id });
  camp.quests = camp.quests.filter((q) => String(q) !== String(req.params.id));
  await camp.save();
  res.status(SUCCESS_NO_CONTENT).end();
});

export default router;
