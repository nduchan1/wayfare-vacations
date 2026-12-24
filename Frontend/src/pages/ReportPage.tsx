import { useEffect, useState } from 'react'
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts'
import { getReport, getReportCsv } from '../api'
import { errorMessage } from '../api/client'
import { EmptyState, ErrorPanel, PageHeader } from '../components/Feedback'
import { DownloadIcon } from '../components/Icons'
import { usePageTitle } from '../hooks/usePageTitle'
import type { ReportRow } from '../types'

export function ReportPage() {
  usePageTitle('Vacations report')
  const [rows, setRows] = useState<ReportRow[] | null>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    const controller = new AbortController()
    getReport(controller.signal)
      .then(setRows)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(err))
      })
    return () => controller.abort()
  }, [])

  const download = async () => {
    setBusy(true)
    setError('')
    try {
      const url = URL.createObjectURL(await getReportCsv())
      const link = document.createElement('a')
      link.href = url
      link.download = 'Vacation Likes.csv'
      link.click()
      setTimeout(() => URL.revokeObjectURL(url), 1000)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }

  // Two vacations can share a destination, so bars are identified by id and labelled by name.
  const nameOf = (id: unknown) => rows?.find((row) => row.vacationId === Number(id))?.destination ?? ''
  const shortNameOf = (id: unknown) => {
    const name = nameOf(id)
    return name.length > 16 ? `${name.slice(0, 15)}…` : name
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Vacations report"
        actions={
          <button type="button" className="button" onClick={download} disabled={busy || !rows}>
            <DownloadIcon />
            Download CSV
          </button>
        }
      >
        The number of likes each vacation has received, in order of departure.
      </PageHeader>
      {error && <ErrorPanel message={error} />}
      {rows?.length === 0 && <EmptyState title="There are no vacations to report on" />}
      {rows && rows.length > 0 && (
        <section className="panel chart" aria-label="Likes per vacation">
          <div style={{ minWidth: rows.length * 48 }}>
            <ResponsiveContainer width="100%" height={420}>
              <BarChart data={rows} margin={{ top: 16, right: 16, bottom: 8, left: 0 }}>
                <CartesianGrid vertical={false} stroke="#e4dccd" />
                <XAxis dataKey="vacationId" tickFormatter={shortNameOf} interval={0} angle={-40} textAnchor="end" height={84} tick={{ fill: '#5d574c', fontSize: 13 }} tickLine={false} axisLine={{ stroke: '#cfc4b0' }} />
                <YAxis allowDecimals={false} width={44} tick={{ fill: '#5d574c', fontSize: 13 }} tickLine={false} axisLine={false} label={{ value: 'Likes', angle: -90, position: 'insideLeft', fill: '#5d574c', offset: 12 }} />
                <Tooltip cursor={{ fill: 'rgba(36, 69, 58, 0.07)' }} labelFormatter={nameOf} />
                <Bar dataKey="likes" name="Likes" fill="#c4562f" radius={[4, 4, 0, 0]} maxBarSize={48} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      )}
    </>
  )
}
