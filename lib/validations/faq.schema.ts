import { z } from "zod";

export const faqSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter"),
  content: z.string().min(10, "Konten minimal 10 karakter"),
  divisionId: z.string().nullable().optional(),
  isPublished: z.boolean(),
  showOnHomepage: z.boolean(),
});
export type FaqInput = z.infer<typeof faqSchema>;

export const faqUpdateSchema = z.object({
  title: z.string().min(3, "Judul minimal 3 karakter").optional(),
  content: z.string().min(10, "Konten minimal 10 karakter").optional(),
  divisionId: z.string().nullable().optional(),
  isPublished: z.boolean().optional(),
  showOnHomepage: z.boolean().optional(),
});
export type FaqUpdateInput = z.infer<typeof faqUpdateSchema>;
