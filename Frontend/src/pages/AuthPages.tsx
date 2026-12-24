import { useState, type ChangeEvent, type FormEvent, type ReactNode } from 'react'
import { Link } from 'react-router'
import { login, register, type Session } from '../api'
import { ApiError, errorMessage } from '../api/client'
import { useAuth } from '../auth/context'
import { ErrorPanel } from '../components/Feedback'
import { TextField } from '../components/Field'
import { usePageTitle } from '../hooks/usePageTitle'
import { showErrors } from '../lib/forms'
import { validateLogin, validateRegister, type Values } from '../lib/validation'
import type { FieldErrors } from '../types'

interface FieldConfig {
  name: string
  label: string
  type?: string
  autoComplete: string
  maxLength?: number
}

interface Props<T extends Values> {
  title: string
  intro: string
  fields: FieldConfig[]
  initial: T
  validate: (values: T) => FieldErrors
  send: (values: T) => Promise<Session>
  footer: ReactNode
}

function AuthForm<T extends Values>({ title, intro, fields, initial, validate, send, footer }: Props<T>) {
  usePageTitle(title)
  const { signIn } = useAuth()
  const [values, setValues] = useState(initial)
  const [errors, setErrors] = useState<FieldErrors>({})
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const change = ({ target: { name, value } }: ChangeEvent<HTMLInputElement>) => {
    setValues((old) => ({ ...old, [name]: value }))
    setErrors(({ [name]: _removed, ...rest }) => rest)
  }

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const form = event.currentTarget
    const problems = validate(values)
    setFailure('')
    showErrors(form, () => setErrors(problems))
    if (Object.keys(problems).length > 0) return
    setBusy(true)
    try {
      // The route guard then moves the user on to the vacations page.
      signIn(await send(values))
    } catch (err) {
      setBusy(false)
      if (err instanceof ApiError && Object.keys(err.fields).length > 0) showErrors(form, () => setErrors(err.fields))
      else setFailure(errorMessage(err))
    }
  }

  return (
    <div className="auth">
      <div className="auth__cover">
        <p>The world, one good trip at a time.</p>
      </div>
      <form className="auth__form form" onSubmit={submit} noValidate>
        <h1>{title}</h1>
        <p className="muted">{intro}</p>
        {failure && <ErrorPanel message={failure} />}
        {fields.map((field) => (
          <TextField key={field.name} {...field} value={values[field.name]} onChange={change} error={errors[field.name]} />
        ))}
        <button type="submit" className="button" disabled={busy}>
          {busy ? 'Please wait…' : title}
        </button>
        <p className="muted auth__switch">{footer}</p>
      </form>
    </div>
  )
}

const EMAIL: FieldConfig = { name: 'email', label: 'Email', type: 'email', autoComplete: 'email', maxLength: 254 }

export function LoginPage() {
  return (
    <AuthForm
      key="login"
      title="Login"
      intro="Welcome back. Where to next?"
      fields={[EMAIL, { name: 'password', label: 'Password', type: 'password', autoComplete: 'current-password' }]}
      initial={{ email: '', password: '' }}
      validate={validateLogin}
      send={login}
      footer={
        <>
          Don't have an account? <Link to="/register">Register now</Link>
        </>
      }
    />
  )
}

export function RegisterPage() {
  return (
    <AuthForm
      key="register"
      title="Register"
      intro="Create an account to browse vacations and save your favourites."
      fields={[
        { name: 'firstName', label: 'First name', autoComplete: 'given-name', maxLength: 50 },
        { name: 'lastName', label: 'Last name', autoComplete: 'family-name', maxLength: 50 },
        EMAIL,
        { name: 'password', label: 'Password', type: 'password', autoComplete: 'new-password' },
      ]}
      initial={{ firstName: '', lastName: '', email: '', password: '' }}
      validate={validateRegister}
      send={register}
      footer={
        <>
          Already a member? <Link to="/login">Login</Link>
        </>
      }
    />
  )
}
