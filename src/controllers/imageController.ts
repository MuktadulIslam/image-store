// src/controllers/imageController.ts

import { Request, Response } from "express";
import fs from "fs";
import path from "path";
import config from "../config";
import {
  ensureUserFolder,
  fileExistsInFolder,
  getFilePath,
  listFilesInFolder,
  deleteFile,
  sanitizeFilename,
} from "../utils/fileSystem";
import { sendSuccess, sendError } from "../utils/response";
import { UploadResult } from "../types";

/**
 * POST /images/upload
 * Headers: X-Username, X-Api-Key
 * Form field: image (file), filename (optional — defaults to original name)
 *
 * Uploads an image to the authenticated user's folder.
 * Returns an error if the filename already exists.
 */
export function uploadImage(req: Request, res: Response): void {
  if (!req.file) {
    sendError(res, "No image file provided. Use form-data field 'image'.");
    return;
  }

  const user = req.user!;

  // Determine the target filename
  const rawName = (req.body?.filename as string | undefined) || req.file.originalname;
  const filename = sanitizeFilename(rawName);

  if (!filename || filename === ".") {
    sendError(res, "Invalid filename.");
    return;
  }

  // Duplicate check
  if (fileExistsInFolder(user.folder, filename)) {
    sendError(
      res,
      `A file named '${filename}' already exists in your folder '${user.folder}'. ` +
        `Rename your file or delete the existing one first.`,
      409
    );
    return;
  }

  // Ensure folder exists (idempotent)
  ensureUserFolder(user.folder);

  // Write buffer to disk
  const destPath = getFilePath(user.folder, filename);
  try {
    fs.writeFileSync(destPath, req.file.buffer);
  } catch (err) {
    sendError(res, "Failed to save the image on the server.", 500, String(err));
    return;
  }

  const host = `${req.protocol}://${req.get("host")}`;
  const imageUrl = `${host}/images/${user.folder}/${filename}`;

  const result: UploadResult = {
    filename,
    folder: user.folder,
    url: imageUrl,
    size: req.file.size,
    mimetype: req.file.mimetype,
    uploadedAt: new Date().toISOString(),
  };

  sendSuccess(res, "Image uploaded successfully.", result, 201);
}

/**
 * GET /images/:folder/:filename
 * Public endpoint — serves the image file directly in the browser.
 */
export function serveImage(req: Request, res: Response): void {
  const { folder, filename } = req.params;

  // Basic path-traversal guard
  const safeFolder = path.basename(folder);
  const safeFile = path.basename(filename);

  const filePath = getFilePath(safeFolder, safeFile);

  if (!fs.existsSync(filePath)) {
    res.status(404).json({ success: false, message: "Image not found." });
    return;
  }

  // Let Express / the OS set the correct Content-Type
  res.sendFile(filePath);
}

/**
 * GET /images
 * Headers: X-Username, X-Api-Key
 * Lists all images in the authenticated user's folder.
 */
export function listImages(req: Request, res: Response): void {
  const user = req.user!;
  const files = listFilesInFolder(user.folder);
  const host = `${req.protocol}://${req.get("host")}`;

  const images = files.map((filename) => {
    const filePath = getFilePath(user.folder, filename);
    const stats = fs.statSync(filePath);
    return {
      filename,
      folder: user.folder,
      url: `${host}/images/${user.folder}/${filename}`,
      size: stats.size,
      uploadedAt: stats.birthtime.toISOString(),
    };
  });

  sendSuccess(res, `Found ${images.length} image(s) in folder '${user.folder}'.`, {
    folder: user.folder,
    total: images.length,
    images,
  });
}

/**
 * DELETE /images/:filename
 * Headers: X-Username, X-Api-Key
 * Deletes an image from the authenticated user's folder.
 */
export function deleteImage(req: Request, res: Response): void {
  const user = req.user!;
  const filename = sanitizeFilename(req.params.filename);

  if (!fileExistsInFolder(user.folder, filename)) {
    sendError(res, `File '${filename}' not found in your folder.`, 404);
    return;
  }

  const deleted = deleteFile(user.folder, filename);

  if (!deleted) {
    sendError(res, "Failed to delete the image.", 500);
    return;
  }

  sendSuccess(res, `Image '${filename}' deleted successfully.`);
}

/**
 * GET /images/info/:filename
 * Headers: X-Username, X-Api-Key
 * Returns metadata about a specific image in the user's folder.
 */
export function imageInfo(req: Request, res: Response): void {
  const user = req.user!;
  const filename = sanitizeFilename(req.params.filename);
  const filePath = getFilePath(user.folder, filename);

  if (!fs.existsSync(filePath)) {
    sendError(res, `File '${filename}' not found.`, 404);
    return;
  }

  const stats = fs.statSync(filePath);
  const host = `${req.protocol}://${req.get("host")}`;

  sendSuccess(res, "Image info retrieved.", {
    filename,
    folder: user.folder,
    url: `${host}/images/${user.folder}/${filename}`,
    size: stats.size,
    uploadedAt: stats.birthtime.toISOString(),
    modifiedAt: stats.mtime.toISOString(),
  });
}
