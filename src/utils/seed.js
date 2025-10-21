import dotenv from 'dotenv';
dotenv.config();

import mongoose from 'mongoose';
import User from '../models/User.js';
import Quest from '../models/Quest.js';
import Character from '../models/Character.js';
import Campaign from '../models/Campaign.js';
//MONGO_URI for localhost, MONGODB_URI for compass
mongoose.connect(process.env.MONGODB_URI).then(async () => {
  await Promise.all([
    User.deleteMany({}).exec(),
    Campaign.deleteMany({}).exec(),
    Quest.deleteMany({}).exec(),
    Character.deleteMany({}).exec()
  ]);

  const passwordHash1 = await User.hashPassword('playerpass');
  const player = await User.create({
    username: 'player_player',
    email: 'player@example.com',
    passwordHash: passwordHash1,
    role: 'player'
  });

  console.log('Created player : ', player.username);

  const passwordHash2 = await User.hashPassword('dmpass');
  const dm = await User.create({
    username: 'dm_player',
    email: 'dm@example.com',
    passwordHash: passwordHash2,
    role: 'dm'
  });

  console.log('Created dm : ', dm.username);

  const passwordHash3 = await User.hashPassword('adminpass');
  const admin = await User.create({
    username: 'admin_player',
    email: 'admin@example.com',
    passwordHash: passwordHash3,
    role: 'admin'
  });

  console.log('Created admin : ', admin.username);

  const campaign = await Campaign.create({
    title: 'Forgotten Realms',
    description: 'A classic d&d adventure',
    dm: dm._id,
    players: [player._id],
    quests: []
  });

  console.log('Created campaign : ', campaign.title);

  const quest = await Quest.create({
    title: 'Rescue the Merchant',
    description: 'Find and rescure the Merchant from Goblins',
    status: 'active',
    campaign: campaign._id
  });

  console.log('Created quest : ', quest.title);

  const character = await Character.create({
    name: 'Cassidy',
    class: 'Druid',
    race: 'Half-Elf',
    level: 3,
    player: player._id,
    campaign: campaign._id
  });

  console.log('Created character : ', character.name);

  campaign.quests.push(quest._id);
  await campaign.save();

  mongoose.connection.close();
});
