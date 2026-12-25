import type { ReactNode } from 'react'

interface Props<T extends string | number> {
  name: string
  legend: string
  /** The CSS class that decides how the choices look. */
  className: string
  value: T
  options: { value: T; label: string; content: ReactNode }[]
  onChange: (value: T) => void
  children?: ReactNode
}

/**
 * Shelf, stars, cover color and cover charm are all "pick one of these", so they
 * share this. Real radio buttons sit invisibly on top, which gives arrow keys
 * and screen reader support for free.
 */
export function RadioGroup<T extends string | number>(props: Props<T>) {
  return (
    <fieldset>
      <legend>{props.legend}</legend>
      <div className={props.className}>
        {props.options.map((option) => (
          <label key={option.value}>
            <input type="radio" name={props.name} aria-label={option.label}
              checked={option.value === props.value} onChange={() => props.onChange(option.value)} />
            {option.content}
          </label>
        ))}
        {props.children}
      </div>
    </fieldset>
  )
}
