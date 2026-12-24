import type { InputHTMLAttributes, ReactNode, TextareaHTMLAttributes } from 'react'

interface Common {
  label: string
  name: string
  error?: string
}

function Wrapper({ label, name, error, children }: Common & { children: ReactNode }) {
  return (
    <div className="field">
      <label htmlFor={name}>{label}</label>
      {children}
      {error && (
        <p className="field__error" id={`${name}-error`}>
          {error}
        </p>
      )}
    </div>
  )
}

const aria = (name: string, error?: string) => ({ 'aria-invalid': Boolean(error), 'aria-describedby': error ? `${name}-error` : undefined })

export function TextField({ label, name, error, prefix, ...props }: Common & { prefix?: string } & InputHTMLAttributes<HTMLInputElement>) {
  const input = <input id={name} name={name} {...aria(name, error)} {...props} />
  return (
    <Wrapper label={label} name={name} error={error}>
      {prefix ? (
        <div className="field__prefixed">
          <span aria-hidden="true">{prefix}</span>
          {input}
        </div>
      ) : (
        input
      )}
    </Wrapper>
  )
}

export function TextArea({ label, name, error, ...props }: Common & TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return (
    <Wrapper label={label} name={name} error={error}>
      <textarea id={name} name={name} {...aria(name, error)} {...props} />
    </Wrapper>
  )
}
