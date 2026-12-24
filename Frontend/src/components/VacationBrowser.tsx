import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { useSearchParams } from 'react-router'
import { getVacations } from '../api'
import { errorMessage } from '../api/client'
import type { Vacation, VacationFilter, VacationPage } from '../types'
import { EmptyState, ErrorPanel } from './Feedback'
import { Pagination } from './Pagination'

const LABELS: Record<VacationFilter, string> = { all: 'All vacations', liked: 'Liked by me', active: 'Active now', upcoming: 'Upcoming' }
const EMPTY: Record<VacationFilter, string> = {
  all: 'There are no vacations yet',
  liked: 'You have not liked any vacations yet',
  active: 'No vacations are active right now',
  upcoming: 'There are no upcoming vacations',
}

export interface BrowserControls {
  filter: VacationFilter
  reload: () => void
  replace: (vacation: Vacation) => void
}

interface Props {
  filters: VacationFilter[]
  children: (vacation: Vacation, controls: BrowserControls) => ReactNode
}

/** Filter buttons, a grid of cards and page navigation. The filter and page are kept in the address. */
export function VacationBrowser({ filters, children }: Props) {
  const [params, setParams] = useSearchParams()
  const filter = filters.find((f) => f === params.get('filter')) ?? 'all'
  const requested = Number(params.get('page'))
  const page = Number.isInteger(requested) && requested > 0 && requested <= 1_000_000 ? requested : 1

  const [data, setData] = useState<(VacationPage & { filter: VacationFilter }) | null>(null)
  const [error, setError] = useState('')
  const [version, setVersion] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    getVacations(filter, page, controller.signal)
      .then((result) => {
        if (controller.signal.aborted) return
        setData({ ...result, filter })
        setError('')
      })
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(err))
      })
    return () => controller.abort()
  }, [filter, page, version])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const replace = useCallback(
    (vacation: Vacation) => setData((old) => old && { ...old, items: old.items.map((v) => (v.id === vacation.id ? vacation : v)) }),
    [],
  )

  const go = (nextFilter: VacationFilter, nextPage: number) => {
    const next = new URLSearchParams()
    if (nextFilter !== 'all') next.set('filter', nextFilter)
    if (nextPage > 1) next.set('page', String(nextPage))
    setParams(next)
  }

  return (
    <>
      <div className="filters" role="group" aria-label="Filter vacations">
        {filters.map((f) => (
          <button key={f} type="button" aria-pressed={f === filter} onClick={() => go(f, 1)}>
            {LABELS[f]}
          </button>
        ))}
      </div>
      {error ? (
        <ErrorPanel message={error} onRetry={reload} />
      ) : !data || (data.items.length === 0 && data.filter !== filter) ? (
        <div className="grid" role="status" aria-label="Loading vacations">
          {[1, 2, 3].map((n) => (
            <div key={n} className="card card--loading" />
          ))}
        </div>
      ) : data.items.length === 0 ? (
        <EmptyState title={EMPTY[filter]}>
          {filter !== 'all' && (
            <button type="button" className="button button--ghost" onClick={() => go('all', 1)}>
              Show all vacations
            </button>
          )}
        </EmptyState>
      ) : (
        <>
          <div className="grid">{data.items.map((vacation) => children(vacation, { filter, reload, replace }))}</div>
          <Pagination
            page={data.page}
            totalPages={data.totalPages}
            onChange={(n) => {
              go(filter, n)
              window.scrollTo({ top: 0 })
            }}
          />
        </>
      )}
    </>
  )
}
