
import fs from "fs";
import path from "path";
import os from "os";
import multer from "multer";
import crypto from "crypto";

const isServerless = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

function resolveAudioDir() {
  const preferred =
    process.env.AUDIO_UPLOAD_DIR ||
    (isServerless
      ? path.join(os.tmpdir(), "aia-uploads", "conversations")
      : path.join(process.cwd(), "uploads", "conversations"));

  try {
    fs.mkdirSync(preferred, { recursive: true });
    return preferred;
  } catch {
    const fallback = path.join(os.tmpdir(), "aia-uploads", "conversations");
    fs.mkdirSync(fallback, { recursive: true });
    return fallback;
  }
}

export const AUDIO_UPLOAD_DIR = resolveAudioDir();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, AUDIO_UPLOAD_DIR);
  },

  filename: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();
    const uniqueName = `${Date.now()}-${crypto.randomUUID()}${extension}`;

    cb(null, uniqueName);
  },
});

const allowedMimeTypes = [
  "audio/mpeg",
  "audio/mp3",
  "audio/wav",
  "audio/x-wav",
  "audio/mp4",
  "audio/x-m4a",
  "audio/aac",
  "audio/ogg",
  "audio/webm",
];

const allowedExtensions = [
  ".mp3",
  ".wav",
  ".m4a",
  ".aac",
  ".ogg",
  ".webm",
];

export const conversationAudioUpload = multer({
  storage,

  limits: {
    fileSize: 100 * 1024 * 1024, // 100 MB
  },

  fileFilter: (req, file, cb) => {
    const extension = path.extname(file.originalname).toLowerCase();

    if (
      allowedMimeTypes.includes(file.mimetype) &&
      allowedExtensions.includes(extension)
    ) {
      return cb(null, true);
    }

    cb(
      new Error(
        "Invalid audio format. Allowed: MP3, WAV, M4A, AAC, OGG and WEBM."
      )
    );
  },
});
