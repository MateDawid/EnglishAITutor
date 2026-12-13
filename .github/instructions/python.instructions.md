---
applyTo: "**/*.py, !**/test_*.py, !**/*_test.py, !**/tests/**"
description: "Use when creating or updating Python code."
---

# Writing Python code

Follow every rule below when creating or updating Python code, in addition to the base code and relevant backend instructions.

## Golden Rules (Python-specific)

1. **Docstrings** - Use Google style docstring. Follow the example below.
2. **Type hints** — use type hints for all function arguments and return types.
3. **Typed structured data** — For fixed, structured values such as complex function arguments or return values, prefer a dataclass with explicitly typed fields over an untyped or loosely typed dictionary. Use dictionaries for genuinely dynamic key-value data, and use existing validation/schema types (such as Pydantic models) at API or input boundaries when runtime validation is needed.

## Docstring example
```python
def divide(numerator: int, denominator: int) -> float | int:
    """
    Divides the first number by the second number.

    Args:
        numerator (int): The numerator.
        denominator (int): The denominator.

    Returns:
        float | int: Result of the division.
        
    Raises:
        ValueError: If the second number is zero.
    """
    return numerator / denominator
```

Rules:
- Summary line first.
- Arguments section with type hints.
- Returns section with type hints.
- Raises section for exceptions.