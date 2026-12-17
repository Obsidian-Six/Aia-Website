import { Router } from "express";
import { adminAuth } from "../middleware/adminAuth.js";
import {
  getPublicContentSection,
  getAdminContentSection,
  saveContentSection,
} from "../controllers/contentSectionController.js";

const contentSectionRouter = Router();

// Admin only
contentSectionRouter.get("/admin/:pageKey/:sectionKey", adminAuth, getAdminContentSection);
contentSectionRouter.put("/admin/:pageKey/:sectionKey", adminAuth, saveContentSection);

// Public
contentSectionRouter.get("/:pageKey/:sectionKey", getPublicContentSection);

export default contentSectionRouter;
