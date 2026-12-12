// Services
import { albumsAtoZ, artistsOf, bookmarkPads, libraryState, recentAlbums, searchLibrary, songsAtoZ, songsOfAlbum, songsOfArtist } from '../../../domain/services/libraryService/libraryService'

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

  return {
    songs: songsAtoZ(snap.songs),
    albums: albumsAtoZ(snap.albums),
    recentAlbums: recentAlbums(snap.albums),
    artists: artistsOf(snap.songs),
    songsOfAlbum: handleSongsOfAlbum,
    songsOfArtist: handleSongsOfArtist,
    bookmarkPads,
    searchLibrary,
  }
}
