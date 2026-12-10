---
name: create-screen
description: Create a LiquidAmp screen. Use when the user asks to add, scaffold, or build a screen, a page, or a route.
---

# Create a screen

Follow the `code-standards` skill and `.cursor/rules/architecture.mdc`. A screen is the component a route renders.

## Where it goes

| Screen | File | Route |
| --- | --- | --- |
| PlayerScreen | `src/features/player/ui/screens/PlayerScreen/PlayerScreen.tsx` | `src/app/index.tsx` |
| LibraryScreen | `src/features/library/ui/screens/LibraryScreen/LibraryScreen.tsx` | `src/app/library.tsx` |
| PlaylistsScreen | `src/features/playlists/ui/screens/PlaylistsScreen/PlaylistsScreen.tsx` | `src/app/playlists.tsx` |

A new screen belongs to one feature. Ask which feature when it is unclear, then add a thin route.

## Steps

1. The name ends with `Screen`. The file matches. One component in the file. Do not add a test.
2. Compose components and call hooks from that feature. Reusable text, buttons, and glass live in `src/features/theme/ui/components/`. Logic that is not layout goes in `hooks/`.
3. `export function NameScreen`. `StyleSheet.create` below the component, only for layout that belongs to this screen.
4. The route file default-exports that screen and has no other code.

```tsx
// UI
import { PlayerScreen } from '../features/player/ui/screens/PlayerScreen/PlayerScreen'


export default PlayerScreen

```

5. Do not import `expo-audio`, `expo-glass-effect`, or `expo-blur` from the screen.
6. No fetching inside the screen file unless the user asked. Playback goes through `src/features/player/audio/`.

## Skeleton

```tsx
// React
import { StyleSheet, View } from 'react-native'

// UI
import { PlayerView } from '../../components/PlayerView/PlayerView'

// Hooks
import { usePlayer } from '../../../hooks/usePlayer/usePlayer'


export function PlayerScreen() {
  const player = usePlayer()

  return (
    <View style={styles.container}>
      <PlayerView track={player.track} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
})

```
