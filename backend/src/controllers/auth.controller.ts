import { Request, Response } from "express";
import authService from "../services/auth.service";
import { successResponse } from "../utils/apiResponse";
import { LoginDto } from "../types/auth.types";

async function login(req: Request, res: Response): Promise<void> {
    const { email, password } = req.body as LoginDto;
    if (!email || !password) {
        res.status(400).json({ success: false, message: "email and password are required" });
        return;
    }

    const tokens = await authService.login(email, password);
    successResponse(res, "Login successful", tokens);
}

function refresh(req: Request, res: Response): void {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (!refreshToken) {
        res.status(400).json({ success: false, message: "refreshToken is required" });
        return;
    }

    const tokens = authService.refresh(refreshToken);
    successResponse(res, "Token refreshed", tokens);
}

function logout(req: Request, res: Response): void {
    const { refreshToken } = req.body as { refreshToken?: string };
    if (refreshToken) authService.logout(refreshToken);
    successResponse(res, "Logged out");
}

const authController = { login, refresh, logout };
export default authController;
