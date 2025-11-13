//custom error class and http status code constants
//extends built in error class to include http status code
export class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
    this.message = message;
  }
}

//http status code constants for consistent error handling
export const INTERNAL_SERVER_ERROR = 500;
export const BAD_REQUEST = 400;
export const UNAUTHORIZED = 401;
export const FORBIDDEN = 403;
export const NOT_FOUND = 404;
