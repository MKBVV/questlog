import User from '../models/User.js';
import { HttpError, NOT_FOUND } from '../utils/HttpError.js';
//importing models and utilities for error handling

//get All Users - getting passwordHash and storing it
export const getAllUsers = async (_req, res) => {
  const users = await User.find().select('-passwordHash').exec();
  res.json(users);
};

//get User by Id - getting passwordHash to store and reference. throwing NOT FOUND error
export const getUserById = async (req, res) => {
  const user = await User.findById(req.params.id).select('-passwordHash').exec();
  if (!user) throw new HttpError(NOT_FOUND, 'User not found');
  res.json(user);
};

//Delete User - found by Id - return error message
export const deleteUser = async (req, res) => {
  const result = await User.findByIdAndDelete(req.params.id).exec();
  if (!result) throw new HttpError(NOT_FOUND, 'User not found');
  res.status(204).end();
};
