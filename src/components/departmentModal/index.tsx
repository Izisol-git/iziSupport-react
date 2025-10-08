import React, { useState } from 'react';
import { useFormik } from 'formik';
import { z } from 'zod';
import { toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import { useAuth } from '@/context/AuthContext';
import { FaSpinner } from 'react-icons/fa';
interface Department {
    id: number;
    name: string;
    created_at: string;
    updated_at: string;
}

interface DepartmentModalProps {
    isOpen: boolean;
    type: 'create' | 'update' | 'delete' | null;
    department: Department | null;
    onClose: () => void;
    onConfirm: (updatedDepartment?: Department) => void;
}

const schema = z.object({
    name: z.string().min(1, 'Bo‘lim nomi talab qilinadi'),
});

const DepartmentModal: React.FC<DepartmentModalProps> = ({
    isOpen,
    type,
    department,
    onClose,
    onConfirm,
}) => {
    const isDelete = type === 'delete';
    const isUpdate = type === 'update';
    const isCreate = type === 'create';

    const { token } = useAuth();
    const [loading, setLoading] = useState(false);

    const formik = useFormik({
        enableReinitialize: true,
        initialValues: {
            name: department?.name || '',
        },
        validate: (values) => {
            const result = schema.safeParse(values);
            if (result.success) return {};
            const errors: Record<string, string> = {};
            //@ts-ignore
            result.error.errors.forEach((err) => {
                const field = err.path[0] as string;
                errors[field] = err.message;
            });
            return errors;
        },
        onSubmit: async (values) => {
            if (!token) return;
            setLoading(true);

            try {
                if (isUpdate && department) {
                    const res = await fetch(
                        `${import.meta.env.VITE_API_URL}/departments/${department.id}`,
                        {
                            method: 'PUT',
                            headers: {
                                Accept: 'application/json',
                                'Content-Type': 'application/json',
                                Authorization: `Bearer ${token}`,
                            },
                            body: JSON.stringify({ name: values.name }),
                        }
                    );

                    const data = await res.json();
                    if (res.ok && data.department) {
                        toast.success('Bo‘lim yangilandi!');
                        onConfirm(data.department);
                    } else {
                        toast.error(data.message || 'Xatolik yuz berdi!');
                    }
                }

                if (isCreate) {
                    const res = await fetch(`${import.meta.env.VITE_API_URL}/departments`, {
                        method: 'POST',
                        headers: {
                            Accept: 'application/json',
                            'Content-Type': 'application/json',
                            Authorization: `Bearer ${token}`,
                        },
                        body: JSON.stringify({ name: values.name }),
                    });

                    const data = await res.json();
                    if (res.ok && data.department) {
                        toast.success('Bo‘lim yaratildi!');
                        onConfirm(data.department);
                    } else {
                        toast.error(data.message || 'Yaratishda xatolik yuz berdi');
                    }
                }
            } catch (error) {
                toast.error('Serverda xatolik yuz berdi');
            } finally {
                setLoading(false);
            }
        },
    });

    const handleDelete = async () => {
        if (!token || !department) return;
        setLoading(true);

        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/departments/${department.id}`,
                {
                    method: 'DELETE',
                    headers: {
                        Accept: 'application/json',
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            if (res.ok) {
                toast.success(`"${department.name}" bo‘limi o‘chirildi!`);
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

    if (!isOpen || !type || (isDelete && !department)) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm px-4">
            <div className="bg-white dark:bg-dark2 text-black dark:text-white p-8 rounded-[16px] w-full max-w-[420px] shadow-xl">
                <h2 className="text-xl font-semibold mb-6 text-center">
                    {isDelete
                        ? 'Bo‘limni o‘chirish'
                        : isUpdate
                            ? 'Bo‘limni tahrirlash'
                            : 'Yangi bo‘lim yaratish'}
                </h2>

                {isDelete ? (
                    <p className="text-center text-lg mb-6">
                        <strong>{department?.name}</strong> bo‘limini o‘chirishni xohlaysizmi?
                    </p>
                ) : (
                    <form className="space-y-4" onSubmit={formik.handleSubmit}>
                        <input
                            name="name"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            placeholder="Bo‘lim nomi"
                            className="w-full px-4 py-2 rounded-md bg-gray-100 dark:bg-dark1 border border-gray-300 dark:border-gray-700 focus:outline-none focus:ring-2 focus:ring-[#4f45b6] placeholder:text-gray-500 dark:placeholder:text-gray-400"
                        />
                        {formik.errors.name && (
                            <p className="text-red text-sm">{formik.errors.name}</p>
                        )}
                    </form>
                )}

                <div className="flex justify-end gap-4 mt-6">
                    <button
                        onClick={onClose}
                        className="px-4 py-2 rounded-md bg-gray-200 text-black hover:bg-gray-300 dark:bg-gray-700 dark:text-white dark:hover:bg-gray-600 transition"
                    >
                        Bekor qilish
                    </button>

                    {isDelete ? (
                        <button
                            onClick={handleDelete}
                            disabled={loading}
                            className="px-4 py-2 rounded-md bg-rose-500 text-white hover:bg-rose-600 dark:bg-rose-600 dark:hover:bg-rose-700 transition"
                        >
                            {loading ? <FaSpinner /> : 'O‘chirish'}
                        </button>
                    ) : (
                        <button
                            onClick={formik.submitForm}
                            disabled={loading}
                            className="px-4 py-2 rounded-md bg-[#4f45b6] text-white hover:bg-[#3e369e] dark:bg-[#4f45b6] dark:hover:bg-[#3e369e] transition"
                        >
                            {loading ? <FaSpinner /> : 'Saqlash'}
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default DepartmentModal;