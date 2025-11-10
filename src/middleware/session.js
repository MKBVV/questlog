import session from 'express-session';
import MongoStore from 'connect-mongo';

const isTest = process.env.NODE_ENV === 'test';

const sessionConfig = {
  secret: process.env.SESSION_SECRET || 'fallbacksecret',
  name: 'sessionId',
  resave: false,
  saveUninitialized: false,
  cookie: {
    maxAge: 24 * 60 * 60 * 1000,
    httpOnly: true,
    secure: false,
    sameSite: 'lax'
  },
  store: !isTest
    ? MongoStore.create({
        mongoUrl: process.env.MONGODB_URI,
        collectionName: 'sessions'
      })
    : undefined
};

export const sessionMiddleware = session(sessionConfig);
