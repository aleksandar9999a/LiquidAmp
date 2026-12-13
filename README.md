# LiquidAmp

LiquidAmp is a music player for iOS and Android. The interface is a Winamp-inspired liquid glass deck. This version ships a library, search, playlists, and bookmarks.

The library starts empty. Songs come from the user's files and play from where they are. There is no demo catalog. Bookmarks, the glass mode, the chosen language, and the song index are saved on the device. The app has no account.

## Run

Install dependencies with Yarn. `yarn ios` and `yarn android` build the committed native projects, install LiquidAmp, and start Metro. Later JavaScript changes reload through Metro in that installed app.

```sh
yarn
yarn ios
```

`yarn android` does the same for an Android emulator. `yarn start` opens Metro for a development build that is already installed.

## Add music

On the iOS Simulator, copy audio files into the app's Documents folder. Files › On My iPhone › LiquidAmp is that folder. Open Library and the songs appear with their length. A file added or removed while Library stays open shows up there. The app does not copy them again when they play.

On an Android emulator, run `adb push song.mp3 /sdcard/Music/`, then tap the folder button in Library and pick Music. The song stays after a restart. A file added or removed while the app is open shows up the next time Library is opened.

Supported files are mp3, m4a, aac, wav, aif, aiff, and flac. Title, artist, album, year, and cover come from the file's tags. A file without tags falls back to its name: `Artist - Title.mp3` becomes the artist and the title. Covers show in the library, the mini player, and the player. Full screen opens the cover, and a tap closes it. The deck shows the bitrate and the sample rate.

Playback continues in the background. The lock screen and the Android media notification show the title, the artist, the album, and the cover, and they can play, pause, seek, and skip. The queue, the position, the volume, shuffle, and repeat are saved on the device. The next launch shows that song paused and leaves out a file that is gone.

## Checks

```sh
yarn lint
yarn typecheck
yarn test
```

## Screens

The tabs are Player, Library, Playlists, and Search. Search is the system search tab.

- Player is the deck: the LCD, transport, seek, volume, balance, and a queue sheet you drag open. A long press on a song plays it next or adds it to the queue. In the sheet, Select removes rows, and Misc leaves only the current song.
- Library lists songs, albums, artists, and bookmark pads, with a mini player. Songs switch between A–Z and newest. See all on recently added opens albums. Edit on bookmarks deletes a pad, and the deletion stays after a relaunch.
- Search filters by scope, shows a top result, and highlights matches. See all on songs shows only songs.
- Playlists shows mixtape tiles. A tile opens the playlist. The plus button and the new playlist tile create a playlist. Sort switches between recent and name. Inside a playlist you can add songs, reorder them, rename the playlist, or delete it. Deleting a playlist leaves the songs in the library.
- The theme gallery opens from the More button on the player. It switches Glass, Blur, Solid, and Bulgarian.

Routes live in `src/app/`. The visual reference is [`design/mockup.html`](design/mockup.html).

## Architecture

Module layout, state, and persistence are in [`docs/architecture.md`](docs/architecture.md).

Coding rules for this repository live in `.cursor/rules`.

## License

MIT. See [LICENSE](LICENSE).
