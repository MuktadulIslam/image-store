// src/types/index.ts

export interface UserCredential {
  username: string;
  apiKey: string;
  folder: string;
  createdAt: string;
}

export interface UsersStore {
  users: UserCredential[];
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  message: string;
  data?: T;
  error?: string;
}

export interface UploadResult {
  filename: string;
  folder: string;
  url: string;
  size: number;
  mimetype: string;
  uploadedAt: string;
}

export interface AuthenticatedRequest extends Express.Request {
  user?: UserCredential;
}

// Extend Express Request
declare global {
  namespace Express {
    interface Request {
      user?: UserCredential;
    }
  }
}
