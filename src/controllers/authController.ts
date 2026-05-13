// src/controllers/authController.ts

import { Request, Response } from "express";
import { v4 as uuidv4 } from "uuid";
import { findUserByUsername, addUser } from "../utils/userStore";
import { ensureUserFolder } from "../utils/fileSystem";
import { sendSuccess, sendError } from "../utils/response";
import { UserCredential } from "../types";

/**
 * POST /auth/register
 * Body: { username: string, folder: string }
 *
 * Registers a new user and returns a generated API key.
 * The folder name must be unique (tied to username).
 */
export function register(req: Request, res: Response): void {
  const { username, folder } = req.body as { username?: string; folder?: string };

  if (!username || !folder) {
    sendError(res, "Both 'username' and 'folder' are required.");
    return;
  }

  // Validate username: alphanumeric + underscore only
  if (!/^[a-zA-Z0-9_]{3,32}$/.test(username)) {
    sendError(
      res,
      "Username must be 3-32 characters and contain only letters, numbers, or underscores."
    );
    return;
  }

  // Validate folder name
  if (!/^[a-zA-Z0-9_\-]{2,64}$/.test(folder)) {
    sendError(
      res,
      "Folder name must be 2-64 characters and contain only letters, numbers, hyphens, or underscores."
    );
    return;
  }

  // Check for existing username
  const existing = findUserByUsername(username);
  if (existing) {
    sendError(res, `Username '${username}' is already registered.`, 409);
    return;
  }

  const apiKey = uuidv4(); // Generate a secure API key

  const newUser: UserCredential = {
    username,
    apiKey,
    folder,
    createdAt: new Date().toISOString(),
  };

  addUser(newUser);
  ensureUserFolder(folder); // Create folder on disk immediately

  sendSuccess(
    res,
    "User registered successfully. Save your API key — it will not be shown again.",
    { username, folder, apiKey },
    201
  );
}
