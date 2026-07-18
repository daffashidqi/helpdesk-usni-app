import { z } from "zod";

export const MAX_ATTACHMENT_SIZE_MB = 5;
export const ACCEPTED_ATTACHMENT_TYPES = [
  "image/jpeg",
  "image/png",
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
];

export const ticketUrgencyEnum = z.enum(["LOW", "NORMAL", "HIGH", "CRITICAL"]);

export const createTicketSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").max(200, "Judul maksimal 200 karakter"),
  description: z.string().min(10, "Deskripsi minimal 10 karakter"),
  categoryId: z.string().min(1, "Kategori wajib dipilih"),
  urgency: ticketUrgencyEnum,
});
export type CreateTicketInput = z.infer<typeof createTicketSchema>;

export const ticketStatusEnum = z.enum([
  "OPEN",
  "IN_PROGRESS",
  "PENDING",
  "RESOLVED",
  "CLOSED",
  "REOPENED",
]);

export const updateTicketStatusSchema = z.object({
  status: ticketStatusEnum,
});
export type UpdateTicketStatusInput = z.infer<typeof updateTicketStatusSchema>;

export const reassignDivisionSchema = z.object({
  newCategoryId: z.string().min(1, "Kategori tujuan wajib dipilih"),
});
export type ReassignDivisionInput = z.infer<typeof reassignDivisionSchema>;

export const addCommentSchema = z.object({
  content: z.string().min(1, "Komentar tidak boleh kosong"),
  isInternal: z.boolean(),
});
export type AddCommentInput = z.infer<typeof addCommentSchema>;

export const addRatingSchema = z.object({
  score: z.number().int().min(1, "Rating minimal 1").max(5, "Rating maksimal 5"),
  feedback: z.string().optional(),
});
export type AddRatingInput = z.infer<typeof addRatingSchema>;
