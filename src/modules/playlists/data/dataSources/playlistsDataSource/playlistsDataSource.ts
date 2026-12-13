// Modules
import { appDataFile } from '@/core'

// Types
import { StoredPlaylist } from '../../../domain/types/storedPlaylist/storedPlaylist'

// Third-Party Libs
import { proxy } from 'valtio'


const playlistsFileName = 'playlists.json'

export const playlistsState = proxy({
  playlists: [] as StoredPlaylist[],
})

function playlistsFile() {
  return appDataFile(playlistsFileName)
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function isStoredPlaylist(value: unknown): value is StoredPlaylist {
  if (!isRecord(value)) {
    return false
  }

  if (typeof value.id !== 'string' || typeof value.name !== 'string' || typeof value.editedAt !== 'number') {
    return false
  }

  if (!Array.isArray(value.trackIds)) {
    return false
  }

  return value.trackIds.every((trackId) => typeof trackId === 'string')
}

function playlistsFromRaw(raw: string) {
  const parsed: unknown = JSON.parse(raw)

  if (!Array.isArray(parsed)) {
    return []
  }

  return parsed.filter(isStoredPlaylist)
}

export function readPlaylists(): StoredPlaylist[] {
  try {
    const file = playlistsFile()

    if (!file.exists) {
      return []
    }

    return playlistsFromRaw(file.textSync())
  } catch {
    return []
  }
}

export function writePlaylists(playlists: readonly StoredPlaylist[]) {
  const file = playlistsFile()

  file.create({ overwrite: true })
  file.writeSync(JSON.stringify(playlists))
}
