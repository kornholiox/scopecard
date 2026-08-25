import Link from "next/link";

export function SiteHeader({ quiet = false }: { quiet?: boolean }) {
  return (
    <header className="flex items-baseline justify-between gap-4">
      <Link href="/" className="font-serif text-[1.35rem] tracking-tight text-ink">
        Scopecard
      </Link>
      {quiet ? (
        <p className="text-xs uppercase tracking-[0.16em] text-muted">
          Scope confirmation
        </p>
      ) : (
        <nav className="flex items-center gap-5 text-sm text-muted">
          <Link href="/new" className="hover:text-ink">
            Create
          </Link>
          <Link href="/#pro" className="hover:text-ink">
            $19 lifetime
          </Link>
        </nav>
      )}
    </header>
  );
}
