// Services
import { albumsAtoZ, artistsOf, bookmarkPads, chooseLibraryFolder, libraryState, recentAlbums, refreshLibrary, searchLibrary, songsAtoZ, songsOfAlbum, songsOfArtist } from '../../../domain/services/libraryService/libraryService'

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

  return {
    songs: songsAtoZ([...snap.songs, ...snap.localSongs]),
    hasLocalSongs: snap.localSongs.length > 0,
    isScanning: snap.isScanning,
    refresh: handleRefresh,
    chooseFolder: handleChooseFolder,
    albums: albumsAtoZ(snap.albums),
    recentAlbums: recentAlbums(snap.albums),
    artists: artistsOf(snap.songs),
    songsOfAlbum: handleSongsOfAlbum,
    songsOfArtist: handleSongsOfArtist,
    bookmarkPads,
    searchLibrary,
  }
}
