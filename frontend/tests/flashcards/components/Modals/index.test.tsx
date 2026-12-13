import { describe, it, expect } from 'vitest';

import { SingleFlashcardModal } from '@/flashcards/components/Modals';
import SingleFlashcardModalDefault from '@/flashcards/components/Modals/SingleFlashcardModal';

describe('SingleFlashcardModal index exports', () => {
  it('re-exports SingleFlashcardModal as named export', () => {
    expect(SingleFlashcardModal).toBe(SingleFlashcardModalDefault);
  });
});
