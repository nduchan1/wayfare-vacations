const price = new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', minimumFractionDigits: 0, maximumFractionDigits: 2 })

export const formatPrice = (value: number) =>
  Number.isInteger(value) ? price.format(value) : `$${value.toLocaleString('en-US', { minimumFractionDigits: 2 })}`

/** 2027-01-09 -> 09.01.2027 */
export const formatDate = (iso: string) => iso.split('-').reverse().join('.')

// The server uses the same time zone, so both agree on which vacations are active.
const day = new Intl.DateTimeFormat('en-US', { timeZone: 'Asia/Jerusalem', year: 'numeric', month: '2-digit', day: '2-digit' })

/** Today's date as YYYY-MM-DD in Israel, whatever the time zone of the browser. */
export function today(): string {
  const parts = Object.fromEntries(day.formatToParts(new Date()).map((part) => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day}`
}

export function vacationStatus({ startDate, endDate }: { startDate: string; endDate: string }) {
  const now = today()
  return startDate > now ? 'Upcoming' : endDate < now ? 'Ended' : 'Active now'
}

/** Page numbers to show, with null where pages are skipped: 1 ... 4 5 6 ... 10 */
export function pageNumbers(current: number, total: number): (number | null)[] {
  const shown = [...new Set([1, 2, current - 1, current, current + 1, total - 1, total])].filter((n) => n >= 1 && n <= total).sort((a, b) => a - b)
  return shown.flatMap((n, i) => {
    const gap = n - (shown[i - 1] ?? 0)
    return gap === 2 ? [n - 1, n] : gap > 2 ? [null, n] : [n]
  })
}
