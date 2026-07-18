import { z } from "zod";

export const categoryUrgencyEnum = z.enum(["LOW", "NORMAL", "HIGH", "CRITICAL"]);

export const categorySchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter"),
  divisionId: z.string().min(1, "Division wajib dipilih"),
  slaHours: z.number().int("SLA harus bilangan bulat").min(1, "SLA minimal 1 jam"),
  defaultUrgency: categoryUrgencyEnum,
});
export type CategoryInput = z.infer<typeof categorySchema>;

export const categoryUpdateSchema = z.object({
  name: z.string().min(2, "Nama minimal 2 karakter").optional(),
  divisionId: z.string().min(1).optional(),
  slaHours: z.number().int("SLA harus bilangan bulat").min(1, "SLA minimal 1 jam").optional(),
  defaultUrgency: categoryUrgencyEnum.optional(),
  isActive: z.boolean().optional(),
});
export type CategoryUpdateInput = z.infer<typeof categoryUpdateSchema>;
