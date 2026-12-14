---
name: write-tests
description: Write LiquidAmp unit tests with Jest and React Native Testing Library. Use when adding or changing a test, a .test.ts or .test.tsx file, or when the user asks for tests or coverage.
---

# Write tests

Follow `.cursor/rules/tests.mdc` and the `code-standards` skill.

## When

A behavior change in a data source, a hook, or any other non-component module gets a test beside the module that owns the behavior. A styling-only change does not. A component and a screen get no test.

## Where

- A hook test uses `renderHook` and sits in `presentation/hooks/useName/` next to the hook
- A data source test sits in `data/dataSources/nameDataSource/` next to the data source
- A service test sits in `domain/services/nameService/` next to the service

## How

1. Import the public function or hook with a relative path. Each import is one line.
2. `describe` names that unit. Each `it` states one behavior.
3. A hook test uses `renderHook`. Do not render a component.
4. Mock only the edge the unit calls: `react-native-audio-api`, the filesystem, the clock, or the router. Leave Valtio and the unit real.
5. Run the unit test script. Do not treat a missing script as a pass.

## Skip

- Snapshot tests
- Asserting `StyleSheet` values
- A new export that exists only for the test
- A locale dictionary
