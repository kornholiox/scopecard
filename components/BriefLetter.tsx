import type { ReactNode } from "react";
import type { Brief } from "@/lib/types";
import { formatConfirmedAt } from "@/lib/format";

type Props = {
  brief: Brief;
  compact?: boolean;
  footer?: ReactNode;
};

export function BriefLetter({ brief, compact, footer }: Props) {
  return (
    <article
      className={`relative overflow-hidden bg-card text-ink shadow-[0_18px_50px_-28px_rgba(40,28,12,0.45)] ring-1 ring-rule ${
        compact ? "p-6 sm:p-8" : "p-7 sm:p-12"
      }`}
    >
      {brief.watermarked ? (
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0 flex items-center justify-center"
        >
          <p className="select-none -rotate-[28deg] text-5xl font-serif tracking-[0.2em] text-rule/90 sm:text-6xl">
            FREE
          </p>
        </div>
      ) : null}

      <div className="relative">
        <div className="flex items-start justify-between gap-6">
          <div>
            <p className="text-[0.7rem] uppercase tracking-[0.22em] text-muted">
              {brief.studioName}
            </p>
            <h1 className={`mt-3 font-serif tracking-tight ${compact ? "text-2xl" : "text-3xl sm:text-[2.1rem]"}`}>
              Project brief
            </h1>
          </div>
          {brief.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brief.logoUrl}
              alt=""
              className="mt-1 max-h-10 max-w-28 object-contain"
            />
          ) : null}
        </div>

        <div className="mt-6 border-t border-rule pt-6">
          <h2 className={`font-serif ${compact ? "text-xl" : "text-2xl"}`}>
            {brief.projectName}
          </h2>
          <p className="mt-2 text-muted">Prepared for {brief.clientName}</p>
        </div>

        <Section title="Deliverables" items={brief.deliverables} />
        {brief.notIncluded.length ? (
          <Section title="Not included" items={brief.notIncluded} />
        ) : null}

        <dl className="mt-8 grid grid-cols-1 gap-6 border-t border-rule pt-6 sm:grid-cols-2">
          <div>
            <dt className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
              Price
            </dt>
            <dd className="mt-2 font-serif text-lg">{brief.price}</dd>
          </div>
          <div>
            <dt className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
              Timeline
            </dt>
            <dd className="mt-2 font-serif text-lg">{brief.timeline}</dd>
          </div>
        </dl>

        {brief.notes ? (
          <div className="mt-8">
            <p className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
              Notes
            </p>
            <p className="mt-2 max-w-prose text-[1.02rem] leading-relaxed">
              {brief.notes}
            </p>
          </div>
        ) : null}

        <div className="mt-10 border-t border-rule pt-6">
          {brief.approvedAt ? (
            <div className="inline-block -rotate-2 border-[1.5px] border-seal px-4 py-3 text-seal">
              <p className="text-[0.65rem] uppercase tracking-[0.22em]">
                Confirmed
              </p>
              <p className="mt-1 font-serif text-lg text-ink">
                {formatConfirmedAt(brief.approvedAt)}
              </p>
            </div>
          ) : (
            footer
          )}
        </div>

        <p className="mt-8 max-w-md text-xs leading-relaxed text-muted">
          This is a lightweight scope confirmation. It is not a legal electronic
          signature, contract, or invoice.
        </p>
      </div>
    </article>
  );
}

function Section({ title, items }: { title: string; items: string[] }) {
  return (
    <section className="mt-8">
      <h3 className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
        {title}
      </h3>
      <ul className="mt-3 space-y-2">
        {items.map((item) => (
          <li key={item} className="flex gap-3 text-[1.02rem] leading-relaxed">
            <span aria-hidden className="mt-2 h-[3px] w-[3px] shrink-0 rounded-full bg-ink" />
            <span>{item}</span>
          </li>
        ))}
      </ul>
    </section>
  );
}
