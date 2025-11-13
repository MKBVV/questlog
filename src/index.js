//server entry point loads environment variables and starts the server
import dotenv from 'dotenv';
dotenv.config();

import connectDB from './config/db.js';
import createApp from './app.js';

const PORT = process.env.PORT || 4000;

//connects to database then starts express server
const startServer = async () => {
  try {
    //connect to mongodb first
    await connectDB();
    console.log('Database connected');

    //create express app with all routes and middleware
    const app = createApp();

    //start listening for requests
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error}`);
    //exit with error code if startup fails
    process.exit(1);
  }
};

startServer();
