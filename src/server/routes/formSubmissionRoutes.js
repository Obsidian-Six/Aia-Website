
import { Router } from "express";
import {
  createFormSubmission,
  getFormSubmissions,
  getFormSubmissionById,
  updateFormSubmissionStatus,
  deleteFormSubmission,
  getFormSubmissionStats,
  updateVisitorActivityStatus,
  markVisitorActivitySeen,
  getVisitorProfiles,
  checkContactEnquiryStatus,
  deleteVisitorProfile,
} from "../controllers/formSubmissionController.js";
import { adminAuth } from "../middleware/adminAuth.js";
import { rateLimit } from "../middleware/rateLimit.js";

const formSubmissionRouter = Router();

// Public form submission
formSubmissionRouter.post(
  "/",
  rateLimit({ windowMs: 60 * 1000, max: 30 }),
  createFormSubmission
);
formSubmissionRouter.get("/contact-status", checkContactEnquiryStatus);

// Admin only: CMS management
formSubmissionRouter.get("/stats", adminAuth, getFormSubmissionStats);
formSubmissionRouter.get("/visitors", adminAuth, getVisitorProfiles);
formSubmissionRouter.delete("/visitors/:id", adminAuth, deleteVisitorProfile);
formSubmissionRouter.patch(
  "/visitor/:visitorId/activities/:activityId/status",
  adminAuth,
  updateVisitorActivityStatus
);
formSubmissionRouter.patch(
  "/visitor/:visitorId/activities/seen",
  adminAuth,
  markVisitorActivitySeen
);
formSubmissionRouter.get("/", adminAuth, getFormSubmissions);
formSubmissionRouter.get("/:id", adminAuth, getFormSubmissionById);
formSubmissionRouter.patch("/:id/status", adminAuth, updateFormSubmissionStatus);
formSubmissionRouter.delete("/:id", adminAuth, deleteFormSubmission);


export { formSubmissionRouter };
