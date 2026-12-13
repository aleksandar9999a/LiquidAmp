// Modules
import { appDataFile } from '@/core'

// Types
import { Bookmark } from '../../../domain/types/bookmark/bookmark'


const bookmarksFileName = 'bookmarks.json'

function bookmarksFile() {
  return appDataFile(bookmarksFileName)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isBookmark(value: unknown): value is Bookmark {
  return (
    isRecord(value) &&
    typeof value.id === 'string' &&
    typeof value.trackId === 'string' &&
    typeof value.position === 'number' &&
    typeof value.number === 'number' &&
    // eslint-disable-next-line no-restricted-syntax -- A missing time is allowed. Null is not, and 0 is a real time.
    (value.createdAt === undefined || typeof value.createdAt === 'number')
  )
}

function bookmarksFromRaw(raw: string) {
  const parsed: unknown = JSON.parse(raw)

  if (!Array.isArray(parsed)) {
    return []
  }

  return parsed.filter(isBookmark)
}

export function readBookmarks(): Bookmark[] {
  try {
    const file = bookmarksFile()

    if (!file.exists) {
      return []
    }

    return bookmarksFromRaw(file.textSync())
  } catch {
    return []
  }
}

export function writeBookmarks(bookmarks: Bookmark[]) {
  const file = bookmarksFile()

  file.create({ overwrite: true })
  file.writeSync(JSON.stringify(bookmarks))
}
