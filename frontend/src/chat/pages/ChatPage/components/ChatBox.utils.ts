import type { ChatConversation, ChatMessage } from '@mui/x-chat/core';
import {
  testInitialConversations,
  testInitialMessages,
} from '../pages/testData';

export const CHAT_PAGE_TOP_OFFSET_PX = 64;

/**
 * Assign demo messages to conversations in order, repeating the fixtures as needed.
 *
 * @param {Pick<ChatConversation, 'id'>[]} conversations - Conversations receiving demo messages.
 * @param {number} startIndex - The zero-based position of the first conversation.
 * @returns {ChatMessage[]} The initial messages for those conversations.
 */
export function getInitialMessagesForConversations(
  conversations: Pick<ChatConversation, 'id'>[],
  startIndex = 0
): ChatMessage[] {
  if (testInitialConversations.length === 0) {
    throw new Error('At least one demo conversation is required.');
  }

  return conversations.flatMap((conversation, index) => {
    const demoConversation =
      testInitialConversations[(startIndex + index) % testInitialConversations.length];
    if (!demoConversation) {
      throw new Error('Unable to find a demo conversation.');
    }

    return testInitialMessages
      .filter((message) => message.conversationId === demoConversation.id)
      .map((message) => ({
        ...message,
        id: `${conversation.id}-${message.id}`,
        conversationId: conversation.id,
      }));
  });
}

/**
 * Assign the first demo lesson's messages to one API conversation.
 *
 * @param {string | undefined} conversationId - The conversation ID.
 * @returns {ChatMessage[]} The initial messages for that conversation.
 */
export function getInitialMessagesForConversation(
  conversationId: string | undefined
): ChatMessage[] {
  return conversationId ? getInitialMessagesForConversations([{ id: conversationId }]) : [];
}
