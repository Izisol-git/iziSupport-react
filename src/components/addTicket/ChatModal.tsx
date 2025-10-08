import React, { useRef, useEffect, useState } from "react";
import axios from "axios";
import { Paperclip, Send, Trash2 } from "lucide-react";
import { toast } from "react-toastify";
import type { Comment, Ticket } from "@/interface";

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
  const validImageExtensions = [".jpg", ".jpeg", ".png", ".gif"];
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
    const isValidExtension = validImageExtensions.some((ext) =>
      file.name.toLowerCase().endsWith(ext)
    );
    const isValidSize = file.size <= maxFileSize;
    if (!isValidExtension) {
      toast.error("Faqat JPG, JPEG, PNG yoki GIF fayllar qabul qilinadi");
      return false;
    }
    if (!isValidSize) {
      toast.error("Fayl hajmi 20MB dan kichik bo‘lishi kerak");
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
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, []);

  return (
    <div
      className="fixed inset-0 z-50 bg-black bg-opacity-50 flex items-center justify-center p-4"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-lg w-full max-w-md shadow-md p-6 flex flex-col max-h-[90vh]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">#{ticket.id} - Chat</h2>
          <button
            onClick={onClose}
            className="text-gray-600 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-purple-600 rounded p-1"
            aria-label="Modalni yopish"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>
        <div className="flex-1 overflow-y-auto space-y-3">
          {loading && (
            <div className="flex justify-center py-4">
              <div className="animate-spin h-5 w-5 border-2 border-t-purple-600 rounded-full"></div>
            </div>
          )}
          {comments.length === 0 && !loading && (
            <p className="text-center text-gray-400 text-sm">Izohlar yo‘q</p>
          )}
          {comments.map((comment) => {
            const isMe = comment.user_id === currentUserId;
            return (
              <div key={comment.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                <div
                  className={`max-w-[80%] p-3 rounded-lg border border-gray-200 ${
                    isMe ? "bg-purple-50 text-gray-900" : "bg-gray-50 text-gray-900"
                  }`}
                >
                  <div className="text-xs font-medium text-gray-600 mb-1">
                    {comment.user?.name || "Unknown User"}
                  </div>
                  <p className="text-sm">{comment.comment}</p>
                  {comment.file && (
                    <div className="mt-2">
                      {validImageExtensions.some((ext) => comment.file?.toLowerCase().endsWith(ext)) ? (
                        <img
                          src={`http://192.168.10.236:8080/storage/${comment.file}`}
                          alt="Comment image"
                          className="rounded w-full max-w-[150px] cursor-pointer"
                          onClick={() =>
                            comment.file && window.open(`http://192.168.10.236:8080/storage/${comment.file}`, "_blank")
                          }
                        />
                      ) : (
                        <a
                          href={`http://192.168.10.236:8080/storage/${comment.file}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-sm text-purple-600 hover:underline"
                        >
                          Faylni ko‘rish
                        </a>
                      )}
                    </div>
                  )}
                  <div className="mt-2 flex justify-between text-xs text-gray-600">
                    <span>{formatCommentTime(comment.created_at)}</span>
                    {isMe && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleDeleteComment(comment.id)}
                          className="focus:outline-none"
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
        <form
          className="mt-4 p-3 border-t border-gray-200 bg-white flex flex-row gap-2"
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
              className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-600 cursor-pointer focus:outline-none focus:ring-2 focus:ring-purple-600"
            >
              <Paperclip size={16} />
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
              <p className="text-xs text-gray-600">{newFile?.name || editingFile?.name}</p>
            )}
          </div>
          <div className="flex gap-2 flex-1">
            <input
              type="text"
              value={editingCommentId ? editingCommentText : newComment}
              onChange={(e) =>
                editingCommentId ? setEditingCommentText(e.target.value) : setNewComment(e.target.value)
              }
              placeholder={editingCommentId ? "Izohni tahrirlash..." : "Izoh yozing..."}
              className="flex-1 p-2 border rounded bg-white text-gray-900 border-gray-200 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-purple-600 hover:bg-purple-700 disabled:bg-purple-400 text-white p-2 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-purple-600"
              aria-label={editingCommentId ? "Tahrirni yuborish" : "Izoh yuborish"}
            >
              <Send size={16} />
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ChatModal;