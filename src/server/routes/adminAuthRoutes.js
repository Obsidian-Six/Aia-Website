import { Router } from "express";
import {
  adminLogin,
  getCurrentAdmin,
  adminLogout,
} from "../controllers/adminAuthController.js";
import { adminAuth } from "../middleware/adminAuth.js";
import { rateLimit } from "../middleware/rateLimit.js";

const adminAuthRouter = Router();

adminAuthRouter.post(
  "/login",
  rateLimit({ windowMs: 15 * 60 * 1000, max: 20 }),
  adminLogin
);
adminAuthRouter.get("/me", adminAuth, getCurrentAdmin);
adminAuthRouter.post("/logout", adminAuth, adminLogout);

export { adminAuthRouter };