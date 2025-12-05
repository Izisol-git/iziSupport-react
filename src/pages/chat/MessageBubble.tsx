// components/MessageBubble.tsx
import React from 'react';
import type { Message } from '@/interface';
import {useAuth} from "@/context/AuthContext.tsx";

interface MessageBubbleProps {
  message: Message;
  isOwn: boolean;
}




const formatTime = (dateString: string): string => {
  return new Date(dateString).toLocaleTimeString([], { 
    hour: '2-digit', 
    minute: '2-digit' 
  });
};

export const MessageBubble: React.FC<MessageBubbleProps> = ({
  message,
  isOwn,
}) => {
  const {user} = useAuth()
  // console.log(message)
  return (
    <div className={`flex ${isOwn ? 'justify-end' : 'justify-start'} mb-4`}>
      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow-sm ${isOwn ? 'rounded-br-sm bg-teal-600 text-white' : 'rounded-bl-sm bg-white text-gray-900'}`}>
        {!isOwn && (
          <div className="text-xs text-gray-500 mb-1 font-medium">
            {user?.id === message?.sender?.id ? 'You' : message?.sender?.name }
          </div>
        )}
        {isOwn && (
          <div className="text-xs text-white mb-1 font-medium">
            {user?.id === message?.sender?.id ? 'You' : message?.sender?.name }
          </div>
        )}
        <div className="text-sm break-words whitespace-pre-wrap">{message.message}</div>
        <div className="flex items-center justify-end mt-1 space-x-1">
          <span className={`text-xs ${isOwn ? 'text-blue-100' : 'text-gray-500'}`}>
            {formatTime(message.created_at)}
          </span>
          {isOwn && message.is_read && (
            <span className="text-blue-200 text-xs">✓✓</span>
          )}
        </div>
      </div>
    </div>
  );
};