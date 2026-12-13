// Modules
import { Track } from '@/core'

// DataSources
import { playlistsState, readPlaylists, writePlaylists } from '../../../data/dataSources/playlistsDataSource/playlistsDataSource'

// Types
import { Playlist } from '../../types/playlist/playlist'
import { PlaylistProgress } from '../../types/playlistProgress/playlistProgress'
import { PlaylistSort } from '../../types/playlistSort/playlistSort'
import { StoredPlaylist } from '../../types/storedPlaylist/storedPlaylist'


export { playlistsState }

const mosaicSize = 4

type MosaicCover = {
  seed: string
  uri?: string
}

export function playlistLength(playlist: Playlist) {
  return playlist.tracks.reduce((sum, track) => sum + track.duration, 0)
}

export function mosaicSeeds(playlist: Playlist) {
  const covers: MosaicCover[] = []

  playlist.tracks.forEach((track) => {
    const seed = track.album ?? track.id
    const existing = covers.find((cover) => cover.seed === seed)

    if (!existing) {
      const cover: MosaicCover = { seed }

      if (track.artworkUri) {
        cover.uri = track.artworkUri
      }

      covers.push(cover)

      return
    }

    if (!existing.uri && track.artworkUri) {
      existing.uri = track.artworkUri
    }
  })

  if (covers.length === 0) {
    return []
  }

  return Array.from({ length: mosaicSize }, (_, index) => covers[index % covers.length])
}

export function playlistById(playlists: readonly Playlist[], id: string) {
  return playlists.find((playlist) => playlist.id === id)
}

export function playlistProgress(playlist: Playlist, currentTrackId: string, position: number): PlaylistProgress {
  const index = playlist.tracks.findIndex((track) => track.id === currentTrackId)
  const total = playlistLength(playlist)

  if (index === -1) {
    return { trackNumber: 0, trackCount: playlist.tracks.length, elapsed: 0, total }
  }

  const before = playlist.tracks.slice(0, index).reduce((sum, track) => sum + track.duration, 0)

  return {
    trackNumber: index + 1,
    trackCount: playlist.tracks.length,
    elapsed: before + position,
    total,
  }
}

function playlistRecord(id: string) {
  return playlistsState.playlists.find((playlist) => playlist.id === id)
}

function savePlaylists() {
  const stored = playlistsState.playlists.map((playlist) => {
    return {
      id: playlist.id,
      name: playlist.name,
      trackIds: [...playlist.trackIds],
      editedAt: playlist.editedAt,
    }
  })

  writePlaylists(stored)
}

function commit(playlist: StoredPlaylist) {
  playlist.editedAt = Date.now()
  savePlaylists()
}

export function loadPlaylists() {
  playlistsState.playlists = readPlaylists()
}

export function createPlaylist(name: string) {
  const editedAt = Date.now()
  const playlist: StoredPlaylist = {
    id: `playlist-${editedAt.toString(36)}`,
    name,
    trackIds: [],
    editedAt,
  }

  playlistsState.playlists = [...playlistsState.playlists, playlist]
  savePlaylists()

  return playlist.id
}

export function renamePlaylist(id: string, name: string) {
  const playlist = playlistRecord(id)

  if (!playlist) {
    return
  }

  playlist.name = name
  commit(playlist)
}

export function deletePlaylist(id: string) {
  const playlist = playlistRecord(id)

  if (!playlist) {
    return
  }

  playlistsState.playlists = playlistsState.playlists.filter((item) => item.id !== id)
  savePlaylists()
}

export function addTracks(id: string, trackIds: string[]) {
  const playlist = playlistRecord(id)

  if (!playlist) {
    return
  }

  const next = [...playlist.trackIds]
  let didAdd = false

  trackIds.forEach((trackId) => {
    if (next.includes(trackId)) {
      return
    }

    next.push(trackId)
    didAdd = true
  })

  if (!didAdd) {
    return
  }

  playlist.trackIds = next
  commit(playlist)
}

export function removeTrackAt(id: string, index: number) {
  const playlist = playlistRecord(id)

  if (!playlist) {
    return
  }

  if (index < 0 || index >= playlist.trackIds.length) {
    return
  }

  const next: string[] = []

  playlist.trackIds.forEach((trackId, itemIndex) => {
    if (itemIndex === index) {
      return
    }

    next.push(trackId)
  })

  playlist.trackIds = next
  commit(playlist)
}

export function moveTrack(id: string, fromIndex: number, toIndex: number) {
  const playlist = playlistRecord(id)

  if (!playlist) {
    return
  }

  const count = playlist.trackIds.length
  const isInside = fromIndex >= 0 && fromIndex < count && toIndex >= 0 && toIndex < count

  if (!isInside || fromIndex === toIndex) {
    return
  }

  const next = [...playlist.trackIds]
  const moved = next[fromIndex]

  if (!moved) {
    return
  }

  next.splice(fromIndex, 1)
  next.splice(toIndex, 0, moved)
  playlist.trackIds = next
  commit(playlist)
}

export function resolvePlaylist(stored: StoredPlaylist, songs: readonly Track[]): Playlist {
  const tracks: Track[] = []

  stored.trackIds.forEach((id) => {
    const song = songs.find((item) => item.id === id)

    if (song) {
      tracks.push(song)
    }
  })

  return {
    id: stored.id,
    name: stored.name,
    tracks,
    editedAt: stored.editedAt,
  }
}

export function sortedPlaylists(playlists: readonly Playlist[], order: PlaylistSort) {
  const next = [...playlists]

  if (order === PlaylistSort.Name) {
    next.sort((left, right) => left.name.localeCompare(right.name))

    return next
  }

  next.sort((left, right) => right.editedAt - left.editedAt)

  return next
}
