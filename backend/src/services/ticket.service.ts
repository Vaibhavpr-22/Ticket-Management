import { Types } from "mongoose";
import TicketModel, { TicketStatus, TicketPriority, ICustomField } from "../models/ticket.model";
import ticketActivityService from "./ticketActivity.service";

export interface UpdateTicketDto {
    actorUserId: string;
    subject?: string;
    status?: TicketStatus;
    priority?: TicketPriority;
    assigneeId?: string;
    teamId?: string;
    categoryId?: string;
    tags?: string[];
    customFields?: ICustomField[];
}

export interface AssignTransitionDto {
    actorUserId: string;
    assigneeId?: string;
    status?: TicketStatus;
}

async function getTicketById(tenantId: string, ticketId: string) {
    return TicketModel.findOne({
        _id:       new Types.ObjectId(ticketId),
        tenantId:  new Types.ObjectId(tenantId),
        isDeleted: false,
    }).lean();
}

async function updateTicket(tenantId: string, ticketId: string, dto: UpdateTicketDto) {
    const existing = await TicketModel.findOne({
        _id:       new Types.ObjectId(ticketId),
        tenantId:  new Types.ObjectId(tenantId),
        isDeleted: false,
    });

    if (!existing) return null;

    // Detect field-level changes for audit
    const changeableFields: (keyof UpdateTicketDto)[] = ["status", "priority", "assigneeId", "teamId", "categoryId", "tags", "subject"];
    const changes: { field: string; oldValue: unknown; newValue: unknown }[] = [];

    for (const field of changeableFields) {
        if (dto[field] === undefined) continue;
        const oldVal = existing.get(field);
        const newVal = field === "assigneeId" || field === "teamId" || field === "categoryId"
            ? dto[field]
            : dto[field];
        if (String(oldVal) !== String(newVal)) {
            changes.push({ field, oldValue: oldVal, newValue: newVal });
        }
    }

    const updateSet: Record<string, unknown> = { updatedBy: new Types.ObjectId(dto.actorUserId) };
    if (dto.subject    !== undefined) updateSet["subject"]    = dto.subject;
    if (dto.status     !== undefined) updateSet["status"]     = dto.status;
    if (dto.priority   !== undefined) updateSet["priority"]   = dto.priority;
    if (dto.tags       !== undefined) updateSet["tags"]       = dto.tags;
    if (dto.customFields !== undefined) updateSet["customFields"] = dto.customFields;
    if (dto.assigneeId !== undefined) updateSet["assigneeId"] = new Types.ObjectId(dto.assigneeId);
    if (dto.teamId     !== undefined) updateSet["teamId"]     = new Types.ObjectId(dto.teamId);
    if (dto.categoryId !== undefined) updateSet["categoryId"] = new Types.ObjectId(dto.categoryId);

    const updated = await TicketModel.findOneAndUpdate(
        { _id: new Types.ObjectId(ticketId), tenantId: new Types.ObjectId(tenantId) },
        { $set: updateSet },
        { new: true },
    );

    if (changes.length > 0) {
        await ticketActivityService.createActivity({
            tenantId,
            ticketId,
            eventType:   "FIELD_CHANGED",
            actorUserId: dto.actorUserId,
            source:      "USER",
            changes,
        });
    }

    return updated;
}

async function assignAndTransition(tenantId: string, ticketId: string, dto: AssignTransitionDto) {
    const existing = await TicketModel.findOne({
        _id:       new Types.ObjectId(ticketId),
        tenantId:  new Types.ObjectId(tenantId),
        isDeleted: false,
    });
    if (!existing) return null;

    const updateSet: Record<string, unknown> = { updatedBy: new Types.ObjectId(dto.actorUserId) };
    const changes: { field: string; oldValue: unknown; newValue: unknown }[] = [];

    if (dto.assigneeId !== undefined) {
        changes.push({ field: "assigneeId", oldValue: existing.assigneeId?.toString(), newValue: dto.assigneeId });
        updateSet["assigneeId"] = new Types.ObjectId(dto.assigneeId);
    }
    if (dto.status !== undefined) {
        changes.push({ field: "status", oldValue: existing.status, newValue: dto.status });
        updateSet["status"] = dto.status;
    }

    const updated = await TicketModel.findOneAndUpdate(
        { _id: new Types.ObjectId(ticketId), tenantId: new Types.ObjectId(tenantId) },
        { $set: updateSet },
        { new: true },
    );

    if (changes.length > 0) {
        const eventType = dto.status !== undefined ? "STATUS_CHANGED" as const : "ASSIGNMENT_CHANGED" as const;
        await ticketActivityService.createActivity({
            tenantId,
            ticketId,
            eventType,
            actorUserId: dto.actorUserId,
            source:      "USER",
            changes,
        });
    }

    return updated;
}

const ticketService = { getTicketById, updateTicket, assignAndTransition };
export default ticketService;
