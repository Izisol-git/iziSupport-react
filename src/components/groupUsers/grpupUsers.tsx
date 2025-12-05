import React, {useEffect, useRef, useState} from 'react';
import { useChat } from '@/context/chatContext';
import {SquarePen, Trash2} from "lucide-react";
import type {Conversation, ConversationUser, User} from "@/interface";
import {useAuth} from "@/context/AuthContext.tsx";
import api from "@/lib/api.ts";
import Loader from "@/components/loader";

interface NewChatModalProps {
    onClose: () => void;
    showModal: () => void;
    showAddUserModal: () => void;
    currentUser: (user: ConversationUser) => void;
}



export const GroupUsers: React.FC<NewChatModalProps> = ({onClose , showModal , currentUser ,showAddUserModal}) => {
    const {state } = useChat();
    const {currentConversation} = state;
    const {user , token}  = useAuth()
    const [fetchData, setFetchData] = useState<Conversation>();
    const [userData, setUserData] = useState<ConversationUser[]>();
    const [loading, setLoading] = useState(false);
    const wrapperRef = useRef<HTMLDivElement>(null);

    // tashqariga bosilganda modalni yopish
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                onClose(); // tashqariga bosildi → modal yopiladi
            }
        };

        document.addEventListener("mousedown", handleClickOutside);

        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, [onClose]);

    // console.log(currentConversation)

    const fetchUser = async (id: number) => {
        if (!token) return;
        try {
            const res = await api.get(`/conversations/${id}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            console.log(res.data);
            setFetchData(res.data);
            setUserData(res.data.users);
            setLoading(false);
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    }
    const deleteItem = async (id: number , user_ids:number) => {
        if (!token) return;
        try {
            const res = await api.post(`/conversations/${id}/remove-users`, {user_ids:[user_ids]} , {
                headers: {
                    Authorization: `Bearer ${token}`,
                }
            });
            console.log(res.data);
            setLoading(false);
            onClose()
        } catch (error) {
            console.log(error);
            setLoading(false);
        }
    }


    const canUser = userData?.find((obj:ConversationUser)=> obj.id === user?.id)

    console.log(canUser)


    useEffect(() => {
        if (currentConversation?.id){
            setLoading(true);
            void fetchUser(currentConversation?.id)
        }
    }, [token , currentConversation]);



    return (
        <div className="flex items-center justify-center z-50   transition-opacity    ">
            <div ref={wrapperRef}  className="bg-white rounded-lg w-max max-h-72 overflow-y-auto  scrollbar-hide dark:bg-[#B7B7B7] ">
                {
                    loading ? <div className="p-2">Loading....</div> : <div className="p-2">
                        {
                            fetchData?.users?.map((item, index) => (
                                <div key={item.id + "_" + index} className="  sm:py-2 sm:px-4  ">
                                    <div className="flex items-center gap-2  cursor-pointer">
                                        <div
                                            className="w-8 h-8 p-3 rounded-full bg-gradient-to-tl from-red-200 to-blue-300 flex items-center justify-center">
                                            {item?.name?.split(" ", 2).map((value) => (
                                                <span className="text-gray-600  font-medium">{value[0]}</span>)) ?? "?"}
                                        </div>
                                        <div className={'flex items-center justify-between w-full gap-4  '}>
                                            <div className="font-medium text-gray-900 text-sm">{item?.name}</div>
                                            {/*{*/}
                                            {/*    (fetchData?.creator?.id === user?.id || "") ?*/}


                                                    <div className={'flex items-center gap-1'}>

                                                        {
                                                            fetchData?.creator?.id === user?.id &&
                                                            <div onClick={() => {
                                                                showModal()
                                                                currentUser(item)
                                                                onClose()
                                                            }}
                                                                 className="font-medium text-gray-900 text-sm flex items-center gap-3 p-2 hover:bg-gray-300 rounded-lg">
                                                                <SquarePen size={16}/>
                                                            </div>
                                                        }


                                                        {(canUser?.pivot?.can_remove_user === 1 || fetchData?.creator?.id === user?.id) &&
                                                            <div onClick={() => {
                                                                void deleteItem(fetchData?.id, item?.id)
                                                                currentUser(item)

                                                            }}
                                                                 className="font-medium text-gray-900 text-sm flex items-center gap-3 p-2 hover:bg-gray-300 rounded-lg">
                                                                <Trash2 size={16}/>
                                                            </div>
                                                        }


                                                    </div>
                                            {/*        : null*/}
                                            {/*}*/}

                                        </div>

                                    </div>

                                </div>
                            ))
                        }

                        {(canUser?.pivot?.can_add_user === 1 || fetchData?.creator?.id === user?.id) &&
                            <div className={'w-full '}>
                                <button
                                    onClick={() => {
                                        void showAddUserModal()
                                        onClose()
                                    }}
                                    className={"py-1 px-2 text-sm rounded-lg w-full text-white  bg-teal-500 hover:bg-teal-600 transition-colors text-center "}>
                                    Add user
                                </button>
                            </div>
                        }


                    </div>
                }
            </div>
        </div>
    );
};