import React, { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import { FaSpinner } from "react-icons/fa";

interface ModalProps {
  isOpen: boolean;
  title: string;
  description?: string;
  categoryId?: number;
  onClose: () => void;
  onConfirm: () => void;
  confirmText?: string;
  cancelText?: string;
}

const CategoryModal: React.FC<ModalProps> = ({
  isOpen,
  title,
  description,
  categoryId,
  onClose,
  onConfirm,
  confirmText = 'OK',
  cancelText = 'Bekor qilish',
}) => {
  const { token } = useAuth();
  const [loading, setLoading] = useState(false);

  const handleDelete = async () => {
    if (!token || !categoryId) {
      toast.error('Kategoriya ID topilmadi yoki token mavjud emas');
      return;
    }
    setLoading(true);

    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/categories/${categoryId}`, {
        method: 'DELETE',
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.ok) {
        toast.success('Kategoriya muvaffaqiyatli o‘chirildi!');
        onConfirm();
      } else {
        const err = await res.json();
        toast.error(err.message || 'O‘chirishda xatolik');
      }
    } catch (err) {
      toast.error('Serverda xatolik yuz berdi');
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'auto';
    }
    return () => {
      document.body.style.overflow = 'auto';
    };
  }, [isOpen]);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      const modalContent = document.getElementById('modal-content');
      if (modalContent && !modalContent.contains(event.target as Node)) {
        onClose();
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  if (!isOpen) return null;

  return (
    <div className='fixed inset-0 bg-black/40 z-40'
    onClick={onClose}
    >
      <div className="fixed inset-0 z-50 flex items-center justify-center   backdrop-blur-sm px-4">
        <div className="bg-white text-black rounded-[12px] p-6 w-full max-w-[90%] sm:max-w-[400px] shadow-lg transition-colors dark:bg-bgDarkTwo">
          <h2 className="text-lg sm:text-xl font-semibold mb-4 dark:text-gray-300">{title}</h2>
          {description && (
            <p className="mb-4 sm:mb-6 text-gray-600 text-sm sm:text-base dark:text-gray-300">{description}</p>
          )}
          <div className="flex justify-end gap-3 sm:gap-4">
            <button
              onClick={onClose}
              className="px-3 py-1 sm:px-4 sm:py-2 rounded-md bg-gray-200 text-black hover:bg-gray-300 transition text-sm sm:text-base"
            >
              {cancelText}
            </button>
            <button
              onClick={handleDelete}
              disabled={loading}
              className="px-3 py-1 sm:px-4 sm:py-2 rounded-md bg-rose-500 text-white hover:bg-rose-600 transition text-sm sm:text-base"
            >
              {loading ? <FaSpinner className="animate-spin w-4 h-4 sm:w-5 sm:h-5" /> : confirmText}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CategoryModal;