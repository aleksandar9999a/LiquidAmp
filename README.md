# LiquidAmp

LiquidAmp is a music player for iOS and Android. The interface is a Winamp-inspired liquid glass deck. This version ships a library, search, playlists, and bookmarks.

The library starts with a demo catalog and adds songs from the user's files. Playback of the demo uses three bundled tones in `assets/audio/`. Local files play from where they are. Bookmarks, the glass mode, the chosen language, and the song index are saved on the device. The app has no account.

## Run

Install dependencies with Yarn. `yarn ios` and `yarn android` build the committed native projects, install LiquidAmp, and start Metro. Later JavaScript changes reload through Metro in that installed app.

```sh
yarn
yarn ios
```

`yarn android` does the same for an Android emulator. `yarn start` opens Metro for a development build that is already installed.

## Add music

On the iOS Simulator, copy audio files into the app's Documents folder. Files › On My iPhone › LiquidAmp is that folder. Open Library and the songs appear with their length. The app does not copy them again when they play.

On an Android emulator, run `adb push song.mp3 /sdcard/Music/`, then tap the folder button in Library and pick Music. The song stays after a restart.

Supported files are mp3, m4a, aac, wav, aif, aiff, and flac. A title is taken from the file name until tags are read. `Artist - Title.mp3` becomes the artist and the title.

## Checks

```sh
yarn lint
yarn typecheck
yarn test
```

## Screens

The tabs are Player, Library, Playlists, and Search. Search is the system search tab.

- Player is the deck: the LCD, transport, seek, volume, balance, and a queue sheet you drag open.
- Library lists songs, albums, artists, and bookmark pads, with a mini player.
- Search filters by scope, shows a top result, and highlights matches. Try `neo`.
- Playlists shows mixtape tiles. A tile opens the playlist.
- The theme gallery opens from the More button on the player. It switches Glass, Blur, Solid, and Bulgarian.

Routes live in `src/app/`. The visual reference is [`design/mockup.html`](design/mockup.html).

## Architecture

Module layout, state, and persistence are in [`docs/architecture.md`](docs/architecture.md).

Coding rules for this repository live in `.cursor/rules`.

## License

MIT. See [LICENSE](LICENSE).
