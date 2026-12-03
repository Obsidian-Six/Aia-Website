import path from "node:path";
import fs from "node:fs";
import os from "node:os";

const isServerless = Boolean(
  process.env.VERCEL || process.env.AWS_LAMBDA_FUNCTION_NAME
);

function ensureWritableDir(primaryDir, fallbackName) {
  try {
    if (!fs.existsSync(primaryDir)) {
      fs.mkdirSync(primaryDir, { recursive: true });
    }
    return primaryDir;
  } catch (error) {
    const tmpDir = path.join(os.tmpdir(), fallbackName);
    if (!fs.existsSync(tmpDir)) {
      fs.mkdirSync(tmpDir, { recursive: true });
    }
    return tmpDir;
  }
}

// Public uploads directory locally; /tmp on serverless read-only environments
export const uploadsDir = ensureWritableDir(
  isServerless
    ? path.join(os.tmpdir(), "aia-uploads")
    : path.resolve(process.cwd(), "uploads"),
  "aia-uploads"
);

// Private temporary uploads directory
export const eventTempUploadsDir = ensureWritableDir(
  isServerless
    ? path.join(os.tmpdir(), "aia-event-uploads")
    : path.resolve(process.cwd(), "private-temp", "event-uploads"),
  "aia-event-uploads"
);
