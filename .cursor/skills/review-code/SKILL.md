---
name: review-code
description: Review LiquidAmp code against project standards. Use when the user asks for a review, a code review, or to check a diff, a file, or a pull request.
---

# Review code

Review the change against the `code-standards` skill and `.cursor/rules/`. Report violations. Do not turn the review into a tutorial.

## Look for

- `switch`, `any`, `!`, `const enum`
- `import type`, `import { type ... }`, default export outside `src/app/`, `index.ts` barrel, `@/` import
- A `src/app/` file that does more than default-export one feature screen
- `expo-audio` imported outside `src/features/player/audio/`
- `expo-glass-effect` or `expo-blur` imported outside `src/ui/`
- `player` importing `library` or `playlists`
- Feature state kept in `useState`, or a render that reads a Valtio proxy instead of `useSnapshot`
- A behavior change with no colocated test, a snapshot test, or a mock of the unit under test
- Statement semicolons, or a statement that starts with `(` or `[`
- Missing blank lines: two after the imports, one at the end of the file
- More than one component in a file, or a file name that does not match
- A screen file that does not end with `Screen`
- `StyleSheet` outside the component file
- JSDoc, block comments, or identifiers and comments that are not English

## Feedback

- **Critical** — breaks a project rule. Name the file and the rule
- **Suggestion** — worth changing, and it does not break a rule
- **Nice to have** — optional

Lead with the findings. If there are none, say the change matches the standards.
