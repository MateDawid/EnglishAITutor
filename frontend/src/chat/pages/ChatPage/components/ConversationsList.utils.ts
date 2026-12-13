import type { ChatConversation } from '@mui/x-chat/core';
import { Tutor, User } from '../pages/participants';
import { CHAT_PAGE_TOP_OFFSET_PX } from './ChatBox.utils';

const CHAT_NON_LIST_VERTICAL_SPACE_PX = 150;
const CONVERSATION_ROW_HEIGHT_PX = 37;
const CONVERSATION_SCROLL_BUFFER_ROWS = 1;
const MAX_CONVERSATION_PAGE_SIZE = 50;

export type ConversationListResponse = {
  items: {
    id: string;
    title: string;
  }[];
  has_next: boolean;
};

/**
 * Convert API conversation items to the chat component's conversation shape.
 *
 * @param {ConversationListResponse['items']} items - The API conversation items.
 * @returns {ChatConversation[]} The mapped conversations.
 */
export function toChatConversations(items: ConversationListResponse['items']): ChatConversation[] {
  return items.map(({ id, title }) => ({
    id,
    title,
    participants: [User, Tutor],
  }));
}

/**
 * Estimate a page size that fills the visible conversation list.
 *
 * @returns {number} A page size between one and the API's maximum.
 */
export function getConversationPageSize(): number {
  const listHeight = Math.max(
    CONVERSATION_ROW_HEIGHT_PX,
    window.innerHeight - CHAT_PAGE_TOP_OFFSET_PX - CHAT_NON_LIST_VERTICAL_SPACE_PX
  );
  const visibleRows = Math.ceil(listHeight / CONVERSATION_ROW_HEIGHT_PX);
  return Math.min(
    MAX_CONVERSATION_PAGE_SIZE,
    Math.max(1, visibleRows + CONVERSATION_SCROLL_BUFFER_ROWS)
  );
}
