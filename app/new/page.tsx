import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { NewBriefClient } from "./NewBriefClient";

export default function NewPage() {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
      <SiteHeader />
      <main className="mt-12">
        <Suspense>
          <NewBriefClient />
        </Suspense>
      </main>
    </div>
  );
}
