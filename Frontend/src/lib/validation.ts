import type { FieldErrors } from '../types'
import { today } from './format'

// The same rules are enforced on the server.

export type Values = Record<string, string>

function required(values: Values, labels: Record<string, string>): FieldErrors {
  const errors: FieldErrors = {}
  for (const [key, label] of Object.entries(labels)) {
    const value = key === 'password' ? values[key] : values[key]?.trim()
    if (!value) errors[key] = `${label} is required`
  }
  return errors
}

function credentials(values: Values, errors: FieldErrors): FieldErrors {
  if (!errors.email && !/^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(values.email.trim())) errors.email = 'Enter a valid email address'
  if (!errors.password && values.password.length < 4) errors.password = 'Password must have at least 4 characters'
  return errors
}

export const validateLogin = (values: Values) => credentials(values, required(values, { email: 'Email', password: 'Password' }))

export const validateRegister = (values: Values) =>
  credentials(values, required(values, { firstName: 'First name', lastName: 'Last name', email: 'Email', password: 'Password' }))

export function validateVacation(values: Values, { isNew, hasImage }: { isNew: boolean; hasImage: boolean }): FieldErrors {
  const errors = required(values, {
    destination: 'Destination',
    country: 'Country',
    description: 'Description',
    startDate: 'Start date',
    endDate: 'End date',
    price: 'Price',
  })
  if (!errors.price) {
    const price = values.price.trim()
    if (!/^-?\d+(\.\d{1,2})?$/.test(price)) errors.price = 'Price must be a number with up to 2 decimals'
    else if (Number(price) < 0) errors.price = 'Price cannot be negative'
    else if (Number(price) > 10_000) errors.price = 'Price cannot be higher than 10,000'
  }
  if (isNew) {
    if (!errors.startDate && values.startDate < today()) errors.startDate = 'Start date cannot be in the past'
    if (!errors.endDate && values.endDate < today()) errors.endDate = 'End date cannot be in the past'
    if (!hasImage) errors.image = 'Cover image is required'
  }
  if (!errors.startDate && !errors.endDate && values.endDate < values.startDate) errors.endDate = 'End date cannot be before the start date'
  return errors
}
