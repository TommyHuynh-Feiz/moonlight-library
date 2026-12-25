import type { IconName, Status, View } from './types'

export const SHELVES: { status: Status; label: string; icon: IconName }[] = [
  { status: 'want', label: 'Want to buy', icon: 'bag' },
  { status: 'own', label: 'Already own', icon: 'heart' },
  { status: 'reading', label: 'Currently reading', icon: 'book' },
  { status: 'completed', label: 'Completed', icon: 'star' },
]

export const TABS: { view: View; label: string; icon: IconName }[] = [
  { view: 'all', label: 'All books', icon: 'moon' },
  ...SHELVES.map(({ status, label, icon }) => ({ view: status, label, icon })),
  { view: 'checklist', label: 'Checklist', icon: 'check' },
]

export const STARTER_GENRES = [
  'Romance', 'Fantasy', 'Manga', 'Mystery', 'Sci-fi',
  'Horror', 'Classics', 'Young adult', 'Nonfiction', 'Poetry',
]

export const COVER_COLORS = [
  { name: 'Pink', background: '#ff8fc0', text: '#561040', accent: '#fff3b8' },
  { name: 'Raspberry', background: '#b81464', text: '#fff', accent: '#ffd45c' },
  { name: 'Moon gold', background: '#ffd766', text: '#561040', accent: '#c4186c' },
  { name: 'Lilac', background: '#cdb0f2', text: '#46195c', accent: '#fff' },
  { name: 'Night', background: '#3d2263', text: '#fff', accent: '#ffd45c' },
  { name: 'Aqua', background: '#92dbe3', text: '#4a1240', accent: '#c4186c' },
  { name: 'Pearl', background: '#fff3f8', text: '#8b0c4a', accent: '#ff7db8' },
]

export const COVER_CHARMS: IconName[] = ['moon', 'star', 'heart', 'bow', 'spark', 'cat']

export const shelfLabel = (status: Status) =>
  SHELVES.find((shelf) => shelf.status === status)?.label ?? ''
