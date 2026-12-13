import {
  ChatConversationHeader,
  ChatConversationHeaderActions,
  ChatConversationHeaderInfo,
  ChatConversationSubtitle,
} from '@mui/x-chat/ChatConversation';
import AddIcon from '@mui/icons-material/Add';
import SendIcon from '@mui/icons-material/Send';
import { IconButton } from '@mui/material';
import { useChat, useComposerContext } from '@mui/x-chat/headless';
import { useChatStore, useConversations } from '@mui/x-chat/core';
import { ChatComposerTextArea } from '@mui/x-chat/ChatComposer';
import { ChatComposerSendButton } from '@mui/x-chat/ChatComposer';
import client from '@/_shared/clients/apiClient';
import { useAlertContext } from '@/_shared/store/AlertContext';
import type { ConversationListResponse } from './ConversationsList.utils';
import { Tutor, User } from '../data/participants';
import type { SyntheticEvent } from 'react';
import { ConversationMessages } from './ConversationMessages';
import {
  ConversationHeaderContainer,
  ConversationPanelRoot,
  StyledChatComposer,
  StyledConversationTitle,
  ComposerToolbar,
  CharacterCounter,
} from './ConversationPanel.styles';

export const CONVERSATION_TITLE_MAX_LENGTH = 200;
export const CHAT_MESSAGE_MAX_LENGTH = 2000;

/**
 * Render the live character count for the message composer.
 *
 * @returns {React.JSX.Element} The current and maximum character count.
 */
function MessageCharacterCounter(): React.JSX.Element {
  const { value } = useComposerContext();

  return (
    <CharacterCounter role="status" aria-label="Character count" aria-live="polite">
      {value.length}/{CHAT_MESSAGE_MAX_LENGTH}
    </CharacterCounter>
  );
}

/**
 * Render the active conversation header, message history, and composer.
 *
 * @returns {React.JSX.Element} The active conversation panel.
 */
export function ConversationPanel(): React.JSX.Element {
  const { activeConversationId, sendMessage, setActiveConversation } = useChat();
  const store = useChatStore();
  const storeConversations = useConversations();
  const { setAlert } = useAlertContext();

  /**
   * Start a conversation without an active conversation.
   *
   * @returns {Promise<void>} A promise that resolves after the active conversation is cleared.
   */
  async function startNewConversation(): Promise<void> {
    await setActiveConversation(undefined);
  }

  /**
   * Create a conversation from the first submitted message.
   *
   * @param {HTMLFormElement} form - The composer form.
   * @returns {Promise<void>} A promise that resolves after creation and sending.
   */
  async function handleComposerSubmit(form: HTMLFormElement): Promise<void> {
    if (activeConversationId) {
      return;
    }

    const textarea = form.querySelector<HTMLTextAreaElement>('textarea');
    const message = textarea?.value.trim();
    if (!message) {
      return;
    }
    if (message.length > CHAT_MESSAGE_MAX_LENGTH) {
      setAlert({
        type: 'error',
        message: `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters.`,
      });
      return;
    }
    const title = message.slice(0, CONVERSATION_TITLE_MAX_LENGTH);

    try {
      const { data } = await client.post<ConversationListResponse['items'][number]>(
        '/conversations',
        { title }
      );
      store.setConversations([
        {
          id: data.id,
          title: data.title ?? title,
          participants: [User, Tutor],
        },
        ...storeConversations.filter((conversation) => conversation.id !== data.id),
      ]);
      await setActiveConversation(data.id);
      await sendMessage({
        conversationId: data.id,
        author: User,
        parts: [{ type: 'text', text: message }],
      });
      if (textarea) {
        textarea.value = '';
        textarea.dispatchEvent(new Event('input', { bubbles: true }));
      }
    } catch {
      setAlert({
        type: 'error',
        message: 'Unable to create a new conversation. Please try again.',
      });
    }
  }

  /**
   * Validate and handle composer submission.
   *
   * @param {SyntheticEvent<HTMLFormElement>} event - The composer submit event.
   * @returns {void}
   */
  function handleSubmit(event: SyntheticEvent<HTMLFormElement>): void {
    const textarea = event.currentTarget.querySelector<HTMLTextAreaElement>('textarea');
    const messageLength = textarea?.value.length ?? 0;

    if (!activeConversationId || messageLength > CHAT_MESSAGE_MAX_LENGTH) {
      event.preventDefault();
      if (messageLength > CHAT_MESSAGE_MAX_LENGTH) {
        setAlert({
          type: 'error',
          message: `Message cannot exceed ${CHAT_MESSAGE_MAX_LENGTH} characters.`,
        });
        return;
      }
      void handleComposerSubmit(event.currentTarget);
    }
  }

  return (
    <ConversationPanelRoot>
      <ConversationHeaderContainer>
        <ChatConversationHeader>
          <ChatConversationHeaderInfo>
            <StyledConversationTitle />
            <ChatConversationSubtitle />
          </ChatConversationHeaderInfo>
          <ChatConversationHeaderActions>
            <IconButton
              size="small"
              aria-label="New conversation"
              onClick={() => void startNewConversation()}
            >
              <AddIcon />
            </IconButton>
          </ChatConversationHeaderActions>
        </ChatConversationHeader>
      </ConversationHeaderContainer>
      <ConversationMessages />
      <StyledChatComposer
        features={{ attachments: false }}
        onSubmit={handleSubmit}
      >
        <ChatComposerTextArea maxLength={CHAT_MESSAGE_MAX_LENGTH} maxRows={5} />
        <ComposerToolbar>
          <MessageCharacterCounter />
          <ChatComposerSendButton>
            <SendIcon fontSize="inherit" />
          </ChatComposerSendButton>
        </ComposerToolbar>
      </StyledChatComposer>
    </ConversationPanelRoot>
  );
}
