---
applyTo: "**/{test_*.py,*_test.py}"
description: "Use when creating or updating Python tests."
---

# Writing Python Tests

Write maintainable Python tests that follow the repository's existing pytest conventions.

## When to Use

- Creating or updating Python tests.
- Refactoring pytest tests or reviewing them for convention compliance.
- Choosing pytest fixtures, parametrization, or async test patterns.

## Conventions

1. **File naming and placement** — Follow the repository's existing test naming and placement convention. For pytest projects, common names include `test_{module}.py` and `*_test.py`. For example, tests for `flashcard_service.py` may belong in `test_flashcard_service.py`. Place tests near the corresponding feature or in the project test directory according to existing structure.
2. **Group related tests** — Use the repository's established grouping pattern. Keep each test focused on one observable behavior.
3. **Meaningful behavior coverage** — Write tests for the behavior introduced or changed by the created or updated code. Focus on observable outcomes, meaningful normal and edge cases, and important failure paths. Do not optimize for an arbitrary test count or coverage maximum. Stop at the approved test plan and do not expand coverage without approval.
4. **Avoid redundant tests** — Do not duplicate cases already covered by existing tests. Do not test framework behavior, implementation details, constants, trivial setup, or behavior that does not provide a meaningful observable outcome.
5. **GIVEN/WHEN/THEN comments (required)** — Every test case MUST include concise `GIVEN:`, `WHEN:`, and `THEN:` statements in a docstring or comments. Place them immediately around setup, action, and assertion, even when the test name appears clear.
6. **Descriptive test names** — State the behavior and condition, for example `test_hash_password_returns_hashed_value`, rather than describing implementation steps.
7. **Reusable setup and test data** — Reuse existing fixtures, factories, and setup helpers. Create small typed fixtures or builders only when setup is repeated. Keep test data explicit and minimal.
8. **Meaningful input categories** — Cover representative valid inputs and only necessary edge or invalid cases defined by the code contract. Do not invent behavior for unsupported inputs.
9. **Parametrize related cases** — Use the project test framework's parametrization mechanism only for equivalent behavior across multiple meaningful inputs or expected outcomes. Use descriptive parameter names and avoid duplicating nearly identical test bodies.
10. **Async behavior** — Follow the repository's async test convention, including required decorators and await syntax.
11. **Mock lifecycle** — Use the project's mocking tools only at appropriate boundaries. Reset or restore mocks between tests using the repository's established lifecycle patterns so cases remain independent.
12. **Test public behavior** — Prefer public functions, methods, callbacks, requests, and externally observable state changes. Separate business rules from I/O and framework concerns. Avoid assertions on private implementation details unless they are part of the contract.
13. **Assert outcomes** — Assert the documented result, error, or relevant state change. Avoid snapshots or implementation-detail assertions as substitutes for behavior-focused checks.
14. **Follow project tooling** — Use the test runner, environment, fixtures, scripts, and configuration already established by the project. Run focused tests using the repository's documented or configured command, without assuming a specific directory or file structure.

## Example

```python
import pytest


class TestDivideFunction:
    """Tests for divide."""

    @pytest.mark.parametrize(
        "numerator,denominator,expected",
        [
            (6, 3, 2),
            (5, 2, 2.5),
        ],
    )
    def test_divide_returns_quotient(self, numerator, denominator, expected):
        """
        GIVEN: A numerator and a non-zero denominator.
        WHEN: The numbers are divided.
        THEN: The quotient is returned.
        """
        result = divide(numerator, denominator)

        assert result == expected

    def test_divide_rejects_zero_denominator(self):
        """
        GIVEN: A numerator and a zero denominator.
        WHEN: Division is attempted.
        THEN: A zero-division error is raised.
        """
        with pytest.raises(ZeroDivisionError):
            divide(6, 0)
```
