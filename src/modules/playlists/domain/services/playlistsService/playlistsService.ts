// Modules
import { Track } from '@/core'

// DataSources
import { playlistsState } from '../../../data/dataSources/playlistsDataSource/playlistsDataSource'

// Types
import { Playlist } from '../../types/playlist/playlist'
import { PlaylistProgress } from '../../types/playlistProgress/playlistProgress'


export { playlistsState }

const mosaicSize = 4

const seedOf = (track: Track) => {
  return track.album ?? track.id
}

export function playlistLength(playlist: Playlist) {
  return playlist.tracks.reduce((sum, track) => sum + track.duration, 0)
}

export function mosaicSeeds(playlist: Playlist) {
  const seeds = [...new Set(playlist.tracks.map(seedOf))]

  if (seeds.length === 0) {
    return []
  }

  return Array.from({ length: mosaicSize }, (_, index) => seeds[index % seeds.length])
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
