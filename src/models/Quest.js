const mongoose = require('mongoose');

const questSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Quest title is required'],
    minlength: [3, 'Title must be at least 3 characters']
  },
  description: {
    type: String,
    maxlength: [1000, 'Description too long']
  },
  status: {
    type: String,
    enum: ['active', 'completed'],
    default: 'active'
  },
  campaign: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Campaign',
    required: [true, 'Quest must belong to a campaign']
  }
}, { timestamps: true });

module.exports = mongoose.model('Quest', questSchema);