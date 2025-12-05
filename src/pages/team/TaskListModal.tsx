import React, {useState, useEffect, useRef} from "react";
import axios from "axios";
import {toast} from "react-toastify";
import type {Task, TaskResponse, Discussion, TeamUser} from "@/interface";
import {Plus, Trash2, Edit, Clock, Send, MessageSquare} from "lucide-react";
import AddTaskModal from "./AddTaskModal";
import UpdateTaskModal from "./updateTaskModal";
import Echo from 'laravel-echo'
import Pusher from 'pusher-js'
import {useAuth, type UserNotifications} from '@/context/AuthContext'

interface TaskListModalProps {
    teamId: number,
    teamName: string,
    token: string,
    currentUser: { id: number; role?: string } | null,
    onClose: () => void,
    scrollBottom: () => void,
    selectedUsers?: TeamUser[] | null
    setShowDiscussionModal: (show: boolean) => void,
    showDiscussionModal: boolean
}

// interface Message {
//     id?: number
//     sender_id: number
//     receiver_id: number
//     text: string
//     created_at?: string
// }

interface DiscussionModalProps {
    task: Task;
    teamId: number;
    token: string;
    currentUser: { id: number; role?: string } | null;
    onClose: () => void;
    scrollBottom: () => void;
}

const DiscussionModal: React.FC<DiscussionModalProps> = ({
                                                             task,
                                                             teamId,
                                                             token,
                                                             currentUser,
                                                             onClose,
                                                             scrollBottom
                                                         }) => {
    const [discussions, setDiscussions] = useState<Discussion[]>([]);
    const [messageInput, setMessageInput] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetchingDiscussions, setFetchingDiscussions] = useState(true);
    const {user} = useAuth();
    const api = axios.create({
        baseURL: `${import.meta.env.VITE_API_URL}`,
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });

    console.log(task)

    // const scrollBottom = (scrollChatRef:React.MutableRefObject<HTMLDivElement | null>) => {
    //     const chat = scrollChatRef.current
    //     if (chat) {
    //         chat.scrollTop = chat.scrollHeight
    //         // console.log( '*********************************************************------------->>>>>>>>>>>' , chat.scrollHeight, ' ---> ' , chat.scrollTop);
    //     }
    //     console.log( '*********************************************************------------->>>>>>>>>>>' , scrollChatRef);
    // }

    // useEffect(() => {
    //     const chat = scrollChatRef.current
    //     scrollBottom(scrollChatRef)
    // }, []);


    const fetchDiscussions = async () => {
        setFetchingDiscussions(true);
        try {
            const res = await api.get(`/discussions/${task.id}?team_id=${teamId}`);
            setDiscussions(res?.data || []);
            console.log(res)
        } catch (error) {
            console.error("Error fetching discussions:", error);
            toast.error("Failed to load discussions");
        } finally {
            setFetchingDiscussions(false);
        }
    };

    useEffect(() => {
        void fetchDiscussions();
    }, [task.id, token]);

    const handleSendMessage = async () => {
        if (!messageInput.trim()) {
            toast.error("Message cannot be empty");
            return;
        }

        setLoading(true);
        try {
            await api.post(
                "/discussions",
                {
                    text: messageInput,
                    team_id: teamId,
                    task_id: task.id,
                },
                {
                    headers: {
                        "Content-Type": "application/json",
                    },
                }
            );
            setMessageInput("");
            // fetchDiscussions();
            // scrollBottom()
            toast.success("Message sent successfully!");
        } catch (err) {
            console.error("Error sending message:", err);
            toast.error("Failed to send message");
        } finally {
            setLoading(false);
        }
    };


    // const [messages, setMessages] = useState<Message[]>([])
    // const [newMessage, setNewMessage] = useState('')
    const echoRef = useRef<Echo<any> | null>(null)
    // const api = axios.create({
    //   baseURL: import.meta.env.VITE_API_URL,
    //   headers: {
    //     Authorization: `Bearer ${token}`,
    //     Accept: 'application/json',
    //   },
    // })


    // 📨 Yangi xabar yuborish
    // const sendMessage = async () => {
    //     if (!newMessage.trim()) return
    //     const res = await api.post('/messages', {
    //         receiver_id: user?.id,
    //         text: newMessage,
    //     })
    //     setMessages(prev => [...prev, res.data])
    //     setNewMessage('')
    // }

    // 🔔 Real-time xabar tinglash
    useEffect(() => {
        if (!token || !user?.id) return

        window.Pusher = Pusher
        window.Pusher.logToConsole = true;

        if (!echoRef.current) {
            echoRef.current = new Echo({
                broadcaster: 'pusher',
                key: import.meta.env.VITE_PUSHER_APP_KEY,
                cluster: import.meta.env.VITE_PUSHER_APP_CLUSTER,
                forceTLS: true,
                authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
                auth: {headers: {Authorization: `Bearer ${token}`, Accept: "application/json"}},
            })
        }

        const echo = echoRef.current
        const channel = echo.private(`task.${task.id}.discussion`)
        localStorage.setItem('task_id' , String(task.id))

        echo.join(`task.${task.id}.discussion`)
            .here((users:any) => {
                console.log("Hozir online:", users); // backend kim online ekanini qaytaradi
                // setOnlineUsers(users);
            })
            .joining((user:any) => {
                console.log("User online bo‘ldi:", user);
                // setOnlineUsers((prev) => [...prev, user]);
            })
            .leaving((user:any) => {
                console.log("User offline bo‘ldi:", user);
                // setOnlineUsers((prev) => prev.filter(u => u.id !== user.id));
            });

        channel.listen('.discussion.created', (data: any) => {
            console.log('📩 New discussion event:', data)

            if (task?.id === data.task_id)
            setDiscussions((prev) => [data, ...prev])
            // if (Number(data.task_id) === Number(task.id)) {
            //     const res = api.post(`/tasks/${data.task_id}/read-notifications`);
            // }
        })
        return () => {
            echo.leave(`private-task.${task.id}.discussion`)
            localStorage.setItem('task_id' , 'undefined')
        }
    }, [token, user?.id, task.id])

    useEffect(() => {
        scrollBottom()
    }, [discussions]);


    return (
        <div className="flex-1 flex flex-col bg-white relative dark:bg-bgDarkTwo">
            <div className="bg-white border-b border-gray-200 p-4 dark:bg-bgDarkTwo">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div
                            className="w-10 h-10 bg-gradient-to-tl from-red-200 to-blue-300 rounded-full flex items-center justify-center text-white text-sm font-medium">
                            {task.name.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-300">{task.name}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-300">Task Discussion</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1 dark:text-gray-300"
                        aria-label="Close discussion"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            </div>
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
                {fetchingDiscussions ? (
                    <div className="flex justify-center py-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue"></div>
                    </div>
                ) : discussions.length === 0 ? (
                    <p className="text-center text-gray-400 py-6 text-sm">No discussions yet</p>
                ) : (
                    discussions.slice().reverse().map((discussion) => (
                        <div
                            key={discussion.id}
                            className={`flex ${discussion.user_id === currentUser?.id ? "justify-end" : "justify-start"}`}
                        >
                            <div
                                className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg break-words whitespace-normal ${
                                    discussion.user_id === currentUser?.id ? "bg-teal-600 text-white" : "bg-gray-100 dark:bg-[#B7B7B7] text-gray-900"
                                }`}
                            >
                                <p className="text-sm">{discussion.text}</p>
                                <p className="text-xs opacity-75 mt-1">
                                    {discussion.user?.name || "Unknown"} • {new Date(discussion.created_at).toLocaleTimeString()}
                                </p>
                            </div>
                        </div>
                    ))
                )}
            </div>
            <div className="bg-white border-t sticky bottom-0 left-0  border-gray-200 p-4 dark:bg-bgDarkTwo">
                <div className="flex items-center space-x-3">
                    <input
                        type="text"
                        value={messageInput}
                        onChange={(e) => setMessageInput(e.target.value)}
                        placeholder="Enter your message"
                        className="flex-1 px-4 py-2 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue dark:bg-[#B7B7B7] dark:placeholder-gray-700"
                        disabled={loading}
                    />
                    <button
                        onClick={handleSendMessage}
                        className="p-2 bg-teal-600 text-white rounded-lg hover:bg-blue disabled:bg-blue"
                        disabled={loading}
                    >
                        <Send className="w-4 h-4"/>
                    </button>
                </div>
            </div>
        </div>
    );
};


interface TaskslistCountInterface {
    task_id: number;
    teamId: number;
}


const TasklistCount: React.FC<TaskslistCountInterface> = ({
                                                              task_id,
                                                              teamId,
                                                          }) => {
    const {discussion} = useAuth();

    const teamData = discussion?.unread_count?.discussion?.teams?.find(
        (obj) => Number(obj.team_id) === Number(teamId)
    );

    const tasksData = teamData?.tasks?.find(
        (obj) => Number(obj.task_id) === Number(task_id) // ✅ to‘g‘ri property nom
    );



    return (
        <>
            {tasksData && tasksData.count > 0 && (
                <div className="w-6 h-6 bg-teal-500 text-white rounded-full flex items-center justify-center ml-auto">
                    {tasksData.count}
                </div>
            )}
        </>
    );
};


export interface TaskCount {
    task_id: string;
    count: number;
}

export interface TeamUnread {
    team_id: string;
    count: number;
    tasks: TaskCount[];
}

export interface UnreadCount {
    discussion: {
        total: number;
        teams: TeamUnread[];
    };
    ticket: number;
    task: number;
    message: number;
}

export interface NotificationData {
    id: string;
    type: string; // masalan: "App\\Notifications\\DiscussionMessageNotification"
    description: string;
    message: string;
    text: string;
    created_at: string; // yoki Date
    discussion_id?: number;
    task_id?: number;
    team_id?: number;
    user: UserNotifications;
    unread_count: UnreadCount;
}


const TaskListModal: React.FC<TaskListModalProps> = ({
                                                         teamId,
                                                         teamName,
                                                         token,
                                                         currentUser,
                                                         onClose,
                                                         scrollBottom,
                                                         selectedUsers,
                                                         showDiscussionModal,
                                                         setShowDiscussionModal

                                                     }) => {
    const [tasks, setTasks] = useState<Task[]>([]);
    const [loading, setLoading] = useState(false);
    const [showAddTaskModal, setShowAddTaskModal] = useState(false);
    const [showUpdateTaskModal, setShowUpdateTaskModal] = useState(false);

    const [selectedTask, setSelectedTask] = useState<Task | null>(null);
    const [showDeleteModal, setShowDeleteModal] = useState(false);
    const [deleteTaskId, setDeleteTaskId] = useState<number | null>(null);
    const {user, setDiscussion} = useAuth()


    const api = axios.create({
        baseURL: `${import.meta.env.VITE_API_URL}`,
        headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
        },
    });

    const fetchTasks = async () => {
        setLoading(true);
        try {
            const res = await api.get<TaskResponse>(`/tasks?team_id=${teamId}`);
            setTasks(res.data.tasks);
            console.log(res.data);
        } catch (error) {
            console.error("Error fetching tasks:", error);
            toast.error("Failed to load tasks");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchTasks();
    }, [teamId, token]);

    const handleDeleteTask = async (taskId: number) => {
        setLoading(true);
        try {
            await api.delete(`/tasks/${taskId}`);
            setTasks(tasks.filter((task) => task.id !== taskId));
            toast.success("Task deleted successfully!");
        } catch (err) {
            console.error("Error deleting task:", err);
            toast.error("Failed to delete task");
        } finally {
            setLoading(false);
            setShowDeleteModal(false);
            setDeleteTaskId(null);
        }
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString("uz-UZ", {
            year: "numeric",
            month: "long",
            day: "numeric",
        });
    };

    const ReadTasksPost = async (taskId: number) => {
        setLoading(true);
        try {
            await api.post(`/tasks/${taskId}/read-notifications`);
            setDiscussion((prev) => {
                if (!prev) return prev;
                let removedCount = 0;
                const updatedTeams = prev.unread_count.discussion.teams.map((team: TeamUnread) => {
                    if (Number(team.team_id) !== teamId) return team;
                    // 🔹 O‘zgartirilgan task va uning eski count’ini topamiz
                    const updatedTasks = team.tasks.map((task: TaskCount) => {
                        if (Number(task.task_id) === taskId) {
                            removedCount = task.count; // eski countni saqlab olamiz
                            return {...task, count: 0}; // yangi task
                        }
                        return task;
                    });
                    // 🔹 team.count dan shu taskning eski countini ayrib tashlaymiz
                    return {
                        ...team,
                        tasks: updatedTasks,
                        count: team.count - removedCount,
                    };
                });
                return {
                    ...prev,
                    unread_count: {
                        ...prev.unread_count,
                        discussion: {
                            ...prev.unread_count.discussion,
                            teams: updatedTeams,
                            total: prev.unread_count.discussion.total - removedCount
                        },
                    },
                };
            });


        } catch (error) {
            console.error("Error fetching tasks:", error);
        } finally {
            setLoading(false);
        }
    };


    return (
        <div className="flex-1 flex flex-col bg-white dark:bg-bgDarkTwo">
            <div className="bg-white border-b border-gray-200 p-4 dark:bg-bgDarkTwo ">
                <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                        <div
                            className="w-10 h-10 bg-gradient-to-tl from-red-200 to-blue-300 rounded-full flex items-center justify-center text-white text-sm font-medium">
                            {teamName.charAt(0).toUpperCase()}
                        </div>
                        <div>
                            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-300">{teamName}</h2>
                            <p className="text-sm text-gray-500 dark:text-gray-300">Team Tasks</p>
                        </div>
                    </div>
                    <button
                        onClick={onClose}
                        className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1 dark:text-gray-300"
                        aria-label="Close modal"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                  d="M6 18L18 6M6 6l12 12"/>
                        </svg>
                    </button>
                </div>
            </div>
            {showDiscussionModal && selectedTask && (
                <DiscussionModal
                    task={selectedTask}
                    teamId={teamId}
                    token={token}
                    currentUser={currentUser}
                    onClose={() => setShowDiscussionModal(false)}
                    scrollBottom={scrollBottom}
                />
            )}
            {!showDiscussionModal && (
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                    {currentUser && (user?.role === "superadmin" || selectedUsers?.some(item => item.id === user?.id && item?.pivot.can_create_tasks === 1)) && (
                        <button
                            onClick={() => {
                                setShowAddTaskModal(true)

                            }}
                            className="flex items-center gap-2 px-4 py-2 text-sm font-medium bg-teal-500 text-white rounded hover:bg-teal-600 focus:outline-none focus:ring-2 focus:ring-blue mb-4"
                        >
                            <Plus size={16}/>
                            Create Task
                        </button>
                    )}
                    {showAddTaskModal && (
                        <AddTaskModal
                            teamId={teamId}
                            token={token}
                            onClose={() => setShowAddTaskModal(false)}
                            onTaskCreated={fetchTasks}
                        />
                    )}
                    {showUpdateTaskModal && selectedTask && (
                        <UpdateTaskModal
                            task={selectedTask}
                            token={token}
                            onClose={() => setShowUpdateTaskModal(false)}
                            onTaskUpdated={fetchTasks}
                            teamId={teamId}
                        />
                    )}
                    {showDeleteModal && deleteTaskId && (
                        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 !m-0">
                            <div className="bg-white rounded-lg p-6 max-w-sm w-full shadow-md dark:bg-bgDarkTwo">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-300">Delete Task</h3>
                                    <button
                                        onClick={() => setShowDeleteModal(false)}
                                        className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-blue rounded p-1 dark:text-gray-300"
                                        aria-label="Close modal"
                                    >
                                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                                  d="M6 18L18 6M6 6l12 12"/>
                                        </svg>
                                    </button>
                                </div>
                                <p className="text-gray-600 text-sm mb-4 dark:text-gray-300">
                                    Are you sure you want to delete task #{deleteTaskId}?
                                </p>
                                <div className="flex justify-end gap-2">
                                    <button
                                        onClick={() => setShowDeleteModal(false)}
                                        className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-blue"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        onClick={() => handleDeleteTask(deleteTaskId)}
                                        className="px-4 py-2 text-sm font-medium bg-rose-600 text-white rounded hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-rose-600"
                                    >
                                        Delete
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}
                    {loading && (
                        <div className="flex justify-center py-4">
                            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue"></div>
                        </div>
                    )}
                    {tasks.length === 0 && !loading && (
                        <p className="text-center text-gray-400 py-6 text-sm">No tasks available</p>
                    )}
                    {tasks.map((task) => (
                        <div
                            key={task.id}
                            className="bg-gray-100 p-3 rounded-lg dark:bg-[#b7b7b7]"
                        >
                            <div className="flex items-center justify-between mb-2">
                                <h3 className="font-semibold text-sm text-gray-900">{task.name}</h3>
                                <div className="flex gap-2">


                                    <TasklistCount  task_id={task.id}
                                                   key={task.id} teamId={teamId}/>
                                    <button
                                        onClick={() => {
                                            setSelectedTask(task);
                                            setShowDiscussionModal(true);
                                            ReadTasksPost(task.id)
                                            console.log(typeof task.id)
                                            localStorage.setItem('task_id' , String(task.id))

                                        }}
                                        className="p-1 rounded-md hover:bg-gray-200 text-blue"
                                        aria-label="View discussion"
                                    >
                                        <MessageSquare size={16}/>
                                    </button>
                                    {(user?.role === "superadmin" || selectedUsers?.some(item => item.id === user?.id && item?.pivot.can_edit_tasks === 1)) && (
                                        <button
                                            onClick={() => {
                                                setSelectedTask(task);
                                                setShowUpdateTaskModal(true);
                                            }}
                                            className="p-1 rounded-md hover:bg-gray-200 text-blue"
                                            aria-label="Edit task"
                                        >
                                            <Edit size={16}/>
                                        </button>
                                    )}
                                    {(user?.role === "superadmin" || selectedUsers?.some(item => item.id === user?.id && item?.pivot.can_delete_tasks === 1)) && (
                                        <button
                                            onClick={() => {
                                                setDeleteTaskId(task.id);
                                                setShowDeleteModal(true);
                                            }}
                                            className="p-1 rounded-md hover:bg-gray-200 text-rose-600"
                                            aria-label="Delete task"
                                        >
                                            <Trash2 size={16}/>
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="text-xs text-gray-600 space-y-1">
                                <p>{task.description}</p>
                                <div className="flex items-center gap-2">
                                    <Clock size={14}/>
                                    <span>
                    {formatDate(task.start_date)} - {formatDate(task.end_date)}
                  </span>
                                </div>
                                <p>Status: {task.completed ? "Completed" : "Not Completed"}</p>
                                <p>Created by: {task.creator.name}</p>
                                <p>Team: {task.team.name}</p>
                            </div>
                        </div>
                    ))}

                </div>
            )}
        </div>
    );
};

export default TaskListModal;