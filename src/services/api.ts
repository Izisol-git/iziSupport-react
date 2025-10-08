
import axios from 'axios';

const API_BASE_URL = 'http://192.168.10.236:8080/api';
const TOKEN = 'Bearer 3|JKNkD4EyOCH84YDdjhZBkqVG3vu742aOLRYcMK4l31c354b8';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Accept': 'application/json',
    'Authorization': TOKEN,
    'X-CSRF-TOKEN': '',
  },
});

export const chatApi = {
  // Conversations
  getConversations: async (search?: string) => {
    const params = search ? { search } : {};
    const response = await api.get('/conversations', { params });
    return response.data;
  },

  createConversation: async (userId: number) => {
    const response = await api.post('/conversations', { user_id: userId });
    return response.data;
  },

  getConversationMessages: async (conversationId: number, page: number = 1) => {
    const response = await api.get(`/conversations/${conversationId}/messages`, {
      params: { page }
    });
    return response.data;
  },

  // Messages
  sendMessage: async (conversationId: number, message: string) => {
    const response = await api.post(`/conversations/${conversationId}/messages`, {
      message,
      message_type: 'text'
    });
    return response.data;
  },

  markAsRead: async (conversationId: number) => {
    await api.post(`/conversations/${conversationId}/read`);
  },
};