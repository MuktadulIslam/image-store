// src/routes/images.ts

import { Router } from "express";
import { authenticate } from "../middleware/auth";
import { upload } from "../middleware/upload";
import {
  uploadImage,
  serveImage,
  listImages,
  deleteImage,
  imageInfo,
} from "../controllers/imageController";

const router = Router();

/**
 * @openapi
 * /images/{folder}/{filename}:
 *   get:
 *     tags:
 *       - Images
 *     summary: Serve an image (public)
 *     description: Returns the raw image file. No authentication required.
 *     parameters:
 *       - in: path
 *         name: folder
 *         required: true
 *         schema:
 *           type: string
 *         example: john-images
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         example: photo.jpg
 *     responses:
 *       '200':
 *         description: Raw image binary
 *         content:
 *           image/*:
 *             schema:
 *               type: string
 *               format: binary
 *       '404':
 *         description: Image not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/:folder/:filename", serveImage);

// ── All routes below require authentication ──────────────────────────────────

/**
 * @openapi
 * /images/upload:
 *   post:
 *     tags:
 *       - Images
 *     summary: Upload an image
 *     description: >
 *       Uploads an image to the authenticated user's folder.
 *       Supported formats: JPEG, PNG, GIF, WebP, SVG, BMP, TIFF. Max size: 10 MB.
 *     security:
 *       - UsernameAuth: []
 *         ApiKeyAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - image
 *             properties:
 *               image:
 *                 type: string
 *                 format: binary
 *                 description: The image file to upload
 *               filename:
 *                 type: string
 *                 description: Optional custom filename (defaults to original filename)
 *                 example: my-photo.jpg
 *     responses:
 *       '201':
 *         description: Image uploaded successfully
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ImageMeta'
 *       '400':
 *         description: No file provided, invalid filename, or unsupported file type / file too large
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '401':
 *         description: Missing or invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '409':
 *         description: A file with that name already exists
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.post("/upload", authenticate, upload.single("image"), uploadImage);

/**
 * @openapi
 * /images:
 *   get:
 *     tags:
 *       - Images
 *     summary: List all images
 *     description: Returns metadata for every image in the authenticated user's folder.
 *     security:
 *       - UsernameAuth: []
 *         ApiKeyAuth: []
 *     responses:
 *       '200':
 *         description: List of images
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ListImagesData'
 *       '401':
 *         description: Missing or invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/", authenticate, listImages);

/**
 * @openapi
 * /images/info/{filename}:
 *   get:
 *     tags:
 *       - Images
 *     summary: Get image metadata
 *     description: Returns size, upload time, and public URL for a specific image.
 *     security:
 *       - UsernameAuth: []
 *         ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         example: photo.jpg
 *     responses:
 *       '200':
 *         description: Image metadata
 *         content:
 *           application/json:
 *             schema:
 *               allOf:
 *                 - $ref: '#/components/schemas/SuccessResponse'
 *                 - type: object
 *                   properties:
 *                     data:
 *                       $ref: '#/components/schemas/ImageInfoData'
 *       '401':
 *         description: Missing or invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '404':
 *         description: File not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.get("/info/:filename", authenticate, imageInfo);

/**
 * @openapi
 * /images/{filename}:
 *   delete:
 *     tags:
 *       - Images
 *     summary: Delete an image
 *     description: Permanently deletes an image from the authenticated user's folder.
 *     security:
 *       - UsernameAuth: []
 *         ApiKeyAuth: []
 *     parameters:
 *       - in: path
 *         name: filename
 *         required: true
 *         schema:
 *           type: string
 *         example: photo.jpg
 *     responses:
 *       '200':
 *         description: Image deleted
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/SuccessResponse'
 *       '401':
 *         description: Missing or invalid credentials
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '404':
 *         description: File not found
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 *       '500':
 *         description: Failed to delete the image
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/ErrorResponse'
 */
router.delete("/:filename", authenticate, deleteImage);

export default router;
