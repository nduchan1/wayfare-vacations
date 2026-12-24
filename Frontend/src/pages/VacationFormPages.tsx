import { useEffect, useState } from 'react'
import { useParams } from 'react-router'
import { createVacation, getVacation, updateVacation } from '../api'
import { errorMessage } from '../api/client'
import { ErrorPanel, PageHeader } from '../components/Feedback'
import { VacationForm } from '../components/VacationForm'
import { usePageTitle } from '../hooks/usePageTitle'
import type { Vacation } from '../types'

export function AddVacationPage() {
  usePageTitle('Add vacation')
  return (
    <div className="narrow">
      <PageHeader eyebrow="Administration" title="Add vacation" />
      <VacationForm submitLabel="Add vacation" onSubmit={createVacation} />
    </div>
  )
}

export function EditVacationPage() {
  usePageTitle('Edit vacation')
  const { id = '' } = useParams()
  const [vacation, setVacation] = useState<Vacation | null>(null)
  const [error, setError] = useState('')

  useEffect(() => {
    const controller = new AbortController()
    getVacation(id, controller.signal)
      .then(setVacation)
      .catch((err: unknown) => {
        if (!controller.signal.aborted) setError(errorMessage(err))
      })
    return () => controller.abort()
  }, [id])

  return (
    <div className="narrow">
      <PageHeader eyebrow="Administration" title="Edit vacation" />
      {error && <ErrorPanel message={error} />}
      {vacation && (
        <VacationForm key={vacation.id} vacation={vacation} submitLabel="Update" onSubmit={(body) => updateVacation(vacation.id, body)} />
      )}
    </div>
  )
}
