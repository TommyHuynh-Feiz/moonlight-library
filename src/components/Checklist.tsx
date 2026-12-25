import { useState, type FormEvent } from 'react'
import { makeId } from '../lib/books'
import type { CheckItem } from '../types'
import { Icon } from './Icon'

interface Props {
  items: CheckItem[]
  /** Answers false if the change could not be saved. Missing for visitors, who can only look. */
  onChange?: (change: (items: CheckItem[]) => CheckItem[], undoText?: string) => Promise<boolean>
}

export function Checklist({ items, onChange }: Props) {
  const [text, setText] = useState('')
  const done = items.filter((item) => item.done).length

  async function add(event: FormEvent) {
    event.preventDefault() // Stops the browser from reloading the page.
    const item = { id: makeId(), text: text.trim(), done: false }
    if (!item.text) return
    setText('')
    const saved = await onChange?.((current) => [...current, item])
    // Give the words back if saving failed, unless something new was typed.
    if (!saved) setText((now) => now || item.text)
  }
  const toggle = (id: string) =>
    onChange?.((current) => current.map((item) => (item.id === id ? { ...item, done: !item.done } : item)))
  const remove = (id: string) =>
    onChange?.((current) => current.filter((item) => item.id !== id), 'Item removed')
  const clearDone = () =>
    onChange?.((current) => current.filter((item) => !item.done), 'Ticked items cleared')

  return (
    <section className="list">
      <h2>My checklist</h2>
      <p>
        {items.length > 0
          ? `${done} of ${items.length} done`
          : onChange ? 'Add books to hunt for, reading goals, anything you want to tick off.' : 'Nothing on the list yet.'}
      </p>
      <div className="bar"><i style={{ width: `${items.length ? (100 * done) / items.length : 0}%` }} /></div>
      {onChange && <form className="check-form" onSubmit={add}>
        <input type="text" id="new-check" aria-label="New checklist item" placeholder="Read 20 pages tonight"
          maxLength={200} autoComplete="off" value={text} onChange={(event) => setText(event.target.value)} />
        <button className="main">Add</button>
      </form>}
      <ul>
        {items.map((item) => (
          <li key={item.id}>
            <label>
              <input type="checkbox" checked={item.done} disabled={!onChange} onChange={() => toggle(item.id)} />
              <span>{item.text}</span>
            </label>
            {onChange && (
              <button className="x" aria-label={`Remove ${item.text}`} onClick={() => remove(item.id)}>
                <Icon name="x" />
              </button>
            )}
          </li>
        ))}
      </ul>
      {onChange && done > 0 && <button className="ghost clear" onClick={clearDone}>Clear ticked items</button>}
    </section>
  )
}
