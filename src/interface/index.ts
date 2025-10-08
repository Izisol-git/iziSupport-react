

export type Theme = 'light' | 'dark'

export interface ThemeContextProps {
  theme: Theme;
  toggleTheme: () => void;
}
export interface UserRole {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: string;
  telegram: string | null;
  department?: Department | null;
  phone?: string | null;
  created_at?: string;
  updated_at?: string;
  email_verified_at?: string | null;
  onEdit?: (user: User) => void;
  onDelete?: (user: User) => void;
}

export interface PaginatedUsers {
  current_page: number;
  data: User[];
  first_page_url: string;
  from: number | null;
  last_page: number;
  last_page_url: string;
  links?: { url: string | null; label: string; active: boolean }[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number | null;
  total: number;
}

export interface NotificationData {
  ticket_id?: number;
  message?: string;
  description?: string;
  priority?: string;
  user_name?: string;
  category?: string;
  department?: string;
  created_at?: string;
  user?: { id: number; name: string };
}

export type Status = "pending" | "done" | "canceled";

export interface Category {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

export interface Department {
  id: number;
  name: string;
}

export interface User {
  id: string;
  name: string;
  role: string;
}

export interface Ticket {
  id: number;
  user_id: number;
  category_id: number;
  department_id?: number;
  // priority: string;
  description: string;
  status: Status;
  response: string | null;
  file: string | null;
  created_at: string;
  updated_at: string;
  user?: User;
  category?: Category;
  department?: Department;
}

export interface Comment {
  id: number;
  user_id: number;
  ticket_id: number;
  comment?: string;
  file?: string | null;
  created_at: string;
  updated_at: string;
  user: User;
}

export interface Column {
  id: Status;
  title: string;
  tickets: Ticket[];
}

export interface TeamUser {
  id: number;
  name: string;
  role: string;
  pivot: {
    team_id: number;
    user_id: number;
    can_create_tasks: number;
    can_edit_tasks: number;
    can_delete_tasks: number;
    created_at: string;
    updated_at: string;
  };
}

export interface TeamProps {
  id: number;
  created_by: number;
  name: string;
  link: string;
  created_at: string;
  updated_at: string;
  users: TeamUser[];
}

export interface Task {
  id: number;
  team_id: number;
  created_by: number;
  name: string;
  description: string;
  start_date: string;
  end_date: string;
  completed: boolean;
  created_at: string;
  updated_at: string;
  team: { id: number; name: string };
  creator: { id: number; name: string };
}

export interface TeamResponse {
  teams: {
    current_page: number;
    data: TeamProps[];
    first_page_url: string;
    from: number;
    last_page: number;
    last_page_url: string;
    links: { url: string | null; label: string; active: boolean }[];
    next_page_url: string | null;
    path: string;
    per_page: number;
    prev_page_url: string | null;
    to: number;
    total: number;
  };
}

export interface TaskResponse {
  tasks: Task[];
}

export interface Discussion {
  id: number;
  text: string;
  user_id: number;
  user?: { name: string };
  team_id: number;
  task_id: number;
  created_at: string;
}


export interface NotificationData {
  ticket_id?: number;
  message?: string;
  description?: string;
  priority?: string;
  user_name?: string;
  category?: string;
  department?: string;
  created_at?: string;
  user?: { id: number; name: string };
  [key: string]: any;
}

export interface Notification {
  id: string;
  type?: string;
  notifiable_type?: string;
  notifiable_id?: number;
  data: NotificationData;
  read_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface PaginationLink {
  url: string | null;
  label: string;
  active: boolean;
}

export interface NotificationsResponse {
  current_page: number;
  data: Notification[];
  first_page_url: string;
  from: number;
  last_page: number;
  last_page_url: string;
  links: PaginationLink[];
  next_page_url: string | null;
  path: string;
  per_page: number;
  prev_page_url: string | null;
  to: number;
  total: number;
}

export interface TicketStats {
  pending: number;
  done: number;
  cancelled: number;
}

export interface WeeklyTicketStats {
  total: number;
  done: number;
  canceled: number;
}

export interface CategoryStat {
  category_id: number;
  category_name: string;
  ticket_count: number;
}

export interface PriorityStat {
  priority: string;
  ticket_count: number;
}

export interface TopUser {
  user_id: number;
  name: string;
  ticket_count: number;
}


export interface TicketStats {
  pending: number;
  done: number;
  cancelled: number;
}

export interface WeeklyTicketStats {
  total: number;
  done: number;
  canceled: number;
}

export interface FilteredStats {
  total: number;
  done: number;
  canceled: number;
  by_category: CategoryStat[];
  by_priority: PriorityStat[];
}

export interface CategoryStat {
  category_id: number;
  category_name: string;
  ticket_count: number;
}

export interface PriorityStat {
  priority: string;
  ticket_count: number;
}

export interface TopUser {
  user_id: number;
  name: string;
  ticket_count: number;
}



export interface UserChat {
  id: number;
  name: string;
  email: string;
  role: string;
  telegram: string;
  phone: string;
  department_id: number;
  created_at: string;
  updated_at: string;
  pivot?: {
    conversation_id: number;
    user_id: number;
  };
}

export interface Conversation {
  id: number;
  type: 'private' | 'group';
  created_at: string;
  updated_at: string;
  pivot?: {
    user_id: number;
    conversation_id: number;
  };
  users: User[];
  lastMessage?: Message;
  unread_count?: number;
}

export interface Message {
  id: number;
  conversation_id: number;
  user_id: number;
  message: string;
  message_type: 'text' | 'image' | 'file' | 'voice';
  is_read: boolean;
  created_at: string;
  updated_at: string;
  user?: User;
}

export interface ChatState {
  conversations: Conversation[];
  currentConversation?: Conversation;
  messages: Message[];
  loading: boolean;
  searchQuery: string;
}