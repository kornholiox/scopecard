import type { Brief, BriefInput } from "@/lib/types";

export const EXAMPLE_SLUG = "example";
export const EXAMPLE_EDIT_TOKEN = "example-edit-preview-only";

export const EXAMPLE_INPUT: BriefInput = {
  projectName: "North & Pine website refresh",
  clientName: "North & Pine Goods",
  studioName: "Hale Studio",
  deliverables: [
    "Homepage and four inner pages in Webflow",
    "Art direction for product photography (not the shoot)",
    "One round of stakeholder revision",
    "Launch checklist and a 45-minute CMS walkthrough",
  ],
  notIncluded: [
    "Photography production or retouching",
    "Copywriting or brand strategy",
    "Ongoing retainer, ads, or SEO",
  ],
  price: "$4,800",
  timeline: "Three weeks from written approval",
  notes:
    "Anything beyond the pages and training listed here is a new brief. Extra revision rounds are billed separately.",
};

export const EXAMPLE_BRIEF: Brief = {
  id: "example",
  slug: EXAMPLE_SLUG,
  editToken: EXAMPLE_EDIT_TOKEN,
  projectName: EXAMPLE_INPUT.projectName,
  clientName: EXAMPLE_INPUT.clientName,
  studioName: EXAMPLE_INPUT.studioName,
  logoUrl: null,
  deliverables: EXAMPLE_INPUT.deliverables,
  notIncluded: EXAMPLE_INPUT.notIncluded,
  price: EXAMPLE_INPUT.price,
  timeline: EXAMPLE_INPUT.timeline,
  notes: EXAMPLE_INPUT.notes ?? null,
  watermarked: false,
  approvedAt: null,
  approvedUa: null,
  createdAt: "2026-08-12T14:00:00.000Z",
  updatedAt: "2026-08-12T14:00:00.000Z",
};
