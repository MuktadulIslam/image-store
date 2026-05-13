// src/swagger.ts

import swaggerJsdoc from "swagger-jsdoc";

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: "3.0.3",
    info: {
      title: "Image Store API",
      version: "1.0.0",
      description:
        "A self-hosted image storage service. Upload, manage, and serve images with API key authentication.",
    },
    servers: [{ url: "http://localhost:3000", description: "Local dev server" }],
    components: {
      securitySchemes: {
        ApiKeyAuth: {
          type: "apiKey",
          in: "header",
          name: "X-Api-Key",
          description: "API key returned at registration",
        },
        UsernameAuth: {
          type: "apiKey",
          in: "header",
          name: "X-Username",
          description: "Username chosen at registration",
        },
      },
      schemas: {
        SuccessResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: true },
            message: { type: "string" },
            data: { type: "object" },
          },
        },
        ErrorResponse: {
          type: "object",
          properties: {
            success: { type: "boolean", example: false },
            message: { type: "string" },
          },
        },
        RegisterRequest: {
          type: "object",
          required: ["username", "folder"],
          properties: {
            username: {
              type: "string",
              minLength: 3,
              maxLength: 32,
              pattern: "^[a-zA-Z0-9_]+$",
              example: "john_doe",
              description: "3-32 chars, letters/numbers/underscores only",
            },
            folder: {
              type: "string",
              minLength: 2,
              maxLength: 64,
              pattern: "^[a-zA-Z0-9_\\-]+$",
              example: "john-images",
              description: "2-64 chars, letters/numbers/hyphens/underscores only",
            },
          },
        },
        RegisterData: {
          type: "object",
          properties: {
            username: { type: "string", example: "john_doe" },
            folder: { type: "string", example: "john-images" },
            apiKey: {
              type: "string",
              format: "uuid",
              example: "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
              description: "Save this — it will not be shown again",
            },
          },
        },
        ImageMeta: {
          type: "object",
          properties: {
            filename: { type: "string", example: "photo.jpg" },
            folder: { type: "string", example: "john-images" },
            url: {
              type: "string",
              format: "uri",
              example: "http://localhost:3000/images/john-images/photo.jpg",
            },
            size: { type: "integer", example: 204800, description: "File size in bytes" },
            uploadedAt: { type: "string", format: "date-time" },
          },
        },
        ImageInfoData: {
          allOf: [
            { $ref: "#/components/schemas/ImageMeta" },
            {
              type: "object",
              properties: {
                modifiedAt: { type: "string", format: "date-time" },
              },
            },
          ],
        },
        ListImagesData: {
          type: "object",
          properties: {
            folder: { type: "string", example: "john-images" },
            total: { type: "integer", example: 3 },
            images: {
              type: "array",
              items: { $ref: "#/components/schemas/ImageMeta" },
            },
          },
        },
      },
    },
  },
  apis: ["./src/routes/*.ts"],
};

export const swaggerSpec = swaggerJsdoc(options);
