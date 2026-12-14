---
name: review-code
description: Review LiquidAmp code against project standards. Use when the user asks for a review, a code review, or to check a diff, a file, or a pull request.
---

# Review code

Review the change against the `code-standards` skill and `.cursor/rules/`. Report violations. Do not turn the review into a tutorial.

## Look for

- `switch`, `any`, `!`, `const enum`
- `import type`, `import { type ... }`, default export outside `src/app/`, an `index.ts` outside a module root, an `@/` import from inside the same module, or an `@/` import that is not `@/<moduleName>`
- A `src/app/` file, other than `_layout.tsx`, that does more than default-export one screen
- `react-native-audio-api` imported outside `src/modules/player/domain/services/playerService/`
- Presentation importing `data/dataSources`. Module state is read through the service
- `expo-glass-effect` or `expo-blur` imported outside a glass component in `src/modules/core/presentation/components/`
- `core` importing another module, or `player` importing `library` or `playlists`
- Module state kept in `useState`, or a render that reads a Valtio proxy instead of `useSnapshot`
- `useMemo` or `useCallback` without a `//` comment that says why the compiler cannot memoize the value
- An inline function in a JSX prop
- A component, a screen, or a locale dictionary with a test, or a data source, hook, or other non-component module with no colocated test
- A snapshot test, or a mock of the unit under test
- An import wrapped onto more than one line, or an import group missing its `//` name or placed out of order
- A function parameter list split across lines
- Sibling elements in TSX with no blank line between them
- A JSX ternary written as `condition ? (`
- A JSX tag with more than two props kept on one line, or with `>` or `/>` on the last prop's line
- A JSX tag with two props or fewer split across lines
- Statement semicolons, or a statement that starts with `(` or `[`
- Missing blank lines: two after the imports, one at the end of the file
- More than one component in a file, or a file name that does not match
- A component that does not end with `View`, or a screen that does not end with `Screen`
- `StyleSheet` outside the component file
- JSDoc, block comments, or identifiers and comments that are not English

## Feedback

- **Critical** — breaks a project rule. Name the file and the rule
- **Suggestion** — worth changing, and it does not break a rule
- **Nice to have** — optional

Lead with the findings. If there are none, say the change matches the standards.
