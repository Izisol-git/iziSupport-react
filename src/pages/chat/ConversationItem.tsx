import React from 'react';
import type { Conversation, UserChat } from '@/interface';
import { useAuth } from '@/context/AuthContext';

interface ConversationItemProps {
  conversation: Conversation;
  isActive: boolean;
  onSelect: () => void;
}

const getOtherUser = (conversation: Conversation, currentUserId: number | null): UserChat | undefined => {
  return conversation.users.find(user => user.id !== currentUserId);
};

const formatTime = (dateString: string): string => {
  return new Date(dateString).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export const ConversationItem: React.FC<ConversationItemProps> = ({
  conversation,
  isActive,
  onSelect,
}) => {
  const { user } = useAuth(); 
  const currentUserId = user ? Number(user.id) : null; 
  const otherUser = getOtherUser(conversation, currentUserId);
  const lastMessage = conversation.lastMessage;
  const unreadCount = conversation.unread_count || 0;

  return (
    <div
      className={`
        flex items-center p-4 cursor-pointer hover:bg-gray-50 transition-colors
        ${isActive ? 'bg-blue-50 border-r-2 border-blue-500' : ''}
      `}
      onClick={onSelect}
    >
      <div className="relative mr-4">
        <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-semibold">
          {otherUser?.name?.charAt(0).toUpperCase() || '?'}
        </div>
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
        )}
      </div>
      
      <div className="flex-1 min-w-0">
        <div className="flex justify-between items-center mb-1">
          <span className="text-sm font-medium text-gray-900 truncate max-w-[70%]">
            {otherUser?.name || 'Unknown User'}
          </span>
          <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
            {formatTime(conversation.updated_at)}
          </span>
        </div>
        
        <div className="text-xs text-gray-500 truncate">
          {lastMessage ? (
            <span className="flex items-center space-x-2">
              <span className="font-medium truncate flex-1">
                {lastMessage.user?.name?.split(' ')[0] || 'You'}:
              </span>
              <span className="truncate flex-1 ml-1">
                {lastMessage.message.length > 25 
                  ? `${lastMessage.message.substring(0, 25)}...` 
                  : lastMessage.message
                }
              </span>
            </span>
          ) : (
            <span className="italic">No messages yet</span>
          )}
        </div>
      </div>
    </div>
  );
};
