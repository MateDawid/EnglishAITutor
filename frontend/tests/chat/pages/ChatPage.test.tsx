import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { getMock } = vi.hoisted(() => ({
  getMock: vi.fn(),
}));

vi.mock('@/_shared/clients/apiClient', () => ({
  default: { get: getMock },
}));

type MockChatProviderProps = {
  initialConversations: { id: string; title?: string }[];
  initialMessages: { id: string; parts: { type: string; text?: string }[] }[];
  children?: ReactNode;
};

vi.mock('@mui/x-chat', () => ({
  createEchoAdapter: () => ({}),
}));

vi.mock('@mui/x-chat/headless', () => ({
  createEchoAdapter: () => ({}),
  ChatProvider: ({ initialConversations, initialMessages, children }: MockChatProviderProps) => (
    <div>
      <ul>
        {initialConversations.map((conversation) => (
          <li key={conversation.id}>{conversation.title}</li>
        ))}
      </ul>
      {initialMessages.flatMap((message) =>
        message.parts.map((part) =>
          part.type === 'text' ? <p key={`${message.id}-${part.text}`}>{part.text}</p> : null
        )
      )}
      {children}
    </div>
  ),
}));

vi.mock('@/chat/components/ConversationsList', () => ({
  ConversationsList: () => null,
}));

vi.mock('@/chat/components/ConversationPanel', () => ({
  ConversationPanel: () => null,
}));

import ChatPage from '@/chat/pages/ChatPage';

describe('ChatPage', () => {
  const originalInnerHeight = window.innerHeight;

  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: 624 });
  });

  afterEach(() => {
    Object.defineProperty(window, 'innerHeight', { configurable: true, value: originalInnerHeight });
  });

  it('loads the first conversations page from the API', async () => {
    // GIVEN: The API returns a first page of conversations.
    getMock.mockResolvedValueOnce({
      data: {
        items: [{ id: 'conversation-1', title: 'First lesson' }],
        has_next: false,
      },
    });

    // WHEN: The chat page is rendered.
    render(<ChatPage />);

    // THEN: The conversation is shown and the first page is requested.
    expect(
      await screen.findByText('First lesson')
    ).toBeInTheDocument();
    expect(
      screen.getByText('Welcome to the first lesson! Today we will learn React hooks.')
    ).toBeInTheDocument();
    expect(getMock).toHaveBeenCalledWith('/conversations', {
      params: { page: 1, page_size: 13 },
    });
  });

  it('shows an error when the initial conversations request fails', async () => {
    // GIVEN: The initial API request fails.
    getMock.mockRejectedValueOnce(new Error('Network error'));

    // WHEN: The chat page is rendered.
    render(<ChatPage />);

    // THEN: The user sees an error message.
    expect(await screen.findByRole('alert')).toHaveTextContent(
      'Unable to load conversations. Please try again later.'
    );
  });
});
