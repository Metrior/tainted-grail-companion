import type { BookEntry, BookSource } from './types'
import { assetUrl } from '../utils/assetUrl'

const FILE = assetUrl('books/book-of-memories.pdf')

const ENTRIES: BookEntry[] = [
  { label: 'Overview', page: 5 },
  { label: 'Maggot', page: 6 },
  { label: 'Beor', page: 8 },
  { label: 'Ailei', page: 9 },
  { label: 'Arev', page: 11 },
  { label: 'Mabd', page: 13 },
  { label: 'Sloan', page: 14 },
  { label: 'Dagan', page: 16 },
  { label: 'Fyul', page: 17 },
  { label: 'Caolin', page: 19 },
  { label: 'Duana', page: 21 },
  { label: 'Naazer', page: 23 },
  { label: 'Thebalt', page: 25 },
  { label: 'Niamh', page: 27 },
]

export const ECHOES_OF_THE_FALL = 6
export const ECHOES_OF_THE_END = 13
export const ECHOES_OF_LEGENDS = 19
export const ECHOES_FROM_BEYOND_TIME = 27

export const bookOfMemoriesFrom = (startPage: number): BookSource => ({ file: FILE, startPage, entries: ENTRIES })
