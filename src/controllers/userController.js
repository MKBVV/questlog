import User from '../models/User.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
const SUCCESS_NO_CONTENT = 204;

export const getUsers = async (_req, res) => {
  const users = await User.find().select('-passwordHash').exec();
  res.json(users);
};

export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash').exec();

  if (!user) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  res.json(user);
};

export const deleteUser = async (req, res) => {
  const result = await User.findByIdAndDelete(req.params.id).exec();

  if (!result) {
    throw new HttpError(NOT_FOUND, 'User not found');
  }

  res.status(SUCCESS_NO_CONTENT).end();
};
