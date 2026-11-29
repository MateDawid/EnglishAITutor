import { ChatScrollToBottomAffordance } from '@mui/x-chat/ChatIndicators';
import { useChat, useChatLocaleText } from '@mui/x-chat/headless';
import { EmptyMessageState, StyledChatMessageList } from './ConversationMessages.styles';

/**
 * Render messages for the active conversation, including its empty state.
 *
 * @returns {React.JSX.Element} The active conversation message list.
 */
export function ConversationMessages(): React.JSX.Element {
  const { activeConversationId, messages } = useChat();
  const localeText = useChatLocaleText();
  const activeMessages = messages.filter(
    (message) => message.conversationId === activeConversationId
  );

  return (
    <StyledChatMessageList
      items={activeMessages.map((message) => message.id)}
      slots={{ messageAvatar: null }}
      autoScroll
      features={{ dateDivider: true, streamingIndicator: 'auto' }}
      overlay={
        <>
          {activeMessages.length === 0 && (
            <EmptyMessageState role="status">
              <strong>{localeText.threadNoMessagesLabel}</strong>
              <div>{localeText.threadNoMessagesHelperText}</div>
            </EmptyMessageState>
          )}
          <ChatScrollToBottomAffordance />
        </>
      }
    />
  );
}
