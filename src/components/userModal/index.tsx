import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-toastify";
import { FaSpinner } from "react-icons/fa";

interface ModalProps {
  isOpen: boolean;
  title: string;
  description?: string;
  userId?: string;
  onClose: () => void;
  onConfirm: () => void;
  confirmText?: string;
  cancelText?: string;
}

const UserModal: React.FC<ModalProps> = ({
  isOpen,
  title,
  description,
  userId,
  onClose,
  onConfirm,
  confirmText = "OK",
  cancelText = "Bekor qilish",
}) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "auto";
    }
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [isOpen]);

  const handleDelete = async () => {
    if (!token || !userId) {
      toast.error("Foydalanuvchi ID topilmadi yoki token mavjud emas");
      return;
    }
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/users/${userId}`, {
        method: "DELETE",
        headers: {
          Accept: "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        toast.success("Foydalanuvchi muvaffaqiyatli o‘chirildi!");
        onConfirm();
      } else {
        const err = await res.json();
        toast.error(err.message || "O‘chirishda xatolik");
      }
    } catch (err) {
      toast.error("Serverda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4">
      <div className="bg-white dark:bg-dark2 text-black dark:text-white rounded-[16px] p-6 w-full max-w-[90%] sm:max-w-[400px] shadow-lg transition-colors dark:bg-bgDarkTwo">
        <h2 className="text-lg sm:text-xl font-semibold mb-4">{title}</h2>
        {description && (
          <p className="mb-6 text-gray-600 dark:text-gray-300 text-sm sm:text-base">{description}</p>
        )}
        <div className="flex justify-end gap-3">
          <button
            onClick={onClose}
            className="px-3 py-2 rounded-[8px] bg-gray-200 text-black hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition text-sm sm:text-base"
          >
            {cancelText}
          </button>
          <button
            onClick={handleDelete}
            disabled={loading}
            className="px-3 py-2 rounded-[8px] bg-rose-500 text-white hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700 transition text-sm sm:text-base flex items-center gap-2"
          >
            {loading ? <FaSpinner className="animate-spin h-5 w-5" /> : confirmText}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserModal;