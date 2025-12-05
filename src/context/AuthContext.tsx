import {
    createContext,
    useContext,
    useEffect,
    useState,
    type ReactNode,
} from 'react';

interface User {
    id: number;
    department_id: number;
    name: string;
    email: string;
    email_verified_at: string | null;
    role: string;
    telegram: string;
    phone: string;
    created_at: string;
    updated_at: string;
}


export interface UserNotifications {
    id: number;
    name: string;
}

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
    conversations: ConversationsBlock;
}

export interface ConversationItem {
    conversation_id: number;
    count: number;
}

export interface ConversationsBlock {
    conversations: ConversationItem[]; // array of conversation objects
    total: number;                     // total unread count (masalan)
}

// export interface Conversations {
//     conversations: ConversationsBlock;
// }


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


export interface MessageStatsResponse {
    message: MessageStats;
}

export interface MessageStats {
    total: number;
    conversations: MessageConversationStat[];
}

export interface MessageConversationStat {
    conversation_id: number;
    count: number;
}







interface AuthContextType {
    user: User | null;
    token: string | null;
    login: (token: string, user: User) => void;
    logout: () => Promise<void>;
    isAuthenticated: boolean;
    loading: boolean;
    id?: number | null;
    discussion: NotificationData;
    setDiscussion: (discussion: (prev: any) => any) => void;
    // chatUnreadCount: MessageStatsResponse;
    // setChatUnreadCount: (discussion: MessageStatsResponse) => void;

}

const AuthContext = createContext<AuthContextType | undefined>(undefined);
export const AuthProvider = ({children}: { children: ReactNode }) => {
    const [user, setUser] = useState<User | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [loading, setLoading] = useState<boolean>(true);
    const [id, setId] = useState<number | null>(null);
    const [discussion, setDiscussion] = useState<NotificationData>({
        id: "",
        type: "",
        description: "",
        message: "",
        text: "",
        created_at: "",
        discussion_id: 0,
        task_id: 0,
        team_id: 0,
        user: { id: 0, name: "" },
        unread_count: {
            discussion: {
                total: 0,
                teams: [],
            },
            conversations: {
                total: 0,
                conversations: [],
            },
            ticket: 0,
            task: 0,
        },
    });



    useEffect(() => {
        const storedToken = localStorage.getItem('token');
        const storedUser = localStorage.getItem('user');
        if (storedToken && storedUser) {
            setToken(storedToken);
            setUser(JSON.parse(storedUser));
            // console.log(storedUser)
        }
        setLoading(false);
    }, []);

    const login = (newToken: string, newUser: User) => {
        localStorage.setItem('token', newToken);
        localStorage.setItem('user', JSON.stringify(newUser));
        setToken(newToken);
        setUser(newUser);
        setId(Number(newUser.id))
        console.log(newUser)
    };

    const logout = async () => {
        setLoading(true);
        try {
            const response = await fetch(`${import.meta.env.VITE_API_URL}/logout`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            });
            if (!response.ok) {
                throw new Error('Logout failed');
            }
            const theme = localStorage.getItem('theme')
            localStorage.clear();
            localStorage.setItem('theme', theme || '');

        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            setToken(null);
            setUser(null);
            setLoading(false);
        }
    };
    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                login,
                logout,
                isAuthenticated: !!token,
                loading,
                id,
                discussion,
                setDiscussion,
                // chatUnreadCount,
                // setChatUnreadCount,
            }}
        >
            {children}
        </AuthContext.Provider>
    );
};

export const useAuth = () => {
    const context = useContext(AuthContext);
    if (!context) {
        throw new Error('useAuth must be used within an AuthProvider');
    }
    return context;
};
