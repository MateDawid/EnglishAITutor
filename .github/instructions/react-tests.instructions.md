---
applyTo: "frontend/tests/**/*.tsx"
description: "Use when creating or updating React frontend tests."
---

# Writing React Frontend Tests

Write reliable, readable Vitest tests for React components and exercise behavior through React Testing Library.

## Conventions

1. **File naming and placement** — Place tests in the mirrored `frontend/tests`
   feature area, not under `frontend/src`, and name them
   `<tested-file>.test.tsx`.
2. **Group related tests** — Use `describe` blocks named for the component or behavior under test. Keep each `it` or `test` case focused on one observable behavior.
3. **Meaningful behavior coverage** — Write tests for the behavior introduced or changed by the created or updated code. Focus on observable outcomes, meaningful normal and edge cases, and the most important failure paths. Do not optimize for an arbitrary test count or coverage maximum; stop at the approved test plan and do not expand coverage without approval.
4. **Avoid redundant tests** — Do not duplicate cases already covered by existing tests. Do not test framework behavior, implementation details, constants, trivial rendering, or behavior that does not provide a meaningful user-visible outcome.
5. **Meaningful input categories** — Cover a representative normal case plus only necessary edge or invalid cases defined by the UI contract. Do not invent unsupported cases or combinations.
6. **Parametrize related cases** — Use Vitest's `it.each` or `test.each` only for equivalent behavior across multiple meaningful inputs or outcomes.
7. **GIVEN/WHEN/THEN comments (required)** — Every test case MUST include exactly these three phase comments: `// GIVEN:`, `// WHEN:`, and `// THEN:`. Keep them concise and place them immediately around setup, action, and assertion, even when the test name appears clear.
8. **Descriptive test names** — State the visible behavior and condition, for example `it('shows an error when login fails', ...)`, rather than describing implementation steps.
9. **Test user-visible behavior** — Query elements by accessible role, name, label, or text. Prefer `userEvent` for interactions and `fireEvent` only for a lower-level event that specifically requires it. Avoid CSS classes, test IDs, and internal implementation details when an accessible query is available.
10. **Exercise realistic flows** — Render the real component and interact through the UI. Mock only boundaries such as network calls, navigation, or external libraries. Avoid mocking the behavior under test or replacing large parts of the component tree unnecessarily.
11. **Reusable setup and test data** — Reuse existing setup and shared helpers. Create small typed fixtures or builders when setup is repeated. Keep test data explicit and minimal.
12. **Async behavior** — Await `userEvent` interactions. Use `findBy*` for elements that appear asynchronously and `waitFor` for an assertion or state transition that has no suitable `findBy*` query. Do not add arbitrary sleeps.
13. **Mock lifecycle** — Use the project's mocking tools only at appropriate boundaries. Reset or restore mocks between tests using the repository's established lifecycle patterns so cases remain independent.
14. **Assert outcomes** — Check visible output, callbacks, navigation, requests, or relevant state changes. Avoid incidental implementation assertions and snapshots as substitutes for behavior-focused assertions.
15. **Follow project tooling** — Use the test runner, environment, globals, scripts, and configuration already established by the project. Run focused tests using the repository's documented or configured command, without assuming a specific directory or file structure.

## Example

```tsx
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import RatingBox from './RatingBox';
import { FlashcardRating } from '../../constants';

describe('RatingBox', () => {
  it('reports the selected rating when the user clicks a rating button', async () => {
    // GIVEN: A rating box with a callback.
    const user = userEvent.setup();
    const handleRate = vi.fn();
    render(<RatingBox handleRate={handleRate} />);

    // WHEN: The user selects Easy.
    await user.click(screen.getByRole('button', { name: 'Easy' }));

    // THEN: The callback receives the Easy rating.
    expect(handleRate).toHaveBeenCalledWith(FlashcardRating.EASY);
  });
});
```
