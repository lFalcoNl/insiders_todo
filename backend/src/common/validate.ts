import type { RequestHandler } from 'express';
import { z, type ZodType } from 'zod';

export const validate = (schema: ZodType): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req.body ?? {});
    if (!result.success) {
      const { fieldErrors, formErrors } = z.flattenError(result.error);
      res.status(400).json({
        message: formErrors[0] ?? 'Validation failed',
        errors: fieldErrors,
        formErrors
      });
      return;
    }
    req.body = result.data;
    next();
  };
};
