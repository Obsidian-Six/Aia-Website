import { Router } from "express";
import cloudinary from "../config/cloudinary.js";
import { adminAuth } from "../middleware/adminAuth.js";

const ALLOWED_FOLDERS = new Set([
  "AIA-Project-Assets/Home-Banner",
  "AIA-Project-Assets/Conversations/Audio",
]);

const router = Router();

router.post("/", adminAuth, (req, res) => {
  try {
    const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
    const apiKey = process.env.CLOUDINARY_API_KEY;
    const apiSecret = process.env.CLOUDINARY_API_SECRET;

    if (!cloudName || !apiKey || !apiSecret) {
      return res.status(500).json({
        success: false,
        message: "Cloudinary credentials are not configured.",
      });
    }

    const folder = String(req.body?.folder || "").trim();
    if (!ALLOWED_FOLDERS.has(folder)) {
      return res.status(400).json({
        success: false,
        message: "Invalid upload folder.",
      });
    }

    const timestamp = Math.round(Date.now() / 1000);
    const paramsToSign = {
      folder,
      timestamp,
    };

    const signature = cloudinary.utils.api_sign_request(
      paramsToSign,
      apiSecret
    );

    return res.json({
      success: true,
      timestamp,
      signature,
      apiKey,
      cloudName,
      folder,
    });
  } catch (error) {
    console.error("Cloudinary sign error:", error);
    return res.status(500).json({
      success: false,
      message: "Unable to create upload signature.",
    });
  }
});

export default router;
