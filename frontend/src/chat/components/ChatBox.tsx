import { Alert, CircularProgress } from '@mui/material';
import { ChatProvider } from '@mui/x-chat/headless';
import type { ChatConversation } from '@mui/x-chat/core';
import type { ReactElement } from 'react';
import { useMemo } from 'react';
import { ConversationsList } from './ConversationsList';
import { ConversationPanel } from './ConversationPanel';
import { useConversationsList } from './useConversationsList';
import {
  getInitialMessagesForConversation,
  getInitialMessagesForConversations,
} from './ChatBox.utils';
import { User, Tutor } from '../pages/participants';
import { testAdapter } from '../pages/testData';
import { StyledDivider, StyledTypography } from '../../styles';
import {
  ChatPageContainer,
  ChatPagePaper,
  ChatPanelLayout,
  ConversationListContainer,
  conversationListStyles,
} from './ChatBox.styles';

const EMPTY_CONVERSATIONS: ChatConversation[] = [];

/**
 * Render the chat provider and composed chat box.
 *
 * @returns {ReactElement} The chat box.
 */
export function ChatBox(): ReactElement {
  const conversationState = useConversationsList();
  const conversations =
    conversationState.status === 'loaded'
      ? conversationState.conversations
      : EMPTY_CONVERSATIONS;
  const initialMessages = useMemo(
    () => getInitialMessagesForConversations(conversations),
    [conversations]
  );
  const adapter = useMemo(
    () => ({
      ...testAdapter,
      listMessages: async ({ conversationId }: { conversationId: string }) => {
        const messages = initialMessages.filter(
          (message) => message.conversationId === conversationId
        );
        return {
          messages: messages.length > 0 ? messages : getInitialMessagesForConversation(conversationId),
        };
      },
    }),
    [initialMessages]
  );

  if (conversationState.status === 'loading') {
    return <CircularProgress aria-label="Loading conversations" />;
  }

  if (conversationState.status === 'error') {
    return <Alert severity="error">Unable to load conversations. Please try again later.</Alert>;
  }

  return (
    <ChatProvider
      adapter={adapter}
      currentUser={User}
      members={[User, Tutor]}
      initialConversations={conversations}
      initialActiveConversationId={conversations[0]?.id}
      initialMessages={initialMessages}
    >
      <ChatPageContainer>
        <ChatPagePaper elevation={24}>
          <StyledTypography variant="h4" gutterBottom>
            Chat with Tutor
          </StyledTypography>
          <StyledDivider />
          <ChatPanelLayout>
            {conversations.length > 0 && (
              <ConversationListContainer>
                <ConversationsList sx={conversationListStyles} />
              </ConversationListContainer>
            )}
            <ConversationPanel />
          </ChatPanelLayout>
        </ChatPagePaper>
      </ChatPageContainer>
    </ChatProvider>
  );
}
