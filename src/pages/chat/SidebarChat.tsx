// components/Sidebar.tsx
import React from 'react';
import { ConversationsList } from './ConversationsList';
import { SearchBar } from './SearchBar';

interface SidebarProps {
    showNewChat:boolean;
    setShowNewChat: (val:boolean) => void;
}


const Sidebar: React.FC<SidebarProps> = ({ setShowNewChat}) => {



  return (
    <div className="w-80 bg-white border-r border-gray-200 flex flex-col dark:bg-bgDarkTwo">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-gray-200">
        <h1 className="text-lg font-semibold text-gray-900 dark:text-gray-300">Chats</h1>
          <div className={''}>
              <button
                  onClick={() => setShowNewChat(true)}
                  className="py-1 px-2 text-sm rounded-lg text-white  bg-teal-500 hover:bg-teal-600 transition-colors"
              >
                  new chat
                  {/*<svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
                  {/*  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 6v6m0 0v6m0-6h6m-6 0H6" />*/}
                  {/*</svg>*/}
              </button>

          </div>
      </div>

        {/* Search */}
        <SearchBar/>

        {/* Conversations List */}
        <div className="flex-1 overflow-y-auto ">
            <ConversationsList/>
        </div>


    </div>
  );
};

export default Sidebar;