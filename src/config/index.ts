// src/config/index.ts

import path from "path";

const config = {
  port: process.env.PORT ? parseInt(process.env.PORT) : 3000,
  host: process.env.HOST || "localhost",

  // Root folder where all user image folders will live
  storageRoot: path.resolve(process.cwd(), "storage", "images"),

  // Path to users JSON store
  usersFilePath: path.resolve(process.cwd(), "storage", "users.json"),

  // Allowed image MIME types
  allowedMimeTypes: [
    "image/jpeg",
    "image/png",
    "image/gif",
    "image/webp",
    "image/svg+xml",
    "image/bmp",
    "image/tiff",
  ],

  // Max file size: 10 MB
  maxFileSizeBytes: 10 * 1024 * 1024,
};

export default config;
