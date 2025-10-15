import { Router } from 'express';
import Campaign from '../models/Campaign.js';
import { validate } from '../middleware/validateRequest.js';
import { campaignIdSchema, campaignSchema } from '../utils/validators.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';

const SUCCESS_NO_CONTENT = 204;

const campaignsRouter = Router();

campaignsRouter.get('/', async (req, res) => {
  const userId = req.session.userId;

  const asDm = await Campaign.find({ dm: userId }).exec();
  const asPlayer = await Campaign.find({ players: userId }).exec();

  const campaignGroup = new Map();
  [...asDm, ...asPlayer].forEach((user) => campaignGroup.set(user._id.toString(), user));

  res.json(Array.from(campaignGroup.values()));
});

campaignsRouter.get('/:id', validate(campaignIdSchema), async (req, res) => {
  const userId = req.session.userId;
  const campaignId = req.params.id;

  let campaign = await Campaign.findOne({ _id: campaignId, dm: userId }).exec();
  if (!campaign) {
    campaign = await Campaign.findOne({ _id: campaignId, players: userId }).exec();
  }

  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Could not find campaign');
  }

  res.json(campaign);
});

campaignsRouter.post('/', validate(campaignSchema), async (req, res) => {
  const { title, description, players } = req.body;

  const campaign = await Campaign.create({
    title,
    description,
    dm: req.session.userId,
    players: players || []
  });

  res.status(201).json(campaign);
});

campaignsRouter.delete('/:id', validate(campaignIdSchema), async (req, res) => {
  const result = await Campaign.findOneAndDelete({
    _id: req.params.id,
    dm: req.session.userId
  }).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'Could not find campaign');
  }

  res.status(SUCCESS_NO_CONTENT).end();
});

export default campaignsRouter;
