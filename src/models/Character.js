const mongoose = require('mongoose');

const characterSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Character name is required'],
      minlength: [2, 'Name must be at least 2 characters']
    },
    class: {
      type: String,
      enum: [
        'Barbarian',
        'Bard',
        'Cleric',
        'Druid',
        'Fighter',
        'Monk',
        'Paladin',
        'Ranger',
        'Rogue',
        'Sorcerer',
        'Warlock',
        'Wizard'
      ],
      required: [true, 'Class is required']
    },
    race: {
      type: String,
      enum: [
        'Human',
        'Elf',
        'Dwarf',
        'Halfling',
        'Dragonborn',
        'Gnome',
        'Half-Elf',
        'Half-Orc',
        'Tiefling'
      ],
      required: [true, 'Race is required']
    },
    level: {
      type: Number,
      default: 1,
      min: [1, 'Level must be at least 1'],
      max: [20, 'Level cannot exceed 20']
    },
    player: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Character must belong to a player']
    },
    campaign: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Campaign',
      required: [true, 'Character must belong to a campaign']
    }
  },
  { timestamps: true }
);

characterSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.createdAt;
    delete returnedObject.updatedAt;
    delete returnedObject.player;
    delete returnedObject.campaign;
  }
});

const Character = mongoose.model('Character', characterSchema);

export default Character;
