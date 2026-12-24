import avatar from '../assets/avatar.png'
import { PageHeader } from '../components/Feedback'
import { usePageTitle } from '../hooks/usePageTitle'

const FEATURES = [
  'Browse vacations as cards, nine to a page, sorted by departure date',
  'Like vacations, and filter by liked, active or upcoming',
  'Get an AI travel recommendation for any destination',
  'Ask free-text questions about the vacations, answered through an MCP server',
  'Administrators add, edit and delete vacations',
  'Administrators see a report of likes and export it to CSV',
]

const STACK = ['React 19', 'TypeScript', 'React Router', 'Vite', 'Recharts', 'Node.js', 'Express 5', 'MySQL 8.4', 'zod', 'MCP', 'OpenAI API', 'Docker']

export function AboutPage() {
  usePageTitle('About')
  return (
    <>
      <PageHeader eyebrow="About" title="About Wayfare">
        A vacations management system for travellers and the people who plan their trips.
      </PageHeader>
      <div className="about">
        <section className="panel prose">
          <h2>The system</h2>
          <p>
            Registered users browse a collection of vacations and like their favourites, while administrators manage the collection and follow
            what travellers like most. A React client talks to a Node.js REST API, and all the data is stored in a MySQL database.
          </p>
          <h3>What it does</h3>
          <ul>
            {FEATURES.map((feature) => (
              <li key={feature}>{feature}</li>
            ))}
          </ul>
          <h3>Built with</h3>
          <ul className="tags">
            {STACK.map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </section>
        <section className="panel profile">
          <img src={avatar} alt="Nitai Duchan" width={128} height={128} />
          <h2>Nitai Duchan</h2>
          <p className="muted">Full Stack Web Development Student · John Bryce</p>
          <p>
            I'm a full-stack web development student at John Bryce. Wayfare is my third course project: a React client, a Node.js API with its own
            MCP server and a MySQL database, all running together in Docker.
          </p>
          <a href="https://github.com/nduchan1" target="_blank" rel="noreferrer">
            github.com/nduchan1
          </a>
        </section>
      </div>
    </>
  )
}
