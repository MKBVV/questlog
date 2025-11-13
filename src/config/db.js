//handles mongodb database connection using mongoose
import mongoose from 'mongoose';

//connects to mongodb using connection string from environment variable
const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGODB_URI);
    console.log(`MongoDB Connected: ${conn.connection.host}`);
  } catch (error) {
    console.error('MongoDB connection error:', error.message);
    //exit process with failure code if connection fails
    process.exit(1);
  }
};

export default connectDB;
