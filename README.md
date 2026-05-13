# 🖼️ Image Store

A self-hosted, lightweight image storage service built with **Node.js** and **TypeScript** — similar in concept to Azure Blob Storage or AWS S3, but runs locally with zero database dependency.

---

## Features

- **Register** a username, folder name, and receive a generated API key
- **Upload** images to your own named folder with a custom filename
- **View** images directly in the browser via a public URL
- **List** all images in your folder
- **Delete** images from your folder
- **Duplicate filename protection** — uploading a file with an existing name returns a `409` error
- All credentials stored in a plain `storage/users.json` file — no database needed
- All images stored under `storage/images/<your-folder>/`

---

## Project Structure

```
image-store/
├── src/
│   ├── config/
│   │   └── index.ts          # App config (port, paths, limits)
│   ├── controllers/
│   │   ├── authController.ts  # Register user
│   │   └── imageController.ts # Upload, serve, list, delete, info
│   ├── middleware/
│   │   ├── auth.ts            # API key authentication middleware
│   │   └── upload.ts          # Multer config (memory storage + file filter)
│   ├── routes/
│   │   ├── auth.ts            # POST /auth/register
│   │   └── images.ts          # Image CRUD routes
│   ├── types/
│   │   └── index.ts           # Shared TypeScript interfaces
│   ├── utils/
│   │   ├── fileSystem.ts      # Disk operations (read/write/delete/list)
│   │   ├── response.ts        # Standardized API response helpers
│   │   └── userStore.ts       # users.json read/write helpers
│   └── index.ts               # Express app entry point
├── storage/
│   ├── images/                # All user image folders live here (auto-created)
│   └── users.json             # User credentials store (auto-created)
├── .gitignore
├── package.json
├── tsconfig.json
└── README.md
```

---

## Setup & Commands

### 1. Install dependencies
```bash
npm install
```

### 2. Run in development mode (with auto-reload)
```bash
npm run dev
```

### 3. Build for production
```bash
npm run build
```

### 4. Run production build
```bash
npm start
```

The server starts at: `http://localhost:3000`

---

## API Reference

### Authentication

All protected endpoints require these headers:

| Header      | Description              |
|-------------|--------------------------|
| `X-Username` | Your registered username |
| `X-Api-Key`  | Your API key             |

---

### POST `/auth/register` — Register a new user

**No authentication required.**

**Body (JSON):**
```json
{
  "username": "alice",
  "folder": "alice-photos"
}
```

**Response `201`:**
```json
{
  "success": true,
  "message": "User registered successfully. Save your API key — it will not be shown again.",
  "data": {
    "username": "alice",
    "folder": "alice-photos",
    "apiKey": "550e8400-e29b-41d4-a716-446655440000"
  }
}
```

> ⚠️ **Save your API key now** — it is stored hashed and cannot be retrieved later.

---

### POST `/images/upload` — Upload an image

**Headers:** `X-Username`, `X-Api-Key`  
**Body:** `multipart/form-data`

| Field      | Type   | Required | Description                                          |
|------------|--------|----------|------------------------------------------------------|
| `image`    | File   | ✅       | The image file to upload                             |
| `filename` | String | ❌       | Custom filename (defaults to original file name)     |

**Response `201`:**
```json
{
  "success": true,
  "message": "Image uploaded successfully.",
  "data": {
    "filename": "profile.png",
    "folder": "alice-photos",
    "url": "http://localhost:3000/images/alice-photos/profile.png",
    "size": 204800,
    "mimetype": "image/png",
    "uploadedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Duplicate error `409`:**
```json
{
  "success": false,
  "message": "A file named 'profile.png' already exists in your folder 'alice-photos'. Rename your file or delete the existing one first."
}
```

---

### GET `/images/:folder/:filename` — View image in browser

**Public — no authentication required.**

```
GET http://localhost:3000/images/alice-photos/profile.png
```

Opens the image directly in the browser.

---

### GET `/images` — List all your images

**Headers:** `X-Username`, `X-Api-Key`

**Response `200`:**
```json
{
  "success": true,
  "message": "Found 2 image(s) in folder 'alice-photos'.",
  "data": {
    "folder": "alice-photos",
    "total": 2,
    "images": [
      {
        "filename": "profile.png",
        "folder": "alice-photos",
        "url": "http://localhost:3000/images/alice-photos/profile.png",
        "size": 204800,
        "uploadedAt": "2024-01-15T10:30:00.000Z"
      }
    ]
  }
}
```

---

### GET `/images/info/:filename` — Get image metadata

**Headers:** `X-Username`, `X-Api-Key`

```
GET /images/info/profile.png
```

---

### DELETE `/images/:filename` — Delete an image

**Headers:** `X-Username`, `X-Api-Key`

```
DELETE /images/profile.png
```

**Response `200`:**
```json
{
  "success": true,
  "message": "Image 'profile.png' deleted successfully."
}
```

---

## Example — cURL

```bash
# 1. Register
curl -X POST http://localhost:3000/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username": "alice", "folder": "alice-photos"}'

# 2. Upload an image
curl -X POST http://localhost:3000/images/upload \
  -H "X-Username: alice" \
  -H "X-Api-Key: YOUR_API_KEY" \
  -F "image=@/path/to/photo.jpg" \
  -F "filename=my-photo.jpg"

# 3. View in browser
open http://localhost:3000/images/alice-photos/my-photo.jpg

# 4. List images
curl http://localhost:3000/images \
  -H "X-Username: alice" \
  -H "X-Api-Key: YOUR_API_KEY"

# 5. Delete image
curl -X DELETE http://localhost:3000/images/my-photo.jpg \
  -H "X-Username: alice" \
  -H "X-Api-Key: YOUR_API_KEY"
```

---

## Supported Image Types

`JPEG`, `PNG`, `GIF`, `WebP`, `SVG`, `BMP`, `TIFF`

## Limits

- Max file size: **10 MB**
- Username: 3–32 chars, alphanumeric + underscore
- Folder name: 2–64 chars, alphanumeric + hyphen + underscore
