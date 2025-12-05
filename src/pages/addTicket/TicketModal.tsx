import React, {useEffect, useState} from 'react';
import {createPortal} from 'react-dom'; // ← To'g'ri import React 18 uchun
import axios from 'axios';
import {useAuth} from '@/context/AuthContext';
import {toast} from 'react-toastify';

interface Props {
    isOpen: boolean;
    onClose: () => void;
    categories: { id: number; name: string }[];
    departments: { id: number; name: string, created_at: string, updated_at: string }[];
    onSuccess: () => void;
}

const AddTicketModal: React.FC<Props> = ({
                                             isOpen,
                                             onClose,
                                             departments,
                                             onSuccess,
                                             categories
                                         }) => {
    const {token, logout} = useAuth();
    const [formData, setFormData] = useState({
        department_id: '',
        category_id: '',
        description: '',
    });
    const [errors, setErrors] = useState<Partial<Record<keyof typeof formData, string>>>({});
    const [isLoading, setIsLoading] = useState(false);
    const [apiError, setApiError] = useState<string | null>(null);

    const validateForm = () => {
        const newErrors: Partial<Record<keyof typeof formData, string>> = {};
        if (!formData.department_id) newErrors.department_id = 'Department tanlash shart';
        if (!formData.category_id) newErrors.category_id = 'Category tanlash shart';
        if (!formData.description.trim()) newErrors.description = 'Tavsif kiritish shart';
        setErrors(newErrors);
        return Object.keys(newErrors).length === 0;
    };

    const handleChange = (
        e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
    ) => {
        const {name, value} = e.target;
        console.log(name, value)
        setFormData(prev => ({...prev, [name]: value}));
        setErrors(prev => ({...prev, [name]: ''}));
        setApiError(null);
    };

    const handleSubmit = async (e?: React.FormEvent) => {
        if (e) e.preventDefault();

        if (!validateForm()) return;
        setIsLoading(true);
        setApiError(null);

        try {
            const res = await axios.post(
                `${import.meta.env.VITE_API_URL}/tickets`,
                formData,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                        Accept: 'application/json',
                        'Content-Type': 'application/json',
                    },
                }
            );

            // Formni tozalash
            setFormData({
                department_id: '',
                category_id: '',
                description: '',
            });

            onSuccess();
            onClose();

            // Status kodlariga qarab toast xabarlari
            switch (res.status) {
                case 200:
                case 201:
                    toast.success("Ticket muvaffaqiyatli qo'shildi!");
                    break;
                case 202:
                    toast.info('Ticket qabul qilindi, lekin qo\'shimcha tekshiruv talab qilinadi.');
                    break;
                case 204:
                    toast.warning('Ticket qabul qilindi, lekin hech qanday kontent qaytarilmadi.');
                    break;
                case 304:
                    toast.info('Ticket yaratishda o\'zgartirishlar saqlanmadi (304 Not Modified).');
                    break;
                case 301:
                case 302:
                    toast.info('Ticket yaratishda yo\'naltirish yuz berdi.');
                    break;
                case 400:
                case 401:
                case 403:
                case 404:
                case 409:
                    toast.error(
                        res.data?.message ||
                        `Ticket yaratishda mijoz xatosi yuz berdi (HTTP ${res.status}).`
                    );
                    if (res.status === 401) {
                        logout();
                    }
                    break;
                case 500:
                case 502:
                case 503:
                case 504:
                    toast.error('Serverda ticket yaratishda xatolik yuz berdi.');
                    break;
                default:
                    toast.success('Ticket muvaffaqiyatli qayta ishlandi!');
            }
        } catch (error: any) {
            console.error('Ticket creation error:', error);

            let errorMessage = 'Ticket yaratishda xatolik yuz berdi';

            if (error.response) {
                const {status, data} = error.response;

                switch (status) {
                    case 400:
                        errorMessage = data?.message || 'Noto\'g\'ri ma\'lumotlar kiritildi';
                        break;
                    case 401:
                        errorMessage = 'Avtorizatsiya xatosi. Qayta tizimga kiring.';
                        logout();
                        break;
                    case 403:
                        errorMessage = 'Sizda bu amalni bajarish uchun ruxsat yo\'q';
                        break;
                    case 404:
                        errorMessage = 'Server endpoint topilmadi';
                        break;
                    case 409:
                        errorMessage = 'Ticket allaqachon mavjud';
                        break;
                    case 422:
                        errorMessage = data?.message || 'Ma\'lumotlar validatsiyadan o\'tmadi';
                        break;
                    case 500:
                        errorMessage = 'Server ichki xatosi';
                        break;
                    case 503:
                        errorMessage = 'Server hozirda mavjud emas';
                        break;
                    default:
                        errorMessage = data?.message || `Server xatosi (HTTP ${status})`;
                }

                toast.error(errorMessage);
            } else if (error.request) {
                errorMessage = 'Serverga ulanib bo\'lmadi. Internet aloqangizni tekshiring.';
                toast.error(errorMessage);
            } else {
                errorMessage = error.message || 'Noma\'lum xato yuz berdi';
                toast.error(errorMessage);
            }

            setApiError(errorMessage);
        } finally {
            setIsLoading(false);
        }
    };

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
        if (e.key === 'Escape') {
            onClose();
        }
    };

    // Modal ochilganda formni tozalash
    React.useEffect(() => {
        if (isOpen) {
            setFormData({
                category_id: '',
                department_id: '',
                description: '',
            });
            setErrors({});
            setApiError(null);
        }
    }, [isOpen]);

    useEffect(() => {
        if (isOpen) {
            document.documentElement.style.overflow = 'hidden';
        } else {
            document.documentElement.style.overflow = 'auto';
        }

        return () => {
            document.documentElement.style.overflow = 'auto';
        };
    }, [isOpen]);




    if (!isOpen) return null;

    return createPortal(
        <div
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black bg-opacity-50 backdrop-blur-sm"
            onClick={handleBackdropClick}
            onKeyDown={handleKeyDown}
            role="dialog"
            aria-modal="true"
            aria-labelledby="ticket-modal-title"
        >
            <div
                className="bg-white rounded-xl w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto transform transition-all dark:bg-bgDarkTwo">
                {/* Header */}
                <div className="px-4 sm:px-6 py-4 border-b border-gray-200">
                    <div className="flex items-center justify-between">
                        <h3
                            id="ticket-modal-title"
                            className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-300"
                        >
                            Yangi Ticket Qo'shish
                        </h3>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="text-gray-400 hover:text-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 focus:ring-offset-2 rounded-lg p-2 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                            aria-label="Modalni yopish"
                        >
                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    strokeWidth={2}
                                    d="M6 18L18 6M6 6l12 12"
                                />
                            </svg>
                        </button>
                    </div>
                </div>

                {/* Content */}
                <div className="p-4 sm:p-6 space-y-5">
                    {/* API Error */}
                    {apiError && (
                        <div
                            className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-rose-800 text-sm animate-fade-in">
                            <div className="flex items-start gap-2">
                                <svg className="w-5 h-5 text-rose-500 mt-0.5 flex-shrink-0" fill="none"
                                     stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                          d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.034 16c-.77 1.333.192 3 1.732 3z"/>
                                </svg>
                                <span className="text-sm">{apiError}</span>
                            </div>
                        </div>
                    )}

                    {/* Form */}
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {/* Category */}
                        <div>
                            <label htmlFor="category_id" className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                                Category *
                            </label>
                            <select
                                id="category_id"
                                name="category_id"
                                value={formData.category_id}
                                onChange={handleChange}
                                disabled={isLoading}
                                className={`
                                    w-full p-3 border rounded-lg bg-white text-gray-900 
                                    focus:outline-none focus:ring-2 focus:ring-purple-500 
                                    focus:border-transparent transition-all text-sm
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    ${errors.category_id
                                    ? 'border-rose-300 bg-rose-50 focus:ring-rose-500'
                                    : 'border-gray-300 hover:border-gray-400'
                                }
                                `}
                            >
                                <option value="">Category tanlang</option>
                                {categories.map((cat) => (
                                    <option key={cat.id} value={cat.id.toString()}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.category_id && (
                                <p className="mt-1 text-sm text-rose-600 animate-pulse">
                                    {errors.category_id}
                                </p>
                            )}
                        </div>

                        {/* Departments */}
                        <div>
                            <label htmlFor="department_id" className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                                Departments *
                            </label>
                            <select
                                id="department_id"
                                name="department_id"
                                value={formData.department_id}
                                onChange={handleChange}
                                disabled={isLoading}
                                className={`
                                    w-full p-3 border rounded-lg bg-white text-gray-900 
                                    focus:outline-none focus:ring-2 focus:ring-purple-500 
                                    focus:border-transparent transition-all text-sm
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    ${errors.department_id
                                    ? 'border-rose-300 bg-rose-50 focus:ring-rose-500'
                                    : 'border-gray-300 hover:border-gray-400'
                                }
                                `}
                            >
                                <option value="">Department tanlang</option>
                                {departments.map((cat) => (
                                    <option key={cat.id} value={cat.id.toString()}>
                                        {cat.name}
                                    </option>
                                ))}
                            </select>
                            {errors.department_id && (
                                <p className="mt-1 text-sm text-rose-600 animate-pulse">
                                    {errors.department_id}
                                </p>
                            )}
                        </div>

                        {/* Description */}
                        <div>
                            <label htmlFor="description" className="block text-sm font-medium text-gray-700 mb-2 dark:text-gray-300">
                                Tavsif *
                            </label>
                            <textarea
                                id="description"
                                name="description"
                                value={formData.description}
                                onChange={handleChange}
                                rows={4}
                                placeholder="Muammoni batafsil yozing..."
                                disabled={isLoading}
                                className={`
                                    w-full p-3 border rounded-lg bg-white text-gray-900 
                                    focus:outline-none focus:ring-2 focus:ring-purple-500 
                                    focus:border-transparent transition-all resize-none text-sm
                                    disabled:opacity-50 disabled:cursor-not-allowed
                                    ${errors.description
                                    ? 'border-rose-300 bg-rose-50 focus:ring-rose-500'
                                    : 'border-gray-300 hover:border-gray-400'
                                }
                                `}
                            />
                            {errors.description && (
                                <p className="mt-1 text-sm text-rose-600 animate-pulse">
                                    {errors.description}
                                </p>
                            )}
                        </div>
                    </form>
                </div>

                {/* Footer */}
                <div className="px-4 sm:px-6 py-4 bg-gray-50 border-t border-gray-200 rounded-b-xl dark:bg-bgDarkTwo">
                    <div className="flex gap-3 justify-end">
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isLoading}
                            className="
                                px-4 py-2.5 text-sm font-medium bg-white 
                                text-gray-700 border border-gray-300 
                                rounded-lg hover:bg-gray-50 focus:outline-none 
                                focus:ring-2 focus:ring-purple-600 focus:ring-offset-2
                                transition-all disabled:opacity-50 disabled:cursor-not-allowed
                            "
                        >
                            Bekor qilish
                        </button>
                        <button
                            type="submit"
                            form="ticket-form"
                            onClick={handleSubmit}
                            disabled={isLoading}
                            className="
                                px-4 py-2.5 text-sm font-medium bg-purple-600 
                                text-white rounded-lg hover:bg-purple-700 
                                focus:outline-none focus:ring-2 focus:ring-purple-600 
                                focus:ring-offset-2 transition-all disabled:opacity-50 
                                disabled:cursor-not-allowed flex items-center gap-2
                            "
                        >
                            {isLoading ? (
                                <>
                                    <svg className="animate-spin -ml-1 mr-2 h-4 w-4 text-white" fill="none"
                                         viewBox="0 0 24 24">
                                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor"
                                                strokeWidth="4"></circle>
                                        <path className="opacity-75" fill="currentColor"
                                              d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                    </svg>
                                    Saqlanmoqda...
                                </>
                            ) : (
                                <>
                                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                              d="M12 6v6m0 0v6m0-6h6m-6 0H6"/>
                                    </svg>
                                    Ticket yaratish
                                </>
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </div>,
        document.body
    );
};

export default AddTicketModal;