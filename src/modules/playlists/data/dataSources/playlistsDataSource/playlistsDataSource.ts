// Types
import { Playlist } from '../../../domain/types/playlist/playlist'

// Third-Party Libs
import { proxy } from 'valtio'


export const playlistsState = proxy({
  playlists: [] as Playlist[],
})
