import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ApproveButton } from "@/components/ApproveButton";
import { BriefLetter } from "@/components/BriefLetter";
import { SiteHeader } from "@/components/SiteHeader";
import { getBriefBySlug } from "@/lib/briefs";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const brief = await getBriefBySlug(slug);
  if (!brief) return { title: "Brief not found" };
  return {
    title: `${brief.projectName} — Scopecard`,
    robots: { index: false, follow: false },
  };
}

export default async function PublicBriefPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const brief = await getBriefBySlug(slug);
  if (!brief) notFound();

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
      <SiteHeader quiet />
      <main className="mt-8 sm:mt-12">
        <BriefLetter
          brief={brief}
          footer={
            <div className="space-y-4">
              <ApproveButton slug={brief.slug} />
              <p>
                <a
                  href={`/b/${brief.slug}/pdf`}
                  className="text-sm text-muted underline decoration-rule underline-offset-4 hover:text-ink"
                >
                  Download PDF
                </a>
              </p>
            </div>
          }
        />
      </main>
    </div>
  );
}
