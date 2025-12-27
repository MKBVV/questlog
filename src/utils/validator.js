//validation schemas for express validator middleware
//defines validation rules for all api endpoints
import mongoose, { mongo } from 'mongoose';
import { RACES, CLASSES, GENDERS } from './constants.js';

//validation schema for campaign creation and updates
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

//validation schema for campaign id in url params
export const campaignIdSchema = {
  id: {
    in: ['params'],
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "Campaign ID 'id' parameter must be a valid ObjectId"
    }
  }
};

//validation schema for character creation
export const characterSchema = {
  name: {
    in: ['body'],
    notEmpty: { errorMessage: "'name' field is required" },
    isString: { errorMessage: "'name' field value must be a string" },
    isLength: {
      options: { min: 2, max: 100 },
      errorMessage: "'name' field value must be between 2 and 100 characters"
    },
    trim: true
  },
  class: {
    in: ['body'],
    notEmpty: { errorMessage: "'class' field is required" },
    isIn: {
      options: [CLASSES],
      errorMessage: "'class' field must be a valid class"
    }
  },
  race: {
    in: ['body'],
    notEmpty: { errorMessage: "'race' field is required" },
    isIn: {
      options: [RACES],
      errorMessage: "'race' field must be a valid race"
    }
  },
  level: {
    in: ['body'],
    optional: true,
    isInt: {
      options: { min: 1, max: 20 },
      errorMessage: "'level' field must be between 1 and 20"
    }
  },
  gender: {
    in: ['body'],
    optional: true,
    isIn: {
      options: [GENDERS],
      errorMessage: "'gender' field must be a valid gender"
    }
  },
  player: {
    in: ['body'],
    optional: true,
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "'player' field must be a valid ObjectId"
    }
  },
  campaign: {
    in: ['body'],
    notEmpty: { errorMessage: "'campaign' field is required" },
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "'campaign' field must be a valid ObjectId"
    }
  }
};

//validation schema for character id in url params
export const characterIdSchema = {
  id: {
    in: ['params'],
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "Character ID 'id' parameter must be a valid ObjectId"
    }
  }
};

//validation schema for quest creation and updates
export const questSchema = {
  title: {
    in: ['body'],
    notEmpty: { errorMessage: "'title' field is required" },
    isString: { errorMessage: "'title' field value must be a string" },
    isLength: {
      options: { min: 3, max: 100 },
      errorMessage: "'title' field value must be between 3 and 100 characters"
    },
    trim: true
  },
  description: {
    in: ['body'],
    optional: true,
    isString: { errorMessage: "'description' field value must be a string" },
    isLength: {
      options: { max: 1000 },
      errorMessage: "'description' field value can't exceed 1000 characters"
    },
    trim: true
  },
  status: {
    in: ['body'],
    optional: true,
    isIn: {
      options: [['active', 'completed']],
      errorMessage: "'status' field must be either 'active' or 'completed'"
    }
  },
  campaign: {
    in: ['body'],
    optional: true,
    custom: {
      options: (value) => {
        if (!value) return true; // Allow empty if optional
        return mongoose.Types.ObjectId.isValid(value);
      },
      errorMessage: "'campaign' field must be a valid ObjectId"
    }
  }
};

//validation schema for quest id in url params
export const questIdSchema = {
  id: {
    in: ['params'],
    custom: {
      options: (value) => mongoose.Types.ObjectId.isValid(value),
      errorMessage: "Quest ID 'id' parameter must be a valid ObjectId"
    }
  }
};

//validation schema for user registration
export const registerSchema = {
  username: {
    in: ['body'],
    notEmpty: { errorMessage: "'username' field is required" },
    isString: { errorMessage: "'username' field must be a string" },
    isLength: {
      options: { min: 3, max: 50 },
      errorMessage: "'username' field must be between 3 and 50 characters"
    },
    trim: true
  },
  email: {
    in: ['body'],
    notEmpty: { errorMessage: "'email' field is required" },
    isEmail: { errorMessage: "'email' field must be a valid email address" }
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
        "'password' field must be 8 characters long, contain at least one upper case character and one number"
    }
  }
};

//validation schema for user login
export const loginSchema = {
  username: {
    in: ['body'],
    notEmpty: { errorMessage: "'username' field is required" },
    isString: { errorMessage: "'username' field must be a valid string" }
  },
  password: {
    in: ['body'],
    notEmpty: { errorMessage: "'password' field is required" },
    isString: { errorMessage: "'password' field must be a valid string" }
  }
};
