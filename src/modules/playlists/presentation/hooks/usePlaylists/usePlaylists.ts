// React
import { useState } from 'react'

// Modules
import { useLibrary } from '@/library'

// Services
import { addTracks, createPlaylist, deletePlaylist, mosaicSeeds, moveTrack, playlistById, playlistLength, playlistProgress, playlistsState, removeTrackAt, renamePlaylist, resolvePlaylist, sortedPlaylists } from '../../../domain/services/playlistsService/playlistsService'

// Types
import { PlaylistSort } from '../../../domain/types/playlistSort/playlistSort'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function usePlaylists() {
  const snap = useSnapshot(playlistsState)
  const library = useLibrary()
  const [sort, setSort] = useState(PlaylistSort.Recent)
  const resolved = snap.playlists.map((stored) => resolvePlaylist(stored, library.songs))
  const playlists = sortedPlaylists(resolved, sort)

  function handlePlaylistById(id: string) {
    return playlistById(playlists, id)
  }

  function handleToggleSort() {
    if (sort === PlaylistSort.Name) {
      setSort(PlaylistSort.Recent)

      return
    }

    setSort(PlaylistSort.Name)
  }

  function handleCreatePlaylist(name: string) {
    return createPlaylist(name)
  }

  function handleRenamePlaylist(id: string, name: string) {
    renamePlaylist(id, name)
  }

  function handleDeletePlaylist(id: string) {
    deletePlaylist(id)
  }

  function handleAddTracks(id: string, trackIds: string[]) {
    addTracks(id, trackIds)
  }

  function handleRemoveTrackAt(id: string, index: number) {
    removeTrackAt(id, index)
  }

  function handleMoveTrack(id: string, fromIndex: number, toIndex: number) {
    moveTrack(id, fromIndex, toIndex)
  }

  return {
    playlists,
    playlistById: handlePlaylistById,
    mosaicSeeds,
    playlistLength,
    playlistProgress,
    sort,
    toggleSort: handleToggleSort,
    createPlaylist: handleCreatePlaylist,
    renamePlaylist: handleRenamePlaylist,
    deletePlaylist: handleDeletePlaylist,
    addTracks: handleAddTracks,
    removeTrackAt: handleRemoveTrackAt,
    moveTrack: handleMoveTrack,
  }
}
