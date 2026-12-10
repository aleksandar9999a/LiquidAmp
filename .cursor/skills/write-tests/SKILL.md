---
name: write-tests
description: Write LiquidAmp unit tests with Jest and React Native Testing Library. Use when adding or changing a test, a .test.ts or .test.tsx file, or when the user asks for tests or coverage.
---

# Write tests

Follow `.cursor/rules/tests.mdc` and the `code-standards` skill.

## When

A behavior change gets a test beside the module that owns the behavior. A styling-only change does not.

## Where

- `ui/formatTime/formatTime.test.ts` sits next to `formatTime.ts`
- `ui/PlayerView/PlayerView.test.tsx` sits next to `PlayerView.tsx`
- A hook test uses `renderHook` and sits in `hooks/useName/` next to the hook

## How

1. Import the public function, component, or hook with a relative path.
2. `describe` names that unit. Each `it` states one behavior.
3. Render UI with React Native Testing Library. Find it by role or text.
4. Mock only the edge the unit calls: `expo-audio`, the filesystem, the clock, or the router. Leave Valtio and the unit real.
5. Run the unit test script. Do not treat a missing script as a pass.

## Skip

- Snapshot tests
- Asserting `StyleSheet` values
- A new export that exists only for the test
