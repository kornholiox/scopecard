import { notFound } from "next/navigation";
import { SiteHeader } from "@/components/SiteHeader";
import { getBriefByEditToken } from "@/lib/briefs";
import { EditClient } from "./EditClient";

export const dynamic = "force-dynamic";

export default async function EditPage({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ created?: string }>;
}) {
  const { token } = await params;
  const query = await searchParams;
  const brief = await getBriefByEditToken(token);
  if (!brief) notFound();

  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
      <SiteHeader />
      <main className="mt-12">
        <EditClient brief={brief} created={query.created === "1"} />
      </main>
    </div>
  );
}
