import { ApiError } from "../../utils/ApiError.js";
import { Repository } from "../../utils/createRepository.js";
import { recordActivity } from "../analytics/analytics.service.js";
import { MessageModel } from "./message.model.js";

export const messageRepo = new Repository<Record<string, unknown>>(
  MessageModel,
  "messages",
  []
);

export async function createMessage(payload: Record<string, unknown>) {
  const created = await messageRepo.create({
    ...payload,
    status: "unread",
  });
  await recordActivity(
    "Received Contact Message",
    "Messages",
    String(payload.email || "visitor"),
    String(payload.subject || "Portfolio Inquiry")
  );
  return created;
}

export async function listMessages(query: {
  page?: string;
  limit?: string;
  status?: string;
  search?: string;
}) {
  const filter: Record<string, unknown> = {};
  if (query.status && query.status !== "all") {
    filter.status = query.status;
  }

  return messageRepo.findAll({
    page: Number(query.page || 1),
    limit: Number(query.limit || 25),
    search: query.search,
    searchFields: ["name", "email", "subject", "message"],
    filter,
    sortBy: "createdAt",
    sortOrder: "desc",
  });
}

export async function updateMessageStatus(id: string, status: string, actorEmail?: string) {
  const updated = await messageRepo.updateById(id, { status });
  if (!updated) throw new ApiError(404, "Message not found");
  await recordActivity("Updated Message Status", "Messages", actorEmail, `Status -> ${status}`);
  return updated;
}

export async function deleteMessage(id: string, actorEmail?: string) {
  const existing = await messageRepo.findById(id);
  if (!existing) throw new ApiError(404, "Message not found");
  await messageRepo.deleteById(id);
  await recordActivity("Deleted Message", "Messages", actorEmail, String(existing.email));
}
