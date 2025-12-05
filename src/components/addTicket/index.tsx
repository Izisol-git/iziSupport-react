import React, { useRef, useEffect, useState } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { Paperclip, Send, Trash2 } from "lucide-react";
import {useTheme} from "@/context/ThemeContext.tsx";

export interface User {
    id: number;
    name: string;
}

export interface Ticket {
    id: number;
    user_id: number;
    category_id: number;
    department?: { id: number; name: string };
    // priority: string;
    description: string;
    status: "pending" | "in_process" | "done" | "canceled";
    response: string | null;
    file: string | null;
    created_at: string;
    updated_at: string;
    user: User;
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

interface ChatModalProps {
    ticket: Ticket;
    onClose: () => void;
    onStatusSubmit: (response: string, file: File | null) => void;
    currentUserId: number;
    token: string;
}

const ChatModal: React.FC<ChatModalProps> = ({ ticket, onClose, currentUserId, token }) => {
    const [comments, setComments] = useState<Comment[]>([]);
    const [newComment, setNewComment] = useState("");
    const [newFile, setNewFile] = useState<File | null>(null);
    const [editingCommentId, setEditingCommentId] = useState<number | null>(null);
    const [editingCommentText, setEditingCommentText] = useState("");
    const [editingFile, setEditingFile] = useState<File | null>(null);
    const [loading, setLoading] = useState(false);
    const fileInputRef = useRef<HTMLInputElement>(null);
    const {theme} = useTheme();

    const validImageExtensions = ['.jpg', '.jpeg', '.png', '.gif'];
    const maxFileSize = 20 * 1024 * 1024;

    useEffect(() => {
        const fetchComments = async () => {
            setLoading(true);
            try {
                const res = await axios.get<{ comments: Comment[] }>(
                    `${import.meta.env.VITE_API_URL}/comments?ticket_id=${ticket.id}`,
                    {
                        headers: {
                            Authorization: `Bearer ${token}`,
                            Accept: "application/json",
                        },
                    }
                );
                setComments(res.data.comments);
            } catch (err) {
                console.error("Izohlarni olishda xatolik:", err);
                toast.error("Izohlarni olishda xato yuz berdi");
            } finally {
                setLoading(false);
            }
        };
        fetchComments();
    }, [ticket.id, token]);

    const validateFile = (file: File | null): boolean => {
        if (!file) return true;
        const isValidExtension = validImageExtensions.some(ext => file.name.toLowerCase().endsWith(ext));
        const isValidSize = file.size <= maxFileSize;
        if (!isValidExtension) {
            toast.error("Faqat JPG, JPEG, PNG yoki GIF fayllar qabul qilinadi");
            return false;
        }
        if (!isValidSize) {
            toast.error("Fayl hajmi 5MB dan kichik bo‘lishi kerak");
            return false;
        }
        return true;
    };

    const handlePostComment = async () => {
        if (!newComment.trim()) {
            toast.error("Izoh matni bo‘sh bo‘lmasligi kerak");
            return;
        }
        if (!validateFile(newFile)) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("ticket_id", ticket.id.toString());
            formData.append("comment", newComment);
            if (newFile) formData.append("file", newFile);

            const res = await axios.post(`${import.meta.env.VITE_API_URL}/comments`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "multipart/form-data",
                },
            });
            setComments([...comments, res.data.comment]);
            setNewComment("");
            setNewFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
            toast.success("Izoh muvaffaqiyatli qo‘shildi!");
        } catch (err) {
            console.error("Izoh qo‘shishda xatolik:", err);
            toast.error("Izoh qo‘shishda xato yuz berdi");
        } finally {
            setLoading(false);
        }
    };

    const handleEditComment = async (commentId: number) => {
        if (!editingCommentText.trim()) {
            toast.error("Izoh matni bo‘sh bo‘lmasligi kerak");
            return;
        }
        if (!validateFile(editingFile)) return;
        setLoading(true);
        try {
            const formData = new FormData();
            formData.append("comment", editingCommentText);
            if (editingFile) formData.append("file", editingFile);

            const res = await axios.put(`${import.meta.env.VITE_API_URL}/comments/${commentId}`, formData, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                    "Content-Type": "multipart/form-data",
                },
            });
            setComments(comments.map((c) => (c.id === commentId ? res.data.comment : c)));
            setEditingCommentId(null);
            setEditingCommentText("");
            setEditingFile(null);
            if (fileInputRef.current) fileInputRef.current.value = "";
            toast.success("Izoh muvaffaqiyatli tahrirlandi!");
        } catch (err) {
            console.error("Izoh tahrirlashda xatolik:", err);
            toast.error("Izoh tahrirlashda xato yuz berdi");
        } finally {
            setLoading(false);
        }
    };

    const handleDeleteComment = async (commentId: number) => {
        setLoading(true);
        try {
            await axios.delete(`${import.meta.env.VITE_API_URL}/comments/${commentId}`, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: "application/json",
                },
            });
            setComments(comments.filter((c) => c.id !== commentId));
            toast.success("Izoh muvaffaqiyatli o‘chirildi!");
        } catch (err) {
            console.error("Izoh o‘chirishda xatolik:", err);
            toast.error("Izoh o‘chirishda xato yuz berdi");
        } finally {
            setLoading(false);
        }
    };

    const formatCommentTime = (dateString: string) => {
        return new Date(dateString).toLocaleTimeString("uz-UZ", {
            hour: "2-digit",
            minute: "2-digit",
        });
    };

    useEffect(() => {
        document.documentElement.style.overflow = 'hidden';
        // document.body.style.overflow = 'hidden';
        // console.log(document)
        // console.log(document.body)
        // console.log(document.documentElement)

        return () => {
            document.documentElement.style.overflow = 'auto';
            // document.body.style.overflow = 'auto';
        };
    }, []);


    return (
        <div
            className="fixed inset-0 z-50 min-h-[60vh] bg-black/50 backdrop-blur-sm flex items-center justify-center "
            onClick={onClose}
        >
            <div
                className="bg-white dark:bg-bgDarkTwo rounded-lg w-full max-w-md h-[90vh] flex flex-col shadow-md overflow-hidden  "
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between px-4 py-3 border-b border-gray3 dark:border-gray4">
                    <h2 className="text-lg font-semibold text-black dark:text-light dark:text-gray-300">
                        #{ticket.id} - Chat
                    </h2>
                    <button
                        onClick={onClose}
                        className="text-gray4 hover:text-black dark:hover:text-light focus:outline-none focus:ring-2 focus:ring-blue dark:text-white"
                        aria-label="Modalni yopish"
                    >
                        <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                    </button>
                </div>

                <div className="flex-1 overflow-y-auto px-4 py-3  space-y-2 scrollbar-thin scrollbar-thumb-gray3 dark:scrollbar-thumb-gray4">
                    {loading && (
                        <div className="flex justify-center py-4">
                            <div className="animate-spin h-5 w-5 border-2 border-t-blue rounded-full"></div>
                        </div>
                    )}
                    {comments.length === 0 && !loading && (
                        <p className="text-center text-gray4 dark:text-gray4 text-sm dark:text-gray-300">Izohlar yo‘q</p>
                    )}
                    {comments.map((comment) => {
                        const isMe = comment.user_id === currentUserId;
                        return (
                            <div key={comment.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                                <div
                                    className={`max-w-[80%] px-3 py-2 rounded-lg border border-gray3 dark:border-gray4 ${isMe
                                            ? " bg-teal-500  text-white dark:bg-gray-300 dark:text-black"
                                            : " bg-teal-500  text-white dark:bg-gray-300 dark:text-black"
                                        }`}
                                >
                                    <div className="text-xs font-medium text-gray4 dark:text-gray4 mb-1">
                                        {comment.user.name}
                                    </div>
                                    <p className="text-sm">{comment.comment}</p>
                                    {comment.file && (
                                        <div className="mt-1">
                                            {validImageExtensions.some((ext) =>
                                                comment.file?.toLowerCase().endsWith(ext)
                                            ) ? (
                                                <img
                                                    src={`http://192.168.10.236:8080/storage/${comment.file}`}
                                                    alt="Comment image"
                                                    className="rounded w-full max-w-[150px] cursor-pointer"
                                                    onClick={() =>
                                                        comment.file &&
                                                        window.open(
                                                            `http://192.168.10.236:8080/storage/${comment.file}`,
                                                            "_blank"
                                                        )
                                                    }
                                                />
                                            ) : (
                                                <a
                                                    href={`http://192.168.10.236:8080/storage/${comment.file}`}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-xs text-blue hover:underline"
                                                >
                                                    Faylni ko‘rish
                                                </a>
                                            )}
                                        </div>
                                    )}
                                    <div className="mt-1 flex justify-between text-xs text-gray4 dark:text-gray4">
                                        <span>{formatCommentTime(comment.created_at)}</span>
                                        {isMe && (
                                            <div className="flex gap-2">
                                                <button
                                                    onClick={() => handleDeleteComment(comment.id)}
                                                    className="hover:text-red/70 focus:outline-none"
                                                    aria-label="Izohni o‘chirish"
                                                >
                                                    <Trash2 size={12} />
                                                </button>
                                            </div>
                                        )}
                                    </div>



                                </div>
                            </div>
                        );
                    })}
                </div>

                {/* Form */}
                <form
                    className="p-3 border-t border-gray3 dark:border-gray4 bg-gray1 dark:bg-dark1 flex flex-row gap-2"
                    onSubmit={(e) => {
                        e.preventDefault();
                        if (editingCommentId) {
                            handleEditComment(editingCommentId);
                        } else {
                            handlePostComment();
                        }
                    }}
                >
                    <div className="flex items-center gap-2">
                        <label
                            htmlFor="file-upload"
                            className="flex items-center gap-1 px-3 py-3 bg-gray2 dark:bg-dark2 text-black dark:text-light rounded-lg cursor-pointer hover:bg-gray1 dark:hover:bg-dark1 focus:outline-none focus:ring-2 focus:ring-blue"
                        >
                            <Paperclip size={18} color={`${theme === 'light' ? 'black' : 'white'}`} />
                        </label>
                        <input
                            id="file-upload"
                            type="file"
                            ref={fileInputRef}
                            accept="image/jpeg,image/png,image/gif"
                            onChange={(e) => {
                                const file = e.target.files?.[0] || null;
                                if (editingCommentId) setEditingFile(file);
                                else setNewFile(file);
                            }}
                            className="hidden"
                        />
                        {(newFile || editingFile) && (
                            <p className="text-xs text-gray4 dark:text-gray4">
                                {newFile?.name || editingFile?.name}
                            </p>
                        )}
                    </div>
                    <div className="flex gap-2 flex-1">
                        <input
                            type="text"
                            value={editingCommentId ? editingCommentText : newComment}
                            onChange={(e) =>
                                editingCommentId
                                    ? setEditingCommentText(e.target.value)
                                    : setNewComment(e.target.value)
                            }
                            placeholder={editingCommentId ? "Izohni tahrirlash..." : "Izoh yozing..."}
                            className="flex-1 px-3 py-1.5 rounded-lg bg-gray2 dark:bg-dark2 text-black dark:text-light border border-gray3 dark:border-gray4 focus:outline-none focus:ring-2 focus:ring-blue"
                        />
                        <button
                            type="submit"
                            disabled={loading}
                            className="bg-blue hover:bg-blue/80 disabled:bg-blue/50 text-light px-3 py-1.5 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-blue"
                            aria-label={editingCommentId ? "Tahrirni yuborish" : "Izoh yuborish"}
                        >
                            <Send size={16} color={`${theme === 'light' ? 'black' : 'white'}`} />
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default ChatModal;