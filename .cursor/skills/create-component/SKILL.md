---
name: create-component
description: Create a LiquidAmp React Native component. Use when the user asks to add, scaffold, or build a component, view, or visual control.
---

# Create a component

Follow the `code-standards` skill and `.cursor/rules/architecture.mdc`.

1. The name ends with `View`. PascalCase. The file matches: `PlayerView.tsx`. One component in the file. Do not add a test.
2. A module component goes in `src/modules/<module>/presentation/components/Name/Name.tsx`. Text, buttons, and glass go in `src/modules/core/presentation/components/Name/Name.tsx`.
3. `export function Name`. Props type in the same file. A prop is optional when the component can render a default. These props stay plain: `disabled`, `active`, `marked`, `selected`, `interactive`. Do not use `useMemo` or `useCallback`. The React Compiler memoizes. Use one only when the compiler cannot see the value, and leave a `//` comment that says why. The parameter list stays on one line. `StyleSheet.create` below the component. Leave one blank line between sibling elements. A JSX tag with two props or fewer stays on one line. More than two props: each prop on its own line, and `>` or `/>` on its own line.
4. A parent inside the module imports the named export with a relative path. Re-export the component from the module `index.ts`. A parent in another module uses `@/<moduleName>`.
5. Do not import `react-native-audio-api`, `expo-glass-effect`, or `expo-blur`. Playback goes through the player service. Glass goes through the core glass components. Do not import a data source.
6. Stop when the component renders its props. Do not add a route or fetching unless the user asked.

## Skeleton

```tsx
// React
import { StyleSheet, Text, View } from 'react-native'

// Types
import { Track } from '../../../domain/types/track/track'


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
