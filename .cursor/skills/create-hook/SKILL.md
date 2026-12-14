---
name: create-hook
description: Create a LiquidAmp React hook. Use when the user asks to add, scaffold, or extract a hook, or to move stateful logic out of a component.
---

# Create a hook

Follow the `code-standards` skill and `.cursor/rules/architecture.mdc`.

1. The name starts with `use`. The file is camelCase and has no component: `usePlayer.ts`.
2. A module hook goes in `src/modules/<module>/presentation/hooks/useName/useName.ts`. A hook that exists only for one component sits next to that component.
3. `export function useName`. Return data and actions. Do not return JSX.
4. Callers inside the module import the named export with a relative path. Re-export a public hook from the module `index.ts`. Callers outside the module use `@/<moduleName>`.
5. Do not import `react-native-audio-api`. A playback hook calls the player service.
6. A component keeps the `StyleSheet`. Do not move styles into the hook.
7. The hook imports the proxy and the commands from the service. It reads the proxy with `useSnapshot`. It does not import a data source. Ephemeral UI state may stay in `useState`.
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
