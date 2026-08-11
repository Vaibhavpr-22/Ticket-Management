import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { IUser, JwtPayload, TokenPair, UserRole } from "../types/auth.types";

// ---------------------------------------------------------------------------
// In-memory user store — seeded with fixed ObjectIds matching the seed script
// ---------------------------------------------------------------------------
const TENANT_ID = "665000000000000000000001";

const USERS: IUser[] = [
    {
        _id:          "665000000000000000000020",
        tenantId:     TENANT_ID,
        email:        "alice@company.com",
        passwordHash: bcrypt.hashSync("Password123!", 10),
        role:         "AGENT",
        name:         "Alice Agent",
    },
    {
        _id:          "665000000000000000000021",
        tenantId:     TENANT_ID,
        email:        "bob@company.com",
        passwordHash: bcrypt.hashSync("Password123!", 10),
        role:         "AGENT",
        name:         "Bob Agent",
    },
    {
        _id:          "665000000000000000000022",
        tenantId:     TENANT_ID,
        email:        "admin@company.com",
        passwordHash: bcrypt.hashSync("AdminPass123!", 10),
        role:         "ADMIN",
        name:         "Admin User",
    },
];

// Revoked refresh tokens (in-memory; sufficient for dev/demo)
const revokedTokens = new Set<string>();

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------
function getJwtSecret(): string {
    const secret = process.env["JWT_SECRET"];
    if (!secret) throw new Error("JWT_SECRET is not configured");
    return secret;
}

function getJwtRefreshSecret(): string {
    const secret = process.env["JWT_REFRESH_SECRET"];
    if (!secret) throw new Error("JWT_REFRESH_SECRET is not configured");
    return secret;
}

function signAccessToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
    return jwt.sign(payload, getJwtSecret(), { expiresIn: "15m", algorithm: "HS256" });
}

function signRefreshToken(payload: Omit<JwtPayload, "iat" | "exp">): string {
    return jwt.sign(payload, getJwtRefreshSecret(), { expiresIn: "7d", algorithm: "HS256" });
}

// ---------------------------------------------------------------------------
// Public API
// ---------------------------------------------------------------------------
async function login(email: string, password: string): Promise<TokenPair> {
    const user = USERS.find((u) => u.email.toLowerCase() === email.toLowerCase());
    if (!user) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });

    const valid = await bcrypt.compare(password, user.passwordHash);
    if (!valid) throw Object.assign(new Error("Invalid credentials"), { statusCode: 401 });

    const payload: Omit<JwtPayload, "iat" | "exp"> = {
        userId:   user._id,
        tenantId: user.tenantId,
        role:     user.role as UserRole,
    };

    return {
        accessToken:  signAccessToken(payload),
        refreshToken: signRefreshToken(payload),
        expiresIn:    900, // 15 minutes in seconds
    };
}

function verifyAccessToken(token: string): JwtPayload {
    try {
        return jwt.verify(token, getJwtSecret(), { algorithms: ["HS256"] }) as JwtPayload;
    } catch {
        throw Object.assign(new Error("Invalid or expired token"), { statusCode: 401 });
    }
}

function refresh(refreshToken: string): TokenPair {
    if (revokedTokens.has(refreshToken)) {
        throw Object.assign(new Error("Token has been revoked"), { statusCode: 401 });
    }

    let payload: JwtPayload;
    try {
        payload = jwt.verify(refreshToken, getJwtRefreshSecret(), { algorithms: ["HS256"] }) as JwtPayload;
    } catch {
        throw Object.assign(new Error("Invalid or expired refresh token"), { statusCode: 401 });
    }

    // Token rotation — revoke old refresh token
    revokedTokens.add(refreshToken);

    const newPayload: Omit<JwtPayload, "iat" | "exp"> = {
        userId:   payload.userId,
        tenantId: payload.tenantId,
        role:     payload.role,
    };

    return {
        accessToken:  signAccessToken(newPayload),
        refreshToken: signRefreshToken(newPayload),
        expiresIn:    900,
    };
}

function logout(refreshToken: string): void {
    revokedTokens.add(refreshToken);
}

const authService = { login, verifyAccessToken, refresh, logout };
export default authService;
