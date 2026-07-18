import { z } from "zod";

export const roleSchema = z.object({
  code: z.string().min(2, "Kode minimal 2 karakter").max(30, "Kode maksimal 30 karakter"),
  name: z.string().min(2, "Nama minimal 2 karakter"),
});
export type RoleInput = z.infer<typeof roleSchema>;

export const roleUpdateSchema = z.object({
  code: z.string().min(2, "Kode minimal 2 karakter").max(30, "Kode maksimal 30 karakter").optional(),
  name: z.string().min(2, "Nama minimal 2 karakter").optional(),
});
export type RoleUpdateInput = z.infer<typeof roleUpdateSchema>;
