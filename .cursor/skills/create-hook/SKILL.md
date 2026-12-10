---
name: create-hook
description: Create a LiquidAmp React hook. Use when the user asks to add, scaffold, or extract a hook, or to move stateful logic out of a component.
---

# Create a hook

Follow the `code-standards` skill and `.cursor/rules/architecture.mdc`.

1. The name starts with `use`. The file is camelCase and has no component: `usePlayer.ts`.
2. A feature hook goes in `src/features/<feature>/hooks/useName/useName.ts`. A hook that exists only for a theme UI component sits next to that component in `src/features/theme/ui/components/`.
3. `export function useName`. Return data and actions. Do not return JSX.
4. Callers import the named export with a relative path. No barrel file.
5. Do not import `expo-audio`. A playback hook calls `src/features/player/audio/`.
6. A component keeps the `StyleSheet`. Do not move styles into the hook.
7. Feature state is the Valtio proxy in that feature's `dataSources/` folder. Render reads `useSnapshot`. Writes go to the proxy, outside render. Ephemeral UI state may stay in `useState`.
8. Do not use `useMemo` or `useCallback`. The React Compiler memoizes. Use one only when the compiler cannot see the value, and leave a `//` comment that says why.

## Skeleton

```ts
// React
import { useState } from 'react'


const seekStepSeconds = 5

export function useSeek(position: number) {
  const [isSeeking, setIsSeeking] = useState(false)

  function beginSeek() {
    setIsSeeking(true)
  }

  function nextPosition(isForward: boolean) {
    const direction = isForward ? 1 : -1

    return position + direction * seekStepSeconds
  }

  return { isSeeking, beginSeek, nextPosition }
}

```
