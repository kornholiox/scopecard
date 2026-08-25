import Link from "next/link";
import { SiteHeader } from "@/components/SiteHeader";

export default function NotFound() {
  return (
    <div className="mx-auto min-h-screen max-w-3xl px-5 py-8 sm:px-8">
      <SiteHeader />
      <main className="mt-20">
        <h1 className="font-serif text-4xl">That brief is gone</h1>
        <p className="mt-4 max-w-md text-muted">
          The link may be mistyped, or this is not a Scopecard brief.
        </p>
        <p className="mt-8">
          <Link href="/" className="underline decoration-rule underline-offset-4">
            Back to Scopecard
          </Link>
        </p>
      </main>
    </div>
  );
}
