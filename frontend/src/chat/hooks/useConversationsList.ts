import type { ChatConversation } from '@mui/x-chat/core';
import { useEffect, useRef, useState } from 'react';
import client from '@/_shared/clients/apiClient';
import {
  getConversationPageSize,
  toChatConversations,
  type ConversationListResponse,
} from '../components/ConversationsList.utils';

type ConversationListState =
  | { status: 'loading' }
  | { status: 'loaded'; conversations: ChatConversation[] }
  | { status: 'error' };

/**
 * Load the first conversations page and expose its state to the chat interface.
 *
 * @returns {ConversationListState} The initial conversation loading state.
 */
export function useConversationsList(): ConversationListState {
  const [pageSize] = useState(getConversationPageSize);
  const [state, setState] = useState<ConversationListState>({ status: 'loading' });
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;

    /**
     * Request and store the first conversations page.
     *
     * @returns {Promise<void>} A promise that resolves when the request completes.
     */
    async function loadFirstPage(): Promise<void> {
      try {
        const { data } = await client.get<ConversationListResponse>('/conversations', {
          params: { page: 1, page_size: pageSize },
        });

        if (isMounted.current) {
          setState({ status: 'loaded', conversations: toChatConversations(data.items) });
        }
      } catch {
        if (isMounted.current) {
          setState({ status: 'error' });
        }
      }
    }

    void loadFirstPage();
    return () => {
      isMounted.current = false;
    };
  }, [pageSize]);

  return state;
}
