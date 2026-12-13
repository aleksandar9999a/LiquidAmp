// Services
import { albumsAtoZ, albumsOf, artistsOf, bookmarkPads, chooseLibraryFolder, libraryState, recentAlbums, refreshLibrary, searchLibrary, songsAtoZ, songsOfAlbum, songsOfArtist } from '../../../domain/services/libraryService/libraryService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function useLibrary() {
  const snap = useSnapshot(libraryState)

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

  const songs = songsAtoZ(snap.songs)
  const albums = albumsOf(snap.songs)

  return {
    songs,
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
