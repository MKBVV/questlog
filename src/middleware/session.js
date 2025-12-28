//configures express session with mongodb storage for user sessions
import session from 'express-session';
import MongoStore from 'connect-mongo';

const isTest = process.env.NODE_ENV === 'test';
const isProduction = process.env.NODE_ENV === 'production';

//session configuration object
const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'fallbacksecret',
  name: 'sessionId',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: isProduction,
    sameSite: isProduction ? 'none' : 'lax'
  }
};

//use mongodb for session storage in non test environments
if (!isTest && process.env.MONGODB_URI) {
  //mongostore keeps sessions in database instead of memory
  sessionConfig.store = MongoStore.create({
    mongoUrl: process.env.MONGODB_URI,
    collectionName: 'sessions',
    touchAfter: 24 * 3600
  });
}

export const sessionMiddleware = session(sessionConfig);
