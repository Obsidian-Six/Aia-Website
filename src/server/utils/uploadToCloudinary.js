// import fs from "node:fs/promises";
// import cloudinary from "../config/cloudinary.js";

// const uploadToCloudinary = async (
//   filePath,
//   folder = "aia-website"
// ) => {
//   try {
//     const result = await cloudinary.uploader.upload(filePath, {
//       folder,
//       resource_type: "image",
//     });

//     return {
//       url: result.secure_url,
//       publicId: result.public_id,
//     };
//   } finally {
//     await fs.unlink(filePath).catch((error) => {
//       if (error.code !== "ENOENT") {
//         console.error("Temporary upload cleanup error:", error);
//       }
//     });
//   }
// };

// export default uploadToCloudinary;


// import fs from "node:fs/promises";
// import cloudinary from "../config/cloudinary.js";

// const uploadToCloudinary = async (filePath, folder = "aia-website", options = {}) => {
//   try {
//     const result = await cloudinary.uploader.upload(filePath, {
//       ...options,
//       folder,
//       resource_type: "image",
//     });

//     return { url: result.secure_url, publicId: result.public_id };
//   } finally {
//     await fs.unlink(filePath).catch((error) => {
//       if (error.code !== "ENOENT") {
//         console.error("Temporary upload cleanup error:", error);
//       }
//     });
//   }
// };

// export default uploadToCloudinary;


import fs from "node:fs/promises";
import cloudinary from "../config/cloudinary.js";

const uploadToCloudinary = async (filePath, folder = "aia-website", options = {}) => {
  try {
    const result = await cloudinary.uploader.upload(filePath, {
      ...options,
      folder,
      resource_type: "image",
    });

    return { url: result.secure_url, publicId: result.public_id };
  } finally {
    await fs.unlink(filePath).catch((error) => {
      if (error.code !== "ENOENT") {
        console.error("Temporary upload cleanup error:", error);
      }
    });
  }
};

/**
 * Validates that a direct-to-Cloudinary upload payload points to an HTTPS
 * Cloudinary asset belonging to the configured cloud name (when present).
 */
export function isValidCloudinaryAssetUrl(url, publicId) {
  if (typeof url !== "string" || typeof publicId !== "string") {
    return false;
  }

  const trimmedUrl = url.trim();
  const trimmedId = publicId.trim();
  if (!trimmedUrl || !trimmedId || trimmedId.includes("..")) {
    return false;
  }

  try {
    const parsed = new URL(trimmedUrl);
    if (parsed.protocol !== "https:" || parsed.hostname !== "res.cloudinary.com") {
      return false;
    }

    const expectedCloud = (process.env.CLOUDINARY_CLOUD_NAME || "").trim();
    if (expectedCloud && !parsed.pathname.startsWith(`/${expectedCloud}/`)) {
      return false;
    }

    return true;
  } catch {
    return false;
  }
}

export default uploadToCloudinary;

