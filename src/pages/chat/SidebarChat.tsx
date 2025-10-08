// components/Sidebar.tsx
import React, { useState } from 'react';
import { ConversationsList } from './ConversationsList';
import { SearchBar } from './SearchBar';
import { NewChatModal } from './NewChatModal';

const Sidebar: React.FC = () => {
  const [showNewChat, setShowNewChat] = useState(false);

  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h1 className="text-lg font-semibold text-gray-900">Chats</h1>
        <button
          onClick={() => setShowNewChat(true)}
          className="p-2 rounded-full hover:bg-gray-100 transition-colors"
        >
          <svg className="w-5 h-5 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />
          </svg>
        </button>
      </div>

      {/* Search */}
      <SearchBar />

      {/* Conversations List */}
      <div className="flex-1 overflow-hidden">
        <ConversationsList />
      </div>

      {/* New Chat Modal */}
      {showNewChat && (
        <NewChatModal onClose={() => setShowNewChat(false)} />
      )}
    </div>
  );
};

export default Sidebar;