import { render, screen } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { ChatBox } from '@/chat/components/ChatBox';

const { conversationStateMock, conversationsListMock, conversationPanelMock } = vi.hoisted(() => ({
  conversationStateMock: vi.fn(),
  conversationsListMock: vi.fn(() => null),
  conversationPanelMock: vi.fn(() => null),
}));

vi.mock('@/chat/hooks/useConversationsList', () => ({
  useConversationsList: conversationStateMock,
}));

vi.mock('@/chat/components/ConversationsList', () => ({
  ConversationsList: conversationsListMock,
}));

vi.mock('@/chat/components/ConversationPanel', () => ({
  ConversationPanel: conversationPanelMock,
}));

vi.mock('@/chat/components/ChatBox.utils', () => ({
  CHAT_PAGE_TOP_OFFSET_PX: 64,
  getInitialMessagesForConversation: () => [],
  getInitialMessagesForConversations: () => [],
}));

vi.mock('@/chat/data/testData', () => ({
  testAdapter: {},
}));

vi.mock('@/_shared/styles', () => ({
  StyledDivider: () => <hr />,
  StyledTypography: ({ children }: { children?: ReactNode }) => <h1>{children}</h1>,
}));

vi.mock('@/chat/components/ChatBox.styles', () => ({
  ChatPageContainer: ({ children }: { children?: ReactNode }) => <main>{children}</main>,
  ChatPagePaper: ({ children }: { children?: ReactNode }) => <section>{children}</section>,
  ChatPanelLayout: ({ children }: { children?: ReactNode }) => <div>{children}</div>,
  ConversationListContainer: ({ children }: { children?: ReactNode }) => <aside>{children}</aside>,
  conversationListStyles: {},
}));

vi.mock('@mui/material', () => ({
  Alert: ({ children }: { children?: ReactNode }) => <div role="alert">{children}</div>,
  CircularProgress: ({ 'aria-label': ariaLabel }: { 'aria-label': string }) => (
    <div role="progressbar" aria-label={ariaLabel} />
  ),
}));

vi.mock('@mui/x-chat/headless', () => ({
  ChatProvider: ({ children }: { children?: ReactNode }) => <>{children}</>,
}));

describe('ChatBox', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('shows a loading indicator while conversations are loading', () => {
    // GIVEN: Conversations are still loading.
    conversationStateMock.mockReturnValue({ status: 'loading' });

    // WHEN: The chat box renders.
    render(<ChatBox />);

    // THEN: A loading indicator is displayed.
    expect(screen.getByRole('progressbar', { name: 'Loading conversations' })).toBeInTheDocument();
  });

  it('shows an error alert when conversations fail to load', () => {
    // GIVEN: Loading conversations failed.
    conversationStateMock.mockReturnValue({ status: 'error' });

    // WHEN: The chat box renders.
    render(<ChatBox />);

    // THEN: An error alert is displayed.
    expect(screen.getByRole('alert')).toHaveTextContent(
      'Unable to load conversations. Please try again later.'
    );
  });

  it('renders the chat layout with the conversation list and panel', () => {
    // GIVEN: One conversation has loaded.
    conversationStateMock.mockReturnValue({
      status: 'loaded',
      conversations: [{ id: 'conversation-1', title: 'First lesson', participants: [] }],
    });

    // WHEN: The chat box renders.
    render(<ChatBox />);

    // THEN: The heading and both composed components are rendered.
    expect(screen.getByRole('heading', { name: 'Chat with Tutor' })).toBeInTheDocument();
    expect(conversationsListMock).toHaveBeenCalled();
    expect(conversationPanelMock).toHaveBeenCalled();
  });

  it('hides the conversation list when no conversations are loaded', () => {
    // GIVEN: The loaded response contains no conversations.
    conversationStateMock.mockReturnValue({ status: 'loaded', conversations: [] });

    // WHEN: The chat box renders.
    render(<ChatBox />);

    // THEN: The panel remains visible and the conversation list is omitted.
    expect(screen.getByRole('heading', { name: 'Chat with Tutor' })).toBeInTheDocument();
    expect(conversationsListMock).not.toHaveBeenCalled();
    expect(conversationPanelMock).toHaveBeenCalled();
  });
});
