//handles all campaign crud operations for managing game campaigns
import { Router } from 'express';
import Campaign from '../models/Campaign.js';
import { validate } from '../middleware/validateRequest.js';
import { campaignIdSchema, campaignSchema } from '../utils/validator.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
import { requireAuth } from '../middleware/auth.js';

const SUCCESS_NO_CONTENT = 204;

const campaignsRouter = Router();

//get all campaigns with populated dm and player details
campaignsRouter.get('/', async (req, res) => {
  //populate replaces id references with actual user data
  const campaigns = await Campaign.find()
    .populate('dm', 'username email')
    .populate('players', 'username email')
    .exec();

  res.json(campaigns);
});

//get single campaign by id
campaignsRouter.get('/:id', validate(campaignIdSchema), async (req, res) => {
  const campaign = await Campaign.findById(req.params.id)
    .populate('dm', 'username email')
    .populate('players', 'username email')
    .exec();

  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Could not find campaign');
  }

  res.json(campaign);
});

//create new campaign with authenticated user as dm
campaignsRouter.post('/', requireAuth, validate(campaignSchema), async (req, res) => {
  const { title, description, players } = req.body;

  const campaign = await Campaign.create({
    title,
    description,
    dm: req.user._id,
    players: players || []
  });

  res.status(201).json({
    message: 'Campaign created successfully',
    campaign
  });
});

//update campaign but only if user is the dm
campaignsRouter.put('/:id', requireAuth, validate(campaignIdSchema), async (req, res) => {
  const updates = req.body;
  //prevent changing the dm field
  delete updates.dm;

  //findOneAndUpdate with dm check ensures only dm can update
  const campaign = await Campaign.findOneAndUpdate(
    { _id: req.params.id, dm: req.user._id },
    updates,
    { new: true, runValidators: true }
  )
    .populate('dm', 'username email')
    .populate('players', 'username email');

  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Could not find campaign or you are not the DM');
  }

  res.json({
    message: 'Campaign updated successfully',
    campaign
  });
});

//delete campaign but only if user is the dm
campaignsRouter.delete('/:id', requireAuth, validate(campaignIdSchema), async (req, res) => {
  const result = await Campaign.findOneAndDelete({
    _id: req.params.id,
    dm: req.user._id
  }).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'Could not find campaign');
  }

  res.status(SUCCESS_NO_CONTENT).end();
});

export default campaignsRouter;
