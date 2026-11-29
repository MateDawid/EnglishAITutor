import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ChatConversationList } from '@mui/x-chat/ChatConversationList';
import { ChatProvider, createEchoAdapter } from '@mui/x-chat/headless';
import { describe, expect, it, vi } from 'vitest';
import { ConversationPanel } from './ConversationPanel';
import {
  getInitialMessagesForConversation,
  getInitialMessagesForConversations,
} from './ChatBox.utils';
import { User, Tutor } from '../pages/participants';

vi.mock('@mui/x-chat', () => ({
  createEchoAdapter: () => ({}),
}));

describe('ConversationPanel', () => {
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
        <ConversationPanel />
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
});
