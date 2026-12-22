---
applyTo: "frontend/tests/**/*.ts"
description: "Use when creating or updating TypeScript frontend unit tests."
---

# Writing TypeScript Frontend Tests

Write reliable, readable Vitest tests for frontend services, hooks, utilities, and other TypeScript modules.

## Conventions

1. **File naming and placement** — Place tests in the mirrored `frontend/tests`
   feature area, not under `frontend/src`, and name them
   `<tested-file>.test.ts`, matching the project's existing pattern.
2. **Group related tests** — Use `describe` blocks named for the service, hook, utility, or behavior under test. Keep each `it` or `test` case focused on one observable behavior.
3. **Meaningful behavior coverage** — Write tests for the behavior introduced or changed by the created or updated code. Focus on observable outcomes, meaningful normal and edge cases, and the most important failure paths. Do not optimize for an arbitrary test count or coverage maximum; stop at the approved test plan and do not expand coverage without approval.
4. **Avoid redundant tests** — Do not duplicate cases already covered by existing tests. Do not test framework behavior, implementation details, constants, trivial rendering, or behavior that does not provide a meaningful observable outcome.
5. **Meaningful input categories** — Cover a representative normal case plus only necessary edge or invalid cases defined by the module contract. Do not invent unsupported cases or combinations.
6. **Parametrize related cases** — Use Vitest's `it.each` or `test.each` only for equivalent behavior across multiple meaningful inputs or outcomes.
7. **GIVEN/WHEN/THEN comments (required)** — Every test case MUST include exactly these three phase comments: `// GIVEN:`, `// WHEN:`, and `// THEN:`. Keep them concise and place them immediately around setup, action, and assertion, even when the test name appears clear.
8. **Descriptive test names** — State the behavior and condition, for example `it('throws an error when credentials are invalid', ...)`, rather than describing implementation steps.
9. **Test public behavior** — Verify function outputs, callbacks, requests, navigation, or relevant state changes. Avoid asserting private implementation details.
10. **Reusable setup and test data** — Reuse existing setup and shared helpers. Create small typed fixtures or builders when setup is repeated. Keep test data explicit and minimal.
11. **Async behavior** — Await promises and async operations. Use `waitFor` only when the assertion depends on an asynchronous state transition. Do not add arbitrary sleeps.
12. **Mock lifecycle** — Use the project's mocking tools only at appropriate boundaries. Reset or restore mocks between tests using the repository's established lifecycle patterns so cases remain independent.
13. **Assert outcomes** — Check returned values, callbacks, requests, navigation, or state changes. Avoid snapshots as a substitute for behavior-focused assertions.
14. **Follow project tooling** — Use the test runner, environment, globals, scripts, and configuration already established by the project. Run focused tests using the repository's documented or configured command, without assuming a specific directory or file structure.

## Example

```ts
describe('formatUsername', () => {
  it.each([
    ['  ada_lovelace  ', 'ada_lovelace'],
    ['  grace_hopper', 'grace_hopper'],
  ])('formats %j as %j', (username, expected) => {
    // GIVEN: A username that may contain surrounding whitespace.

    // WHEN: The username is formatted.
    const result = formatUsername(username);

    // THEN: The returned username is formatted as expected.
    expect(result).toBe(expected);
  });

  it('rejects an empty username', () => {
    // GIVEN: A username containing only whitespace.
    const username = '   ';

    // WHEN: The username is formatted.
    const format = () => formatUsername(username);

    // THEN: An invalid-username error is returned.
    expect(format).toThrow('Username must not be empty');
  });
});
```
