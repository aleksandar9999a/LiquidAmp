# Architecture

LiquidAmp is an Expo app. `src/app/` is Expo Router. `src/modules/` holds the modules.

## Modules

Each module has `data/`, `domain/`, and `presentation/`. `index.ts` at the module root is the only barrel. Code outside a module imports `@/core`, `@/player`, `@/library`, or `@/playlists`. Code inside a module uses relative imports.

| Module | Owns |
| --- | --- |
| `core` | Theme, glass, type roles, motion, generated covers, walls, and the English and Bulgarian dictionaries |
| `player` | Playback, the queue, bookmarks, the player screen, the mini player, and the tab bar |
| `library` | The local song index, the folder scan, tags and cached covers, search, and the library and search screens. Albums and artists are built from the songs. While the app is open, iOS watches the documents folder. An Android content folder is not watched, because that call throws. Library refreshes when its tab gains focus |
| `playlists` | Playlists and the playlist screens |

A type that more than one module needs lives in `core/domain/types/`. `Track` is one of them.

## Dependencies

- `library` may use `player` and `core`. `playlists` may use `library`, `player`, and `core`. `library` does not use `playlists`.
- `player` may use `core`.
- `core` stands alone.
- `player` stays clear of `library` and `playlists`.

A screen passes translated strings into components. A core presentation component leaves localization to the screen.

## Layers

- `data/dataSources/` delivers data. Each data source is its own folder.
- `domain/services/` controls the module. Each service is its own folder.
- `domain/types/` holds the module types. Each type is its own folder.
- `presentation/hooks/` reads state and calls the service.
- `presentation/components/` and `presentation/screens/` render. A component name ends with `View`. A screen name ends with `Screen`.

A component or a screen reaches a service through a hook. A hook that exists only for one component may sit beside that component.

## State

Module state is a Valtio proxy in `data/dataSources/`. The service exports that proxy and writes it outside render. A hook reads it with `useSnapshot`. Ephemeral UI state may stay in `useState`.

Valtio is `2.3.2` or newer. Older 2.x breaks on Hermes.

## Routes

A route file default-exports one screen and has no other code. These are the only default exports in the project. `src/app/_layout.tsx` loads the saved theme, language, bookmarks, library index, and playlists, then renders the stack. It also starts a library refresh.

| Route | Screen |
| --- | --- |
| `(tabs)/index` | Player |
| `(tabs)/library` | Library |
| `(tabs)/search` | Search, the system search tab |
| `(tabs)/playlists` | Playlist list |
| `(tabs)/playlists/[id]` | Playlist detail |
| `(tabs)/playlists/name` | Playlist name sheet, for a new playlist or a rename |
| `(tabs)/playlists/add` | Song picker for a playlist |
| `gallery` | Theme gallery, presented as a modal |
| `cover` | Full-screen cover, presented as a modal |

## Audio

Playback uses `react-native-audio-api`. `src/modules/player/domain/services/playerService/` is the only folder that imports it. The queue stays in the player service. `PlayerEngineView`, mounted once from the root layout, plays the current file through a gain node and an analyser. The gain node is the volume, so the spectrum follows the level that is heard. Shuffle, repeat, and queue edits stay in the service. A queue edit that does not change the current file does not reload it.

Playback continues in the background, including in silent mode, and does not mix with another app. The first play shows the song on the lock screen and the Android media notification, with play, pause, seek, next, and previous. Skipping there updates the queue in the app. An empty queue clears the lock screen. Pausing suspends the audio context so iOS does not leave the lock screen on playing. The opening queue is empty.

A local file is played from its own URI. On Android a `content://` song is copied into one cache file before it plays, and the same file is not copied again. iOS plays a decoded `file://` path. The length of a new or resized file comes from its header: FLAC sample count, MP4 `mvhd`, or an MP3 Xing or constant-bitrate frame. A saved length is kept when the file size has not changed.

A refresh reads tags from the file itself: ID3 on MP3, atoms on MP4 and M4A, and Vorbis comments on FLAC. Title, artist, album, and year from the tags replace the guess from the file name. Sample rate and channel count come from the audio header. Bitrate is computed from the file size and the duration. The reader uses `FileHandle` and does not add a tag package.

## Glass

The glass modes are Glass, Blur, and Solid. The choice is saved in `theme.json` on the device.

On iOS 26 and later, liquid glass renders when the glass API is available and Reduce Transparency is off. Android and older iOS use the shared fallback in the core glass components. Screens leave that choice to the glass components. Those components, under `src/modules/core/presentation/components/`, are the only files that import `expo-glass-effect` and `expo-blur`.

## Persistence

These files live in `Documents/.liquidamp/`:

- `theme.json` stores the glass mode.
- `localization.json` stores the chosen language.
- `bookmarks.json` stores bookmarks. Deleting a bookmark from the library writes the file again.
- `library.json` stores the local song index. On Android it also stores the picked folder URI. Each entry keeps the tags version and, when the file has a cover, the artwork file name. While the app is open, a change in the music folder refreshes the index. The save of that index does not start another scan.
- `playlists.json` stores each playlist as a name and a list of song ids. The app resolves those ids against the library when it shows the playlist, and skips a song whose file is gone.
- `session.json` stores the playing queue, the unshuffled queue, the index, the position, the volume, shuffle, and repeat. Launch restores them paused. Song ids are stored without a file URI, and the URI is rebuilt on load. A missing file is skipped.

Covers are written once into the cache folder `artwork/`. The index stores the file name, and the app rebuilds the cache URI when it loads. If the cache is purged, the next refresh extracts the cover again.

On iOS a song id is the path relative to `Documents/`, for example `Album/Song.mp3`. The app rebuilds the file URI from that path. On Android the id is the `content://` URI. Playback copies that file into one cache file. Playlists start empty and are saved on the device. The app has no account.

## Localization

English and Bulgarian ship in the app. English is the default. A user-facing string is a key on the localization dictionary, and both languages define every key. `loadLocalization()` runs before the first screen. Changing the language writes the choice and updates the proxy.

## Rules

Formatting, imports, tests, and the git workflow are enforced from `.cursor/rules`. This document describes the shape of the app.
