import { z } from "zod";

export const createMessageSchema = z.object({
  name: z.string().trim().min(2, "Name is required").max(120),
  email: z.string().trim().email("Valid email is required").max(160),
  subject: z.string().trim().max(200).optional().default("Portfolio Inquiry"),
  message: z.string().trim().min(2, "Message is required").max(4000),
  emailJsDelivered: z.boolean().optional().default(false),
});

export const updateMessageStatusSchema = z.object({
  status: z.enum(["unread", "read", "replied", "archived"]),
});
