import type { ReportRow } from '../types.js';

function cell(value: string): string {
  // A leading =, +, - or @ would make Excel run the text as a formula.
  const safe = /^[=+\-@\t\r]/.test(value) ? `'${value}` : value;
  return /[",\r\n]/.test(safe) ? `"${safe.replaceAll('"', '""')}"` : safe;
}

export function likesCsv(rows: ReportRow[]): string {
  const lines = ['Destination,Likes', ...rows.map((row) => `${cell(row.destination)},${row.likes}`)];
  // The byte order mark lets Excel recognise UTF-8.
  return `\uFEFF${lines.join('\r\n')}\r\n`;
}
