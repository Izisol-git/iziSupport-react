
import axios from 'axios';

// const API_BASE_URL = 'http://192.168.10.77:8000/api';
// const TOKEN = localStorage.getItem('token');


export interface obg {
  user_ids : number[],
  type : string,
  name: string,
  description: string,
}

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL,
  headers: {
    Accept: 'application/json',
  },
});

// 🔹 Har bir requestda tokenni avtomatik qo‘shish
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});
export const chatApi = {
  // Conversations
  getConversations: async (search?: string) => {
    const params = search ? { search } : {};
    const response = await api.get('/conversations', { params });
    return response.data;
  },

  createConversation: async (obj:obg) => {
    const response = await api.post('/conversations', {...obj});
    return response.data;
  },
  editConversation: async (name:string , id:number) => {
    const response = await api.put(`/conversations/${id}`, {name});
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