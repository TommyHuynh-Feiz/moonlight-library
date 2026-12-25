import type { SortBy } from '../types'

interface Props {
  search: string
  onSearch: (text: string) => void
  genre: string
  genres: string[]
  onGenre: (genre: string) => void
  sortBy: SortBy
  onSort: (sortBy: SortBy) => void
}

export function Toolbar({ search, onSearch, genre, genres, onGenre, sortBy, onSort }: Props) {
  return (
    <div className="tools">
      <div className="f">
        <label htmlFor="search">Search</label>
        <input type="search" id="search" placeholder="Title or author" value={search}
          onChange={(event) => onSearch(event.target.value)} />
      </div>
      <div className="f">
        <label htmlFor="genre-filter">Genre</label>
        <select id="genre-filter" value={genre} onChange={(event) => onGenre(event.target.value)}>
          <option value="">All genres</option>
          {genres.map((name) => <option key={name}>{name}</option>)}
        </select>
      </div>
      <div className="f">
        <label htmlFor="sort">Sort by</label>
        <select id="sort" value={sortBy} onChange={(event) => onSort(event.target.value as SortBy)}>
          <option value="new">Newest</option>
          <option value="title">Title A to Z</option>
          <option value="author">Author A to Z</option>
          <option value="rating">Top rated</option>
        </select>
      </div>
    </div>
  )
}
