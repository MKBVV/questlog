//validation middleware using express validator for request validation
import { checkSchema, validationResult } from 'express-validator';
import { BAD_REQUEST } from '../utils/HttpError.js';

//creates validation middleware from schema
export const validate = (schema) => [
  //spread checkschema to apply all validation rules
  ...checkSchema(schema),
  (req, res, next) => {
    //collect validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      //return first error message
      const error = errors.array()[0];
      return res.status(BAD_REQUEST).json({
        error: error.msg
      });
    }
    next();
  }
];
