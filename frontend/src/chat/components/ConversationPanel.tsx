import {
  ChatConversationHeader,
  ChatConversationHeaderActions,
  ChatConversationHeaderInfo,
  ChatConversationSubtitle,
} from '@mui/x-chat/ChatConversation';
import { ConversationMessages } from './ConversationMessages';
import {
  ConversationHeaderContainer,
  ConversationPanelRoot,
  StyledChatComposer,
  StyledConversationTitle,
} from './ConversationPanel.styles';

/**
 * Render the active conversation header, message history, and composer.
 *
 * @returns {React.JSX.Element} The active conversation panel.
 */
export function ConversationPanel(): React.JSX.Element {
  return (
    <ConversationPanelRoot>
      <ConversationHeaderContainer>
        <ChatConversationHeader>
          <ChatConversationHeaderInfo>
            <StyledConversationTitle />
            <ChatConversationSubtitle />
          </ChatConversationHeaderInfo>
          <ChatConversationHeaderActions />
        </ChatConversationHeader>
      </ConversationHeaderContainer>
      <ConversationMessages />
      <StyledChatComposer features={{ attachments: false }} />
    </ConversationPanelRoot>
  );
}
