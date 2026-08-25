import { z } from "zod";

const nonempty = z.string().trim().min(1, "Required").max(160);

const optionalText = z
  .union([z.string(), z.null(), z.undefined()])
  .transform((value) => {
    const trimmed = (value ?? "").trim();
    return trimmed.length ? trimmed : undefined;
  });

export const briefSchema = z.object({
  projectName: nonempty.max(120),
  clientName: nonempty.max(120),
  studioName: nonempty.max(120),
  logoUrl: optionalText.refine(
    (value) => !value || /^https?:\/\//i.test(value),
    "Logo must be an http(s) URL",
  ),
  deliverables: z
    .array(z.string().trim().min(1).max(240))
    .min(1, "Add at least one deliverable")
    .max(24),
  notIncluded: z.array(z.string().trim().min(1).max(240)).max(24),
  price: nonempty.max(80),
  timeline: nonempty.max(120),
  notes: optionalText.refine(
    (value) => !value || value.length <= 2000,
    "Notes are too long",
  ),
  devPro: z.boolean().optional(),
});

export type BriefFormValues = z.infer<typeof briefSchema>;
