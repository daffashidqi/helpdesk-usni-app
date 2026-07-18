import { z } from "zod";

export const divisionSchema = z.object({
  code: z.string().min(2, "Kode minimal 2 karakter").max(30, "Kode maksimal 30 karakter"),
  name: z.string().min(2, "Nama minimal 2 karakter"),
});
export type DivisionInput = z.infer<typeof divisionSchema>;

export const divisionUpdateSchema = z.object({
  code: z.string().min(2, "Kode minimal 2 karakter").max(30, "Kode maksimal 30 karakter").optional(),
  name: z.string().min(2, "Nama minimal 2 karakter").optional(),
});
export type DivisionUpdateInput = z.infer<typeof divisionUpdateSchema>;
