// src/middleware/upload.ts

import multer, { FileFilterCallback } from "multer";
import { Request } from "express";
import config from "../config";

/**
 * Use memory storage so we can validate the filename for duplicates
 * BEFORE writing to disk (done manually in the controller).
 */
const storage = multer.memoryStorage();

const fileFilter = (
  _req: Request,
  file: Express.Multer.File,
  cb: FileFilterCallback
): void => {
  if (config.allowedMimeTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new Error(
        `Unsupported file type: ${file.mimetype}. Allowed types: ${config.allowedMimeTypes.join(", ")}`
      )
    );
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: config.maxFileSizeBytes, // 10 MB
  },
});
