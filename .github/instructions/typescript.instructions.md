---
applyTo: "**/*.{ts,tsx}, !**/*.test.{ts,tsx}, !**/*.spec.{ts,tsx}"
description: "Use when creating or updating TypeScript code."
---

# Writing TypeScript code

Follow these rules in addition to the base code and relevant backend or frontend instructions.

## Golden Rules (TypeScript-specific)

1. **Documentation format** — Use JSDoc comments. Follow the example below.
2. **Type annotations** — use JSDoc comments to declare types for all function arguments and return values.

## Documentation example
```typescript
/**
 * Divides the first number by the second number.
 *
 * @param {number} numerator - The numerator.
 * @param {number} denominator - The denominator.
 * @returns {number} The quotient.
 * @throws {RangeError} If the denominator is zero.
 */
function divide(numerator: number, denominator: number): number {
    if (denominator === 0) {
        throw new RangeError("The denominator must not be zero.");
    }

    return numerator / denominator;
}
```

Rules:
- Summary line first.
- Use `@param` tags to describe parameters with types.
- Use `@returns` to describe the return value with type.
- Use `@throws` to document exceptions when applicable.