//handles all campaign crud operations for managing game campaigns
import { Router } from 'express';
import Campaign from '../models/Campaign.js';
import Quest from '../models/Quest.js';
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
    .populate('quests.quest', 'title description')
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

//add quest to campaign (DM only)
campaignsRouter.post('/:id/quests', requireAuth, validate(campaignIdSchema), async (req, res) => {
  const { questId } = req.body;

  const campaign = await Campaign.findById(req.params.id);
  if (!campaign) {
    throw new HttpError(NOT_FOUND, 'Campaign not found');
  }

  if (String(campaign.dm) !== String(req.user._id)) {
    throw new HttpError(403, 'Only the DM can add quests');
  }

  const quest = await Quest.findById(questId);
  if (!quest) {
    throw new HttpError(NOT_FOUND, 'Quest not found');
  }

  //check if quest already in campaign
  const alreadyExists = campaign.quests.some((q) => String(q.quest) === String(questId));
  if (alreadyExists) {
    throw new HttpError(400, 'Quest already in campaign');
  }

  campaign.quests.push({ quest: questId, status: 'active' });
  await campaign.save();

  const updated = await Campaign.findById(req.params.id)
    .populate('quests.quest', 'title description')
    .exec();

  res.json({
    message: 'Quest added to campaign',
    campaign: updated
  });
});

//update quest status in campaign (DM only)
campaignsRouter.put(
  '/:id/quests/:questId',
  requireAuth,
  validate(campaignIdSchema),
  async (req, res) => {
    const { status } = req.body;

    if (!['active', 'completed'].includes(status)) {
      throw new HttpError(400, 'Status must be active or completed');
    }

    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      throw new HttpError(NOT_FOUND, 'Campaign not found');
    }

    if (String(campaign.dm) !== String(req.user._id)) {
      throw new HttpError(403, 'Only the DM can update quest status');
    }

    const questEntry = campaign.quests.find((q) => String(q.quest) === req.params.questId);
    if (!questEntry) {
      throw new HttpError(NOT_FOUND, 'Quest not found in campaign');
    }

    questEntry.status = status;
    await campaign.save();

    const updated = await Campaign.findById(req.params.id)
      .populate('quests.quest', 'title description')
      .exec();

    res.json({
      message: 'Quest status updated',
      campaign: updated
    });
  }
);

//remove quest from campaign (DM only)
campaignsRouter.delete(
  '/:id/quests/:questId',
  requireAuth,
  validate(campaignIdSchema),
  async (req, res) => {
    const campaign = await Campaign.findById(req.params.id);
    if (!campaign) {
      throw new HttpError(NOT_FOUND, 'Campaign not found');
    }

    if (String(campaign.dm) !== String(req.user._id)) {
      throw new HttpError(403, 'Only the DM can remove quests');
    }

    campaign.quests = campaign.quests.filter((q) => String(q.quest) !== req.params.questId);
    await campaign.save();

    res.status(SUCCESS_NO_CONTENT).end();
  }
);

export default campaignsRouter;
