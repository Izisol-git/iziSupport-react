import React, { useEffect, useState} from 'react';
import { useChat } from '@/context/chatContext';
import axios from "axios";
import {toast} from "react-toastify";
import {useAuth} from "@/context/AuthContext.tsx";
import {Search} from "lucide-react";
import type {obg} from "@/services/api.ts";

interface NewChatModalProps {
    onClose: () => void;
}

export interface User {
    id: number;
    name: string;
    email: string;
    phone: string;
    role: string;
    telegram: string;
    created_at: string;
    updated_at: string;
    department: Department;
}

export interface Department {
    id: number;
    name: string;
}

export const UpdateGroup: React.FC<NewChatModalProps> = ({ onClose  }) => {
    const { editConversation , state } = useChat();
    const {currentConversation} = state
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);
    const [users , setUsers] = useState<User[]>([]);
    const [fetchingUsers, setFetchingUsers] = useState(true);
    const {token } = useAuth()
    const [selectedUserIds, setSelectedUserIds] = useState<number[]>([]);
    const [selectType , setSelectType] = useState<"private" | "group">("group")
    const [groupName, setGroupName] = useState<string>("")


    useEffect(() => {
        const fetchUsers = async () => {
            try {
                const res = await axios.get(`${import.meta.env.VITE_API_URL}/newChat`, {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: "application/json",
                    },
                });
                setUsers(res.data.users || []);
                setSelectedUserIds(
                    currentConversation?.users?.map(user => user.id) || []
                );
                setGroupName(currentConversation?.display_name || "")

            } catch (err) {
                console.error("Error fetching users:", err);
                toast.error("Failed to load users");
            } finally {
                setFetchingUsers(false);
            }
        };
        fetchUsers();
    }, [token]);

    const handleUserSelect = (userId: number) => {
        setSelectedUserIds((prev) =>
            prev.includes(userId) ? prev.filter((id) => id !== userId) : [...prev, userId]
        );
    };


    const filteredUsers = users.filter(user =>
        user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        user.email.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const handleStartChat = async (name:string , id:number) => {
        if (currentConversation?.id){
            try {
                setLoading(true);
                await editConversation(name , id);
                onClose();
            } catch (error) {
                console.error('Failed to start chat:', error);
                if(error.request.status === 403){
                    toast.error(error.response.data.error );
                }
            } finally {
                setLoading(false);
            }
        }
    };

    return (
        <div className="fixed inset-0 bg-[#000]/40   flex items-center justify-center z-50 backdrop-blur-sm transition-opacity ">
            <div className="bg-white rounded-lg w-96 max-w-md mx-4 dark:bg-bgDarkTwo">
                <div className="p-6">
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold dark:text-gray-300">Update Group</h2>
                        <button
                            onClick={onClose}
                            className="text-gray-400 hover:text-gray-600"
                        >
                            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                            </svg>
                        </button>
                    </div>

                    <form className="space-y-4">

                        <div className="flex bg-gray-200 rounded-xl p-1 w-48 dark:bg-[#B7B7B7]">
                            <button
                                disabled={true}

                                type="button"
                                onClick={() => setSelectType("private")}
                                className={`flex-1 p-1 rounded-lg text-center ${
                                    selectType === "private" ? "bg-teal-500 text-white" : "text-gray-700"
                                }`}
                            >
                                Private
                            </button>

                            <button
                                disabled={true}
                                type="button"
                                onClick={() => setSelectType("group")}
                                className={`flex-1 p-1 rounded-lg text-center ${
                                    selectType === "group" ? "bg-teal-500 text-white" : "text-gray-700"
                                }`}
                            >
                                Group
                            </button>
                        </div>
                        <div>


                            {
                                selectType ===  "group" ? <div className="">
                                    <input
                                        type="text"
                                        value={groupName}
                                        onChange={(e) => setGroupName(e.target.value)}
                                        className="mb-2 p-2  w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:bg-[#B7B7B7] dark:placeholder-gray-700 "
                                        placeholder="Group name"
                                    />
                                </div> : null
                            }
                            <label className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">Select Users</label>
                            <div className="relative">
                                <Search className="w-4 h-4 absolute left-3 top-3 text-gray-400"/>
                                <input
                                    type="text"
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="mb-2 p-2 pl-10 w-full border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-blue-500 dark:placeholder-gray-700 dark:bg-[#B7B7B7]"
                                    placeholder="Search users..."
                                    disabled={loading || fetchingUsers}
                                />
                            </div>
                            {fetchingUsers ? (
                                <div className="flex justify-center py-2">
                                    <div
                                        className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-blue-600"></div>
                                </div>
                            ) : filteredUsers.length === 0 ? (
                                <p className="text-sm text-gray-500">No users found</p>
                            ) : (
                                <div className="max-h-40 overflow-y-auto border border-gray-200 rounded">
                                    {filteredUsers.map((user) => (
                                        <div key={user.id} className="flex items-center p-2 hover:bg-gray-100 dark:hover:bg-gray-700">
                                            <input
                                                type="checkbox"
                                                id={`user-${user.id}`}
                                                checked={selectedUserIds.includes(Number(user.id))}
                                                onChange={() => handleUserSelect(Number(user.id))}
                                                className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                                                disabled={true}
                                            />
                                            <label htmlFor={`user-${user.id}`} className="ml-2 text-sm text-gray-900 dark:text-gray-300">
                                                {user.name} ({user.role})
                                            </label>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        <div className="flex justify-end gap-2">
                            <button
                                type="button"
                                onClick={onClose}
                                className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue-500"
                                disabled={loading}
                            >
                                Cancel
                            </button>
                            <button
                                onClick={() => {
                                    void handleStartChat(groupName , currentConversation?.id || 0)
                                }}
                                className="px-4 py-2 text-sm text-white font-medium bg-teal-500 text-light rounded hover:opacity-80 focus:outline-none focus:ring-2 focus:ring-blue disabled:opacity-50"
                                disabled={loading}
                            >
                                {loading ? "Adding..." : "Update Group"}
                            </button>

                        </div>
                    </form>

                    {filteredUsers.length === 0 && searchTerm && (
                        <div className="text-center py-8 text-gray-500">
                            <div className="text-3xl mb-2">👤</div>
                            <p className="text-sm">No users found</p>
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
};