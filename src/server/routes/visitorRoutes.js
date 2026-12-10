import { Router } from "express";
import VisitorProfile from "../models/VisitorProfile.js";
import { hasBrochureAccess } from "../utils/brochureAccess.js";
import {
  getVisitorIdFromRequest,
  recordVisitorActivity,
} from "../utils/visitorTracking.js";

const router = Router();

router.get("/access", async (req, res) => {
  res.setHeader("Cache-Control", "no-store");
  const visitorId = getVisitorIdFromRequest(req);
  const activeVisitor = visitorId
    ? Boolean(await VisitorProfile.exists({ visitorId }))
    : false;
  const hasContentAccess = await hasBrochureAccess(req, res);
  return res.json({
    success: true,
    hasFormSubmitted: activeVisitor || hasContentAccess,
    hasContentAccess,
  });
});

router.post("/activity", async (req, res) => {
  try {
    const {
      type = "",
      details = "",
      module = "",
      resourceId = "",
      sourcePage = "",
    } = req.body || {};

    if (!["download", "ad_click"].includes(type)) {
      return res.status(400).json({
        success: false,
        message: "Unsupported activity type.",
      });
    }

    const cleanDetails = String(details || "").trim().slice(0, 200);
    if (!cleanDetails) {
      return res.status(400).json({
        success: false,
        message: "Activity details are required.",
      });
    }

    const result = await recordVisitorActivity(req, {
      res,
      type,
      details: cleanDetails,
      module: String(module || "").trim().slice(0, 60),
      resourceId: String(resourceId || "").trim().slice(0, 100),
      sourcePage: String(sourcePage || "").trim().slice(0, 200),
      deduplicateWindowMs: 5000,
    });

    return res.status(200).json({
      success: true,
      ...result,
    });
  } catch (error) {
    console.warn("Visitor activity endpoint warning:", error.message);
    return res.status(200).json({ success: true, tracked: false });
  }
});

export default router;
