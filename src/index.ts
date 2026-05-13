// src/index.ts

import express, { Request, Response, NextFunction } from "express";
import path from "path";
import { MulterError } from "multer";
import swaggerUi from "swagger-ui-express";
import config from "./config";
import { initStorageRoot } from "./utils/fileSystem";
import { initUsersStore } from "./utils/userStore";
import authRoutes from "./routes/auth";
import imageRoutes from "./routes/images";
import { swaggerSpec } from "./swagger";

// ── Bootstrap ────────────────────────────────────────────────────────────────

initStorageRoot();   // Ensure storage/images/ exists
initUsersStore();    // Ensure storage/users.json exists

// ── App ──────────────────────────────────────────────────────────────────────

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// ── Health check ─────────────────────────────────────────────────────────────

app.get("/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    service: "image-store",
    timestamp: new Date().toISOString(),
  });
});

// ── Swagger UI ───────────────────────────────────────────────────────────────

app.use("/docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.get("/docs.json", (_req: Request, res: Response) => res.json(swaggerSpec));

// ── Routes ───────────────────────────────────────────────────────────────────

app.use("/auth", authRoutes);
app.use("/images", imageRoutes);

// ── 404 handler ──────────────────────────────────────────────────────────────

app.use((_req: Request, res: Response) => {
  res.status(404).json({ success: false, message: "Route not found." });
});

// ── Global error handler ─────────────────────────────────────────────────────

app.use((err: Error, _req: Request, res: Response, _next: NextFunction) => {
  // Handle Multer-specific errors (file size, unexpected field, etc.)
  if (err instanceof MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: `File too large. Maximum allowed size is ${config.maxFileSizeBytes / 1024 / 1024} MB.`,
      });
    }
    return res.status(400).json({ success: false, message: err.message });
  }

  // Handle file type rejection from fileFilter
  if (err.message?.startsWith("Unsupported file type")) {
    return res.status(400).json({ success: false, message: err.message });
  }

  console.error("[ERROR]", err);
  return res.status(500).json({ success: false, message: "Internal server error." });
});

// ── Start ────────────────────────────────────────────────────────────────────

app.listen(config.port, () => {
  console.log(`\n🖼️  Image Store is running`);
  console.log(`   URL  : http://${config.host}:${config.port}`);
  console.log(`   Store: ${config.storageRoot}`);
  console.log(`   Users: ${config.usersFilePath}\n`);
});

export default app;
