import { AppError } from '../utils/AppError.js';

export function validate(schemas) {
  return (req, _res, next) => {
    const errors = [];

    for (const target of ['params', 'query', 'body']) {
      if (!schemas[target]) continue;
      const result = schemas[target].safeParse(req[target]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            location: target,
            path: issue.path.join('.'),
            message: issue.message,
          });
        }
      } else {
        req.validated = req.validated || {};
        req.validated[target] = result.data;
      }
    }

    if (errors.length > 0) {
      throw new AppError(400, 'VALIDATION_ERROR', 'Request validation failed.', errors);
    }

    next();
  };
}
