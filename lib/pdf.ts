import { PDFDocument, rgb, StandardFonts, degrees } from "pdf-lib";
import type { Brief } from "@/lib/types";
import { formatConfirmedAt } from "@/lib/format";

const PAGE_WIDTH = 612;
const PAGE_HEIGHT = 792;
const MARGIN = 54;
const INK = rgb(0.11, 0.1, 0.09);
const MUTED = rgb(0.42, 0.39, 0.35);
const RULE = rgb(0.84, 0.81, 0.74);
const SEAL = rgb(0.54, 0.23, 0.16);

async function embedLogo(pdf: PDFDocument, logoUrl: string | null) {
  if (!logoUrl || !/^https?:\/\//i.test(logoUrl)) return null;
  try {
    const res = await fetch(logoUrl, { cache: "no-store" });
    if (!res.ok) return null;
    const bytes = new Uint8Array(await res.arrayBuffer());
    if (bytes.byteLength > 2_000_000) return null;
    const type = res.headers.get("content-type") ?? "";
    if (type.includes("png") || logoUrl.toLowerCase().includes(".png")) {
      return pdf.embedPng(bytes);
    }
    return pdf.embedJpg(bytes);
  } catch {
    return null;
  }
}

function wrap(text: string, font: { widthOfTextAtSize: (t: string, s: number) => number }, size: number, maxWidth: number) {
  const words = text.split(/\s+/);
  const lines: string[] = [];
  let current = "";
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (font.widthOfTextAtSize(next, size) > maxWidth && current) {
      lines.push(current);
      current = word;
    } else {
      current = next;
    }
  }
  if (current) lines.push(current);
  return lines;
}

export async function renderBriefPdf(brief: Brief) {
  const pdf = await PDFDocument.create();
  const page = pdf.addPage([PAGE_WIDTH, PAGE_HEIGHT]);
  const serif = await pdf.embedFont(StandardFonts.TimesRoman);
  const serifBold = await pdf.embedFont(StandardFonts.TimesRomanBold);
  const sans = await pdf.embedFont(StandardFonts.Helvetica);
  const sansBold = await pdf.embedFont(StandardFonts.HelveticaBold);

  const innerWidth = PAGE_WIDTH - MARGIN * 2;
  let y = PAGE_HEIGHT - MARGIN;

  if (brief.watermarked) {
    page.drawText("SCOPECARD FREE", {
      x: 90,
      y: 280,
      size: 54,
      font: sansBold,
      color: rgb(0.82, 0.79, 0.73),
      rotate: degrees(32),
      opacity: 0.45,
    });
  }

  const logo = await embedLogo(pdf, brief.logoUrl);
  if (logo) {
    const height = 28;
    const width = (logo.width / logo.height) * height;
    page.drawImage(logo, {
      x: PAGE_WIDTH - MARGIN - Math.min(width, 120),
      y: y - 8,
      width: Math.min(width, 120),
      height,
    });
  }

  page.drawText(brief.studioName.toUpperCase(), {
    x: MARGIN,
    y,
    size: 9,
    font: sans,
    color: MUTED,
  });
  y -= 28;
  page.drawText("Project brief", {
    x: MARGIN,
    y,
    size: 22,
    font: serif,
    color: INK,
  });
  y -= 18;
  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: PAGE_WIDTH - MARGIN, y },
    thickness: 0.6,
    color: RULE,
  });
  y -= 28;

  page.drawText(brief.projectName, {
    x: MARGIN,
    y,
    size: 16,
    font: serifBold,
    color: INK,
  });
  y -= 16;
  page.drawText(`Prepared for ${brief.clientName}`, {
    x: MARGIN,
    y,
    size: 11,
    font: serif,
    color: MUTED,
  });
  y -= 28;

  const section = (label: string, items: string[]) => {
    page.drawText(label.toUpperCase(), {
      x: MARGIN,
      y,
      size: 8,
      font: sansBold,
      color: MUTED,
    });
    y -= 16;
    for (const item of items) {
      const lines = wrap(item, serif, 11, innerWidth - 14);
      page.drawText("·", { x: MARGIN, y, size: 11, font: serif, color: INK });
      for (const line of lines) {
        page.drawText(line, { x: MARGIN + 12, y, size: 11, font: serif, color: INK });
        y -= 15;
      }
    }
    y -= 10;
  };

  section("Deliverables", brief.deliverables);
  if (brief.notIncluded.length) section("Not included", brief.notIncluded);

  page.drawLine({
    start: { x: MARGIN, y },
    end: { x: PAGE_WIDTH - MARGIN, y },
    thickness: 0.4,
    color: RULE,
  });
  y -= 22;
  page.drawText("PRICE", { x: MARGIN, y, size: 8, font: sansBold, color: MUTED });
  page.drawText("TIMELINE", {
    x: MARGIN + innerWidth / 2,
    y,
    size: 8,
    font: sansBold,
    color: MUTED,
  });
  y -= 16;
  page.drawText(brief.price, { x: MARGIN, y, size: 12, font: serif, color: INK });
  page.drawText(brief.timeline, {
    x: MARGIN + innerWidth / 2,
    y,
    size: 12,
    font: serif,
    color: INK,
  });
  y -= 28;

  if (brief.notes) {
    page.drawText("NOTES", { x: MARGIN, y, size: 8, font: sansBold, color: MUTED });
    y -= 16;
    for (const line of wrap(brief.notes, serif, 11, innerWidth)) {
      page.drawText(line, { x: MARGIN, y, size: 11, font: serif, color: INK });
      y -= 15;
    }
    y -= 10;
  }

  y = Math.min(y, 120);
  page.drawLine({
    start: { x: MARGIN, y: 96 },
    end: { x: PAGE_WIDTH - MARGIN, y: 96 },
    thickness: 0.4,
    color: RULE,
  });

  if (brief.approvedAt) {
    page.drawText("CONFIRMED", {
      x: MARGIN,
      y: 72,
      size: 10,
      font: sansBold,
      color: SEAL,
    });
    page.drawText(formatConfirmedAt(brief.approvedAt), {
      x: MARGIN,
      y: 56,
      size: 10,
      font: serif,
      color: INK,
    });
  } else {
    page.drawText("Awaiting client approval", {
      x: MARGIN,
      y: 72,
      size: 10,
      font: serif,
      color: MUTED,
    });
  }

  page.drawText(
    "Lightweight scope confirmation — not a legal signature or contract.",
    {
      x: MARGIN,
      y: 36,
      size: 8,
      font: sans,
      color: MUTED,
    },
  );

  if (brief.watermarked) {
    page.drawText("Created on Scopecard Free. Unlock Pro to remove this mark.", {
      x: MARGIN,
      y: 22,
      size: 8,
      font: sans,
      color: MUTED,
    });
  }

  return pdf.save();
}
