import { Router } from "express";
import { adminAuth } from "../middleware/adminAuth.js";
import {
  getPublicFaqs,
  getAdminFaqs,
  createFaq,
  updateFaq,
  deleteFaq,
} from "../controllers/faqController.js";

const faqRouter = Router();

// Public
faqRouter.get("/", getPublicFaqs);

// Admin only
faqRouter.get("/admin", adminAuth, getAdminFaqs);
faqRouter.post("/", adminAuth, createFaq);
faqRouter.put("/:id", adminAuth, updateFaq);
faqRouter.delete("/:id", adminAuth, deleteFaq);

export default faqRouter;
