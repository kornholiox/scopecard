"use client";

export function ListEditor({
  label,
  hint,
  values,
  onChange,
  placeholder,
}: {
  label: string;
  hint?: string;
  values: string[];
  onChange: (values: string[]) => void;
  placeholder: string;
}) {
  function setAt(index: number, value: string) {
    onChange(values.map((item, i) => (i === index ? value : item)));
  }

  function remove(index: number) {
    const next = values.filter((_, i) => i !== index);
    onChange(next.length ? next : [""]);
  }

  return (
    <fieldset>
      <legend className="text-[0.7rem] uppercase tracking-[0.18em] text-muted">
        {label}
      </legend>
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      <div className="mt-3 space-y-2">
        {values.map((value, index) => (
          <div key={index} className="flex gap-2">
            <input
              value={value}
              onChange={(event) => setAt(index, event.target.value)}
              placeholder={placeholder}
              className="min-w-0 flex-1 border border-rule bg-card px-3 py-2 text-sm"
            />
            <button
              type="button"
              onClick={() => remove(index)}
              className="border border-rule px-3 text-xs uppercase tracking-[0.12em] text-muted hover:text-ink"
              aria-label="Remove item"
            >
              Remove
            </button>
          </div>
        ))}
      </div>
      <button
        type="button"
        onClick={() => onChange([...values, ""])}
        className="mt-3 text-xs uppercase tracking-[0.14em] text-muted hover:text-ink"
      >
        Add another
      </button>
    </fieldset>
  );
}
