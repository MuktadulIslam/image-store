// src/utils/fileSystem.ts

import fs from "fs";
import path from "path";
import config from "../config";

/**
 * Ensure the storage root directory exists.
 */
export function initStorageRoot(): void {
  if (!fs.existsSync(config.storageRoot)) {
    fs.mkdirSync(config.storageRoot, { recursive: true });
  }
}

/**
 * Get the absolute path for a user's folder.
 */
export function getUserFolderPath(folder: string): string {
  return path.join(config.storageRoot, folder);
}

/**
 * Ensure a user's folder exists (creates if not present).
 */
export function ensureUserFolder(folder: string): string {
  const folderPath = getUserFolderPath(folder);
  if (!fs.existsSync(folderPath)) {
    fs.mkdirSync(folderPath, { recursive: true });
  }
  return folderPath;
}

/**
 * Check if a file with the given name already exists inside the user's folder.
 */
export function fileExistsInFolder(folder: string, filename: string): boolean {
  const filePath = path.join(getUserFolderPath(folder), filename);
  return fs.existsSync(filePath);
}

/**
 * Get the absolute path to a specific file in a user's folder.
 */
export function getFilePath(folder: string, filename: string): string {
  return path.join(getUserFolderPath(folder), filename);
}

/**
 * List all image files in a user's folder.
 */
export function listFilesInFolder(folder: string): string[] {
  const folderPath = getUserFolderPath(folder);
  if (!fs.existsSync(folderPath)) return [];
  return fs.readdirSync(folderPath).filter((f) => {
    const ext = path.extname(f).toLowerCase();
    return [".jpg", ".jpeg", ".png", ".gif", ".webp", ".svg", ".bmp", ".tiff"].includes(ext);
  });
}

/**
 * Delete a file from a user's folder.
 */
export function deleteFile(folder: string, filename: string): boolean {
  const filePath = getFilePath(folder, filename);
  if (!fs.existsSync(filePath)) return false;
  fs.unlinkSync(filePath);
  return true;
}

/**
 * Sanitize a filename: strip path traversal characters, allow only safe chars.
 */
export function sanitizeFilename(name: string): string {
  // Remove directory separators and null bytes
  return path
    .basename(name)
    .replace(/[^a-zA-Z0-9._\-]/g, "_")
    .replace(/\.{2,}/g, ".");
}
