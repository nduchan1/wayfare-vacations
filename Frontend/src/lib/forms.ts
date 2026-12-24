import { flushSync } from 'react-dom'

/** Shows the errors of a submitted form and moves to the first field that has one. */
export function showErrors(form: HTMLFormElement, update: () => void) {
  flushSync(update)
  form.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus()
}
