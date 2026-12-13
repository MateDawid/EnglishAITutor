import { ChatConversationList, type ChatConversationListProps } from '@mui/x-chat';
import { useChatStore, useConversations } from '@mui/x-chat/core';
import { useEffect, useRef, useState, type ReactElement, type UIEvent } from 'react';
import client from '@/_shared/clients/apiClient';
import { useAlertContext } from '@/_shared/store/AlertContext';
import {
  getConversationPageSize,
  toChatConversations,
  type ConversationListResponse,
} from './ConversationsList.utils';

const CONVERSATION_PREFETCH_THRESHOLD_PX = 80;

/**
 * Render the conversation list and load additional pages as it is scrolled.
 *
 * @param {ChatConversationListProps} props - The conversation list props.
 * @returns {ReactElement} The conversation list.
 */
export function ConversationsList(props: ChatConversationListProps): ReactElement {
  const conversations = useConversations();
  const store = useChatStore();
  const [pageSize] = useState(getConversationPageSize);
  const page = useRef(Math.ceil(conversations.length / pageSize));
  const hasNextPage = useRef(conversations.length >= pageSize);
  const isMounted = useRef(false);
  const isLoadingMore = useRef(false);
  const { setAlert } = useAlertContext();

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  /**
   * Load the next conversations page.
   *
   * @returns {Promise<void>} A promise that resolves when the page is loaded.
   */
  async function loadMoreConversations(): Promise<void> {
    if (!hasNextPage.current || isLoadingMore.current) {
      return;
    }

    isLoadingMore.current = true;
    const nextPage = page.current + 1;
    try {
      const { data } = await client.get<ConversationListResponse>('/conversations', {
        params: { page: nextPage, page_size: pageSize },
      });

      if (isMounted.current) {
        const nextConversations = toChatConversations(data.items);
        store.setConversations([...conversations, ...nextConversations]);
        page.current = nextPage;
        hasNextPage.current = data.has_next;
      }
    } catch {
      if (isMounted.current) {
        setAlert({ type: 'error', message: 'Unable to load more conversations. Please try again.' });
      }
    } finally {
      isLoadingMore.current = false;
    }
  }

  /**
   * Load another page as the user approaches the bottom of the list.
   *
   * @param {UIEvent<HTMLDivElement>} event - The conversation list scroll event.
   */
  function handleConversationListScroll(event: UIEvent<HTMLDivElement>): void {
    const { scrollHeight, scrollTop, clientHeight } = event.currentTarget;
    if (scrollHeight - scrollTop - clientHeight < CONVERSATION_PREFETCH_THRESHOLD_PX) {
      void loadMoreConversations();
    }
  }

  const viewportSlotProps = props.slotProps?.viewport;
  const slotProps: ChatConversationListProps['slotProps'] = {
    ...props.slotProps,
    viewport: (ownerState) => {
      const viewportProps =
        typeof viewportSlotProps === 'function' ? viewportSlotProps(ownerState) : viewportSlotProps;
      return {
        ...viewportProps,
        onScroll: (event) => {
          viewportProps?.onScroll?.(event);
          handleConversationListScroll(event);
        },
      };
    },
  };
  const slots: ChatConversationListProps['slots'] = {
    ...props.slots,
    itemAvatar: () => null,
  };

  return <ChatConversationList {...props} slots={slots} slotProps={slotProps} />;
}

