const pad = (n: number) => String(n).padStart(2, '0');

export function ymd(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

export function parseYmd(s: string): Date {
  const [y, m, d] = s.split('-').map(Number);
  return new Date(y, m - 1, d);
}

export function addDays(s: string, n: number): string {
  const d = parseYmd(s);
  d.setDate(d.getDate() + n);
  return ymd(d);
}

/** All day keys of a month. month0 is 0-based. */
export function monthDays(year: number, month0: number): string[] {
  const count = new Date(year, month0 + 1, 0).getDate();
  return Array.from({ length: count }, (_, i) => ymd(new Date(year, month0, i + 1)));
}

export function today(): string {
  return ymd(new Date());
}
