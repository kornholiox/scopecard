export function formatConfirmedAt(iso: string) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return new Intl.DateTimeFormat("en-US", {
    dateStyle: "long",
    timeStyle: "short",
  }).format(date);
}

export function linesToList(value: string[]) {
  return value.map((item) => item.trim()).filter(Boolean);
}
