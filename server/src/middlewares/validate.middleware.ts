import { NextFunction, Request, Response } from "express";
import { ZodSchema } from "zod";
import { ApiError } from "../utils/ApiError.js";
import { sanitizePlainObject } from "../utils/sanitize.js";

interface ValidationTarget {
  body?: ZodSchema;
  query?: ZodSchema;
  params?: ZodSchema;
}

export function validate(schema: ValidationTarget) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    try {
      if (schema.body) {
        req.body = schema.body.parse(sanitizePlainObject(req.body));
      }
      if (schema.query) {
        const parsedQuery = schema.query.parse(sanitizePlainObject(req.query)) as Request["query"];
        Object.defineProperty(req, "query", {
          value: parsedQuery,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
      if (schema.params) {
        const parsedParams = schema.params.parse(sanitizePlainObject(req.params)) as Request["params"];
        Object.defineProperty(req, "params", {
          value: parsedParams,
          writable: true,
          enumerable: true,
          configurable: true,
        });
      }
      next();
    } catch (err) {
      next(err);
    }
  };
}

export function requireValidBody(schema: ZodSchema) {
  return (req: Request, _res: Response, next: NextFunction): void => {
    const result = schema.safeParse(sanitizePlainObject(req.body));
    if (!result.success) {
      return next(new ApiError(400, "Validation failed", result.error.flatten().fieldErrors));
    }
    req.body = result.data;
    next();
  };
}
