import { useState, type FormEvent } from 'react'
import Markdown from 'react-markdown'
import { askQuestion, getRecommendation } from '../api'
import { errorMessage } from '../api/client'
import { ErrorPanel, PageHeader } from '../components/Feedback'
import { TextArea, TextField } from '../components/Field'
import { usePageTitle } from '../hooks/usePageTitle'

/** Shared state of the two pages: one text goes in, one Markdown answer comes out. */
function usePrompt(send: (text: string) => Promise<string>, emptyMessage: string) {
  const [text, setText] = useState('')
  const [answer, setAnswer] = useState('')
  const [invalid, setInvalid] = useState('')
  const [failure, setFailure] = useState('')
  const [busy, setBusy] = useState(false)

  const run = async (value: string) => {
    if (busy) return
    setFailure('')
    if (!value.trim()) return setInvalid(emptyMessage)
    setInvalid('')
    setAnswer('')
    setBusy(true)
    try {
      setAnswer(await send(value.trim()))
    } catch (err) {
      setFailure(errorMessage(err))
    } finally {
      setBusy(false)
    }
  }
  const submit = (event: FormEvent) => {
    event.preventDefault()
    void run(text)
  }
  return { text, setText, answer, invalid, failure, busy, run, submit }
}

function Result({ busy, failure, answer, waiting }: { busy: boolean; failure: string; answer: string; waiting: string }) {
  return (
    <div aria-live="polite">
      {busy && <p className="panel thinking">{waiting}</p>}
      {failure && <ErrorPanel message={failure} />}
      {answer && (
        <article className="panel prose" dir="auto">
          <Markdown>{answer}</Markdown>
        </article>
      )}
    </div>
  )
}

const recommend = async (destination: string) => (await getRecommendation(destination)).recommendation
const ask = async (question: string) => (await askQuestion(question)).answer

export function RecommendationPage() {
  usePageTitle('AI Recommendation')
  const prompt = usePrompt(recommend, 'Destination is required')
  return (
    <div className="narrow">
      <PageHeader eyebrow="Travel desk" title="AI Recommendation">
        Name a destination and get ideas for what to see, what to eat and when to go.
      </PageHeader>
      <form className="panel form" onSubmit={prompt.submit} noValidate>
        <TextField label="Destination" name="destination" dir="auto" placeholder="For example, Rhodes" maxLength={100} value={prompt.text} onChange={(e) => prompt.setText(e.target.value)} error={prompt.invalid} />
        <button type="submit" className="button" disabled={prompt.busy}>
          Get recommendation
        </button>
      </form>
      <Result {...prompt} waiting="Writing your recommendation. This usually takes a few seconds…" />
    </div>
  )
}

const EXAMPLES = ['How many vacations are active right now?', 'What is the average vacation price?', 'Which upcoming vacations are in Europe?']

export function AskPage() {
  usePageTitle('Ask')
  const prompt = usePrompt(ask, 'Question is required')
  return (
    <div className="narrow">
      <PageHeader eyebrow="Travel desk" title="Ask me anything about our vacations">
        Questions are answered with live data from the Wayfare database.
      </PageHeader>
      <form className="panel form" onSubmit={prompt.submit} noValidate>
        <TextArea label="Question" name="question" dir="auto" rows={3} maxLength={500} value={prompt.text} onChange={(e) => prompt.setText(e.target.value)} error={prompt.invalid} />
        <div className="examples">
          {EXAMPLES.map((example) => (
            <button
              key={example}
              type="button"
              disabled={prompt.busy}
              onClick={() => {
                prompt.setText(example)
                void prompt.run(example)
              }}
            >
              {example}
            </button>
          ))}
        </div>
        <button type="submit" className="button" disabled={prompt.busy}>
          Ask
        </button>
      </form>
      <Result {...prompt} waiting="Looking through the vacations…" />
    </div>
  )
}
