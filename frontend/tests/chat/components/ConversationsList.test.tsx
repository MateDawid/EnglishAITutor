import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import type { UIEventHandler } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock, getConversationsMock, setConversationsMock, setAlertMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
  getConversationsMock: vi.fn(),
  setConversationsMock: vi.fn(),
  setAlertMock: vi.fn(),
}));

vi.mock('@/_shared/clients/apiClient', () => ({
  default: { get: getMock },
}));

vi.mock('@/_shared/store/AlertContext', () => ({
  useAlertContext: () => ({ setAlert: setAlertMock }),
}));

type MockConversationListProps = {
  slotProps?: {
    viewport?:
      | {
          onScroll?: UIEventHandler<HTMLDivElement>;
        }
      | ((
          ownerState: {
            conversationCount: number;
            activeConversationId?: string;
            variant: 'default' | 'compact';
          }
        ) => {
          onScroll?: UIEventHandler<HTMLDivElement>;
        });
  };
};

vi.mock('@mui/x-chat', () => ({
  createEchoAdapter: () => ({}),
  ChatConversationList: ({ slotProps }: MockConversationListProps) => {
    const viewportSlotProps = slotProps?.viewport;
    const viewportProps =
      typeof viewportSlotProps === 'function'
        ? viewportSlotProps({ conversationCount: 15, variant: 'default' })
        : viewportSlotProps;
    return (
      <div
        role="region"
        aria-label="Conversation list"
        onScroll={viewportProps?.onScroll}
      />
    );
  },
}));

vi.mock('@mui/x-chat/headless', () => ({
  useChat: () => ({ messages: [] }),
}));

vi.mock('@mui/x-chat/core', () => ({
  useChatStore: () => ({ setConversations: setConversationsMock }),
  useConversations: getConversationsMock,
}));

import type { ChatConversation } from '@mui/x-chat/core';
import { ConversationsList } from '@/chat/components/ConversationsList';
import { User, Tutor } from '@/chat/data/participants';
import { getConversationPageSize } from '@/chat/components/ConversationsList.utils';

describe('ConversationsList', () => {
  const originalInnerHeight = window.innerHeight;
  const conversations: ChatConversation[] = Array.from({ length: 15 }, (_, index) => ({
    id: `conversation-${index + 1}`,
    title: `Lesson ${index + 1}`,
    participants: [User, Tutor],
  }));

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 712 });
    getConversationsMock.mockReturnValue(conversations);
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalInnerHeight });
  });

  it('loads and appends another page when scrolled near the bottom', async () => {
    // GIVEN: The API has another page of conversations available.
    expect(getConversationPageSize()).toBe(15);
    const inheritedOnScroll = vi.fn();
    getMock.mockResolvedValueOnce({
      data: {
        items: [{ id: 'conversation-11', title: 'Lesson 11' }],
        has_next: false,
      },
    });

    // WHEN: The user scrolls near the bottom of the list.
    render(
      <ConversationsList
        slotProps={{
          viewport: () => ({ onScroll: inheritedOnScroll }),
        }}
      />
    );
    const conversationList = screen.getByRole('region', { name: 'Conversation list' });
    Object.defineProperties(conversationList, {
      scrollHeight: { configurable: true, value: 500 },
      scrollTop: { configurable: true, value: 421 },
      clientHeight: { configurable: true, value: 100 },
    });
    fireEvent.scroll(conversationList);

    // THEN: Page two is requested and appended to the chat store.
    await waitFor(() => {
      expect(setConversationsMock).toHaveBeenCalledWith([
        ...conversations,
        {
          id: 'conversation-11',
          title: 'Lesson 11',
          participants: [User, Tutor],
        },
      ]);
    });
    expect(getMock).toHaveBeenCalledWith('/conversations', {
      params: { page: 2, page_size: getConversationPageSize() },
    });
    expect(inheritedOnScroll).toHaveBeenCalledTimes(1);
  });

  it('notifies the user when loading another page fails', async () => {
    // GIVEN: The next-page request fails.
    getMock.mockRejectedValueOnce(new Error('Network error'));

    // WHEN: The user scrolls near the bottom of the list.
    render(<ConversationsList />);
    const conversationList = screen.getByRole('region', { name: 'Conversation list' });
    Object.defineProperties(conversationList, {
      scrollHeight: { configurable: true, value: 500 },
      scrollTop: { configurable: true, value: 421 },
      clientHeight: { configurable: true, value: 100 },
    });
    fireEvent.scroll(conversationList);

    // THEN: The user is notified that the next page could not be loaded.
    await waitFor(() => {
      expect(setAlertMock).toHaveBeenCalledWith({
        type: 'error',
        message: 'Unable to load more conversations. Please try again.',
      });
    });
  });

  it('does not request another page while the list is far from the bottom', () => {
    // GIVEN: The list has enough remaining scroll distance.
    render(<ConversationsList />);
    const conversationList = screen.getByRole('region', { name: 'Conversation list' });
    Object.defineProperties(conversationList, {
      scrollHeight: { configurable: true, value: 500 },
      scrollTop: { configurable: true, value: 0 },
      clientHeight: { configurable: true, value: 100 },
    });

    // WHEN: The user scrolls away from the bottom.
    fireEvent.scroll(conversationList);

    // THEN: No API request is started.
    expect(getMock).not.toHaveBeenCalled();
  });
});
