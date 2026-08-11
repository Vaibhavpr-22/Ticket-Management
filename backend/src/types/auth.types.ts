import { Request } from "express";

export interface JwtPayload {
    userId: string;
    tenantId: string;
    role: UserRole;
    iat?: number;
    exp?: number;
}

export type UserRole = "AGENT" | "ADMIN" | "AUDITOR" | "CUSTOMER";

export interface IUser {
    _id: string;
    tenantId: string;
    email: string;
    passwordHash: string;
    role: UserRole;
    name: string;
}

export interface AuthenticatedRequest extends Request {
    user: JwtPayload;
}

export interface LoginDto {
    email: string;
    password: string;
}

export interface TokenPair {
    accessToken: string;
    refreshToken: string;
    expiresIn: number;
}
