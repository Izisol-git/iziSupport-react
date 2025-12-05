import React, {createContext, useContext, useReducer, type ReactNode, useCallback} from 'react';
import type {ChatState, Conversation, Message} from "@/interface";
import {chatApi, type obg} from '../services/api';

const initialState: ChatState = {
    conversations: [],
    currentConversation: undefined,
    messages: [],
    loading: false,
    searchQuery: '',
};

type ChatAction =
    | { type: 'SET_CONVERSATIONS'; payload: Conversation[] }
    | { type: 'SET_CURRENT_CONVERSATION'; payload: Conversation }
    | { type: 'SET_MESSAGES'; payload: Message[] }
    | { type: 'ADD_MESSAGE'; payload: Message }
    | { type: 'SET_LOADING'; payload: boolean }
    | { type: 'SET_SEARCH_QUERY'; payload: string }
    | { type: 'UPDATE_CONVERSATION'; payload: Conversation }
    | { type: 'ADD_MESSAGE_NOTIFICATIONS'; payload: Message };

const chatReducer = (state: ChatState, action: ChatAction): ChatState => {
    switch (action.type) {
        case 'SET_CONVERSATIONS':
            return {...state, conversations: action.payload};
        case 'SET_CURRENT_CONVERSATION':
            return {...state, currentConversation: action.payload};
        case 'SET_MESSAGES':
            return {...state, messages: action.payload};
        case 'ADD_MESSAGE':
            return {
                ...state,
                messages: [...state.messages, action.payload],
                conversations: state.conversations.map(conv =>
                    conv.id === action.payload.conversation_id
                        ? {...conv, lastMessage: action.payload}
                        : conv
                ),
            };
        case 'ADD_MESSAGE_NOTIFICATIONS':
            return {
                ...state,
                messages: [...state.messages, action.payload ],
                conversations: state.conversations.map(conv =>
                    conv.id === action.payload.conversation_id
                        ? {...conv, lastMessage: action.payload}
                        : conv
                ),
            };
        case 'SET_LOADING':
            return {...state, loading: action.payload};
        case 'SET_SEARCH_QUERY':
            return {...state, searchQuery: action.payload};
        case 'UPDATE_CONVERSATION':
            return {
                ...state,
                conversations: state.conversations.map(conv =>
                    conv.id === action.payload.id ? action.payload : conv
                ),
                currentConversation: state.currentConversation?.id === action.payload.id
                    ? action.payload
                    : state.currentConversation,
            };
        default:
            return state;
    }
};

interface ChatContextType {
    state: ChatState;
    loadConversations: (search?: string) => Promise<void>;
    createConversation: (obj: obg) => Promise<void>;
    editConversation: (name: string , id:number) => Promise<void>;
    loadMessages: (conversationId: number) => Promise<void>;
    sendMessage: (conversationId: number, message: string) => Promise<void>;
    markAsRead: (conversationId: number) => Promise<void>;
    selectConversation: (conversation: Conversation) => void;
    searchConversations: (query: string) => Promise<void>;
    addMessage: (message:Message) => void;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider: React.FC<{ children: ReactNode }> = ({children}) => {
    const [state, dispatch] = useReducer(chatReducer, initialState);

    // ✅ useCallback bilan wrap qiling
    const loadConversations = useCallback(async (search?: string) => {
        try {
            dispatch({type: 'SET_LOADING', payload: true});
            const data = await chatApi.getConversations(search);
            dispatch({type: 'SET_CONVERSATIONS', payload: data.conversations || []});
        } catch (error) {
            console.error('Failed to load conversations:', error);
        } finally {
            dispatch({type: 'SET_LOADING', payload: false});
        }
    }, []);

    const createConversation = useCallback(async (obj: obg) => {
        try {
            const data = await chatApi.createConversation(obj);
            await loadConversations();
            return data;
        } catch (error) {
            console.error('Failed to create conversation:', error);
            throw error;
        }
    }, [loadConversations]);

    const editConversation = useCallback(async (name: string , id:number) => {
        try {
            const data = await chatApi.editConversation(name , id);
            await loadConversations();
            return data;
        } catch (error) {
            console.error('Failed to create conversation:', error);
            throw error;
        }
    }, [loadConversations]);

    const loadMessages = useCallback(async (conversationId: number) => {
        if (!conversationId) return;
        try {
            dispatch({type: 'SET_LOADING', payload: true});
            const data = await chatApi.getConversationMessages(conversationId);
            dispatch({type: 'SET_MESSAGES', payload: data.messages || []});
        } catch (error) {
            console.error('Failed to load messages:', error);
        } finally {
            dispatch({type: 'SET_LOADING', payload: false});
        }
    }, []);

    const sendMessage = useCallback(async (conversationId: number, message: string) => {
        if (!conversationId || !message.trim()) return;
        try {
            const data = await chatApi.sendMessage(conversationId, message);
            dispatch({type: 'ADD_MESSAGE', payload: data.message});
        } catch (error) {
            console.error('Failed to send message:', error);
            throw error;
        }
    }, []);

    const addMessage = ((message: Message) => {
        dispatch({type: 'ADD_MESSAGE_NOTIFICATIONS', payload: message});
    })

    const markAsRead = useCallback(async (conversationId: number) => {
        if (!conversationId) return;
        try {
            await chatApi.markAsRead(conversationId);
            dispatch({
                type: 'SET_MESSAGES',
                payload: state.messages.map(msg =>
                    msg.conversation_id === conversationId ? {...msg, is_read: true} : msg
                )
            });
        } catch (error) {
            console.error('Failed to mark as read:', error);
        }
    }, [state.messages]);

    const selectConversation = useCallback((conversation: Conversation) => {
        dispatch({type: 'SET_CURRENT_CONVERSATION', payload: conversation});
        console.log('selectConversation:jadlaskjdajdlajsdksajdlajdlkajdlksjdlkajdlkajsdlajsldkjaslkdjlasjdlasjdlasjdlasjdlasjdlkajdlkasjs' +
            'dlkajsdlakjsldjalckjalscjlacjalcjlaksjclakjclakcsjlaksjclasjclajclaksjclajcslaksjcla',
            conversation);
    }, []);

    const searchConversations = useCallback(async (query: string) => {
        dispatch({type: 'SET_SEARCH_QUERY', payload: query});
        if (query.length >= 2 || query.length === 0) {
            await loadConversations(query);
        }
    }, [loadConversations]);

    const value: ChatContextType = {
        state,
        loadConversations,
        createConversation,
        editConversation,
        loadMessages,
        sendMessage,
        markAsRead,
        selectConversation,
        searchConversations,
        addMessage,
    };

    return (
        <ChatContext.Provider value={value}>
            {children}
        </ChatContext.Provider>
    );
};

export const useChat = () => {
    const context = useContext(ChatContext);
    if (!context) {
        throw new Error('useChat must be used within a ChatProvider');
    }
    return context;
};