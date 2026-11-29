
import { useEffect } from 'react';
import { ChatBox } from '../components/ChatBox';

/**
 * ChatPage component to display the chat box.
 */
export default function ChatPage() {
  useEffect(() => {
    document.title = 'Chat';
  }, []);

  return <ChatBox />;
}
