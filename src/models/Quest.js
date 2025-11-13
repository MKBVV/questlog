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
    //reference to campaign this quest belongs to
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: [true, 'Quest must belong to a campaign']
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
  }
});

export default mongoose.model('Quest', questSchema);
