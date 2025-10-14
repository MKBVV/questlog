import mongoose from 'mongoose';
import dotenv from 'dotenv';
import User from '../models/User';
import Quest from '../models/Quest';
import Character from '../models/Character';
import Campaign from '../models/Campaign';
import { mongo } from 'globals';

dotenv.config();
