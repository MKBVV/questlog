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
        ref: 'User'
      }
    ],
    quests: [
      {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Quest'
      }
    ]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Campaign', campaignSchema);
