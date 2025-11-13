//mongoose schema for user data model with authentication
import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

//define user schema with validation rules
const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Username is required'],
      minlength: [3, 'Username must be at least 3 characters']
    },
    //unique ensures no duplicate emails and index improves query performance
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      index: true
    },
    passwordHash: {
      type: String,
      required: [true, 'Password is required'],
      minlength: [6, 'Password must be at least 6 characters']
    },
    //enum restricts role to admin dm or player
    role: {
      type: String,
      enum: ['admin', 'dm', 'player'],
      default: 'player'
    }
  },
  {
    timestamps: true
  }
);

//customize json output to remove sensitive and mongodb fields
userSchema.set('toJSON', {
  transform: (_document, returnedObject) => {
    returnedObject.id = returnedObject._id.toString();
    delete returnedObject._id;
    delete returnedObject.__v;
    delete returnedObject.passwordHash;
    delete returnedObject.createdAt;
    delete returnedObject.updatedAt;
  }
});

//static method to hash password using bcrypt
userSchema.statics.hashPassword = async function (password) {
  const saltRounds = 10;
  return await bcrypt.hash(password, saltRounds);
};

//instance method to verify password against stored hash
userSchema.methods.verifyPassword = async function (password) {
  return await bcrypt.compare(password, this.passwordHash);
};

export default mongoose.model('User', userSchema);
