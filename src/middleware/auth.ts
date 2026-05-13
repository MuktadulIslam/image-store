// src/middleware/auth.ts

import { Request, Response, NextFunction } from "express";
import { findUserByCredentials } from "../utils/userStore";
import { sendError } from "../utils/response";

/**
 * Middleware that validates X-Username and X-Api-Key request headers.
 * On success, attaches the resolved user to req.user.
 */
export function authenticate(req: Request, res: Response, next: NextFunction): void {
  const username = req.headers["x-username"] as string | undefined;
  const apiKey = req.headers["x-api-key"] as string | undefined;

  if (!username || !apiKey) {
    sendError(
      res,
      "Missing authentication headers. Provide X-Username and X-Api-Key.",
      401
    );
    return;
  }

  const user = findUserByCredentials(username, apiKey);

  if (!user) {
    sendError(res, "Invalid username or API key.", 403);
    return;
  }

  req.user = user;
  next();
}
