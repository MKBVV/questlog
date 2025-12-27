//handles quest management within campaigns
import { Router } from 'express';
import Quest from '../models/Quest.js';
import Campaign from '../models/Campaign.js';
import { validate } from '../middleware/validateRequest.js';
import { questSchema, questIdSchema } from '../utils/validator.js';
import { HttpError, NOT_FOUND, FORBIDDEN } from '../utils/HttpError.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

//get all quests across campaigns
router.get('/', async (req, res) => {
  const quests = await Quest.find().populate('createdBy', 'username email').exec();
  res.json(quests);
});

//get single quest by id
router.get('/:id', validate(questIdSchema), async (req, res) => {
  const quest = await Quest.findById(req.params.id).populate('createdBy', 'username email').exec();

  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Could not find quest');
  }

  res.json(quest);
});

//create new quest - quest is created standalone, not tied to a campaign yet
router.post('/', requireAuth, validate(questSchema), async (req, res) => {
  const { title, description } = req.body;

  const quest = await Quest.create({
    title,
    description,
    status: 'active',
    createdBy: req.user._id
  });

  // Populate createdBy before returning
  const populatedQuest = await Quest.findById(quest._id)
    .populate('createdBy', 'username email')
    .exec();

  res.status(201).json({
    message: 'Quest created successfully',
    quest: populatedQuest
  });
});

//update quest if user is the creator
router.put('/:id', requireAuth, validate(questIdSchema), async (req, res) => {
  const quest = await Quest.findById(req.params.id);
  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Quest not found');
  }

  //check if user is the creator of the quest
  const isCreator = String(quest.createdBy) === String(req.user._id);

  if (!isCreator) {
    throw new HttpError(FORBIDDEN, 'Only the quest creator can update this quest');
  }

  Object.assign(quest, req.body);
  await quest.save();

  const updatedQuest = await Quest.findById(quest._id)
    .populate('createdBy', 'username email')
    .exec();

  res.json({
    message: 'Quest updated successfully',
    quest: updatedQuest
  });
});

//delete quest if user is the creator
router.delete('/:id', requireAuth, validate(questIdSchema), async (req, res) => {
  const quest = await Quest.findById(req.params.id);
  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Quest not found');
  }

  //check if user is the creator of the quest
  const isCreator = String(quest.createdBy) === String(req.user._id);

  if (!isCreator) {
    throw new HttpError(FORBIDDEN, 'Only the quest creator can delete this quest');
  }

  //delete quest document
  await Quest.deleteOne({ _id: req.params.id });

  //remove quest reference from ALL campaigns that have it
  //quests array contains objects with { quest: ObjectId, status: enum }, so we need to pull by quest field
  await Campaign.updateMany({}, { $pull: { quests: { quest: req.params.id } } });

  res.status(204).end();
});

export default router;
