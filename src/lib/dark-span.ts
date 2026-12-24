export type DarkSpan = { from: number; to: number };

const spans = new Map<string, DarkSpan>();

export function setDarkSpan(section: string, span: DarkSpan | null) {
  if (span) spans.set(section, span);
  else spans.delete(section);
}

export function isInDarkSpan(section: string, x: number) {
  const span = spans.get(section);
  return Boolean(span && x >= span.from && x <= span.to);
}
