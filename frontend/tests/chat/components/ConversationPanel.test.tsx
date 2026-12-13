import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatConversationList } from '@mui/x-chat/ChatConversationList';
import { ChatProvider, createEchoAdapter } from '@mui/x-chat/headless';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import {
  CHAT_MESSAGE_MAX_LENGTH,
  CONVERSATION_TITLE_MAX_LENGTH,
  ConversationPanel,
} from '@/chat/components/ConversationPanel';
import {
  getInitialMessagesForConversation,
  getInitialMessagesForConversations,
} from '@/chat/components/ChatBox.utils';
import { User, Tutor } from '@/chat/data/participants';

const { postMock, setAlertMock } = vi.hoisted(() => ({
  postMock: vi.fn(),
  setAlertMock: vi.fn(),
}));

vi.mock('@mui/x-chat', () => ({
  createEchoAdapter: () => ({}),
}));

vi.mock('@/_shared/clients/apiClient', () => ({
  default: { post: postMock },
}));

vi.mock('@/_shared/store/AlertContext', () => ({
  useAlertContext: () => ({ setAlert: setAlertMock }),
}));

describe('ConversationPanel', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('displays the conversation selected from the shared conversation list', async () => {
    // GIVEN: A provider contains two conversations and the first is active.
    const user = userEvent.setup();
    render(
      <ChatProvider
        adapter={{
          ...createEchoAdapter(),
          listMessages: async ({ conversationId }) => ({
            messages: getInitialMessagesForConversations([
              { id: conversationId },
            ], conversationId === 'conversation-2' ? 1 : 0),
          }),
        }}
        currentUser={User}
        members={[User, Tutor]}
        initialConversations={[
          { id: 'conversation-1', title: 'First lesson', participants: [User, Tutor] },
          { id: 'conversation-2', title: 'Second lesson', participants: [User, Tutor] },
        ]}
        initialMessages={getInitialMessagesForConversations([
          { id: 'conversation-1' },
          { id: 'conversation-2' },
        ])}
        initialActiveConversationId="conversation-1"
      >
        <div>
          <ChatConversationList />
          <ConversationPanel />
        </div>
      </ChatProvider>
    );

    // WHEN: The user selects the second conversation.
    await user.click(screen.getByRole('option', { name: /Second lesson/ }));

    // THEN: The conversation panel displays the selected conversation's title.
    expect(
      await within(screen.getByRole('region', { name: 'Conversation' })).findByText('Second lesson')
    ).toBeInTheDocument();
    expect(await screen.findByText('Welcome to the TypeScript lesson.')).toBeInTheDocument();
    expect(
      screen.queryByText('Welcome to the first lesson! Today we will learn React hooks.')
    ).not.toBeInTheDocument();
  });

  it('renders sent messages and the adapter response', async () => {
    // GIVEN: An active conversation with an echo adapter.
    const user = userEvent.setup();
    render(
      <ChatProvider
        adapter={createEchoAdapter({
          respond: (message) => `Tutor reply: ${message}`,
          delayMs: 0,
        })}
        currentUser={User}
        members={[User, Tutor]}
        initialMessages={getInitialMessagesForConversation('conversation-1')}
        initialConversations={[
          { id: 'conversation-1', title: 'First lesson', participants: [User, Tutor] },
        ]}
        initialActiveConversationId="conversation-1"
      >
        <div>
          <ChatConversationList />
          <ConversationPanel />
        </div>
      </ChatProvider>
    );

    // WHEN: The user sends a message in a conversation with existing history.
    const conversation = screen.getByRole('region', { name: 'Conversation' });
    expect(
      await within(conversation).findByText(
        'Welcome to the first lesson! Today we will learn React hooks.'
      )
    ).toBeInTheDocument();
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Hello tutor');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    // THEN: The message and adapter response appear in the conversation.
    expect(await within(conversation).findByText('Hello tutor')).toBeInTheDocument();
    expect(await within(conversation).findByText('Tutor reply: Hello tutor')).toBeInTheDocument();
  });

  it('creates a conversation from the first submitted message', async () => {
    // GIVEN: An existing conversation and an echo adapter.
    const user = userEvent.setup();
    postMock.mockResolvedValueOnce({
      data: {
        id: 'conversation-new',
        title: 'Past tense practice',
      },
    });
    render(
      <ChatProvider
        adapter={createEchoAdapter()}
        currentUser={User}
        members={[User, Tutor]}
        initialConversations={[
          { id: 'conversation-1', title: 'First lesson', participants: [User, Tutor] },
        ]}
        initialMessages={getInitialMessagesForConversation('conversation-1')}
        initialActiveConversationId="conversation-1"
      >
        <div>
          <ChatConversationList />
          <ConversationPanel />
        </div>
      </ChatProvider>
    );

    // WHEN: The user starts a new conversation and submits the first message.
    await user.click(screen.getByRole('button', { name: 'New conversation' }));
    await user.type(screen.getByRole('textbox', { name: 'Message' }), 'Past tense practice');
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    // THEN: The API creates the conversation using the message as its title.
    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith('/conversations', {
        title: 'Past tense practice',
      });
    });
    const conversations = screen.getAllByRole('option');
    expect(conversations[0]).toHaveTextContent('Past tense practice');
    const matchingText = await within(
      screen.getByRole('region', { name: 'Conversation' })
    ).findAllByText('Past tense practice');
    expect(matchingText.length).toBeGreaterThanOrEqual(2);
    expect(
      await within(screen.getByRole('region', { name: 'Conversation' })).findByRole(
        'article',
        { name: 'Message from You' }
      )
    ).toHaveTextContent('Past tense practice');
  });

  it('uses the full first message while limiting the conversation title to 200 characters', async () => {
    // GIVEN: A new conversation and a first message longer than the title limit.
    const user = userEvent.setup();
    const message = 'x'.repeat(250);
    postMock.mockResolvedValueOnce({
      data: {
        id: 'conversation-long',
        title: 'x'.repeat(CONVERSATION_TITLE_MAX_LENGTH),
      },
    });
    render(
      <ChatProvider
        adapter={createEchoAdapter()}
        currentUser={User}
        members={[User, Tutor]}
        initialConversations={[
          { id: 'conversation-1', title: 'First lesson', participants: [User, Tutor] },
        ]}
        initialMessages={getInitialMessagesForConversation('conversation-1')}
        initialActiveConversationId="conversation-1"
      >
        <div>
          <ChatConversationList />
          <ConversationPanel />
        </div>
      </ChatProvider>
    );

    // WHEN: The user starts a conversation and submits the long message.
    await user.click(screen.getByRole('button', { name: 'New conversation' }));
    await user.type(screen.getByRole('textbox', { name: 'Message' }), message);
    await user.click(screen.getByRole('button', { name: 'Send message' }));

    // THEN: The API receives a 200-character title and the full message is sent.
    await waitFor(() => {
      expect(postMock).toHaveBeenCalledWith('/conversations', {
        title: 'x'.repeat(CONVERSATION_TITLE_MAX_LENGTH),
      });
    });
    expect(
      await within(screen.getByRole('region', { name: 'Conversation' })).findByRole(
        'article',
        { name: 'Message from You' }
      )
    ).toHaveTextContent(message);
  });

  it('limits the composer to 2000 characters and prevents oversized sends', async () => {
    // GIVEN: An active conversation and a message above the limit.
    render(
      <ChatProvider
        adapter={createEchoAdapter()}
        currentUser={User}
        members={[User, Tutor]}
        initialConversations={[
          { id: 'conversation-1', title: 'First lesson', participants: [User, Tutor] },
        ]}
        initialMessages={getInitialMessagesForConversation('conversation-1')}
        initialActiveConversationId="conversation-1"
      >
        <ConversationPanel />
      </ChatProvider>
    );
    const textarea = screen.getByRole('textbox', { name: 'Message' });

    // WHEN: The composer receives an oversized message and is submitted.
    expect(textarea).toHaveAttribute('maxlength', String(CHAT_MESSAGE_MAX_LENGTH));
    fireEvent.change(textarea, { target: { value: 'x'.repeat(CHAT_MESSAGE_MAX_LENGTH + 1) } });
    fireEvent.submit(textarea.closest('form') as HTMLFormElement);

    // THEN: The send is blocked and the user is notified.
    expect(setAlertMock).toHaveBeenCalledWith({
      type: 'error',
      message: `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters.`,
    });
  });

  it('shows the live character count in the composer', async () => {
    // GIVEN: An active conversation with an empty composer.
    const user = userEvent.setup();
    render(
      <ChatProvider
        adapter={createEchoAdapter()}
        currentUser={User}
        members={[User, Tutor]}
        initialConversations={[
          { id: 'conversation-1', title: 'First lesson', participants: [User, Tutor] },
        ]}
        initialMessages={getInitialMessagesForConversation('conversation-1')}
        initialActiveConversationId="conversation-1"
      >
        <ConversationPanel />
      </ChatProvider>
    );
    const textarea = screen.getByRole('textbox', { name: 'Message' });

    // WHEN: The user types a short message.
    await user.type(textarea, 'Hello');

    // THEN: The counter reflects the draft length.
    expect(screen.getByRole('status', { name: 'Character count' })).toHaveTextContent(
      `5/${CHAT_MESSAGE_MAX_LENGTH}`
    );
  });
});
