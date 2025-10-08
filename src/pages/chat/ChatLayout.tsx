// pages/chat/ChatLayout.tsx
import React, { useEffect, useCallback } from 'react';
import { useChat } from '../../context/chatContext';
import Sidebar from './SidebarChat';
import ChatWindow from './ChatWindow';

const ChatLayout: React.FC = () => {
  const { loadConversations } = useChat();

  const handleLoadConversations = useCallback(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    handleLoadConversations();
  }, [handleLoadConversations]);

  return (
    <div className="flex h-screen bg-gray-50">
      <Sidebar />
      <div className="flex-1 flex flex-col bg-[#efeae2]">
        <ChatWindow />
      </div>
    </div>
  );
};

export default ChatLayout;