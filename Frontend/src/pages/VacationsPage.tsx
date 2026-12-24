import { useState } from 'react'
import { setLike } from '../api'
import { errorMessage } from '../api/client'
import { ErrorPanel, PageHeader } from '../components/Feedback'
import { HeartIcon } from '../components/Icons'
import { VacationBrowser, type BrowserControls } from '../components/VacationBrowser'
import { VacationCard } from '../components/VacationCard'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Vacation } from '../types'

export function VacationsPage() {
  usePageTitle('Vacations')
  const [pending, setPending] = useState<ReadonlySet<number>>(new Set())
  const [error, setError] = useState('')

  const toggle = async (vacation: Vacation, { filter, reload, replace }: BrowserControls) => {
    if (pending.has(vacation.id)) return
    setPending((old) => new Set(old).add(vacation.id))
    setError('')
    try {
      const updated = await setLike(vacation.id, !vacation.likedByMe)
      if (filter === 'liked') reload()
      else replace(updated)
    } catch (err) {
      setError(errorMessage(err))
    } finally {
      setPending((old) => new Set([...old].filter((id) => id !== vacation.id)))
    }
  }

  return (
    <>
      <PageHeader eyebrow="The collection" title="Find your next escape">
        Hand-picked vacations, in order of departure. Like the ones you want to remember.
      </PageHeader>
      {error && <ErrorPanel message={error} />}
      <VacationBrowser filters={['all', 'liked', 'active', 'upcoming']}>
        {(vacation, controls) => (
          <VacationCard
            key={vacation.id}
            vacation={vacation}
            actions={
              <button
                type="button"
                className="chip chip--like"
                aria-pressed={vacation.likedByMe}
                aria-label={`Like ${vacation.destination}, ${vacation.likesCount} likes`}
                aria-disabled={pending.has(vacation.id)}
                onClick={() => toggle(vacation, controls)}
              >
                <HeartIcon filled={vacation.likedByMe} />
                Like {vacation.likesCount}
              </button>
            }
          />
        )}
      </VacationBrowser>
    </>
  )
}
