import mongoose, { mongo } from 'mongoose';

export const campaignSchema = {
  title: {
    in: ['body'],
    notEmpty: { errorMessage: "'title' field is required" },
    isString: { errorMessage: "'title' must be a string" },
    isLength: {
      options: { min: 3, max: 100 },
      errorMessage: "'title' must be between 3 and 100 characters"
    },
    trim: true
  },

  description: {
    in: ['body'],
    optional: true,
    isString: { errorMessage: "'description' must be a string" },
    isLength: {
      options: { max: 1000 },
      errorMessage: "'description' can't exceed 1000 characters"
    },
    trim: true
  },

  players: {
    in: ['body'],
    optional: true,
    isArray: { errorMessage: "'players' must be a valid array of ObjectId's" }
  }
};

export const characterSchema = {
  name: {
    in: ['body'],
    notEmpty: { errorMessage: "'class' is required" },
    isIn: {
      options: [
        [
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
        ]
      ],
      errorMessage: "'class' must be a valid class"
    }
  },
  race: {
    in: ['body'],
    notEmpty: { errorMessage: "'race' is required" },
    isIn: {
      options: [
        [
          'Human',
          'Elf',
          'Dwarf',
          'Halfling',
          'Dragonborn',
          'Gnome',
          'Half-Elf',
          'Half-Orc',
          'Tiefling'
        ]
      ],
      errorMessage: "'race' must be a valid race"
    }
  },
  level: {
    in: ['body'],
    optional: true,
    isInt: {
      options: { min: 1, max: 20 },
      errorMessage: "'level' must be between 1 and 20"
    }
  },
  campaign: {
    in: ['body'],
    notEmpty: { errorMessage: "'campaign' is required" },
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "'campaign' must be a valid ObjectId"
    }
  }
};

export const characterIdSchema = {
  id: {
    in: ['params'],
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "'id' must be a valid ObjectId"
    }
  }
};

export const questSchema = {
  title: {
    in: ['body'],
    notEmpty: { errorMessage: "'title' is required" },
    isString: { errorMessage: "'title' must be a string" },
    isLength: {
      options: { min: 3, max: 100 },
      errorMessage: "'title' must be between 3 and 100 characters"
    },
    trim: true
  },
  description: {
    in: ['body'],
    optional: true,
    isString: { errorMessage: "'description' must be a string" },
    isLength: {
      options: { max: 1000 },
      errorMessage: "'description' can't exceed 1000 characters"
    },
    trim: true
  },
  status: {
    in: ['body'],
    optional: true,
    isIn: {
      options: [['active', 'completed']],
      errorMessage: "'status' must be either 'active' or 'completed'"
    }
  },
  campaign: {
    in: ['body'],
    notEmpty: { errorMessage: "'campaign' is required" },
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "'campaign' must be a valid ObjectId"
    }
  }
};

export const questIdSchema = {
  id: {
    in: ['params'],
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "'id' must be a valid ObjectId"
    }
  }
};

export const registerSchema = {
  email: {
    in: ['body'],
    notEmpty: { errorMessage: "'email' field is required" },
    isEmail: { errorMessage: "'email' must be a valid email address" }
  },
  password: {
    in: ['body'],
    notEmpty: { errorMessage: "'password' field is required" },
    isStrongPassword: {
      options: {
        minLength: 8,
        minSymbols: 0,
        minUpperCase: 1,
        minNumbers: 1
      },
      errorMessage:
        "'password' must be 8 characters long, may not contain symbols, must have at least 1 uppercase character, and 1 number required."
    }
  }
};

export const loginSchema = {
  email: {
    in: ['body'],
    notEmpty: { errorMessage: "'email' field is required" },
    isEmail: { errorMessage: "'email' must be a valid email address" }
  },
  password: {
    in: ['body'],
    notEmpty: { errorMessage: "'password' field is required" },
    isString: { errorMessage: "'password' must be a string" }
  }
};
