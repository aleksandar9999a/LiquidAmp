# LiquidAmp

LiquidAmp is a music player for iOS and Android. The interface is a Winamp-inspired liquid glass deck. This version ships a library, search, playlists, and bookmarks.

The library and the playlists are a demo catalog. Playback uses three bundled tones in `assets/audio/`. Bookmarks, the glass mode, and the chosen language are saved on the device. The app has no account.

## Run

Install dependencies with Yarn. `yarn ios` and `yarn android` build the committed native projects, install LiquidAmp, and start Metro. Later JavaScript changes reload through Metro in that installed app.

```sh
yarn
yarn ios
```

`yarn android` does the same for an Android emulator. `yarn start` opens Metro for a development build that is already installed.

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
