"use client";

import { useEffect, useState } from "react";
import { CopyField } from "@/components/CopyField";

export function CreatedLinks({
  slug,
  editToken,
}: {
  slug: string;
  editToken: string;
}) {
  const [origin, setOrigin] = useState("");

  useEffect(() => {
    setOrigin(window.location.origin);
  }, []);

  if (!origin) return null;

  return (
    <div className="space-y-4 border border-rule bg-card p-5">
      <p className="font-serif text-xl">Two links. Keep the private one.</p>
      <CopyField
        label="Private edit link"
        hint="Secret. Do not send to the client."
        value={`${origin}/e/${editToken}`}
      />
      <CopyField
        label="Public client link"
        hint="Send this. They tap Approve."
        value={`${origin}/b/${slug}`}
      />
    </div>
  );
}
