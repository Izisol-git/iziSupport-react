import React, {useCallback} from 'react';
import { useChat } from '../../context/chatContext';
import type { Conversation } from '@/interface';
import { ConversationItem } from './ConversationItem';

export const ConversationsList: React.FC = () => {
  const { state, selectConversation, loadMessages, markAsRead } = useChat();
  const { conversations, currentConversation, loading } = state;

  console.log(loading);


  // ✅ useCallback bilan wrap qiling
  const handleConversationSelect = useCallback( async  (conversation: Conversation) => {
    selectConversation(conversation);
    await markAsRead(conversation.id);
    await loadMessages(conversation.id);
    console.log(conversation);
    console.log(currentConversation);
    localStorage.setItem('conversationId', String(conversation.id));
  }, []);

  // ✅ To'g'ri dependency array
  // const currentId = currentConversation?.id;
  // useEffect(() => {
  //   if (currentId) {
  //     loadMessages(currentId);
  //   }
  // }, [currentId]);

  // useEffect(() => {
  //   loadConversations('')
  // }, []);

  if (loading && conversations.length === 0) {
    return (
      <div className="flex-1 overflow-y-auto bg-white">
        <div className="p-4">
          <div className="animate-pulse flex space-x-4">
            <div className="rounded-full bg-gray-300 h-12 w-12"></div>
            <div className="flex-1 space-y-3">
              <div className="h-4 bg-gray-300 rounded w-3/4"></div>
              <div className="h-3 bg-gray-300 rounded w-5/6"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }


  return (
    <div className="flex-1 overflow-y-auto bg-white dark:bg-bgDarkTwo">
      {conversations.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-full text-gray-500">
          <div className="text-4xl mb-4">💬</div>
          <p className="text-sm">No conversations yet</p>
          <p className="text-xs">Start a new chat to begin messaging</p>
        </div>
      ) : (
        <div className="divide-y divide-gray-200">
          {conversations.map((conversation ,index) => (
            <ConversationItem
              key={conversation.id + '_' + index }
              conversation={conversation}
              isActive={currentConversation?.id === conversation.id}
              onSelect={() => handleConversationSelect(conversation)}
            />
          ))}
        </div>
      )}
    </div>
  );
};