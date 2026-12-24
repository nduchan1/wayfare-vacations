import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { useLocation, useNavigate } from 'react-router'
import { imageUrl } from '../api'
import { ApiError, errorMessage } from '../api/client'
import { today } from '../lib/format'
import { showErrors } from '../lib/forms'
import { validateVacation } from '../lib/validation'
import type { FieldErrors, Vacation } from '../types'
import { ErrorPanel } from './Feedback'
import { TextArea, TextField } from './Field'

const MAX_IMAGE_BYTES = 5 * 1024 * 1024
const IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp']

interface Props {
  vacation?: Vacation
  submitLabel: string
  onSubmit: (body: FormData) => Promise<unknown>
}

export function VacationForm({ vacation, submitLabel, onSubmit }: Props) {
  const navigate = useNavigate()
  const { state } = useLocation()
  // Goes back to the same page and filter of the list.
  const close = () => navigate(`/admin${(state as { search?: string } | null)?.search ?? ''}`)
  const isNew = !vacation
  const [values, setValues] = useState<Record<string, string>>({
    destination: vacation?.destination ?? '',
    country: vacation?.country ?? '',
    description: vacation?.description ?? '',
    startDate: vacation?.startDate ?? '',
    endDate: vacation?.endDate ?? '',
    price: vacation ? String(vacation.price) : '',
  })
  const [image, setImage] = useState<File | null>(null)
  const [preview, setPreview] = useState('')
  const [errors, setErrors] = useState<FieldErrors>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const open = useRef(false)
  useEffect(() => {
    open.current = true
    return () => {
      open.current = false
    }
  }, [])

  // Frees the previous preview when another image is chosen or the form closes.
  useEffect(() => () => URL.revokeObjectURL(preview), [preview])

  const change = (event: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = event.target
    setValues((old) => ({ ...old, [name]: value }))
    setErrors(({ [name]: _removed, ...rest }) => rest)
  }

  const chooseImage = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    const problem = !IMAGE_TYPES.includes(file.type)
      ? 'The image must be a JPG, PNG or WebP file'
      : file.size > MAX_IMAGE_BYTES
        ? 'The image must be 5 MB or smaller'
        : ''
    if (!problem) {
      setImage(file)
      setPreview(URL.createObjectURL(file))
    }
    setErrors(({ image: _removed, ...rest }) => (problem ? { ...rest, image: problem } : rest))
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const problems = validateVacation(values, { isNew, hasImage: image !== null })
    setFailure('')
    showErrors(form, () => setErrors(problems))
    if (Object.keys(problems).length > 0) return

    const body = new FormData()
    for (const [key, value] of Object.entries(values)) body.append(key, value.trim())
    if (image) body.append('image', image)
    setBusy(true)
    try {
      await onSubmit(body)
      // The admin may have moved to another page while the vacation was being saved.
      if (open.current) close()
    } catch (err) {
      setBusy(false)
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) showErrors(form, () => setErrors(err.fields))
      else setFailure(errorMessage(err))
    }
  }

  const field = (name: string) => ({ name, value: values[name], onChange: change, error: errors[name] })
  const shownImage = image ? preview : vacation && imageUrl(vacation.imageName)
  const firstDay = isNew ? today() : undefined

  return (
    <form className="panel form form--wide" onSubmit={submit} noValidate>
      <div className="form__row">
        <TextField label="Destination" maxLength={100} {...field('destination')} />
        <TextField label="Country" maxLength={60} {...field('country')} />
      </div>
      <TextArea label="Description" rows={6} maxLength={2000} {...field('description')} />
      <div className="form__row">
        <TextField label="Start on" type="date" min={firstDay} {...field('startDate')} />
        <TextField label="End on" type="date" min={values.startDate || firstDay} {...field('endDate')} />
      </div>
      <TextField label="Price" type="number" prefix="$" min={0} max={10000} step="0.01" inputMode="decimal" {...field('price')} />
      <div className="field">
        <span className="field__label" id="image-label">
          Cover image
        </span>
        <label className={shownImage ? 'image-picker image-picker--filled' : 'image-picker'}>
          {shownImage && <img src={shownImage} alt="Cover preview" />}
          <span className="image-picker__button">{shownImage ? 'Change image' : 'Select image'}</span>
          <input
            type="file"
            name="image"
            accept={IMAGE_TYPES.join(',')}
            onChange={chooseImage}
            aria-labelledby="image-label"
            aria-invalid={Boolean(errors.image)}
            aria-describedby={errors.image ? 'image-error' : undefined}
          />
        </label>
        {errors.image && (
          <p className="field__error" id="image-error">
            {errors.image}
          </p>
        )}
      </div>
      {failure && <ErrorPanel message={failure} />}
      <div className="form__actions">
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Saving…' : submitLabel}
        </button>
        <button type="button" className="button button--ghost" onClick={close} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  )
}
