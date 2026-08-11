import { Request, Response, NextFunction } from "express";
import authService from "../services/auth.service";
import { AuthenticatedRequest } from "../types/auth.types";

function authenticate(req: Request, res: Response, next: NextFunction): void {
    const authHeader = req.headers["authorization"];
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
        res.status(401).json({ success: false, message: "Authentication required" });
        return;
    }

    const token = authHeader.slice(7);
    try {
        const payload = authService.verifyAccessToken(token);
        (req as AuthenticatedRequest).user = payload;
        next();
    } catch {
        res.status(401).json({ success: false, message: "Invalid or expired token" });
    }
}

export default authenticate;
