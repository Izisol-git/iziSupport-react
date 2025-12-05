// pages/chat/ChatLayout.tsx
import React, {useEffect, useCallback, useState} from 'react';
import { useChat } from '../../context/chatContext';
import Sidebar from './SidebarChat';
import ChatWindow from './ChatWindow';
import {NewChatModal} from "@/pages/chat/NewChatModal.tsx";




const ChatLayout: React.FC = () => {
  const { loadConversations } = useChat();
    const [showNewChat, setShowNewChat] = useState(false);


  const handleLoadConversations = useCallback(() => {
    loadConversations();
  }, [loadConversations]);

  useEffect(() => {
    handleLoadConversations();
  }, [handleLoadConversations]);

  return (
    <div className="flex h-[calc(100dvh-120px)] bg-gray-50 mt-4 lg:mt-0 ">
      <Sidebar showNewChat={showNewChat}  setShowNewChat={(val:boolean)=>setShowNewChat(val)} />
      <div className="flex-1 flex flex-col bg-[#efeae2]">
        <ChatWindow showNewChat={showNewChat}  setShowNewChat={(val:boolean)=>setShowNewChat(val)} />
      </div>


        {/* New Chat Modal */}
        {showNewChat && (
            <NewChatModal onClose={() => setShowNewChat(false)}/>
        )}
    </div>
  );
};

export default ChatLayout;