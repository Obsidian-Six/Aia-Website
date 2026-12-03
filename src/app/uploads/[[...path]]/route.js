import fs from "node:fs/promises";
import { createReadStream } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import { uploadsDir } from "@/server/config/uploadPaths";
import { AUDIO_UPLOAD_DIR } from "@/server/config/audioStorage";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MIME_TYPES = {
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".gif": "image/gif",
  ".avif": "image/avif",
  ".svg": "image/svg+xml",
  ".mp4": "video/mp4",
  ".webm": "video/webm",
  ".ogg": "audio/ogg",
  ".mov": "video/quicktime",
  ".m4v": "video/x-m4v",
  ".mp3": "audio/mpeg",
  ".wav": "audio/wav",
  ".m4a": "audio/mp4",
  ".aac": "audio/aac",
  ".pdf": "application/pdf",
  ".ppt": "application/vnd.ms-powerpoint",
  ".pptx":
    "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

function resolveUploadFile(segments = []) {
  const safeSegments = segments.filter(
    (part) => part && part !== "." && part !== ".." && !part.includes("\0")
  );

  if (safeSegments.length === 0) return null;

  if (safeSegments[0] === "conversations") {
    const rest = safeSegments.slice(1);
    if (rest.length === 0) return null;
    const base = path.resolve(AUDIO_UPLOAD_DIR);
    const target = path.resolve(base, ...rest);
    if (!target.startsWith(base + path.sep)) return null;
    return { target, isConversation: true };
  }

  const base = path.resolve(uploadsDir);
  const target = path.resolve(base, ...safeSegments);
  if (!target.startsWith(base + path.sep)) return null;
  return { target, isConversation: false };
}

export async function GET(request, context) {
  try {
    const params = await context.params;
    const resolved = resolveUploadFile(params?.path || []);

    if (!resolved) {
      return new Response("Not Found", { status: 404 });
    }

    const stats = await fs.stat(resolved.target).catch(() => null);
    if (!stats || !stats.isFile()) {
      return new Response("Not Found", { status: 404 });
    }

    const ext = path.extname(resolved.target).toLowerCase();
    const contentType = MIME_TYPES[ext] || "application/octet-stream";
    const totalSize = stats.size;
    const cacheControl = resolved.isConversation
      ? "public, max-age=86400"
      : "public, max-age=2592000, immutable";

    const rangeHeader = request.headers.get("range");
    if (rangeHeader) {
      const match = /^bytes=(\d*)-(\d*)$/.exec(rangeHeader.trim());
      if (match) {
        const start = match[1] ? Number.parseInt(match[1], 10) : 0;
        const end = match[2]
          ? Math.min(Number.parseInt(match[2], 10), totalSize - 1)
          : totalSize - 1;

        if (
          Number.isNaN(start) ||
          Number.isNaN(end) ||
          start < 0 ||
          start >= totalSize ||
          start > end
        ) {
          return new Response(null, {
            status: 416,
            headers: {
              "Content-Range": `bytes */${totalSize}`,
            },
          });
        }

        const chunkSize = end - start + 1;
        const stream = createReadStream(resolved.target, { start, end });
        return new Response(Readable.toWeb(stream), {
          status: 206,
          headers: {
            "Content-Type": contentType,
            "Content-Length": String(chunkSize),
            "Content-Range": `bytes ${start}-${end}/${totalSize}`,
            "Accept-Ranges": "bytes",
            "Cache-Control": cacheControl,
          },
        });
      }
    }

    const stream = createReadStream(resolved.target);
    return new Response(Readable.toWeb(stream), {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Content-Length": String(totalSize),
        "Accept-Ranges": "bytes",
        "Cache-Control": cacheControl,
      },
    });
  } catch (error) {
    console.error("[Uploads Static Error]:", error);
    return new Response("Internal Server Error", { status: 500 });
  }
}
