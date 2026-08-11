import express from "express";
import cors from "cors";
import dotenv from "dotenv";

import errorMiddleware from "./middleware/error.middleware";
import authenticate from "./middleware/auth.middleware";

import authRoutes          from "./routes/auth.routes";
import ticketRoutes        from "./routes/ticket.routes";
import ticketMessageRoutes from "./routes/ticketMessage.routes";
import attachmentRoutes    from "./routes/attachment.routes";
import activityRoutes      from "./routes/ticketActivity.routes";
import draftRoutes         from "./routes/ticketDraft.routes";
import watcherRoutes       from "./routes/ticketWatcher.routes";

dotenv.config();

const app = express();

app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// ── Public ─────────────────────────────────────────────────────────────────
app.get("/", (_req, res) => {
    res.json({ success: true, message: "Team 5 Backend Running 🚀" });
});

app.use("/auth", authRoutes);

// ── Protected — JWT required from here down ─────────────────────────────────
app.use(authenticate);

app.use("/tickets",                      ticketRoutes);
app.use("/tickets/:ticketId/messages",   ticketMessageRoutes);
app.use("/tickets/:ticketId/activities", activityRoutes);
app.use("/tickets/:ticketId/draft",      draftRoutes);
app.use("/tickets/:ticketId/watchers",   watcherRoutes);
app.use("/attachments",                  attachmentRoutes);

// ── Error handler (must be last) ────────────────────────────────────────────
app.use(errorMiddleware);

export default app;
