// The pages made only of words. The words themselves are in src/content.ts.
import * as content from '../content'
import type { Book } from '../types'

const Paragraphs = ({ texts }: { texts: string[] }) => texts.map((text) => <p key={text}>{text}</p>)

/** Name and value rows, or the note when there are none yet. */
function Facts({ items }: { items: { label: string; text: string }[] }) {
  return (
    <dl className="rows">
      {items.map((item) => (
        <div key={item.label}><dt>{item.label}</dt><dd>{item.text}</dd></div>
      ))}
    </dl>
  )
}

/** The first page is the resume. */
export function Home() {
  const { home } = content
  return (
    <>
      <h1>{home.title}</h1>
      {(home.name || home.role) && (
        <p className="lead"><b>{home.name}</b>{home.name && home.role && <br />}{home.role}</p>
      )}
      <Paragraphs texts={home.intro} />
      {home.resumePdf && <p><a className="main" href={home.resumePdf}>Open my resume (PDF)</a></p>}
      <h2>Experience</h2>
      <Jobs jobs={home.experience} note={home.experienceNote} />
      <h2>Education</h2>
      <Jobs jobs={home.education} note={home.educationNote} />
      <h2>Skills</h2>
      {home.skills.length > 0 ? <Tags items={home.skills} /> : <p className="soft">{home.skillsNote}</p>}
      {home.languages.length > 0 && <><h2>Languages</h2><Tags items={home.languages} /></>}
    </>
  )
}

function Jobs({ jobs, note }: { jobs: typeof content.home.experience; note: string }) {
  if (jobs.length === 0) return <p className="soft">{note}</p>
  return jobs.map((job) => (
    <article className="job" key={job.role + job.when}>
      <h3>{job.role}</h3>
      <p>{job.place}<span>{job.when}</span></p>
      {job.points && job.points.length > 0 && (
        <ul className="points">{job.points.map((point) => <li key={point}>{point}</li>)}</ul>
      )}
    </article>
  ))
}

const Tags = ({ items }: { items: string[] }) => (
  <ul className="tags">{items.map((item) => <li key={item}>{item}</li>)}</ul>
)

export function Now({ reading }: { reading: Book[] }) {
  const { now } = content
  const books = reading.map((book) => (book.author ? `${book.title} by ${book.author}` : book.title))
  const items = [...now.items, ...(books.length > 0 ? [{ label: 'Reading', text: books.join(', ') }] : [])]
  return (
    <>
      <h1>Now</h1>
      <p className="lead">{now.intro}</p>
      {items.length > 0 ? <Facts items={items} /> : <p className="soft">{now.note}</p>}
      <p className="soft">Last updated {now.updated}</p>
    </>
  )
}

export function AboutMe() {
  const { about } = content
  return (
    <>
      <h1>About me</h1>
      {about.text.length > 0 ? <Paragraphs texts={about.text} /> : <p className="soft">{about.note}</p>}
      {about.facts.length > 0 && <><h2>Little facts</h2><Facts items={about.facts} /></>}
    </>
  )
}

export function Contact() {
  const { contact } = content
  return (
    <>
      <h1>Contact</h1>
      <p className="lead">{contact.intro}</p>
      {contact.links.length === 0 && <p className="soft">{contact.note}</p>}
      <ul className="contact">
        {contact.links.map((link) => (
          <li key={link.label}><b>{link.label}</b><a href={link.href}>{link.text}</a></li>
        ))}
      </ul>
    </>
  )
}

export function AboutSite() {
  const { aboutSite } = content
  return (
    <>
      <h1>About this site</h1>
      <p className="lead">{aboutSite.intro}</p>
      <h2>Where things are</h2>
      <Facts items={aboutSite.tour} />
      <h2>Good to know</h2>
      <ul className="points">{aboutSite.tips.map((tip) => <li key={tip}>{tip}</li>)}</ul>
      <h2>Made with</h2>
      <ul className="points">{aboutSite.builtWith.map((item) => <li key={item}>{item}</li>)}</ul>
      <h2>Thank you</h2>
      <ul className="points">
        {aboutSite.credits.map((credit) => (
          <li key={credit.text}>{credit.href ? <a href={credit.href}>{credit.text}</a> : credit.text}</li>
        ))}
      </ul>
    </>
  )
}
