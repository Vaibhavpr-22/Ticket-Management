import { Router } from "express";
import asyncHandler from "../utils/asyncHandler";
import authController from "../controllers/auth.controller";

const router = Router();

// POST /auth/login
router.post("/login", asyncHandler(authController.login.bind(authController)));

// POST /auth/refresh
router.post("/refresh", authController.refresh.bind(authController));

// POST /auth/logout
router.post("/logout", authController.logout.bind(authController));

export default router;
