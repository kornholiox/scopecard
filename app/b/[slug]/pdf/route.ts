import { getBriefBySlug } from "@/lib/briefs";
import { renderBriefPdf } from "@/lib/pdf";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ slug: string }> },
) {
  const { slug } = await params;
  const brief = await getBriefBySlug(slug);
  if (!brief) {
    return new Response("Brief not found", { status: 404 });
  }

  const bytes = await renderBriefPdf(brief);
  const filename = `scopecard-${brief.slug}.pdf`;
  return new Response(Buffer.from(bytes), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `attachment; filename="${filename}"`,
      "Cache-Control": "no-store",
    },
  });
}
