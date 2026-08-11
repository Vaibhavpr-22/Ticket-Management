import { Router } from "express";
import asyncHandler from "../utils/asyncHandler";
import attachmentController from "../controllers/attachment.controller";
import { AuthenticatedRequest } from "../types/auth.types";

const router = Router({ mergeParams: true });

// POST   /attachments  (ticketId + messageId supplied in body)
router.post("/", asyncHandler((req, res, next) =>
    attachmentController.createAttachment(req as AuthenticatedRequest, res)
));

// GET    /tickets/:ticketId/attachments
router.get("/tickets/:ticketId", asyncHandler((req, res, next) =>
    attachmentController.listAttachments(req as AuthenticatedRequest, res)
));

// GET    /attachments/:attachmentId
router.get("/:attachmentId", asyncHandler((req, res, next) =>
    attachmentController.getAttachmentById(req as AuthenticatedRequest, res)
));

// PATCH  /attachments/:attachmentId
router.patch("/:attachmentId", asyncHandler((req, res, next) =>
    attachmentController.updateAttachment(req as AuthenticatedRequest, res)
));

// DELETE /attachments/:attachmentId
router.delete("/:attachmentId", asyncHandler((req, res, next) =>
    attachmentController.deleteAttachment(req as AuthenticatedRequest, res)
));

export default router;
