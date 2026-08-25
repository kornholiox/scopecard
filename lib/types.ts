export type Brief = {
  id: string;
  slug: string;
  editToken: string;
  projectName: string;
  clientName: string;
  studioName: string;
  logoUrl: string | null;
  deliverables: string[];
  notIncluded: string[];
  price: string;
  timeline: string;
  notes: string | null;
  watermarked: boolean;
  approvedAt: string | null;
  approvedUa: string | null;
  createdAt: string;
  updatedAt: string;
};

export type BriefInput = {
  projectName: string;
  clientName: string;
  studioName: string;
  logoUrl?: string | null;
  deliverables: string[];
  notIncluded: string[];
  price: string;
  timeline: string;
  notes?: string | null;
};

export type PublicBrief = Omit<Brief, "editToken">;
