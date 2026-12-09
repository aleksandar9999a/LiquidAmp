---
name: create-component
description: Create a LiquidAmp React Native component. Use when the user asks to add, scaffold, or build a component, view, or visual control.
---

# Create a component

Follow the `code-standards` skill and `.cursor/rules/architecture.mdc`.

1. PascalCase name. The file matches: `PlayerView.tsx`. One component in the file.
2. A feature component goes in `src/features/<feature>/components/Name.tsx`. Shared UI, including glass, goes in `src/ui/Name.tsx`. Ask which feature when it is unclear.
3. `export function Name`. Props type in the same file. `StyleSheet.create` below the component.
4. The parent imports the named export with a relative path. No barrel file.
5. Do not import `expo-audio`, `expo-glass-effect`, or `expo-blur`. Playback goes through `src/features/player/audio/`. Glass goes through `src/ui/`.
6. Stop when the component renders its props. Do not add a route or fetching unless the user asked.

## Skeleton

```tsx
import { StyleSheet, Text, View } from 'react-native'

import { Track } from '../../../model/Track'


type PlayerViewProps = {
  track: Track
}

export function PlayerView({ track }: PlayerViewProps) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>{track.title}</Text>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  title: {
    fontSize: 16,
  },
})

```
