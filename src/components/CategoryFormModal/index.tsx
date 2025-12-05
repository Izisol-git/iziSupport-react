import React, {useState, useEffect, useRef} from 'react';
import {useFormik} from 'formik';
import {z} from 'zod';
import {toast} from 'react-toastify';
import {useAuth} from '@/context/AuthContext';
import {FaSpinner} from "react-icons/fa";

interface Category {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

interface Role {
    id: number;
    name: string;
}

interface CategoryFormModalProps {
    isOpen: boolean;
    type: 'create' | 'update';
    category: Category | null;
    onClose: () => void;
    onConfirm: (updatedCategory?: Category) => void;
    fetchCategories : () => void;
}

const schema = z.object({
    name: z.string().min(1, 'Kategoriya nomi talab qilinadi'),
});

const CategoryFormModal: React.FC<CategoryFormModalProps> = ({
                                                                 isOpen,
                                                                 type,
                                                                 category,
                                                                 onClose,
                                                                 onConfirm,
                                                                 fetchCategories
                                                             }) => {
    const isUpdate = type === 'update';
    const {token} = useAuth();
    const [loading, setLoading] = useState(false);
    const [roles, setRoles] = useState<Role[]>([]);
    const modalRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        if (!token) return;
        const fetchRoles = async () => {
            try {
                const res = await fetch(`${import.meta.env.VITE_API_URL}/roles`, {
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                });
                const data = await res.json();
                if (res.ok && data.roles) {
                    setRoles(data.roles);
                } else {
                    toast.error(data.message || "Rollarni olishda xatolik");
                }
            } catch (err) {
                console.error(err);
                toast.error("Serverda xatolik yuz berdi");
            }
        };
        fetchRoles();
    }, [token]);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (modalRef.current && !modalRef.current.contains(event.target as Node)) {
                onClose();
            }
        };
        if (isOpen) {
            document.addEventListener('mousedown', handleClickOutside);
        }
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, [isOpen, onClose]);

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

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: category?.name || ''
        },
        validate: (values) => {
            const result = schema.safeParse(values);
            if (result.success) return {};
            const errors: Record<string, string> = {};
            result.error.issues.forEach((err) => {
                const path = err.path[0];
                if (typeof path === 'string') {
                    errors[path] = err.message;
                }
            });
            return errors;
        },
        onSubmit: async (values) => {
            if (!token) return;
            setLoading(true);

            try {
                const payload = {
                    name: values.name,
                };

                let res: Response;
                if (isUpdate && category) {
                    res = await fetch(`${import.meta.env.VITE_API_URL}/categories/${category.id}`, {
                        method: 'PUT',
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify(payload),
                    });
                } else {
                    res = await fetch(`${import.meta.env.VITE_API_URL}/categories`, {
                        method: 'POST',
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify(payload),
                    });
                }

                const data = await res.json();

                if (res.ok && data.category) {
                    if (!isUpdate) {
                        fetchCategories();
                    }
                    toast.success(
                        isUpdate
                            ? 'Kategoriya muvaffaqiyatli yangilandi!'
                            : 'Kategoriya muvaffaqiyatli yaratildi!'
                    );
                    onConfirm(data.category);
                } else {
                    toast.error(data.message || 'Serverda xatolik yuz berdi');
                }
            } catch (error) {
                toast.error('Serverda xatolik yuz berdi');
            } finally {
                setLoading(false);
            }
        },
    });

    if (!isOpen) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm px-4">
            <div
                ref={modalRef}
                className="bg-white text-black p-4 sm:p-6 rounded-[12px] w-full max-w-[90%] sm:max-w-[420px] shadow-xl dark:bg-bgDarkTwo"
            >
                <h2 className="text-base sm:text-lg font-semibold mb-3 sm:mb-4 dark:text-gray-300">
                    {isUpdate ? 'Kategoriyani tahrirlash' : 'Yangi kategoriya yaratish'}
                </h2>

                <form className="space-y-2 sm:space-y-3" onSubmit={formik.handleSubmit}>
                    <div>
                        <input
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            placeholder="Kategoriya nomi"
                            className="w-full px-3 py-1.5 sm:px-4 sm:py-2 rounded-md bg-gray-100 border border-gray-300 dark:border-[#B7B7B7] dark:bg-[#B7B7B7] dark:placeholder-gray-700  focus:outline-none focus:ring-2 focus:ring-[#4f45b6] placeholder:text-gray-500 text-sm sm:text-base"
                        />
                        {formik.errors.name && (
                            <p className="text-red-500 text-xs mt-1">{formik.errors.name}</p>
                        )}
                    </div>
                    {/*<div>*/}
                    {/*    <select*/}
                    {/*        name="role_id"*/}
                    {/*        value={formik.values.role_id}*/}
                    {/*        onChange={formik.handleChange}*/}
                    {/*        className="w-full px-3 py-1.5 sm:px-4 sm:py-2 rounded-md bg-gray-100 border border-gray-300 dark:border-[#B7B7B7] dark:bg-[#B7B7B7] dark:placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-[#4f45b6] text-sm sm:text-base"*/}
                    {/*    >*/}
                    {/*        <option value="">Rolni tanlang</option>*/}
                    {/*        {roles.map((role) => (*/}
                    {/*            <option key={role.id} value={role.id}>*/}
                    {/*                {role.name}*/}
                    {/*            </option>*/}
                    {/*        ))}*/}
                    {/*    </select>*/}
                    {/*    {formik.errors.role_id && (*/}
                    {/*        <p className="text-red-500 text-xs mt-1">{formik.errors.role_id}</p>*/}
                    {/*    )}*/}
                    {/*</div>*/}
                </form>

                <div className="flex justify-end gap-2 sm:gap-3 mt-3 sm:mt-4">
                    <button
                        onClick={onClose}
                        className="px-3 py-1 sm:px-4 sm:py-2 rounded-md bg-gray-200 text-black hover:bg-gray-300 transition text-sm sm:text-base"
                    >
                        Bekor qilish
                    </button>
                    <button
                        onClick={formik.submitForm}
                        disabled={loading}
                        className="px-3 py-1 sm:px-4 sm:py-2 rounded-md bg-[#4f45b6] text-white hover:bg-[#3e369e] transition text-sm sm:text-base"
                    >
                        {loading ? <FaSpinner className="animate-spin w-4 h-4 sm:w-5 sm:h-5"/> : 'Saqlash'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default CategoryFormModal;