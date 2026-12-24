import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'
import { imageUrl } from '../api'
import { formatDate, formatPrice, vacationStatus } from '../lib/format'
import type { Vacation } from '../types'
import { CalendarIcon } from './Icons'

export function VacationCard({ vacation, actions, footer }: { vacation: Vacation; actions: ReactNode; footer?: ReactNode }) {
  const [expanded, setExpanded] = useState(false)
  const [overflows, setOverflows] = useState(false)
  const text = useRef<HTMLParagraphElement>(null)

  useLayoutEffect(() => {
    const element = text.current
    if (!element || expanded) return
    const measure = () => setOverflows(element.scrollHeight > element.clientHeight + 1)
    measure()
    const observer = new ResizeObserver(measure)
    observer.observe(element)
    return () => observer.disconnect()
  }, [expanded, vacation.description])

  const status = vacationStatus(vacation)
  return (
    <article className="card" aria-label={vacation.destination}>
      <div className="card__photo">
        <img src={imageUrl(vacation.imageName)} alt={`${vacation.destination}, ${vacation.country}`} loading="lazy" />
        <div className="card__actions">{actions}</div>
        <div className="card__title">
          <p>{vacation.country}</p>
          <h2>{vacation.destination}</h2>
        </div>
      </div>
      <div className="card__body">
        <div className="card__dates">
          <CalendarIcon />
          <span>
            {formatDate(vacation.startDate)} – {formatDate(vacation.endDate)}
          </span>
          <span className={`status status--${status.split(' ')[0].toLowerCase()}`}>{status}</span>
        </div>
        <p ref={text} className={expanded ? 'card__text' : 'card__text card__text--clamped'}>
          {vacation.description}
        </p>
        {overflows && (
          <button type="button" className="link" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>
            {expanded ? 'Show less' : 'Read more'}
          </button>
        )}
        <div className="card__footer">
          <span className="card__price">{formatPrice(vacation.price)}</span>
          {footer}
        </div>
      </div>
    </article>
  )
}
