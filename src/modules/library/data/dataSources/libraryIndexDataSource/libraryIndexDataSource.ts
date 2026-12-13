// Modules
import { appDataFile } from '@/core'

// Types
import { LibraryEntry } from '../../../domain/types/libraryEntry/libraryEntry'
import { LibraryIndex } from '../../../domain/types/libraryIndex/libraryIndex'


const libraryFileName = 'library.json'

function emptyIndex(): LibraryIndex {
  return { entries: [] }
}

function libraryFile() {
  return appDataFile(libraryFileName)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isLibraryEntry(value: unknown): value is LibraryEntry {
  if (!isRecord(value)) {
    return false
  }

  if (typeof value.path !== 'string' || typeof value.title !== 'string' || typeof value.artist !== 'string') {
    return false
  }

  if (typeof value.duration !== 'number' || typeof value.size !== 'number' || typeof value.addedAt !== 'number') {
    return false
  }

  // eslint-disable-next-line no-restricted-syntax -- A missing album is allowed. An empty title is a real album name.
  if (value.album !== undefined && typeof value.album !== 'string') {
    return false
  }

  // eslint-disable-next-line no-restricted-syntax -- A missing year is allowed. Year 0 would still be a number.
  if (value.year !== undefined && typeof value.year !== 'number') {
    return false
  }

  return true
}

function indexFromRaw(raw: string): LibraryIndex {
  const parsed: unknown = JSON.parse(raw)

  if (!isRecord(parsed) || !Array.isArray(parsed.entries)) {
    return emptyIndex()
  }

  const index: LibraryIndex = {
    entries: parsed.entries.filter(isLibraryEntry),
  }

  if (typeof parsed.folderUri === 'string') {
    index.folderUri = parsed.folderUri
  }

  return index
}

export function readLibraryIndex(): LibraryIndex {
  try {
    const file = libraryFile()

    if (!file.exists) {
      return emptyIndex()
    }

    return indexFromRaw(file.textSync())
  } catch {
    return emptyIndex()
  }
}

export function writeLibraryIndex(index: LibraryIndex) {
  const file = libraryFile()

  file.create({ overwrite: true })
  file.writeSync(JSON.stringify(index))
}
