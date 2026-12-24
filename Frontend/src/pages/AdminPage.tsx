import { useState } from 'react'
import { Link, useLocation } from 'react-router'
import { deleteVacation } from '../api'
import { ApiError, errorMessage } from '../api/client'
import { ConfirmDialog, ErrorPanel, PageHeader } from '../components/Feedback'
import { EditIcon, PlusIcon, TrashIcon } from '../components/Icons'
import { VacationBrowser } from '../components/VacationBrowser'
import { VacationCard } from '../components/VacationCard'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Vacation } from '../types'

export function AdminPage() {
  usePageTitle('Manage vacations')
  const { search } = useLocation()
  const [target, setTarget] = useState<{ vacation: Vacation; reload: () => void } | null>(null)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  const remove = async () => {
    if (!target) return
    setBusy(true)
    setError('')
    try {
      await deleteVacation(target.vacation.id)
    } catch (err) {
      // Already deleted elsewhere: refreshing the list is enough.
      if (!(err instanceof ApiError && err.status === 404)) setError(errorMessage(err))
    }
    target.reload()
    setTarget(null)
    setBusy(false)
  }

  return (
    <>
      <PageHeader
        eyebrow="Administration"
        title="Manage vacations"
        actions={
          <Link to="/admin/vacations/new" className="button">
            <PlusIcon />
            Add vacation
          </Link>
        }
      >
        Add new vacations, keep the details up to date and remove the ones you no longer offer.
      </PageHeader>
      {error && <ErrorPanel message={error} />}
      <VacationBrowser filters={['all', 'active', 'upcoming']}>
        {(vacation, { reload }) => (
          <VacationCard
            key={vacation.id}
            vacation={vacation}
            actions={
              <>
                <Link to={`/admin/vacations/${vacation.id}/edit`} state={{ search }} className="chip" aria-label={`Edit ${vacation.destination}`}>
                  <EditIcon />
                  Edit
                </Link>
                <button type="button" className="chip" aria-label={`Delete ${vacation.destination}`} onClick={() => setTarget({ vacation, reload })}>
                  <TrashIcon />
                  Delete
                </button>
              </>
            }
          />
        )}
      </VacationBrowser>
      {target && (
        <ConfirmDialog
          title={`Delete ${target.vacation.destination}?`}
          confirmLabel={busy ? 'Deleting…' : 'Delete vacation'}
          busy={busy}
          onConfirm={remove}
          onCancel={() => setTarget(null)}
        >
          The vacation, its image and all its likes will be removed. This cannot be undone.
        </ConfirmDialog>
      )}
    </>
  )
}
