import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ConversationMessages } from '@/chat/components/ConversationMessages';

const chatStateMock = vi.hoisted(() => vi.fn());

vi.mock('@mui/x-chat/headless', () => ({
  useChat: chatStateMock,
  useChatLocaleText: () => ({
    threadNoMessagesLabel: 'No messages',
    threadNoMessagesHelperText: 'Start a conversation.',
  }),
}));

vi.mock('@mui/x-chat/ChatIndicators', () => ({
  ChatScrollToBottomAffordance: () => <button type="button">Scroll to bottom</button>,
}));

vi.mock('@mui/x-chat/ChatMessageList', () => ({
  ChatMessageList: ({
    items,
    overlay,
  }: {
    items: string[];
    overlay?: ReactNode;
  }) => (
    <div role="log" aria-label="Message log">
      {items.map((item) => (
        <div key={item}>{item}</div>
      ))}
      {overlay}
    </div>
  ),
}));

describe('ConversationMessages', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays only messages from the active conversation', () => {
    // GIVEN: Messages exist for two conversations and one is active.
    chatStateMock.mockReturnValue({
      activeConversationId: 'conversation-1',
      messages: [
        { id: 'message-1', conversationId: 'conversation-1' },
        { id: 'message-2', conversationId: 'conversation-2' },
      ],
    });

    // WHEN: The message list renders.
    render(<ConversationMessages />);

    // THEN: Only the active conversation message is displayed.
    expect(screen.getByText('message-1')).toBeInTheDocument();
    expect(screen.queryByText('message-2')).not.toBeInTheDocument();
  });

  it('shows the empty state and scroll affordance when the active conversation has no messages', () => {
    // GIVEN: The active conversation has no messages.
    chatStateMock.mockReturnValue({
      activeConversationId: 'conversation-1',
      messages: [],
    });

    // WHEN: The message list renders.
    render(<ConversationMessages />);

    // THEN: Empty-state text and the scroll affordance are displayed.
    expect(screen.getByRole('status')).toHaveTextContent('No messages');
    expect(screen.getByText('Start a conversation.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Scroll to bottom' })).toBeInTheDocument();
  });
});
