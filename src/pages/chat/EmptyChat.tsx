// components/EmptyChat.tsx
import React from 'react';

interface NewChatModalProps {
    setShowNewChat: (val:boolean) => void;
}

export const EmptyChat: React.FC<NewChatModalProps> = ({setShowNewChat}) => {
  return (
    <div className="flex flex-col items-center justify-center h-full text-gray-500 bg-[#f0f2f5] p-4 dark:bg-bgDarkTwo !py-3">
      {/* Main Icon */}
      <div className="mb-6">
        <div className="text-6xl">💭</div>
      </div>

      {/* Title */}
      <h3 className="text-xl font-semibold text-gray-700 mb-2">
        Start a conversation
      </h3>

      {/* Subtitle */}
      <p className="text-sm text-gray-500 mb-6 text-center max-w-sm">
        Choose a conversation from the left sidebar to start messaging
      </p>

      {/* Visual Elements */}
      <div className="relative mb-8">
        {/* Chat Bubble Animation */}
        <div className="absolute -top-4 -right-4">
          <div className="w-16 h-12 bg-white rounded-2xl shadow-lg opacity-30 transform rotate-6"></div>
        </div>
        <div className="absolute -bottom-4 -left-4">
          <div className="w-12 h-10 bg-whatsapp-green rounded-xl shadow-lg opacity-20 transform -rotate-3"></div>
        </div>
        
        {/* Central Chat Icon */}
        <div className="w-20 h-20 bg-white rounded-2xl shadow-lg flex items-center justify-center relative z-10">
          <svg 
            className="w-10 h-10 text-gray-400" 
            fill="none" 
            stroke="currentColor" 
            viewBox="0 0 24 24"
          >
            <path 
              strokeLinecap="round" 
              strokeLinejoin="round" 
              strokeWidth={1.5} 
              d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" 
            />
          </svg>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex space-x-3 mb-6">
        <button onClick={()=> setShowNewChat(true)}  className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-full border border-gray-300 shadow-sm transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5">
          📝 New Message
        </button>
        <button onClick={()=> setShowNewChat(true)} className="px-4 py-2 bg-white hover:bg-gray-50 text-gray-700 text-sm font-medium rounded-full border border-gray-300 shadow-sm transition-all duration-200 hover:shadow-md transform hover:-translate-y-0.5">
          👥 New Group
        </button>
      </div>

      {/* Additional Info */}
      <div className="text-xs text-gray-400 text-center space-y-1">
        <p>Messages are secured with end-to-end encryption</p>
        <p>Your data stays between you and your contacts</p>
      </div>

      {/* Animated Dots */}
      <div className="flex items-center space-x-1 mt-8">
        <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
        <div className="w-2 h-2 bg-gray-300 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
      </div>
    </div>
  );
};