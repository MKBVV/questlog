//mongoose schema for character data model
import mongoose from 'mongoose';
import { RACES, CLASSES, GENDERS } from '../utils/constants.js';

//define character schema with validation rules
const characterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Character name is required'],
      minlength: [2, 'Name must be at least 2 characters']
    },
    //enum restricts values to predefined classes from constants
    class: {
      type: String,
      enum: CLASSES,
      required: [true, 'Class is required']
    },
    //enum restricts values to predefined races from constants
    race: {
      type: String,
      enum: RACES,
      required: [true, 'Race is required']
    },
    level: {
      type: Number,
      default: 1,
      min: [1, 'Level must be at least 1'],
      max: [20, 'Level cannot exceed 20']
    },
    //reference to user who owns this character
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Character must belong to a player']
    },
    //reference to campaign this character belongs to
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: [true, 'Character must belong to a campaign']
    },
    gender: {
      type: String,
      enum: GENDERS,
      required: false
    }
  },
  { timestamps: true }
);

//customize json output to include id field and remove mongodb fields
characterSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.createdAt;
    delete returnedObject.updatedAt;
  }
});

export default mongoose.model('Character', characterSchema);
