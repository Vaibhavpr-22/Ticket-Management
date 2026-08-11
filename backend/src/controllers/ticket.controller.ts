import { Response } from "express";
import { AuthenticatedRequest } from "../types/auth.types";
import ticketService from "../services/ticket.service";
import { successResponse, errorResponse } from "../utils/apiResponse";

async function getTicketById(req: AuthenticatedRequest, res: Response): Promise<void> {
    const ticketId = req.params["ticketId"] as string;
    const tenantId = req.user.tenantId;

    const ticket = await ticketService.getTicketById(tenantId, ticketId);
    if (!ticket) {
        errorResponse(res, "Ticket not found", 404);
        return;
    }
    successResponse(res, "Ticket retrieved", ticket);
}

async function updateTicket(req: AuthenticatedRequest, res: Response): Promise<void> {
    const ticketId = req.params["ticketId"] as string;
    const { tenantId, userId } = req.user;

    const ticket = await ticketService.updateTicket(tenantId, ticketId, {
        actorUserId: userId,
        ...req.body as Record<string, unknown>,
    });
    if (!ticket) {
        errorResponse(res, "Ticket not found", 404);
        return;
    }
    successResponse(res, "Ticket updated", ticket);
}

async function assignAndTransition(req: AuthenticatedRequest, res: Response): Promise<void> {
    const ticketId = req.params["ticketId"] as string;
    const { tenantId, userId } = req.user;

    const ticket = await ticketService.assignAndTransition(tenantId, ticketId, {
        actorUserId: userId,
        ...req.body as Record<string, unknown>,
    });
    if (!ticket) {
        errorResponse(res, "Ticket not found", 404);
        return;
    }
    successResponse(res, "Ticket assigned/transitioned", ticket);
}

const ticketController = { getTicketById, updateTicket, assignAndTransition };
export default ticketController;
