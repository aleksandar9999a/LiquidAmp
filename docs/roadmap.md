# Roadmap

This is the work that remains in LiquidAmp, in order. It is written so an agent can take one task and finish it without guessing. Read "Before every task" first, then only the task you are working on.

Each task has a status line. Change it to `in progress` when the branch is created and to `done` after the user confirms the manual check.

## Before every task

### Workflow

- Follow `.cursor/skills/task-workflow/SKILL.md`. Write a short plan from the task below, then stop and wait for the user's explicit approval.
- After approval, update `dev` with `git checkout dev && git pull origin dev`, create the branch named in the task from `dev`, and work only there. Never work on `dev`.
- Never commit, push, open a pull request, or merge unless the user asks for that exact action in the current message. A finished task or a green check is not that ask.
- One task per branch. Stay inside the task. Write anything you notice outside it into the handoff instead of fixing it.
- If the code does not match this document, for example a file moved or a function has another name, stop and tell the user. Do not invent a different design.

### Rules and skills

These win over anything in this document. Read them before writing code.

- `.cursor/rules/*.mdc`: architecture, formatting, imports, language, control flow, TypeScript, React components, tests, git.
- `.cursor/skills/`: `code-standards`, `create-component`, `create-hook`, `create-screen`, `write-tests`, `review-code`.

The rules that get broken most often:

- No semicolons. Single quotes. Trailing commas. Two spaces.
- Two blank lines between the import block and the code. One blank line at the end of every file.
- Import groups in this order, each with its comment line: `// React`, `// Modules`, `// UI`, `// Helpers`, `// DataSources`, `// Services`, `// Types`, `// Third-Party Libs`, `// Hooks`. An import from another module stays on one line under `// Modules`. A relative helper such as `formatTime` goes under `// Helpers`. `// UI` is presentation inside the module. One import per line, never wrapped.
- Never write `import type` or `import { type X }`.
- No `switch`, no `any`, no `!`, no `void`, no `useMemo`, no `useCallback`.
- A presence check is `if (value)`. Use `=== undefined` only when `0`, `''`, or `false` is a real value, with `// eslint-disable-next-line no-restricted-syntax -- <reason>` on the line above.
- A function passed to a JSX prop is a named function declared inside the component. Never inline.
- A JSX tag with more than two props puts each prop on its own line, with `>` or `/>` on its own line. One blank line between sibling elements.
- Booleans start with `is`, `has`, or `can`. The props `disabled`, `active`, `marked`, `selected`, and `interactive` stay plain.
- Magic numbers become named constants. Style numbers go in `StyleSheet.create`.
- A component or a screen never imports a service or a data source. A hook does.
- Every user-facing string is a key on `LocalizationDict` in `src/modules/core/domain/types/localization/localization.ts`, defined in both `en.ts` and `bg.ts`. Keys are sorted alphabetically.
- Do not run Prettier with `--write`. The project keeps imports and parameter lists on one line, and Prettier would wrap them. Match the surrounding code by hand.

### Checks

All three pass before the handoff:

```sh
yarn lint
yarn typecheck
yarn test
```

In a sandbox where Watchman cannot start, run `yarn test --no-watchman`. A missing script is not a pass. The baseline on `dev` is 41 suites and 349 tests, all green.

### Manual testing

- `yarn ios` builds the development build and runs it on the iOS Simulator. `yarn android` does the same on an Android emulator. Metro reloads later JavaScript changes.
- To put music on the iOS Simulator, run `xcrun simctl get_app_container booted com.alexandertodorov.liquidamp data`. It prints the app folder. Copy files into its `Documents/` folder. After task 3 you can also drop files into Files › On My iPhone › LiquidAmp inside the simulator.
- On the Android emulator, run `adb push song.mp3 /sdcard/Music/`, then pick the Music folder in the app.
- `assets/audio/` holds three short WAV tones without tags. They work as sample files. Tag tests need real MP3, M4A, or FLAC files with tags and covers.

### Native projects

`ios/` and `android/` are committed. A config plugin change in `app.json` does not reach them by itself.

1. Change `app.json`.
2. Run `npx expo prebuild --no-install`.
3. Review `git diff ios android` and keep only the intended changes.

Never run `prebuild --clean`. If prebuild produces unrelated churn, revert it, make the intended change in the native file by hand, and keep `app.json` in sync so a later prebuild produces the same result.

### Done means

- The checks pass.
- Every new unit has a test beside it. Components, screens, types, enums, test doubles, dictionaries, and module indexes have no test.
- `README.md` and `docs/architecture.md` describe the new behavior. `.cursor/rules/architecture.mdc` changes only when the task says so and the user approved it.
- The handoff names the branch, lists what changed, and gives the manual steps from the task.
- The status line of the task in this file is updated.

## Project map

| Area | Where |
| --- | --- |
| Routes | `src/app/`. `_layout.tsx` loads saved data, then renders the stack. Route files only re-export a screen. |
| Modules | `src/modules/core`, `player`, `library`, `playlists`. Each has `data/`, `domain/`, `presentation/`, and `index.ts`. |
| Playback | `src/modules/player/domain/services/playerService/playerService.ts`, the only file that imports `expo-audio`. |
| Player state | `src/modules/player/data/dataSources/playerDataSource/playerDataSource.ts` |
| Library state | `src/modules/library/data/dataSources/catalogDataSource/catalogDataSource.ts` |
| Playlist state | `src/modules/playlists/data/dataSources/playlistsDataSource/playlistsDataSource.ts` |
| Saved JSON | `themeDataSource`, `localizationDataSource` (core) and `bookmarksDataSource` (player) |
| Dictionaries | `src/modules/core/data/dataSources/localizationDataSource/en.ts` and `bg.ts` |
| Shared types | `src/modules/core/domain/types/`, for example `track/track.ts` |

Module dependencies: `core` imports no other module. `player` may use `core`. `library` and `playlists` may use `player` and `core`. `player` never imports `library` or `playlists`. Outside a module, import `@/<moduleName>`. Inside, use relative paths.

Patterns to copy:

- **Saved JSON.** Copy `bookmarksDataSource.ts`: a `xFile()` helper, type guards, a `readX()` that returns a safe default on any error, and a `writeX()` that calls `file.create({ overwrite: true })` and then `file.writeSync(...)`. Its test mocks `expo-file-system` with `bookmarksFileMock.ts` through `jest.mock('expo-file-system', () => { const mock = jest.requireActual('./xFileMock'); return mock.xFileModule() })`.
- **State.** A Valtio `proxy` lives in a data source. The service re-exports it and is the only writer. The hook reads it with `useSnapshot` and wraps every service call in a `handleX` function. See `usePlayer.ts`.
- **Startup.** `src/app/_layout.tsx` calls `loadTheme()`, `loadLocalization()`, and `loadBookmarks()` before it renders. New load functions are exported from the module index under `// Services` and called there.
- **Audio in tests.** `playerServiceMock.ts` replaces `expo-audio`. Extend it when the service starts using another `expo-audio` API.

## Decisions

1. **Files stay where they are.** The app plays the user's files in place and never copies the audio. On iOS, the app documents folder shows in Files and in Finder, and the app scans it. On Android, the user picks a music folder, `expo-file-system` keeps a persistable permission, and the app scans that folder. There is no custom native module for files.
2. **App data is hidden.** Saved JSON moves to `Documents/.liquidamp/` in task 2, so the user sees only music in Files.
3. **A local track id is its path.** On iOS, the path is relative to `Documents/`, for example `Albums/Song.mp3`. On Android, it is the `content://` URI. Never store an absolute iOS `file://` URI. The app container path changes between installs and updates, so rebuild the URI from the relative path at launch.
4. **Lock screen skipping needs `AudioPlaylist`.** In `expo-audio` 58, next and previous on the lock screen work only for `createAudioPlaylist`. A single `AudioPlayer` reports `supportsNextTrack = false` (see `node_modules/expo-audio/ios/MediaController.swift`). Task 6 moves the main engine to `AudioPlaylist`. `playerState` stays the source of truth for the queue.
5. **Apple Music uses only Apple's SDKs.** MusicKit on iOS and Apple's MusicKit SDK for Android, bridged by our own local Expo module. No npm, CocoaPods, or Gradle package for Apple Music, and no JWT library. See task 12.

## 1. Android icon

Status: done
Branch: `feature/android-icon`
Depends on: nothing

**Why.** iOS already uses the LiquidAmp drop: `assets/images/icon.png`, and the same art in `ios/LiquidAmp/Images.xcassets/AppIcon.appiconset`. Android still uses the Expo template. `assets/images/android-icon-foreground.png` is a blue chevron, `android-icon-background.png` is the matching blue field, and `app.json` sets `android.adaptiveIcon.backgroundColor` to `#E6F4FE`.

**Changes**

- Replace `assets/images/android-icon-foreground.png`. Draw the drop from `icon.png` on a transparent 1024×1024 canvas, and keep the whole drop inside the center 66% safe zone. Adaptive icons crop the corners.
- Replace `assets/images/android-icon-monochrome.png` with a single-color silhouette of that same drop, also inside the safe zone.
- In `app.json`, set `android.adaptiveIcon.backgroundColor` to `#14151F`, the splash color. Remove the `backgroundImage` key, so the blue template field is not drawn behind the drop. Delete `assets/images/android-icon-background.png` once nothing references it.
- Do not change `icon.png`, `splash-icon.png`, or anything under `ios/`.
- Show the new foreground and monochrome images to the user and wait for approval before touching `android/`.
- After approval, sync `android/app/src/main/res` as described in Native projects. Keep only the icon and color changes: `mipmap-*/ic_launcher*.webp` and `values/colors.xml`.

**Tests.** In `src/appConfig.test.ts`, add `it('puts the Android icon on the dark board')`. It checks that `backgroundColor` is `#14151F` and that `backgroundImage` is absent.

**Manual check**

- `yarn android`. The launcher icon is the drop on the dark board, in the normal and the round shapes. The blue chevron is gone.
- The iOS icon is unchanged. Confirm it in the simulator home screen.

**Out of scope.** The iOS icon. Release signing, version numbers, and store builds stay in task 11.

## 2. Hide app data from Files

Status: done
Branch: `feature/hidden-app-data`
Depends on: nothing

**Why.** Task 3 makes `Documents/` visible in Files and Finder. Today `theme.json`, `localization.json`, and `bookmarks.json` sit in that folder, so the user would see them next to their music.

**Changes**

- New helper `src/modules/core/helpers/appDataFile/appDataFile.ts`:

  ```ts
  export function appDataFile(name: string): File
  ```

  - The folder is `new Directory(Paths.document, '.liquidamp')`. When it is missing, create it with `create({ intermediates: true, idempotent: true })`.
  - When `new File(Paths.document, name)` exists and the hidden file does not, move the old file with `moveSync(...)`. This keeps the settings of existing installs.
  - Return `new File(Paths.document, '.liquidamp', name)`.
  - Export it from `src/modules/core/index.ts` under `// Helpers`, next to the other helpers.
- Use it in `themeDataSource.ts` and `localizationDataSource.ts` (relative import inside core) and in `bookmarksDataSource.ts` (`@/core`).
- Update `themeFileMock.ts`, `localizationFileMock.ts`, and `bookmarksFileMock.ts`. They need a `Directory` class with `exists` and `create()`, and `File` needs `moveSync()`. Paths in the mocks join parts with `/`, so stored keys become `document/.liquidamp/<name>`. Update `storedBookmarks()` and `replaceBookmarksFile()`.

**Tests** in `appDataFile.test.ts`:

- creates the hidden folder when it is missing
- returns a file inside the hidden folder
- moves an old file from the documents root into the hidden folder
- keeps the hidden file when both exist

The existing data source tests pass after the mock update.

**Docs.** `docs/architecture.md`, Persistence: the files live in `Documents/.liquidamp/`.

**Manual check**

- Install the build over the current one with `yarn ios`. The glass mode, the language, and the bookmarks set before are still there.
- Change the language, relaunch, and confirm it stays.

**Out of scope.** Making `Documents/` visible. That is task 3.

## 3. Local library

Status: done
Branch: `feature/local-library`
Depends on: task 2

**Goal.** Songs come from the user's files, are saved in an index, and play from where they are. The demo catalog stays until task 4.

### Platform setup

- iOS: in `app.json`, add `expo.ios.infoPlist` with `UIFileSharingEnabled: true` and `LSSupportsOpeningDocumentsInPlace: true`. Sync `ios/LiquidAmp/Info.plist` as described in Native projects.
- Android: nothing to declare. `expo-file-system` already ships the folder picker and takes the persistable permission.
- `src/appConfig.test.ts`: add `it('shares the documents folder in Files')`, which checks both keys in `app.json`.

### Step 0: prove the Android folder survives a restart

Before anything else, check on the emulator that `Directory.pickDirectoryAsync()` returns a `content://` URI, that `new Directory(uri).list()` lists its files, and that this still works after the app restarts. If it does not, stop and tell the user. Decision 1 depends on it.

### Types

- `Track` in core gets `addedAt?: number`.
- New `src/modules/library/domain/types/libraryEntry/libraryEntry.ts`:

  ```ts
  export type LibraryEntry = {
    path: string
    title: string
    artist: string
    duration: number
    size: number
    addedAt: number
    album?: string
    year?: number
  }
  ```

  `path` follows decision 3 and is also the track id. `artist` is `''` when unknown.

- New `src/modules/library/domain/types/libraryIndex/libraryIndex.ts`:

  ```ts
  export type LibraryIndex = {
    entries: LibraryEntry[]
    folderUri?: string
  }
  ```

- New `src/modules/library/domain/types/audioFile/audioFile.ts`:

  ```ts
  export type AudioFile = {
    path: string
    name: string
    size: number
  }
  ```

### Data sources

- `src/modules/library/data/dataSources/libraryIndexDataSource/libraryIndexDataSource.ts`:
  - `readLibraryIndex(): LibraryIndex` and `writeLibraryIndex(index: LibraryIndex)`, stored in `appDataFile('library.json')`.
  - Same shape as the bookmarks data source. A broken entry is skipped. A broken file reads as `{ entries: [] }`.
  - Test double: `libraryIndexFileMock.ts` beside it.
- `src/modules/library/data/dataSources/libraryFolderDataSource/libraryFolderDataSource.ts`:
  - `libraryRoot(folderUri?: string): Directory | undefined` returns `Paths.document` on iOS, `new Directory(folderUri)` on Android, and `undefined` on Android before a folder is picked. Branch on `Platform.OS`.
  - `listAudioFiles(root: Directory): AudioFile[]` walks the folder recursively. It skips names that start with `.`, which also skips `.liquidamp`. It keeps files whose extension, in any case, is one of `audioExtensions = ['mp3', 'm4a', 'aac', 'wav', 'aif', 'aiff', 'flac']`.
  - `uriFor(path: string)` returns `new File(Paths.document, path).uri` on iOS and `path` on Android.
  - `pickLibraryFolder(): Promise<string | undefined>` calls `Directory.pickDirectoryAsync()` and returns its `uri`. A cancel returns `undefined`.
  - Test double: `libraryFolderMock.ts`, an in-memory tree of directories and files. Switch the platform inside a test, for example with `jest.replaceProperty(Platform, 'OS', 'android')`.

### Player

- `playerService.ts` gets:

  ```ts
  export async function durationOf(uri: string): Promise<number | undefined>
  ```

  - It creates a second, short-lived player with `createAudioPlayer({ uri })` and waits for the first `playbackStatusUpdate` with `isLoaded` and `duration > 0`. Then it calls `remove()` and returns the duration in seconds.
  - After `durationTimeoutMs = 8000` it removes the player and returns `undefined`.
  - It never touches the main player or `playerState`.
  - Export it from `src/modules/player/index.ts` under `// Services`.
- `playerServiceMock.ts`:
  - Today one module-level `statusListener` serves every fake player. Give each fake its own listener, or the probe player steals the main player's status.
  - Add `setProbeDuration(uri: string, seconds: number)`. A fake created with that `uri` emits a loaded status with that duration on the next tick.
  - Count `remove()` calls.

### Service

`libraryService.ts` gets:

```ts
export function loadLibrary(): void
export async function refreshLibrary(): Promise<void>
export async function chooseLibraryFolder(): Promise<void>
```

- `libraryState` in `catalogDataSource.ts` gets `localSongs: Track[]`, `isScanning: boolean`, and `folderUri?: string`. `songs` keeps the demo songs until task 4.
- `loadLibrary()` reads the index synchronously and fills `localSongs` and `folderUri`.
- `refreshLibrary()`:
  1. Returns at once when a scan is running. Otherwise it sets `isScanning`.
  2. Lists audio files under `libraryRoot(folderUri)`. Without a root there is nothing to scan.
  3. Keeps index entries whose file is still there with the same size. Drops entries whose file is gone.
  4. For each new or resized file, one at a time, calls `durationOf(uriFor(path))` from `@/player`. A file without a duration is left out and tried again on the next refresh.
  5. Builds the entry. `titleFromFileName(name)` gives the title and the artist. A new file gets `addedAt: Date.now()`. A resized file keeps its old `addedAt`.
  6. Writes the index, updates `localSongs`, and clears `isScanning` in a `finally`.
- `chooseLibraryFolder()` picks the folder on Android, saves `folderUri` in the index, and calls `refreshLibrary()`. On iOS it only calls `refreshLibrary()`.
- An entry becomes a `Track` with `id: entry.path` and `uri: uriFor(entry.path)`.
- New helper `src/modules/library/helpers/titleFromFileName/titleFromFileName.ts`:

  ```ts
  export function titleFromFileName(name: string): { title: string, artist: string }
  ```

  - Drops the extension.
  - Drops a leading track number such as `01 `, `01. `, or `01 - `.
  - Splits `Artist - Title` on the first ` - `. Without it, the artist is `''`.
  - A name that is only a number keeps that number as the title.
- Export `loadLibrary` and `refreshLibrary` from `src/modules/library/index.ts` under `// Services`.

### Startup

In `src/app/_layout.tsx`, after `loadBookmarks()`, call `loadLibrary()` and then `refreshLibrary().catch(() => { return undefined })`. Keep the existing import group and comment.

### UI

- `useLibrary` returns `songsAtoZ([...songs, ...localSongs])` as `songs`, plus `isScanning`, `refresh`, and `chooseFolder`.
- `LibraryScreen`:
  - The Add files `CircleButtonView` (`folder.badge.plus`) gets `onPress={handleAddFiles}`, which calls `library.chooseFolder()`.
  - When the Library tab gains focus, call `library.refresh()` from an effect on `isFocused`. The screen already reads `useIsFocused()`.
  - Without local songs, the Songs panel shows `dict.addMusicHintIos` on iOS and `dict.addMusicHintAndroid` on Android below the list.
  - While `isScanning`, the Songs section header shows `dict.scanning`.
  - A row with an empty artist shows `dict.unknownArtist`. Do the same in `SearchScreen` and in the player marquee and mini player.

New dictionary keys:

| Key | English | Bulgarian |
| --- | --- | --- |
| `addMusicHintAndroid` | Tap the folder button and pick your music folder | Натисни бутона с папката и избери папката с музика |
| `addMusicHintIos` | Put music in Files › On My iPhone › LiquidAmp | Сложи музика във Файлове › На моя iPhone › LiquidAmp |
| `scanning` | Scanning… | Сканиране… |
| `unknownArtist` | Unknown artist | Неизвестен изпълнител |

### Tests

- `libraryIndexDataSource.test.ts`: reads an empty index when nothing is stored; reads the index it wrote; reads an empty index from a broken file; skips a broken entry; keeps the folder URI.
- `libraryFolderDataSource.test.ts`: lists audio files in nested folders; skips hidden folders and files; skips other extensions; matches extensions in any case; builds the iOS URI from the relative path; returns the content URI as is on Android; has no root on Android before a pick.
- `titleFromFileName.test.ts`: one `it` per rule above.
- `playerService.test.ts`: reads the duration of a file; returns `undefined` after the timeout (fake timers); removes the probe player; leaves `playerState` alone.
- `libraryService.test.ts`: loads songs from the index; adds a new file with its duration; leaves out a file without a duration; drops an entry whose file is gone; keeps `addedAt` for a resized file; does not probe a known file again; does not start a second scan while one runs; saves the picked folder on Android.
- `useLibrary.test.tsx`: returns demo and local songs together; reports a running scan.
- `appConfig.test.ts`: the new `it`.

**Docs.** README: how to add music on each platform. `docs/architecture.md`: Persistence (`library.json`), Audio (the duration probe), Modules (what `library` owns now).

**Manual check**

- iOS Simulator: copy two MP3 files into `Documents/` and one into `Documents/Album/`. Open Library. All three appear with their real length before playing.
- Play one. It plays. `Documents/` holds no copy of it.
- Relaunch the app. The songs and their lengths are still there.
- Delete one file from `Documents/`, switch tabs, and come back to Library. The row is gone.
- Files app in the simulator: On My iPhone › LiquidAmp shows the music and no `.liquidamp` folder.
- Android emulator: push a file to `/sdcard/Music`, tap the folder button, and pick Music. The song appears. Restart the app. It is still there and plays.

**Out of scope.** Tags (task 5), removing the demo catalog (task 4), deleting songs inside the app, watching the folder.

**Pitfalls**

- Probe files one at a time. Many players at once can exhaust the Android decoder.
- Never store a `file://` URI on iOS. See decision 3.

## 4. Empty start

Status: done
Branch: `feature/drop-demo-catalog`
Depends on: task 3

**Goal.** The demo songs, albums, playlists, and the opening queue of tones go away. The app starts empty and every screen handles that.

**Changes**

- `catalogDataSource.ts`: delete `demoSongs` and `demoAlbums`. `libraryState` becomes `{ songs: Track[], isScanning: boolean, folderUri?: string }`, where `songs` are the local songs. Rename `localSongs` from task 3 back to `songs`.
- Albums come from the songs. New `albumsOf(songs: readonly Track[]): Album[]` in `libraryService.ts`:
  - Groups songs that have an `album` by album title plus artist.
  - `id` is built from title and artist. `addedAt` is the newest song's `addedAt`. `year` is the first known year.
  - `Album.year` becomes optional.
  - `useLibrary` returns `albumsAtoZ(albumsOf(songs))` and `recentAlbums(albumsOf(songs))`.
- `playlistsDataSource.ts`: delete the demo playlists. `playlistsState.playlists` starts empty.
- `playerDataSource.ts`: delete `bundledTracks`, `bundledSource`, the three WAV imports, `bundledQueueTitle`, and `bundledQueueId`. `playerState` starts with `track: undefined as Track | undefined`, empty `queue` and `sourceQueue`, `duration: 0`, and `''` for `queueTitle` and `queueSourceId`.
- Delete `src/asset.d.ts` and remove it from `tsconfig.json` `include`. Keep the files in `assets/audio/` as samples for manual tests.
- `playerService.ts`:
  - Create the main player with `createAudioPlayer(null, ...)`. `sourceFor(track)` returns `{ uri: track.uri }`.
  - Every function that reads `playerState.track` returns early without a track: `play`, `seek`, `addBookmark`, `toggleShuffle`, and the rest.
  - `play()` with an empty queue does nothing.
- `playerServiceMock.ts`: `resetPlayback()` resets to the empty state. Tests that need a queue call `playQueue(fixtureTracks, 0, 'Fixture')` with tracks defined in the test, such as `uri: 'file:///fixture-1.mp3'`.
- `usePlayer`: `track` may be `undefined`. Add `hasTrack`. `bookmarks` is empty without a track.
- Screens and components:
  - `PlayerScreen` without a track: the marquee shows `dict.nothingPlaying` and the time shows `--:--`. The transport, the seek bar, the Mark chip, and the queue rows are `disabled`. The artwork wall uses the seed `'liquidamp'`.
  - `MiniPlayerView` returns `null` without a track.
  - `LibraryScreen` and `SearchScreen` read `player.track?.id`.
- Empty states:
  - Library Songs panel: `dict.libraryEmpty`, plus the hint from task 3.
  - Albums and Artists panels: `dict.noAlbums` and `dict.noArtists`.
  - Playlists screen: `dict.playlistsEmpty` above the New playlist tile.
  - Search without songs: `dict.libraryEmpty` instead of the search hint.

New dictionary keys:

| Key | English | Bulgarian |
| --- | --- | --- |
| `libraryEmpty` | Your library is empty | Библиотеката е празна |
| `noAlbums` | Albums appear when your songs have album tags | Албумите се появяват, когато песните имат тагове за албум |
| `noArtists` | Artists appear when your songs have artist tags | Изпълнителите се появяват, когато песните имат тагове за изпълнител |
| `nothingPlaying` | Nothing playing | Нищо не свири |
| `playlistsEmpty` | No playlists yet | Още няма плейлисти |

**Tests.** Update every test that used `bundledTracks`, `demoSongs`, `demoAlbums`, or `demoPlaylists`: playerService, usePlayer, playerDataSource, catalogDataSource, libraryService, useLibrary, playlistsService, usePlaylists. Add:

- the player starts without a track
- play does nothing without a queue
- addBookmark does nothing without a track
- albumsOf groups songs by album and artist
- albumsOf skips songs without an album
- albumsOf uses the newest `addedAt`
- the library starts with no songs
- the playlists start empty

**Docs.** README and `docs/architecture.md`: no demo catalog and no bundled tones. The opening queue is empty.

**Manual check**

- Delete the app from the simulator, then run `yarn ios`. Library, Playlists, and Search show their empty states. The player shows Nothing playing with disabled controls. There is no mini player.
- Add a file as in task 3. It plays and the mini player appears.

**Pitfall.** `Track | undefined` ripples through the player. Run `yarn typecheck` early and fix each place. Never use `!`.

## 5. Tags and artwork

Status: done
Branch: `feature/track-tags`
Depends on: task 4

**Goal.** Title, artist, album, year, audio details, and the cover come from the file. No new npm package: the reader is our own code over `FileHandle`.

### Reader

- New type `src/modules/library/domain/types/trackTags/trackTags.ts`:

  ```ts
  export type TrackTags = {
    title?: string
    artist?: string
    album?: string
    year?: number
    sampleRate?: number
    channels?: number
    artwork?: {
      mimeType: string
      bytes: Uint8Array
    }
  }
  ```

- New `src/modules/library/data/dataSources/trackTagsDataSource/trackTagsDataSource.ts`:

  ```ts
  export async function readTrackTags(uri: string): Promise<TrackTags>
  ```

  - Open with `new File(uri).open(FileMode.ReadOnly)`. Read only what is needed with `handle.offset = n` and `await handle.readBytes(length)`. Await every read, because reads on one handle are not guaranteed to run in order. Close the handle in a `finally`. Do not use `readBytesSync`: a scan reads many files, and synchronous reads freeze the UI.
  - Never read more than `maxTagBytes = 8 * 1024 * 1024`.
  - Choose the format by the first bytes, not by the extension:
    - `ID3`: ID3v2.3 and v2.4, used by MP3. Frames `TIT2`, `TPE1`, `TALB`, `TYER` or `TDRC` (first four digits), and `APIC`. Text encodings: 0 is ISO-8859-1, 1 is UTF-16 with a BOM, 2 is UTF-16BE, 3 is UTF-8. The tag size is syncsafe. In v2.4, frame sizes are syncsafe too. Sample rate and channels come from the first MPEG frame header after the tag.
    - `ftyp` at byte 4: MP4 and M4A. Walk the atoms `moov › udta › meta › ilst`. `meta` has 4 extra bytes before its children. Items `©nam`, `©ART`, `©alb`, `©day`, and `covr` each hold a `data` atom whose payload starts after 8 bytes of type and locale. Sample rate and channels come from `moov › trak › mdia › minf › stbl › stsd`, entry `mp4a`.
    - `fLaC`: FLAC. `STREAMINFO` gives sample rate and channels. `VORBIS_COMMENT` gives `TITLE`, `ARTIST`, `ALBUM`, and `DATE`, with little-endian lengths. `PICTURE` gives the cover. Prefer picture type 3, the front cover.
    - Anything else returns `{}`.
  - Trim text. An empty string counts as missing.
  - A broken or truncated file returns what was read so far and never throws.
- Write the text decoders yourself as helpers with tests: `src/modules/library/helpers/decodeText/decodeText.ts` for ISO-8859-1, UTF-8, and UTF-16. Do not rely on `TextDecoder` in Hermes.
- Test double: `trackTagsFileMock.ts`. `File.open()` returns a fake handle over a `Uint8Array` with `offset`, `size`, `readBytes`, and `close`.

### Artwork

- A cover is written once to `new File(Paths.cache, 'artwork', name)`, where `name` is a stable hash of the path plus the right extension (`jpg` or `png`). Use `writeSync(bytes)`.
- `LibraryEntry` stores only `artworkName`. The cache path changes between installs like the documents path. The cache can also be purged, so a missing cover is extracted again on the next refresh.
- `Track` in core gets `artworkUri?: string`, rebuilt from `artworkName` at load.

### Library

- `LibraryEntry` gets `sampleRate?`, `channels?`, `bitrate?`, `artworkName?`, and `tagsVersion?: number`.
- `refreshLibrary()` reads tags for new or resized files, and for entries whose `tagsVersion` is below `currentTagsVersion = 1`. Entries from task 3 have none, so they are read once.
- Tag values win over the file name.
- `bitrate` in kbps is `Math.round((size * bitsPerByte) / duration / bitsPerKilobit)`.

### UI

- Core `CoverView` gets an optional `uri?: string`. With a `uri`, it renders `expo-image`'s `Image` with `contentFit="cover"` instead of the generated art. On a load error it falls back to the generated art.
- Pass `track.artworkUri` everywhere a cover is drawn: `ArtworkCardView`, `ArtworkWallView`, `BlurredCoverView`, `MiniPlayerView`, `CuePadView`, `AlbumTileView`, `ArtistRowView`, and `MosaicView`. An album or an artist uses the first of its songs that has a cover.
- The Full screen button on `ArtworkCardView` opens a new `CoverScreen` in the player module. Add the route `src/app/cover.tsx` and register `<Stack.Screen name="cover" options={{ presentation: 'fullScreenModal' }} />` in `_layout.tsx`. A tap closes it.
- `DeckLcdView` already shows kbps, kHz, and mono or stereo from the track. Real files now fill them.

### Tests

- `trackTagsDataSource.test.ts` with byte fixtures built in the test by small helper functions: reads ID3v2.3 text frames; reads ID3v2.4 with syncsafe frame sizes and UTF-8; reads UTF-16 with a BOM; reads the year from `TDRC`; reads the `APIC` cover; reads MP4 tags and the cover; reads FLAC comments and the picture; reads sample rate and channels for each format; returns empty tags for an unknown file; returns partial tags for a truncated file; closes the handle after reading.
- `decodeText.test.ts`: one `it` per encoding, plus an odd-length UTF-16 input.
- `libraryService.test.ts`: tags win over the file name; bitrate falls back to size and duration; an entry from before tags is read once; a cover missing from the cache is extracted again.

**Docs.** `docs/architecture.md`: tags, the artwork cache. README: covers and tags.

**Manual check**

- Copy an MP3 with ID3 tags and a cover, an M4A bought from iTunes, and a FLAC file.
- Library shows real titles and artists. Albums and Artists fill in.
- Covers show in the list, the album tiles, the mini player, and the player.
- The deck shows kbps and kHz.
- Full screen opens the cover, and a tap closes it.

**Out of scope.** Editing tags, ID3v1, Ogg and Opus tags, lyrics.

## 6. Background playback and lock screen

Status: done
Branch: `feature/background-playback`
Depends on: task 4. Uses covers from task 5 when present.

**Goal.** Playback continues in the background. The lock screen and the Android notification show the song and control play, pause, seek, next, and previous.

### Config

- In `app.json` plugins, add `["expo-audio", { "enableBackgroundPlayback": true, "microphonePermission": false, "recordAudioAndroid": false }]`. Without the last two, the plugin adds a microphone permission the app never uses.
- Sync the native projects. The result: iOS `UIBackgroundModes` contains `audio`. Android has the permissions `FOREGROUND_SERVICE`, `FOREGROUND_SERVICE_MEDIA_PLAYBACK`, and `MODIFY_AUDIO_SETTINGS`, and the service `expo.modules.audio.service.AudioControlsService` with `android:foregroundServiceType="mediaPlayback"`.
- `appConfig.test.ts`: add `it('plays in the background without the microphone')`.

### Engine

See decision 4.

- `playerService.ts` creates `const audioPlaylist = createAudioPlaylist({ sources: [], updateInterval: statusIntervalMs, loop: 'none' })` in module scope. Keep `createAudioPlayer` only for `durationOf`.
- The native list mirrors `playerState.queue`:
  - `playQueue`: `clear()`, then `add(sourceFor(track))` for each queued track, then `skipTo(index)`.
  - `toggleShuffle`: rebuild the native list the same way, then `skipTo(playerState.queueIndex)`.
  - `next`, `previous`, and `playAt` call `audioPlaylist.next()`, `previous()`, and `skipTo(index)`.
  - `toggleRepeat` sets `audioPlaylist.loop` to `'all'` or `'none'`.
  - `setVolume` sets `audioPlaylist.volume`.
- Listen to `trackChanged` with `{ previousIndex, currentIndex }`. Set `queueIndex`, `track`, `trackStep` (with `stepBetween`), `position = 0`, and `duration = track.duration`, and update the lock screen metadata. Lock screen and headset buttons arrive through this event too.
- Listen to `playlistStatusUpdate` and keep the current `applyStatus` rules, including the stop at the end of the queue when repeat is off.
- `play()` sets the audio mode `{ interruptionMode: 'doNotMix', playsInSilentMode: true, shouldPlayInBackground: true }`. The first time, it calls `audioPlaylist.setActiveForLockScreen(true, metadataOf(track), { showNextTrack: true, showPreviousTrack: true })`. Delete the comment about Expo Go.
- `metadataOf(track)` returns `{ title, artist, albumTitle, artworkUrl }` from `track.title`, `track.artist`, `track.album`, and `track.artworkUri`. It leaves out an empty artist.
- When the queue becomes empty, call `clearLockScreenControls()`.
- With `doNotMix`, iOS pauses for a phone call. When the status reports not playing while `playerState` says playing and no track is loading, set Paused. The current `applyStatus` already does this.
- `playerServiceMock.ts` adds `createAudioPlaylist`. The fake records `clear`, `add`, `insert`, `remove`, `skipTo`, `next`, `previous`, `loop`, `volume`, `setActiveForLockScreen`, `updateLockScreenMetadata`, and `clearLockScreenControls`. Add `emitTrackChanged(previousIndex, currentIndex)` and `emitPlaylistStatus(update)`.

### Tests

Rewrite the playerService tests that assert `replace` on the old player. Add:

- playQueue loads every queued track and skips to the index
- next asks the playlist for the next track
- a track change from the lock screen updates the queue index and the track
- repeat sets the playlist loop to all
- shuffle reloads the playlist in the new order
- play turns on background playback
- play activates the lock screen with next and previous
- a track change updates the lock screen metadata
- the metadata leaves out an empty artist
- playback stops at the end of the queue when repeat is off
- an empty queue clears the lock screen

**Docs.** `docs/architecture.md`, Audio: `AudioPlaylist`, background, lock screen. README.

**Manual check**

- iOS Simulator: play a song and lock with Cmd+L. The lock screen shows title, artist, album, and cover. Play, pause, next, and previous work, and the app follows: Library highlights the new row.
- Go to the home screen. Audio keeps playing for more than five minutes. On Android, more than three minutes proves the foreground service.
- Android: the media notification shows the same controls.
- Android emulator: Extended controls › Phone › Call. Playback pauses and the deck shows Paused.
- On a real device, unplug headphones. Playback pauses. If it does not on one platform, write that in the handoff instead of adding native code.

**Pitfalls**

- `trackChanged` also fires after our own `skipTo`. When `currentIndex` already equals `playerState.queueIndex`, only refresh the metadata.
- `AudioPlaylist` has no `audioSampleUpdate`. That matters for task 10a.

## 7. Playlist management

Status: done
Branch: `cursor/playlist-management-2a57`
Depends on: task 4

**Rule change to confirm in the plan.** `playlists` may import `@/library`. `library` never imports `playlists`. Adding songs needs the library's song list, and saved playlists keep track ids that resolve against the library. After the user approves, update Dependencies in `.cursor/rules/architecture.mdc` and in `docs/architecture.md` in this task. Export `useLibrary` from `src/modules/library/index.ts` under `// Hooks`.

### Storage

- New type `src/modules/playlists/domain/types/storedPlaylist/storedPlaylist.ts`:

  ```ts
  export type StoredPlaylist = {
    id: string
    name: string
    trackIds: string[]
    editedAt: number
  }
  ```

- `playlistsDataSource.ts`: `readPlaylists(): StoredPlaylist[]` and `writePlaylists(playlists: StoredPlaylist[])` in `appDataFile('playlists.json')`. `playlistsState.playlists` holds `StoredPlaylist[]`. Test double: `playlistsFileMock.ts`.
- `Playlist`, the resolved shape the UI uses, stays `{ id, name, tracks, editedAt }`.

### Service

```ts
export function loadPlaylists(): void
export function createPlaylist(name: string): string
export function renamePlaylist(id: string, name: string): void
export function deletePlaylist(id: string): void
export function addTracks(id: string, trackIds: string[]): void
export function removeTrackAt(id: string, index: number): void
export function moveTrack(id: string, fromIndex: number, toIndex: number): void
export function resolvePlaylist(stored: StoredPlaylist, songs: readonly Track[]): Playlist
export function sortedPlaylists(playlists: readonly Playlist[], order: PlaylistSort): Playlist[]
```

- Every change sets `editedAt: Date.now()` and writes the file.
- `createPlaylist` returns the new id, `playlist-${Date.now().toString(36)}`.
- `addTracks` skips ids already in the playlist.
- `resolvePlaylist` skips ids that are not in the library any more.
- New enum `src/modules/playlists/domain/types/playlistSort/playlistSort.ts`: `Recent = 'recent'`, `Name = 'name'`.
- Export `loadPlaylists` from `@/playlists` under `// Services` and call it in `_layout.tsx`.

### UI

- `usePlaylists` reads `playlistsState` and `useLibrary().songs`, returns resolved and sorted playlists, and wraps every action. The sort order is ephemeral UI state in `useState` and is not saved.
- New `PlaylistNameScreen` with the route `src/app/(tabs)/playlists/name.tsx`. Register it in `PlaylistsStackScreen` with `presentation: 'formSheet'`. It shows a `TextInput` with the current name, plus Save and Cancel. The optional `id` param means rename. Without it, Save creates a playlist and then calls `router.replace` to `/playlists/<id>`. A blank name falls back to `dict.newPlaylist`, decided in the screen.
- `PlaylistsScreen`: the plus button and `NewPlaylistTileView` open the name screen. `NewPlaylistTileView` gets `onPress`. The Sort link (`SectionHeaderView` `onLinkPress`) toggles the order. The link text is `dict.sortRecent` or `dict.sortName`.
- `PlaylistDetailScreen`:
  - More opens `Alert.alert(playlist.name, undefined, [Rename, Delete, Cancel])`. Android shows at most three buttons, so keep three.
  - Delete asks again with a second alert using `dict.deletePlaylistTitle` and `dict.deletePlaylistMessage`, then calls `router.back()`.
  - Two `GlassPillView` buttons under Play and Shuffle: Add songs and Edit.
  - Add songs opens a new `PlaylistSongPickerScreen` with the route `src/app/(tabs)/playlists/add.tsx` and the param `id`. It lists library songs with a check mark for each selected one. Done calls `addTracks`.
  - Edit switches the list to a new `PlaylistEditRowView` in the playlists module, with move up, move down, and remove buttons on each row. Edit becomes Done.

New dictionary keys. `edit`, `remove`, `newPlaylist`, and `sort` already exist.

| Key | English | Bulgarian |
| --- | --- | --- |
| `addSongs` | Add songs | Добави песни |
| `cancel` | Cancel | Отказ |
| `delete` | Delete | Изтрий |
| `deletePlaylistMessage` | This removes the playlist, not the songs. | Изтрива се плейлистът, песните остават. |
| `deletePlaylistTitle` | Delete playlist? | Изтриване на плейлиста? |
| `done` | Done | Готово |
| `moveDown` | Move down | Надолу |
| `moveUp` | Move up | Нагоре |
| `playlistName` | Playlist name | Име на плейлиста |
| `rename` | Rename | Преименувай |
| `save` | Save | Запази |
| `sortName` | Name | Име |
| `sortRecent` | Recent | Последни |

### Tests

- `playlistsDataSource.test.ts`: reads none when nothing is stored; reads what it wrote; reads none from a broken file; skips a broken entry.
- `playlistsService.test.ts`: one `it` per function behavior above, plus every change updating `editedAt` and saving the file.
- `usePlaylists.test.tsx`: resolves playlists against library songs; toggles the sort order.

**Docs.** `docs/architecture.md`: Dependencies, Persistence (`playlists.json`). README: Screens.

**Manual check**

- Create Road trip, add three songs, move one up, remove one, and rename it. Relaunch. Everything is still there.
- Switch Sort between Recent and Name.
- Delete the playlist. It is gone, and its songs are still in Library.
- Delete a song file. The playlist skips that song.

## 8. Queue editing

Status: done
Branch: `cursor/queue-editing-46d8`
Depends on: task 6. Uses `cancel` from task 7. If task 7 is not done, add that key here.

### Service

`playerService.ts` gets:

```ts
export function playNext(track: Track): void
export function addToQueue(track: Track): void
export function removeFromQueue(indices: number[]): void
export function clearQueue(): void
```

- `playNext` inserts the track after the current one. With an empty queue, it starts a queue with that track and plays it.
- `addToQueue` appends the track.
- `removeFromQueue` never removes the current track. It keeps `queueIndex` pointing at the current track when earlier rows go.
- `clearQueue` keeps only the current track.
- Each one updates `queue` and `sourceQueue`, so turning shuffle off keeps the change, and mirrors it into `audioPlaylist` with `insert`, `add`, and `remove`.
- `usePlayer` exposes all four.

### Library

- `SongRowView` gets `onLongPress?: (index: number) => void`.
- `LibraryScreen` and `SearchScreen` open `Alert.alert(title, artist, [Play next, Add to queue, Cancel])` on a long press. Declare each button handler as a named function.

### Player

- `QueueSheetView` gets `onAdd`, `onRemove`, `onSelect`, `onMisc`, and `isSelecting`. The four `ToolButtonView`s pass them as `onPress`. Remove is `disabled` when nothing is selected.
- `QueueRow` gets `isSelected`, and `QueueRowView` shows a mark for it.
- The selection lives in `PlayerScreen` as `useState<number[]>`.
- Add calls `router.navigate('/library')`, because `player` cannot import `library`.
- Select toggles selection mode. In that mode a row tap toggles the row instead of playing it.
- Remove removes the selected rows and leaves selection mode.
- Misc opens an alert with Clear queue and Cancel.

New dictionary keys:

| Key | English | Bulgarian |
| --- | --- | --- |
| `addToQueue` | Add to queue | Добави в опашката |
| `clearQueue` | Clear queue | Изчисти опашката |
| `playNext` | Play next | Пусни след тази |

### Tests

- `playerService.test.ts`: playNext inserts after the current track; playNext on an empty queue starts playing; addToQueue appends; removeFromQueue keeps the current track; removeFromQueue moves the index when earlier rows go; clearQueue keeps only the current track; each change reaches the playlist.
- `usePlayer.test.tsx`: exposes the four actions.

**Manual check**

- Long-press a song in Library, choose Play next. Open the queue: it is next. Add to queue puts a song at the end.
- In the queue sheet: Select, tap two rows, Remove. They are gone and the current song keeps playing.
- Misc › Clear queue leaves only the current song.
- Add opens Library.

## 9. Library and search actions

Status: done
Branch: `feature/library-actions`
Depends on: task 4. Uses `done` from task 7. If task 7 is not done, add that key here.

**Changes**

- Delete bookmarks:
  - New `removeBookmark(id: string)` in `playerService.ts` writes `bookmarks.json`. An unknown id changes nothing. `usePlayer` exposes it.
  - `LibraryScreen` keeps `isEditingMarks` in `useState`. Edit becomes `dict.done`.
  - In edit mode, `CuePadView` gets `isEditing`, shows an `xmark.circle.fill` badge, and a tap removes the bookmark instead of jumping.
- A–Z link: toggles the song order between A–Z and newest first by `addedAt`. Add `songsNewest(songs)` to `libraryService.ts`. The link text is `dict.aToZ` or `dict.newest`.
- Recently added › See all switches the segment to Albums.
- Search songs › See all switches the scope to Songs. Hide the link when the scope is already Songs.

New dictionary key:

| Key | English | Bulgarian |
| --- | --- | --- |
| `newest` | Newest | Най-нови |

**Tests**

- `playerService.test.ts`: removeBookmark removes and saves; removeBookmark ignores an unknown id.
- `libraryService.test.ts`: songsNewest puts the newest song first; songs without `addedAt` go last.

**Manual check**

- Bookmarks › Edit, tap a pad: it disappears. Relaunch: it stays gone.
- A–Z switches to Newest and back.
- See all on Recently added opens Albums. See all in Search shows only songs.

## 10. Optional polish

Each item is its own branch. Start one only when the user asks for it.

- **10a. Real spectrum (`feature/real-spectrum`).** `expo-audio` gives audio samples only on `AudioPlayer`, through `setAudioSamplingEnabled` and `audioSampleUpdate`. `AudioPlaylist` has neither in version 58. Check whether a newer `expo-audio` adds sampling to playlists. If not, keep the simulated spectrum and tell the user.
- **10b. Balance.** `expo-audio` has no pan. Ask the user whether to remove the Balance slider and its `balance` key, or keep it disabled as decoration.
- **10c. Restore the session (`feature/restore-session`).** Status: done. Save the queue tracks, the index, the position, the volume, shuffle, and repeat to `appDataFile('session.json')`. Save on pause, on track change, and every 10 seconds while playing. At launch, restore paused, never playing, and skip tracks whose file is gone. Store full `Track` objects, because `player` cannot read the library.
- **10d. Watch the folder (`feature/watch-library`).** Status: in progress. `Directory.watch` works for the iOS documents folder and triggers `refreshLibrary()` while the app is open. On Android the picked folder is a `content://` URI, and `Directory.watch` throws for those. Do not call it there. Library still refreshes when its tab gains focus.

## 11. Release prep

Status: not started
Branch: `feature/release-prep`
Depends on: tasks 1 to 9

**Changes**

- Android release signing. Today the release build signs with the debug keystore.
  - The user creates an upload keystore with `keytool`, outside the repo.
  - The user adds `LIQUIDAMP_UPLOAD_STORE_FILE`, `LIQUIDAMP_UPLOAD_STORE_PASSWORD`, `LIQUIDAMP_UPLOAD_KEY_ALIAS`, and `LIQUIDAMP_UPLOAD_KEY_PASSWORD` to `~/.gradle/gradle.properties`.
  - Add `signingConfigs.release` in `android/app/build.gradle` that reads those properties, and use it in `buildTypes.release`.
  - Never commit the keystore or a password.
- Versions: keep `version` `1.0.0` in `app.json`, add `ios.buildNumber: "1"` and `android.versionCode: 1`, and sync the native projects.
- iOS: the user sets the Apple Developer team in Xcode, archives, and uploads through the Organizer. Check that the reasons in `ios/LiquidAmp/PrivacyInfo.xcprivacy` still match what the app uses.
- Store builds: ask the user whether to use EAS Build, which needs an `eas.json`, or local Xcode and Gradle builds. Add nothing for EAS without approval.
- Final pass on `README.md` and `docs/architecture.md`.

**Manual check**

- Release builds run on a real iPhone and a real Android phone without Metro.
- The home screen icons look right. Android still shows the LiquidAmp drop from task 1.
- Library, playback, background, and the lock screen work in the release build.

## 12. Apple Music

Status: not started
Branches: `feature/apple-music-ios`, then `feature/apple-music-android`
Depends on: task 11

**Goal.** The user connects an Apple Music account. LiquidAmp shows their Apple Music library and searches the catalog. Songs play through Apple's player inside LiquidAmp, controlled by our deck.

### Hard constraint

Only Apple's SDKs:

- the MusicKit framework on iOS
- Apple's MusicKit SDK for Android, two `.aar` files from developer.apple.com

The bridge is our own local Expo module written with the Expo Modules API, which is already part of the project through `expo`. Not allowed:

- any npm package, CocoaPods pod, or Gradle dependency for Apple Music, for example `@wwdrew/expo-apple-music` or `@lomray/react-native-apple-music`
- any JWT library

### What the user must do first

An agent cannot do these. Ask for them in the plan.

- A paid Apple Developer Program membership.
- developer.apple.com › Identifiers › `com.alexandertodorov.liquidamp` › App Services › enable MusicKit. iOS then creates the developer token automatically.
- A real iPhone with an Apple Music subscription. MusicKit does not play audio in the iOS Simulator. The UI and search work there, playback does not.
- For Android: a MusicKit private key (`.p8`), its key id, the team id, and a device with the Apple Music app installed and signed in.

### Architecture

Add these rules to `.cursor/rules/architecture.mdc` and `docs/architecture.md` after the user approves:

- New module `src/modules/appleMusic/` with `data/`, `domain/`, `presentation/`, and `index.ts`.
- `appleMusic` imports only `core`. `player`, `library`, and `playlists` may call `appleMusic`.
- `src/modules/appleMusic/data/dataSources/musicKitDataSource/` is the only folder that calls the native module, with `requireNativeModule('LiquidAmpMusicKit')` imported from `expo`.

The native module lives in `modules/liquidamp-musickit/`, with `expo-module.config.json`, `ios/`, and later `android/`. Write it by hand or scaffold it once with `npx create-expo-module@latest --local liquidamp-musickit`. The scaffold is a one-time generator, not a dependency. Afterwards `package.json` and `yarn.lock` must be unchanged. Expo autolinking finds `modules/` by default, because `nativeModulesDir` defaults to `./modules`. Do not add a `file:` dependency to `package.json`.

`Track` in core gets `source?: TrackSource`. New enum `src/modules/core/domain/types/trackSource/trackSource.ts`: `Local = 'local'`, `AppleMusic = 'appleMusic'`. A missing source means local. Apple Music tracks use `id: 'am:<id>'` and `uri: 'applemusic:<kind>:<id>'`.

### iOS native API

Module name `LiquidAmpMusicKit`, written in Swift with `import MusicKit`. Keep it thin and keep the decisions in TypeScript.

```ts
type AppleMusicSong = {
  id: string
  kind: 'catalog' | 'library'
  title: string
  artistName: string
  albumTitle?: string
  durationSeconds: number
  artworkUrl?: string
}

authorize(): Promise<'authorized' | 'denied' | 'notDetermined' | 'restricted'>
authorizationStatus(): 'authorized' | 'denied' | 'notDetermined' | 'restricted'
subscription(): Promise<{ canPlayCatalogContent: boolean, canBecomeSubscriber: boolean }>
searchCatalog(term: string, limit: number): Promise<AppleMusicSong[]>
librarySongs(limit: number, offset: number): Promise<AppleMusicSong[]>
play(id: string, kind: 'catalog' | 'library'): Promise<void>
pause(): void
resume(): Promise<void>
seek(seconds: number): void
stop(): void
```

- `authorize` uses `MusicAuthorization.request()`. `authorizationStatus` uses `MusicAuthorization.currentStatus`.
- `subscription` uses `MusicSubscription.current`.
- `searchCatalog` uses `MusicCatalogSearchRequest(term:types:)` with `[Song.self]`.
- `librarySongs` uses `MusicLibraryRequest<Song>`.
- `play` loads the song by id: `MusicCatalogResourceRequest<Song>` for a catalog song, a filtered `MusicLibraryRequest<Song>` for a library song. It then sets `ApplicationMusicPlayer.shared.queue = [song]` and calls `try await play()`. Our queue drives playback one song at a time.
- `seek` sets `playbackTime`.
- Events:
  - `onPlaybackState` with `{ status, position }`. `status` is `'playing'`, `'paused'`, `'stopped'`, or `'interrupted'`. Emit it on every change of `ApplicationMusicPlayer.shared.state`, and every half second while playing.
  - `onSongEnded` when the song finishes: the status leaves playing within one second of the end, or the current queue entry becomes `nil`.
- `artworkUrl` is `song.artwork?.url(width: 600, height: 600)?.absoluteString`. Library artwork can use the `musicKit://` scheme, which `expo-image` cannot load. Leave it out for those, and the generated cover shows.
- Add `NSAppleMusicUsageDescription` through `app.json` `ios.infoPlist`. Add the Bulgarian text through `expo.locales` (`"bg": "./locales/bg.json"` with an `ios` section). Sync the native project.
- `ApplicationMusicPlayer` publishes Now Playing by itself. While an Apple Music song plays, do not call `setActiveForLockScreen` or `updateLockScreenMetadata` from `expo-audio`. Clear the `expo-audio` lock screen controls when an Apple Music queue starts and set them again when a local queue starts. Writing both blanks the artwork.
- `UIBackgroundModes` `audio` already exists from task 6.

### TypeScript side

- `musicKitDataSource.ts`: a typed wrapper around the native module, and `appleMusicState = proxy({ status, canPlayCatalog, canBecomeSubscriber, librarySongs: Track[], results: Track[], isSearching })`.
- `appleMusicService.ts`:
  - `loadAppleMusicStatus()` runs at startup without a prompt. Export it under `// Services` and call it in `_layout.tsx`.
  - `connectAppleMusic()` asks for access, then reads the subscription.
  - `searchAppleMusic(term)` and `loadAppleMusicLibrary()` fill the state.
  - `trackOf(song)` maps an `AppleMusicSong` to a `Track`.
  - For the player: `playAppleMusic(track)`, `pauseAppleMusic()`, `resumeAppleMusic()`, `seekAppleMusic(seconds)`, `stopAppleMusic()`, `onAppleMusicState(listener)`, and `onAppleMusicEnded(listener)`.
- `useAppleMusic` hook in `appleMusic/presentation/hooks/`. It debounces search by `searchDelayMs = 400` with `setTimeout`.
- Test double: `musicKitModuleMock.ts`. Tests mock `expo` with `jest.mock('expo', () => ({ requireNativeModule: () => fakeModule }))`. The native module is an edge, so mocking it is allowed.

### Player: two engines

- `playerService.ts` routes by `track.source`. Local tracks go to `audioPlaylist` from task 6. Apple Music tracks go to `appleMusicService` from `@/appleMusic`.
- A queue holds one source. `playQueue` with Apple Music tracks uses the Apple Music engine. `playNext` or `addToQueue` with a track from the other source starts a new queue with that track. Mixed queues are out of scope.
- `playerState.queue` stays the only queue. When an Apple Music song ends, the player service moves to the next index itself, the same way `didJustFinish` works for local files.
- `ApplicationMusicPlayer` has no volume. While an Apple Music queue plays, the volume slider in `MixerView` is `disabled`. A native `MPVolumeView` from the same module would be allowed, since it is Apple's SDK. Ask the user first.
- The spectrum stays simulated. Bookmarks work through seek. Shuffle and repeat stay ours.

### UI

- Library gets a new segment `LibrarySegment.AppleMusic`, labeled `dict.appleMusic`, on iOS only.
  - Not connected: `dict.appleMusicHint` and a `PrimaryButtonView` with `dict.connectAppleMusic`.
  - Denied: `dict.appleMusicDenied`.
  - Connected without a subscription: the user's library songs and `dict.appleMusicNoSubscription`.
  - Connected with a subscription: the user's library songs.
- Search gets a new scope `SearchScope.AppleMusic` while connected, and runs `searchAppleMusic(query)`.
- Apple Music songs cannot go into LiquidAmp playlists in this task.
- Follow Apple's Apple Music identity guidelines for any badge, and ask the user before adding artwork.
- App Store Review Guideline 4.5.2: no payment or ads in front of Apple Music, and no downloading of music files.

New dictionary keys:

| Key | English | Bulgarian |
| --- | --- | --- |
| `appleMusic` | Apple Music | Apple Music |
| `appleMusicDenied` | Allow LiquidAmp to use Apple Music in Settings | Разреши достъп до Apple Music за LiquidAmp от Настройки |
| `appleMusicHint` | Play your Apple Music library and the catalog in LiquidAmp | Пускай библиотеката си в Apple Music и каталога в LiquidAmp |
| `appleMusicNoSubscription` | Without a subscription, only your purchased and synced songs play | Без абонамент се пускат само купените и синхронизираните песни |
| `connectAppleMusic` | Connect Apple Music | Свържи Apple Music |

### Tests

- `musicKitDataSource.test.ts`: maps a native song to a `Track`; leaves out a `musicKit://` artwork URL; maps each authorization status.
- `appleMusicService.test.ts`: connect stores the status and the subscription; search fills the results; startup reads the status without a prompt; each player call reaches the native module.
- `playerService.test.ts`: an Apple Music track plays through Apple Music; the end of an Apple Music song moves to the next index; an Apple Music queue clears the `expo-audio` lock screen; a track from the other source starts a new queue.
- `useAppleMusic.test.tsx`: debounces search; exposes connect.

### Manual check on an iPhone with a subscription

- Library › Apple Music › Connect shows the system prompt. After Allow, the library songs appear.
- Search with the Apple Music scope finds a catalog song. It plays.
- Seek, pause, next, and previous work from the deck.
- The lock screen shows Apple's Now Playing with the cover. Audio continues in the background.
- Add a bookmark, jump away, and jump back to it.
- Turn off LiquidAmp's access in Settings. The app shows the denied hint.

### Android part

Branch `feature/apple-music-android`, after the iOS part is merged.

- The user downloads MusicKit for Android from developer.apple.com and puts `musickitauth-release-*.aar` and `mediaplayback-release-*.aar` into `modules/liquidamp-musickit/android/libs/`. Add that folder to `.gitignore`. The agent never commits them. The build fails with a clear message when they are missing.
- The Kotlin side of the same module exposes the same JavaScript API.
- Sign-in goes through Apple's `AuthenticationManager.createIntentBuilder(developerToken)`, which sends the user to the Apple Music app. Add `<queries><package android:name="com.apple.android.music" /></queries>` to the module's manifest.
- The developer token is a JWT signed with ES256 using the `.p8` key, with `kid` set to the key id, `iss` to the team id, and `iat` and `exp`. `exp` is at most six months away. Sign it without a library: `scripts/appleMusicToken.mjs` uses only `node:crypto`. Decide with the user in the plan how the app receives the token, for example from a small server the user hosts. The `.p8` key never goes into the repo or the app.
- Playback uses Apple's media playback SDK, one song at a time, driven by our queue as on iOS.
- Manual check on a device with Apple Music installed and signed in: connect, search, play, pause, seek, next.

**Out of scope for Apple Music.** Apple Music songs in LiquidAmp playlists, mixed queues, offline downloads, a real spectrum, balance, and MusicKit on the web.
