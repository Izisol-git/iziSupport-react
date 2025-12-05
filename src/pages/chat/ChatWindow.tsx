import React, {useState, useEffect, useRef, useCallback} from 'react';
import {useChat} from '../../context/chatContext';
import type {ConversationUser, Message} from '@/interface';
import {MessageBubble} from './MessageBubble';
import {EmptyChat} from './EmptyChat';
import Echo from "laravel-echo";
import {useAuth} from "@/context/AuthContext.tsx";
import {SquarePen, Users} from "lucide-react";
import {GroupUsers} from "@/components/groupUsers/grpupUsers.tsx";
import {UpdateGroup} from "@/components/updateGroup/updateGroup.tsx";
import UpdateGroupPermissionsModal from "@/components/updateGroup/UpdateGroupPermissionsModal.tsx";
import {AddUserGroupModal} from "@/components/addUserGroupModal/addUserGroupModal.tsx";
import {useTheme} from "@/context/ThemeContext.tsx";
interface ChatWindowProps {
    showNewChat:boolean;
    setShowNewChat: (val:boolean) => void;
}

const ChatWindow: React.FC<ChatWindowProps> = ({setShowNewChat}) => {
    const {state, sendMessage, addMessage} = useChat();
    const {currentConversation, messages, loading} = state;
    const {token, user} = useAuth();
    const [newMessage, setNewMessage] = useState('');
    const [groupUsersModal, setGroupUsersModal] = useState(false);
    const [groupUpdateModal, setGroupUpdateModal] = useState(false);
    const [addUserGroupModal, setAddUserGroupModal] = useState(false);
    const [updatePermissionsModal, setUpdatePermissionsModal] = useState(false);
    const [updateUserPermissions, setUpdateUserPermissions] = useState<ConversationUser>();
    const messagesEndRef = useRef<HTMLDivElement>(null);
    const inputRef = useRef<HTMLInputElement>(null);
    const chatMessageRef = useRef<HTMLDivElement>(null);
    const {theme} = useTheme()
    const isOwnMessage = useCallback((message: Message) => message?.sender?.id === user?.id, []);
    const handleSendMessage = useCallback(async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newMessage.trim() || !currentConversation) return;

        console.log(newMessage);
        try {
            await sendMessage(currentConversation.id, newMessage.trim());
            setNewMessage('');
        } catch (error) {
            console.error('Failed to send message:', error);
        }
    }, [newMessage, currentConversation, sendMessage]);

    const handleKeyPress = useCallback((e: React.KeyboardEvent) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage(e);
        }
    }, [handleSendMessage]);

    // useEffect(() => {
    //   messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    // }, [messages]);

    const scrollBottom = () => {
        const chat = chatMessageRef.current
        if (chat) {
            chat.scrollTop = chat.scrollHeight;
        }
    }
    useEffect(() => {
        if (currentConversation) {
            scrollBottom()
            console.log('ishlading chat')
        }
    }, [messages]);

    // useEffect(() => {
    //   if (currentConversation) {
    //     inputRef.current?.focus();
    //     // markAsRead(currentConversation.id);
    //   }
    // }, [currentConversation]);


    useEffect(() => {
        const currentId = currentConversation?.id;
        if (!currentId) return;
        const tab_id = new Date().getTime()
        const device_id = new Date().getTime()

        localStorage.setItem("tab_id", String(tab_id));
        localStorage.setItem("device_id", String(device_id))

        const echo = new Echo({
            broadcaster: "pusher",
            key: import.meta.env.VITE_PUSHER_APP_KEY,
            cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
            forceTLS: true,
            authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
            auth: {
                headers: {Authorization: `Bearer ${token}`, Accept: "application/json"},
                params: {
                    tab_id,
                    device_id,
                    chat_id: currentId,
                    chat_type: "conversation",
                }
            },
        });

        // 🔥 MESSAGE LISTENING
        echo.private(`conversations.${currentId}`)
            .listen(".message.sent", (e:any) => {
                if(e.sender.id !== user?.id) {
                    addMessage(e);
                }
                scrollBottom();
                console.log("message sent" , e);
            });

        // 🔥 ONLINE STATUS - presence channel
        const channel = echo.join(`active-chat.${user?.id}`)
            .here((users:any) => {
                console.log("Here:", users)
                // 🔥 whisper yuborish
                channel.whisper("active-chat-info", {
                    tab_id,
                    device_id,
                    chat_id: currentId,
                    chat_type: "conversation",
                });
            })
            .joining((u:any) => console.log("Joined:", u))
            .leaving((u:any) => {
                console.log("Left:", u)
                channel.whisper("active-chat-info", {
                    tab_id,
                    device_id,
                    chat_id: currentId,
                    chat_type: "conversation",
                });
            });
        // 🔥 whisper eshitish
        channel.listenForWhisper("active-chat-info", (data:any) => {
            console.log("Whisper received:", data);
        });

        return () => {
            echo.leave(`conversations.${currentId}`);
            echo.leave(`active-chat.${user?.id}`);
            localStorage.setItem('conversationId', 'undefined');
            // selectConversation({
            //         id: 0,
            //             type: 'private',
            //         created_at: '',
            //         updated_at: '',
            //         pivot: {
            //         user_id: 0,
            //             conversation_id: 0,
            //         },
            //         users: [],
            //             lastMessage: undefined,
            //         unread_count: 0,
            //     }
            // )
        };
    }, [currentConversation]);


    if (!currentConversation) {
        return <EmptyChat setShowNewChat={() => setShowNewChat(true)}/>;
    }
    //@ts-ignore
    const otherUser = currentConversation.users.find(obj => obj.id === user?.id);

    // console.log('otherUser', otherUser)

    return (
        <div className="flex flex-col h-full ">
            {/* Header */}
            <div className="bg-[#f0f2f5] border-b border-gray-200 px-4 py-3 flex items-center justify-between dark:bg-bgDarkTwo   ">

                <div className="flex items-center space-x-3">
                    <div
                        className="w-10 h-10 rounded-full  bg-gradient-to-tl from-red-200 to-blue-300 flex items-center justify-center text-white font-semibold  ">
                        {currentConversation?.display_name.charAt(0).toUpperCase()}
                    </div>

                    <div>
                        <h3 className="font-semibold text-gray-900 text-sm dark:text-gray-300">
                            {currentConversation?.display_name || 'Unknown User'}
                        </h3>
                        <span className="text-xs text-green-500">Online</span>
                    </div>
                </div>
                <div className="flex space-x-2 relative  ">
                    {
                        currentConversation?.type === "group" &&
                        <div className={'relative'}>
                            <button onClick={() => setGroupUsersModal((prev: any) => !prev)}
                                    className="p-2  text-gray-600 hover:bg-gray-200 rounded-full transition-colors group ">
                                <Users className={theme === 'dark' ? 'text-white group-hover:text-gray-600' : 'text-gray-600'} />
                            </button>
                            {
                                groupUsersModal && <div className={'absolute top-14 right-0 z-50   '}>
                                    <GroupUsers  showAddUserModal={()=>setAddUserGroupModal((prevState)=> !prevState)} currentUser={(e:ConversationUser)=>setUpdateUserPermissions(e)} showModal={() => setUpdatePermissionsModal((prevState) => !prevState)}  onClose={() => setGroupUsersModal((prevState) => !prevState)}/>
                                </div>
                            }
                        </div>


                    }

                    {
                        currentConversation?.type === "group" && (otherUser?.pivot?.can_change_name === 1 ||
                            currentConversation?.creator?.id === user?.id) && (
                            <button
                                onClick={() => setGroupUpdateModal((prev: any) => !prev)}
                                className="p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors group"
                            >
                                <SquarePen className={theme === 'dark' ? 'text-white group-hover:text-gray-600' : 'text-gray-600'} />
                            </button>
                        )
                    }

                    <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors dark:text-white group">
                        <svg className="w-5 h-5 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z"/>
                        </svg>
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors dark:text-white group">
                        <svg className="w-5 h-5 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                        </svg>
                    </button>
                    <button className="p-2 text-gray-600 hover:bg-gray-200 rounded-full transition-colors dark:text-white group">
                        <svg className="w-5 h-5 group-hover:text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 5v.01M12 12v.01M12 19v.01M13 11a1 1 0 110-2 1 1 0 010 2zm-2 0a1 1 0 110-2 1 1 0 010 2zm8-8a2 2 0 11-4 0 2 2 0 014 0zM7.01 16a2 2 0 11-4 0 2 2 0 014 0z"/>
                        </svg>
                    </button>
                </div>
            </div>

            <div
                ref={chatMessageRef}
                className={"flex-1 overflow-y-auto p-4 space-y-4  dark:bg-bgDarkTwo"}
                style={{
                    backgroundImage: `url("data:image/svg+xml,%3Csvg width='52' height='52' viewBox='0 0 52 52' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23e9ebee' fill-opacity='0.1'%3E%3Cpath d='M10 10c0-2.21-1.79-4-4-4S2 7.79 2 10s1.79 4 4 4 4-1.79 4-4zm4 8c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4zm10 0c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4zm10 0c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4zM10 24c0-2.21-1.79-4-4-4S2 21.79 2 24s1.79 4 4 4 4-1.79 4-4zm4 8c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4zm10 0c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4zm10 0c0-2.21-1.79-4-4-4s-4 1.79-4 4 1.79 4 4 4 4-1.79 4-4z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")`,
                    backgroundSize: '52px 52px'
                }}
            >
                {loading && messages.length === 0 ? (
                    <div className="flex items-center justify-center h-full">
                        <div className="animate-pulse flex space-x-4">
                            <div className="rounded-full bg-gray-300 h-10 w-10"></div>
                            <div className="space-y-2">
                                <div className="h-4 bg-gray-300 rounded w-48"></div>
                                <div className="h-3 bg-gray-300 rounded w-32"></div>
                            </div>
                        </div>
                    </div>
                ) : (
                    <>
                        {messages.length === 0 && <EmptyChat setShowNewChat={() => setShowNewChat(true)}/>}
                        {messages.map((message, index) => (
                            <MessageBubble
                                key={message.id + '_' + index}
                                message={message}
                                isOwn={isOwnMessage(message)}
                            />
                        ))}
                        <div ref={messagesEndRef}/>
                    </>
                )}
            </div>

            {/* Input */}
            <form onSubmit={handleSendMessage} className="bg-white border-t border-gray-200 p-4 dark:bg-bgDarkTwo">
                <div className="max-w-4xl mx-auto flex items-end space-x-2">
                    {/*<button*/}
                    {/*    type="button"*/}
                    {/*    className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"*/}
                    {/*>*/}
                    {/*    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
                    {/*        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}*/}
                    {/*              d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13"/>*/}
                    {/*    </svg>*/}
                    {/*</button>*/}

                    <input
                        ref={inputRef}
                        type="text"
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                        placeholder="Type a message..."
                        value={newMessage}
                        onChange={(e) => setNewMessage(e.target.value)}
                        onKeyPress={handleKeyPress}
                    />
                    {/*<NotificationSystem />*/}

                    {/*<button*/}
                    {/*    type="button"*/}
                    {/*    className="p-2 text-gray-500 hover:text-gray-700 rounded-full hover:bg-gray-100 transition-colors"*/}
                    {/*>*/}
                    {/*    <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">*/}
                    {/*        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}*/}
                    {/*              d="M14.828 14.828a4 4 0 01-5.656 0M9 10h.01M15 10h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"/>*/}
                    {/*    </svg>*/}
                    {/*</button>*/}

                    <button
                        type="submit"
                        disabled={!newMessage.trim()}
                        className={`
              p-3 rounded-full transition-all duration-200 flex items-center justify-center
              ${newMessage.trim()
                            ? 'bg-teal-600 hover:bg-teal-700 text-white shadow-lg transform group'
                            : 'bg-gray-200 text-gray-400 cursor-not-allowed'
                        }
            `}
                    >
                        <svg className="w-5 h-5 tranform rotate-90 group-hover:scale-110 " fill="none"
                             stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8"/>
                        </svg>
                    </button>
                </div>
            </form>


            {
                groupUpdateModal &&   <UpdateGroup onClose={() => setGroupUpdateModal((prevState) => !prevState)}/>
            }
            {
                updatePermissionsModal && updateUserPermissions && (
                <UpdateGroupPermissionsModal
                    user={updateUserPermissions}
                    onClose={() => setUpdatePermissionsModal(prev => !prev)}
                />
            )}

            {
                addUserGroupModal && <AddUserGroupModal id={currentConversation?.id} onClose={() => setAddUserGroupModal((prevState) => !prevState)}/>
            }

        </div>
    );
};

export default ChatWindow;