// Services
import { mosaicSeeds, playlistById, playlistLength, playlistProgress, playlistsState } from '../../../domain/services/playlistsService/playlistsService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function usePlaylists() {
  const snap = useSnapshot(playlistsState)

  function handlePlaylistById(id: string) {
    return playlistById(snap.playlists, id)
  }

  return {
    playlists: snap.playlists,
    playlistById: handlePlaylistById,
    mosaicSeeds,
    playlistLength,
    playlistProgress,
  }
}
