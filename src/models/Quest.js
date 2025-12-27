//mongoose schema for quest data model
import mongoose from 'mongoose';

//define quest schema with validation rules
const questSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Quest title is required'],
      minlength: [3, 'Title must be at least 3 characters']
    },
    description: {
      type: String,
      maxlength: [1000, 'Description too long']
    },
    //enum restricts status to active or completed
    status: {
      type: String,
      enum: ['active', 'completed'],
      default: 'active'
    },
    //reference to user who created this quest
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Quest must have a creator']
    }
  },
  { timestamps: true }
);

//customize json output to include id field and remove mongodb fields
questSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.createdAt;
    delete returnedObject.updatedAt;
    // If createdBy is populated (object), format it properly
    if (
      returnedObject.createdBy &&
      typeof returnedObject.createdBy === 'object' &&
      returnedObject.createdBy._id
    ) {
      returnedObject.createdBy.id = returnedObject.createdBy._id.toString();
      delete returnedObject.createdBy._id;
      delete returnedObject.createdBy.__v;
    }
    // If createdBy is just an ID string, convert it to match the User type
    // This handles cases where createdBy isn't populated
  }
});

export default mongoose.model('Quest', questSchema);
