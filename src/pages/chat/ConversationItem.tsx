import React from 'react';
import type {Conversation} from '@/interface';
import {useAuth} from '@/context/AuthContext';

interface ConversationItemProps {
    conversation: Conversation;
    isActive: boolean;
    onSelect: () => void;
}

interface Users {
    id: number;
    name: string | null;
    pivot?: {
        user_id: number;
        conversation_id: number;
    };
}

const getOtherUser = (
    conversation: Conversation,
    currentUserId: number | null
): Users | undefined => {
    return conversation.users.find(user => Number(user.id) !== currentUserId);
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
    const {user, discussion, setDiscussion} = useAuth();
    const currentUserId = user ? Number(user.id) : null;
    const otherUser = getOtherUser(conversation, currentUserId);
    const lastMessage = conversation.last_message;
    // console.log(conversation);
    const conversationStat = discussion?.unread_count?.conversations?.conversations?.find(
        (obj) => obj.conversation_id === conversation.id
    );

    const unreadCount = conversationStat?.count || 0;

    return (
        <div
            className={`flex items-center p-4 cursor-pointer hover:bg-gray-50 transition-colors dark:hover:bg-indigo-100 group
        ${isActive ? 'bg-blue-50 border-r-2 border-whatsapp-green' : ''}
      `}
            onClick={() => {
                onSelect()
                setDiscussion(prev => {
                    const oldList = prev.unread_count.conversations.conversations;

                    // yangilanayotgan conversationni topamiz
                    const existing = oldList.find((c: any) => c.conversation_id === conversation.id);

                    const oldCount = existing?.count ?? 0;
                    const newCount = 0; // siz shuni qo‘ymoqchisiz

                    const updatedList = oldList.map((c: any) =>
                        c.conversation_id === conversation.id
                            ? {...c, count: newCount}
                            : c
                    );

                    return {
                        ...prev,
                        unread_count: {
                            ...prev.unread_count,
                            conversations: {
                                total: prev.unread_count.conversations.total - (oldCount - newCount),
                                conversations: updatedList
                            }
                        }
                    };
                });

            }}
        >
            <div className="relative mr-4">
                <div
                    className="w-12 h-12 rounded-full bg-gradient-to-tl from-red-200 to-blue-300 flex items-center justify-center text-white font-semibold ">
                    {otherUser?.name?.charAt(0).toUpperCase() || '?'}
                </div>
                {unreadCount > 0 && (
                    <span
                        className="absolute -top-1 -right-1 bg-whatsapp-green text-white text-xs rounded-full h-5 w-5 flex items-center justify-center font-medium">
            {unreadCount > 99 ? '99+' : unreadCount}
          </span>
                )}
            </div>

            <div className="flex-1 min-w-0">
                <div className="flex justify-between items-center mb-1">
                      <span className={`text-sm font-medium text-gray-900 truncate max-w-[70%] ${isActive ? '' : 'dark:text-gray-300'}  group-hover:text-gray-700 `}>
                        {conversation?.display_name || 'Unknown User' }{conversation?.type === "group" ? (" (" + conversation?.type ) + ")" : ""}
                          {/*{conversation?.type === 'group' && conversation?. || 'Unknown User'}*/}
                      </span>
                      <span className="text-xs text-gray-500 ml-2 whitespace-nowrap">
                        {formatTime(conversation.updated_at)}
                      </span>
                </div>

                <div className="text-xs text-gray-500 truncate">
                    {lastMessage ? (
                        <span className="flex items-center space-x-2">
                          <span className="font-medium truncate flex-1">
                            {lastMessage?.sender?.name === user?.name ? 'You' : lastMessage?.sender?.name}:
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
