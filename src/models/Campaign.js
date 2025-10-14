const mongoose = require('mongoose');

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
    dm: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Campaign must have a DM']
    },
    players: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        default: []
      }
    ],
    quests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quest',
        default: []
      }
    ]
  },
  { timestamps: true }
);

campaignSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.createdAt;
    delete returnedObject.updatedAt;
    delete returnedObject.dm;
    delete returnedObject.players;
    delete returnedObject.quests;
  }
});

const Campaign = mongoose.model('Campaign', campaignSchema);

export default Campaign;
