import { Router } from "express";
import { adminAuth } from "../middleware/adminAuth.js";
import {
  getPublicContactDetails,
  getAdminContactDetails,
  createContactDetail,
  updateContactDetail,
  deleteContactDetail,
} from "../controllers/contactDetailController.js";

const contactDetailRouter = Router();

// Public
contactDetailRouter.get("/", getPublicContactDetails);

// Admin only
contactDetailRouter.get("/admin", adminAuth, getAdminContactDetails);
contactDetailRouter.post("/", adminAuth, createContactDetail);
contactDetailRouter.put("/:id", adminAuth, updateContactDetail);
contactDetailRouter.delete("/:id", adminAuth, deleteContactDetail);

export default contactDetailRouter;
