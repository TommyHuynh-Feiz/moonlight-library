import { STARTER_GENRES } from '../constants'
import { Icon } from './Icon'

/** Shortcuts for adding a book to a genre that has no shelf yet. */
export function GenreChips({ used, onPick }: { used: string[]; onPick: (genre: string) => void }) {
  return (
    <div className="start">
      <h2>Start a genre shelf</h2>
      <div className="chips">
        {STARTER_GENRES.filter((genre) => !used.includes(genre)).map((genre) => (
          <button className="ghost" key={genre} onClick={() => onPick(genre)}>{genre}</button>
        ))}
        <button className="ghost with-icon" onClick={() => onPick('')}><Icon name="plus" />New genre</button>
      </div>
    </div>
  )
}
