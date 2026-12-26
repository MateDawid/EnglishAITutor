import { renderHook, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { useConversationsList } from '@/chat/hooks/useConversationsList';

const { getMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
}));

vi.mock('@/_shared/clients/apiClient', () => ({
  default: { get: getMock },
}));

vi.mock('@/chat/components/ChatBox.utils', () => ({
  CHAT_PAGE_TOP_OFFSET_PX: 64,
}));

describe('useConversationsList', () => {
  const originalInnerHeight = window.innerHeight;

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 624 });
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalInnerHeight });
  });

  it('loads and maps the first conversations page', async () => {
    // GIVEN: The API returns one conversation.
    getMock.mockResolvedValueOnce({
      data: {
        items: [{ id: 'conversation-1', title: 'First lesson' }],
        has_next: false,
      },
    });

    // WHEN: The hook mounts.
    const { result } = renderHook(() => useConversationsList());

    // THEN: It becomes loaded with a mapped chat conversation.
    await waitFor(() => {
      expect(result.current.status).toBe('loaded');
    });
    expect(result.current).toEqual({
      status: 'loaded',
      conversations: [
        expect.objectContaining({
          id: 'conversation-1',
          title: 'First lesson',
        }),
      ],
    });
    expect(getMock).toHaveBeenCalledWith('/conversations', {
      params: { page: 1, page_size: 13 },
    });
  });

  it('returns an error state when the first page request fails', async () => {
    // GIVEN: The API request rejects.
    getMock.mockRejectedValueOnce(new Error('Network error'));

    // WHEN: The hook mounts.
    const { result } = renderHook(() => useConversationsList());

    // THEN: It exposes the error state.
    await waitFor(() => {
      expect(result.current.status).toBe('error');
    });
  });
});
