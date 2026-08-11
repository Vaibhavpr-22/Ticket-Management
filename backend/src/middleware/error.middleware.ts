import { Request, Response, NextFunction } from "express";

interface AppError extends Error {
    statusCode?: number;
}

const errorMiddleware = (
    err: AppError,
    req: Request,
    res: Response,
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    _next: NextFunction,
): void => {
    // Log full detail server-side only — never leak stack traces to clients
    console.error({
        method:  req.method,
        path:    req.path,
        message: err.message,
        stack:   err.stack,
    });

    const status = typeof err.statusCode === "number" ? err.statusCode : 500;

    res.status(status).json({
        success: false,
        message: status < 500 ? err.message : "An unexpected error occurred",
    });
};

export default errorMiddleware;
