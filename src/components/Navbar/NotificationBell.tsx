import {useAuth} from '@/context/AuthContext'
import axios from 'axios'
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import {Bell} from 'lucide-react'
import {useEffect, useRef, useState, useCallback, useMemo} from 'react'
import {useNavigate} from 'react-router-dom'

// interface User {
//     id: number;
//     department_id: number;
//     name: string;
//     email: string;
//     email_verified_at: string | null;
//     role: string;
//     telegram: string;
//     phone: string;
//     created_at: string;
//     updated_at: string;
// }

export default function NotificationBell() {
    const {token, user , setDiscussion} = useAuth()
    // const [user, setUser] = useState<User | null>(null)
    const [unreadCount, setUnreadCount] = useState(0)
    const [animate, setAnimate] = useState(false)
    const echoRef = useRef<Echo<any> | null>(null)
    const navigate = useNavigate()
    // const [notifications, setNotifications] = useState<string[]>([]);
    // const pusherRef = useRef<Pusher | null>(null);
    // const [tasksIds, setTasksIds] = useState<number[]>([]);
    // const [teamIds, setTeamIds] = useState<number[]>([]);



    const api = useMemo(() => {
        return axios.create({
            baseURL: `${import.meta.env.VITE_API_URL}`,
            headers: {
                Authorization: token ? `Bearer ${token}` : '',
                Accept: 'application/json',
            },
        })
    }, [token])

    // const fetchUserData = useCallback(async () => {
    //     if (!token) return null
    //     try {
    //         const meRes = await api.get('/me')
    //         // setUser(meRes.data)
    //         // console.log(meRes)
    //         return meRes.data
    //     } catch (error) {
    //         console.error('Fetch user data error:', error)
    //         return null
    //     }
    // }, [token, api])

    const fetchInitialUnreadCount = useCallback(async () => {
        if (!token) return
        try {
            const res = await api.get('/notifications/unread-count')
            setUnreadCount(res.data.count.ticket || 0)
            setDiscussion((prev:any)=>({...prev, unread_count: res.data.count}))
            // console.log(res)
        } catch (error) {
            console.error('Initial unread count fetch error:', error)
        }
    }, [token, api])

    // const updateUnreadBadge = useCallback((newCount: number) => {
    //     setUnreadCount(typeof newCount === 'number' ? newCount : prev => prev + 1)
    //     setAnimate(true)
    //     setTimeout(() => setAnimate(false), 600)
    // }, [])

    useEffect(()=>{
        void  fetchInitialUnreadCount()
    },[])

    const markAsRead = async (id: number | string) => {
        try {
            await fetch(`${import.meta.env.VITE_API_URL}/notifications/${id}/read`, {
                method: 'POST',
                headers: {
                    Authorization: `Bearer ${token}`,
                    'Content-Type': 'application/json',
                },
            });
         } catch (error) {
            console.error('Error marking notification as read', error);
        }
    };


    useEffect(() => {
        if (!token || !user) return;

        window.Pusher = Pusher;
        window.Pusher.logToConsole = true;

        const echo = new Echo({
            broadcaster: "pusher",
            key: import.meta.env.VITE_PUSHER_APP_KEY,
            cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
            forceTLS: true,
            authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
            auth: { headers: { Authorization: `Bearer ${token}`, Accept: "application/json" } },
        });

        echo.private(`user.${user.id}.notifications`)
            .listen('.Illuminate\\Notifications\\Events\\BroadcastNotificationCreated', (e:any) => {
                console.log('tikket*************************' , e);
                // console.log('tikket*************************' , currentConversation);

                setUnreadCount(e.unread_count.ticket);
                setAnimate(true)
                if(e.type === "App\\Notifications\\DiscussionMessageNotification" &&
                    Number(e.task_id) !== Number(localStorage.getItem('task_id'))
                ) {
                    setDiscussion((prev)=>({
                        ...prev,
                        unread_count: {
                            ...prev.unread_count,
                            discussion: e?.unread_count?.discussion ?? prev.unread_count.discussion
                        }
                    }));

                }else if (
                    e.type === "App\\Notifications\\DiscussionMessageNotification" &&
                    Number(e.task_id) === Number(localStorage.getItem('task_id'))  &&
                    Number(e.team_id) === Number(localStorage.getItem('team_id') )
                ) {
                    void markAsRead(e.id)
                }
                if (e.type === "App\\Notifications\\MessageNotification" && Number(e.conversation_id) !== Number(localStorage.getItem('conversationId')) ) {
                    setDiscussion((prev: any) => ({
                        ...prev,
                        unread_count: {
                            ...prev.unread_count,
                            conversations: e?.unread_count?.conversations ?? prev.unread_count.conversations
                        }
                    }));
                }else if(e.type === "App\\Notifications\\MessageNotification" && Number(e.conversation_id) === Number(localStorage.getItem('conversationId')) ){
                    void markAsRead(e.id)
                }
            })
            .error((err: any) => console.error("❌ Echo xato:", err));
        echoRef.current = echo;
        return () => echo.disconnect();
    }, [token, user]);



    const handleNotificationClick = useCallback(() => {
        navigate('/notification')
    }, [navigate])

    return (
        <div
            className="relative group cursor-pointer"
            aria-label="Notifications"
            onClick={handleNotificationClick}
        >
            <Bell
                className="transition-transform group-hover:scale-110 group-hover:text-blue"
                size={28}
            />
            {unreadCount > 0 && (
                <span
                    className={`absolute -top-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-rose-600 text-xs font-bold text-white shadow-lg ring-2 ring-white ${
                        animate ? 'animate-bounce' : ''
                    }`}
                >
          {unreadCount > 99 ? '99+' : unreadCount}
        </span>
            )}
        </div>
    )
}
