//mongoose schema for campaign data model
import mongoose from 'mongoose';

//define campaign schema with validation rules
const campaignSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Campaign title is required'],
      minlength: [3, 'Title must be at least 3 characters']
    },
    description: {
      type: String,
      maxlength: [1000, 'Description too long']
    },
    //reference to user who is dm role
    dm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Campaign must have a DM']
    },
    //array of user references who are players
    players: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
      }
    ],
    //array of quests with per-campaign status
    quests: [
      {
        quest: {
          type: mongoose.Schema.Types.ObjectId,
          ref: 'Quest',
          required: true
        },
        status: {
          type: String,
          enum: ['active', 'completed'],
          default: 'active'
        }
      }
    ]
  },
  { timestamps: true }
);

//customize json output to include id field and remove mongodb fields
campaignSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.createdAt;
    delete returnedObject.updatedAt;
  }
});

export default mongoose.model('Campaign', campaignSchema);
