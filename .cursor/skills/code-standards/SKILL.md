---
name: code-standards
description: Apply LiquidAmp coding standards for TypeScript and React Native. Use when writing, editing, or reviewing a .ts or .tsx file, a component, a hook, a screen, or when the user mentions formatting, lint, enums, imports, or control flow.
---

# Code standards

Apply this whenever you write or edit project code. The short always-on form is in `.cursor/rules/`.

## File

- English identifiers, comments, and commits
- A comment is one `//` line, and only for a non-obvious why. No JSDoc. No block comments
- No statement semicolons. Keep semicolons inside `for (;;)`. Do not start a statement with `(` or `[`
- `const` by default. `let` only when the binding changes. Never `var`
- Two blank lines between the import block and the code. One blank line at the end of the file
- Named exports only. No `index.ts` barrels. The one exception is a file in `src/app/`: it default-exports one feature screen and has no other code
- Relative imports only. No `@/` alias
- Import order: external, then parent, then sibling. One blank line between groups
- Import a type with a normal import. Never `import type` and never `import { type X }`
- `export type` is allowed

## Types and flow

- `strict`. No `any`. No `!`
- Omit a return type when the expression already makes it obvious. Annotate it when branches would widen a public result
- `enum` is allowed. A string union is allowed. Do not use `const enum`
- `switch` is forbidden. Use `if` / `else if`, or a lookup record when every branch is a value
- Async work uses `async` / `await`
- Do not use the `void` operator
- Booleans start with `is`, `has`, or `can`. Name magic numbers
- Feature state is a Valtio proxy in `dataSources/`. Render reads `useSnapshot`. Writes touch the proxy, outside render. Ephemeral UI state may stay in `useState`

```tsx
import { proxy, useSnapshot } from 'valtio'


export const playerState = proxy({
  isPlaying: false,
  position: 0,
})

export function usePlayerPosition() {
  const snap = useSnapshot(playerState)

  return snap.position
}

export function play() {
  playerState.isPlaying = true
}
```

```tsx
export enum PlaybackState {
  Playing = 'playing',
  Paused = 'paused',
  Stopped = 'stopped',
}

const labelByState: Record<PlaybackState, string> = {
  [PlaybackState.Playing]: 'Playing',
  [PlaybackState.Paused]: 'Paused',
  [PlaybackState.Stopped]: 'Stopped',
}

export function labelFor(state: PlaybackState) {
  return labelByState[state]
}
```

## React

- A component is a function declaration. One component per file
- The file is PascalCase and matches the component: `PlayerView.tsx`
- A screen file ends with `Screen`: `PlayerScreen.tsx`
- Hooks and utils are camelCase: `usePlayer.ts`, `formatTime.ts`
- Callbacks and local helpers may be arrows
- `StyleSheet.create` sits in the same file, below the component

## Done

- [ ] No `switch`, no `any`, no `!`, no `void` operator, no `import type`, no default export outside `src/app/`
- [ ] No `const enum`, no barrel, no `@/` import
- [ ] Two blank lines after imports, one blank line at the end of the file
- [ ] Unused imports removed
- [ ] Feature state is a Valtio proxy in `dataSources/`. Render does not read the proxy
- [ ] A behavior change has a colocated test that follows the tests rule
