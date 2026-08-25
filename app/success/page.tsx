import { Suspense } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { SuccessClient } from "./SuccessClient";

export default function SuccessPage() {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
      <SiteHeader />
      <main className="mt-16">
        <Suspense>
          <SuccessClient />
        </Suspense>
      </main>
    </div>
  );
}
