//error handling middleware for catching and formatting errors
import { INTERNAL_SERVER_ERROR, NOT_FOUND } from '../utils/HttpError.js';

//main error handler catches all errors and sends formatted response
export const errorHandler = async (error, _req, res, _next) => {
  const { status, message } = error;

  //log server errors to console for debugging
  if (!status || status >= 500) {
    console.error('Error:', error.message);
    if (error.stack) {
      console.error(error.stack);
    }
  }

  //handle errors without status or message
  if (!status || !message) {
    return res.status(INTERNAL_SERVER_ERROR).json({ error: 'Internal Server Error' });
  }

  res.status(status).json({ error: message });
};

//handles requests to undefined routes
export const unknownEndpoint = (_req, res) => {
  res.status(NOT_FOUND).send({ error: 'Unknown endpoint' });
};
