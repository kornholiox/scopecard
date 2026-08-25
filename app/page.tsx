import Link from "next/link";
import { BriefLetter } from "@/components/BriefLetter";
import { CreateCta, UnlockControls } from "@/components/UnlockControls";
import { SiteHeader } from "@/components/SiteHeader";
import { EXAMPLE_BRIEF } from "@/lib/example";

export default function Home() {
  return (
    <div className="mx-auto min-h-screen max-w-6xl px-5 py-8 sm:px-8 sm:py-10">
      <SiteHeader />

      <main className="mt-12 grid items-start gap-12 lg:mt-16 lg:grid-cols-[minmax(0,1fr)_minmax(0,28rem)] lg:gap-16">
        <section>
          <p className="text-[0.7rem] uppercase tracking-[0.22em] text-muted">
            For freelancers
          </p>
          <h1 className="mt-4 max-w-xl font-serif text-4xl leading-[1.08] tracking-tight sm:text-5xl">
            Send a one-page brief.
            <span className="block">Get a timestamped yes.</span>
          </h1>
          <p className="mt-6 max-w-md text-[1.05rem] leading-relaxed text-muted">
            Slack said “quick site.” Three extra pages later, you ate the hours.
            Scopecard turns a fuzzy request into a letter the client opens and
            taps Approve.
          </p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-muted">
            This is a lightweight scope confirmation — not a legal electronic
            signature, contract, or invoice. The timestamped yes is the product.
          </p>

          <div id="pro" className="mt-8 flex flex-wrap items-center gap-3">
            <CreateCta />
            <UnlockControls />
          </div>

          <ul className="mt-8 max-w-md space-y-2 text-sm leading-relaxed text-muted">
            <li>One free brief per browser, watermarked on the public page and PDF.</li>
            <li>
              $19 USD, one-time, lifetime: unlimited briefs, no watermark, PDF,
              optional logo.
            </li>
            <li>No accounts. You get a private edit link and a public client link.</li>
          </ul>
        </section>

        <aside className="lg:pt-4">
          <p className="mb-3 text-[0.7rem] uppercase tracking-[0.18em] text-muted">
            Live example
          </p>
          <BriefLetter
            compact
            brief={EXAMPLE_BRIEF}
            footer={
              <Link
                href={`/b/${EXAMPLE_BRIEF.slug}`}
                className="inline-block bg-seal px-4 py-2.5 text-[0.65rem] uppercase tracking-[0.16em] text-paper"
              >
                Open and approve
              </Link>
            }
          />
        </aside>
      </main>
    </div>
  );
}
