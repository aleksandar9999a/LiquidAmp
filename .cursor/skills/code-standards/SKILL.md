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
- Named exports only. The module root `index.ts` is the only barrel. A route file in `src/app/` default-exports one screen. `_layout.tsx` loads saved preferences, then renders the stack
- Inside a module, relative imports. From outside that module, `@/<moduleName>`
- Each import is one line
- A function parameter list stays on one line, even past print width
- Import order: React, Modules, UI, Helpers, DataSources, Services, Types, Third-Party Libs, Hooks. One blank line between groups. Each group starts with a `//` comment naming it. Omit an empty group. An import from another module is one line under `// Modules`. A relative helper uses `// Helpers`. `// UI` is presentation inside the module
- A component or a screen does not import a service or a data source. A hook imports the service. A test may still import a filesystem mock and a service
- Import a type with a normal import. Never `import type` and never `import { type X }`
- `export type` is allowed

## Types and flow

- `strict`. No `any`. No `!`
- Omit a return type when the expression already makes it obvious. Annotate it when branches would widen a public result
- `enum` is allowed. A string union is allowed. Do not use `const enum`
- `switch` is forbidden. Use `if` / `else if`, or a lookup record when every branch is a value
- A presence check is `if (value)` or `if (!value)`. `=== undefined` and `!== undefined` stay only when `0`, `''`, or `false` is a real value, with a `//` line that says why
- Async work uses `async` / `await`
- Do not use the `void` operator
- Booleans start with `is`, `has`, or `can`. These props stay plain: `disabled`, `active`, `marked`, `selected`, `interactive`. Name magic numbers. A number that only sets a style goes in `StyleSheet`
- A component prop is optional when the component can render a default
- Do not use `useMemo` or `useCallback`. The React Compiler memoizes. Use one only when the compiler cannot see the value, and leave a `//` comment that says why
- Module state is a Valtio proxy in `data/dataSources/`. The service exports that proxy and writes it, outside render. A hook reads `useSnapshot` on the service export. A component or a screen does not import the service or the data source. Ephemeral UI state may stay in `useState`

```tsx
// Services
import { playerState } from '../../../domain/services/playerService/playerService'

// Third-Party Libs
import { useSnapshot } from 'valtio'


export function usePlayerPosition() {
  const snap = useSnapshot(playerState)

  return snap.position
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
- A component name ends with `View`. The file is PascalCase and matches: `PlayerView.tsx`
- A screen name ends with `Screen`. The file matches: `PlayerScreen.tsx`
- Hooks and utils are camelCase: `usePlayer.ts`, `formatTime.ts`
- A local helper may be an arrow function. A function passed to a JSX prop is a function declaration in the component. An inline function in a prop is forbidden
- `StyleSheet.create` sits in the same file, below the component
- A text role owns `fontFamily`, `fontSize`, `fontWeight`, `fontStyle`, `fontVariant`, `letterSpacing`, `lineHeight`, and `textTransform`. Do not pass them on `style`
- In TSX, leave one blank line between sibling elements
- A JSX tag with two props or fewer stays on one line, including `>` or `/>`. More than two props: each prop on its own line, and `>` or `/>` on its own line
- A ternary with a JSX branch keeps the condition on its own line. `?` and `:` start the next lines. The JSX branch sits in parentheses

## Done

- [ ] No `switch`, no `any`, no `!`, no `void` operator, no `import type`, no default export outside `src/app/`
- [ ] Presence is `if (value)` or `if (!value)`. `=== undefined` only when `0`, `''`, or `false` is real, with a `//` line that says why
- [ ] No `const enum`. The only barrel is the module `index.ts`. An `@/` import is `@/<moduleName>` and comes from outside that module
- [ ] Two blank lines after imports, one blank line at the end of the file
- [ ] Function parameter lists are one line. Sibling elements in TSX have one blank line between them. A JSX tag with more than two props breaks each prop and `>` or `/>` onto its own line. A JSX ternary uses a leading `?` and `:`
- [ ] Unused imports removed
- [ ] Module state is a Valtio proxy in `data/dataSources/`. A hook reads it with `useSnapshot`. Render does not read the proxy. A component or a screen does not import a service
- [ ] No inline function in a JSX prop
- [ ] A component, a screen, a locale dictionary, and the module index have no test. Every other module has a colocated test that follows the tests rule
