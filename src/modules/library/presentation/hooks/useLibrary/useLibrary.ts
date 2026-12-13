// React
import { useState } from 'react'

// Services
import { albumsAtoZ, albumsOf, artistsOf, bookmarkPads, chooseLibraryFolder, libraryState, recentAlbums, refreshLibrary, searchLibrary, songsAtoZ, songsNewest, songsOfAlbum, songsOfArtist } from '../../../domain/services/libraryService/libraryService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function useLibrary() {
  const snap = useSnapshot(libraryState)
  const [isNewest, setIsNewest] = useState(false)

  function handleSongsOfAlbum(albumTitle: string) {
    return songsOfAlbum(snap.songs, albumTitle)
  }

  function handleSongsOfArtist(artist: string) {
    return songsOfArtist(snap.songs, artist)
  }

  function handleRefresh() {
    refreshLibrary().catch(() => {
      return undefined
    })
  }

  function handleChooseFolder() {
    chooseLibraryFolder().catch(() => {
      return undefined
    })
  }

  function handleToggleSongOrder() {
    setIsNewest((current) => !current)
  }

  const songs = isNewest ? songsNewest(snap.songs) : songsAtoZ(snap.songs)
  const albums = albumsOf(snap.songs)

  return {
    songs,
    isNewest,
    toggleSongOrder: handleToggleSongOrder,
    isScanning: snap.isScanning,
    refresh: handleRefresh,
    chooseFolder: handleChooseFolder,
    albums: albumsAtoZ(albums),
    recentAlbums: recentAlbums(albums),
    artists: artistsOf(snap.songs),
    songsOfAlbum: handleSongsOfAlbum,
    songsOfArtist: handleSongsOfArtist,
    bookmarkPads,
    searchLibrary,
  }
}
