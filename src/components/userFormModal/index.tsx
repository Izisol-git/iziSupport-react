import {useEffect, useState} from "react";
import {useFormik} from "formik";
import {z} from "zod";
import {toast} from "react-toastify";
import {FaSpinner} from "react-icons/fa";
import {useAuth} from "@/context/AuthContext";

interface Department {
    id: number;
    name: string;
}

interface User {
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

interface UserRole {
    id: string | number;
    name: string;
    created_at?: string;
    updated_at?: string;
}

const createUserSchema = z.object({
    name: z.string().min(1, "Ism talab qilinadi"),
    email: z.string().email("Noto'g'ri email manzil"),
    password: z.string().min(6, "Parol kamida 6 belgidan iborat bo'lishi kerak"),
    role: z.string().min(1, "Rol tanlash talab qilinadi"),
    telegram: z.string().optional(),
    phone: z.string().optional(),
    department: z.string().min(1, "Bo'lim tanlash talab qilinadi"),
});

const updateUserSchema = z.object({
    name: z.string().min(1, "Ism talab qilinadi"),
    email: z.string().email("Noto'g'ri email manzil"),
    password: z.string().min(6, "Parol kamida 6 belgidan iborat bo'lishi kerak").optional().or(z.literal("")),
    role: z.string().min(1, "Rol tanlash talab qilinadi"),
    telegram: z.string().optional(),
    phone: z.string().optional(),
    department: z.string().min(1, "Bo'lim tanlash talab qilinadi"),
});

type FormValues = {
    name: string;
    email: string;
    password: string;
    role: string;
    telegram: string;
    phone: string;
    department: string;
};

interface UserFormModalProps {
    isOpen: boolean;
    type: "create" | "update";
    user: User | null;
    onClose: () => void;
    onConfirm: (updatedUser?: User) => void;
    fetchUsers: (obg:object) => void
}

const UserFormModal: React.FC<UserFormModalProps> = ({
                                                         isOpen,
                                                         type,
                                                         user,
                                                         onClose,
                                                         onConfirm,
                                                         fetchUsers
                                                     }) => {
    const isUpdate = type === "update";
    const isCreate = type === "create";
    const {token} = useAuth();
    const [loading, setLoading] = useState(false);
    const [roles, setRoles] = useState<UserRole[]>([]);
    const [departments, setDepartments] = useState<Department[]>([]);
    const [rolesLoading, setRolesLoading] = useState(false);
    const [departmentsLoading, setDepartmentsLoading] = useState(false);

    useEffect(() => {
        if (isOpen && token) {
            const fetchRoles = async () => {
                setRolesLoading(true);
                try {
                    const response = await fetch(`${import.meta.env.VITE_API_URL}/roles`, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const data = await response.json();
                    setRoles(data.roles || []);
                } catch (error) {
                    console.error("Error fetching roles:", error);
                    toast.error("Rollar yuklanmadi");
                    setRoles([]);
                } finally {
                    setRolesLoading(false);
                }
            };
            const fetchDepartments = async () => {
                setDepartmentsLoading(true);
                try {
                    const response = await fetch(`${import.meta.env.VITE_API_URL}/departments`, {
                        method: "GET",
                        headers: {
                            Accept: "application/json",
                            Authorization: `Bearer ${token}`,
                        },
                    });
                    if (!response.ok) {
                        throw new Error(`HTTP error! status: ${response.status}`);
                    }
                    const data = await response.json();
                    const departmentsList = data.departments?.data || data.departments || [];
                    setDepartments(
                        departmentsList.map((dept: any) => ({
                            id: Number(dept.id),
                            name: dept.name,
                        }))
                    );
                } catch (error) {
                    console.error("Error fetching departments:", error);
                    toast.error("Bo'limlar yuklanmadi");
                    setDepartments([]);
                } finally {
                    setDepartmentsLoading(false);
                }
            };
            fetchRoles();
            fetchDepartments();
        }
    }, [isOpen, token]);
    const formik = useFormik<FormValues>({
        enableReinitialize: true,
        initialValues: {
            name: user?.name || "",
            email: user?.email || "",
            password: "",
            role: user?.role || "",
            telegram: user?.telegram || "",
            phone: user?.phone || "",
            department: user?.department?.id.toString() || "",
        },
        validate: (values) => {
            const schema = isUpdate ? updateUserSchema : createUserSchema;
            const result = schema.safeParse(values);
            if (result.success) return {};
            const errors: Record<string, string> = {};
            result.error.issues.forEach((issue) => {
                const path = issue.path[0] as string;
                errors[path] = issue.message;
            });
            return errors;
        },
        onSubmit: async (values) => {
            if (!token) {
                toast.error("Autentifikatsiya tokeni topilmadi");
                return;
            }
            setLoading(true);
            try {
                const payload: any = {
                    name: values.name.trim(),
                    email: values.email.trim(),
                    role: values.role,
                    telegram: values.telegram.trim() || null,
                    phone: values.phone.trim() || null,
                    department_id: Number(values.department),
                };

                if (values.password && values.password.trim()) {
                    payload.password = values.password;
                }

                const url = `${import.meta.env.VITE_API_URL}/users${isUpdate && user ? `/${user.id}` : ""}`;
                const method = isUpdate ? "PUT" : "POST";
                const response = await fetch(url, {
                    method,
                    headers: {
                        Accept: "application/json",
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify(payload),
                });

                const data = await response.json();

                // console.log(response.ok)
                if (response.ok && data.user && isCreate) {
                    fetchUsers({
                        pageNum: 1,
                        query: "",
                        role: "",
                        itemsPerPage: 10
                    })
                }

                if (response.ok && data.user) {
                    const selectedDepartment = departments.find(
                        (dept) => dept.id === Number(values.department)
                    );

                    const updatedUser: User = {
                        id: data.user.id || user?.id || "",
                        name: data.user.name || values.name,
                        email: data.user.email || values.email,
                        role: data.user.role || values.role,
                        telegram: data.user.telegram || values.telegram || null,
                        phone: data.user.phone || values.phone || null,
                        created_at: data.user.created_at || user?.created_at,
                        updated_at: data.user.updated_at || user?.updated_at,
                        email_verified_at: data.user.email_verified_at || user?.email_verified_at || null,
                        department: data.user.department || selectedDepartment || null,
                    };

                    toast.success(
                        isUpdate
                            ? "Foydalanuvchi muvaffaqiyatli yangilandi!"
                            : "Foydalanuvchi muvaffaqiyatli yaratildi!"
                    );

                    onConfirm(updatedUser);
                    onClose();
                } else {
                    if (response.status === 422 && data.errors) {
                        Object.entries(data.errors).forEach(([field, messages]) => {
                            if (Array.isArray(messages) && messages.length > 0) {
                                toast.error(`${field}: ${messages[0]}`);
                            }
                        });
                    } else {
                        toast.error(data.message || "Serverda xatolik yuz berdi");
                    }
                }
            } catch (error) {
                console.error("Error submitting form:", error);
                toast.error("Tarmoq xatosi yuz berdi");
            } finally {
                setLoading(false);
            }
        },
    });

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

    useEffect(() => {
        if (!isOpen) {
            formik.resetForm();
        }
    }, [isOpen]);

    const handleBackdropClick = (e: React.MouseEvent<HTMLDivElement>) => {
        if (e.target === e.currentTarget) {
            onClose();
        }
    };

    if (!isOpen) return null;

    const isFormValid = formik.isValid && (!isUpdate || formik.dirty);
    const canSubmit = isFormValid && !loading && !rolesLoading && !departmentsLoading;

    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm px-4 py-6 overflow-y-auto"
            onClick={handleBackdropClick}
        >
            <div
                className="bg-white dark:bg-gray-800 text-black dark:text-white p-6 rounded-[16px] w-full max-w-[90%] sm:max-w-[420px] shadow-xl"
                onClick={(e) => e.stopPropagation()}
            >
                <h2 className="text-lg sm:text-xl font-semibold mb-4 sm:mb-6 text-center">
                    {isUpdate ? "Foydalanuvchini tahrirlash" : "Yangi foydalanuvchi yaratish"}
                </h2>


                <form className="space-y-3 sm:space-y-4" onSubmit={formik.handleSubmit}>
                    <div>
                        <input
                            name="name"
                            type="text"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder="Foydalanuvchi ismi"
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm sm:text-base"
                            required
                        />
                        {formik.touched.name && formik.errors.name && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.name}</p>
                        )}
                    </div>

                    <div>
                        <input
                            name="email"
                            type="email"
                            value={formik.values.email}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder="Foydalanuvchi email"
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm sm:text-base"
                            required
                        />
                        {formik.touched.email && formik.errors.email && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.email}</p>
                        )}
                    </div>

                    <div>
                        <input
                            name="password"
                            type="password"
                            value={formik.values.password}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder={isUpdate ? "Yangi parol (ixtiyoriy)" : "Parol"}
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm sm:text-base"
                            required={!isUpdate}
                        />
                        {formik.touched.password && formik.errors.password && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.password}</p>
                        )}
                    </div>

                    {/* Role field */}
                    <div>
                        <select
                            name="role"
                            value={formik.values.role}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm sm:text-base text-black dark:text-white"
                            required
                        >
                            <option value="" disabled>
                                Rolni tanlang
                            </option>
                            {roles.map((role) => (
                                <option key={role.id} value={role.name}>
                                    {role.name}
                                </option>
                            ))}
                        </select>
                        {formik.touched.role && formik.errors.role && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.role}</p>
                        )}
                    </div>

                    {/* Department field */}
                    <div>
                        <select
                            name="department"
                            value={formik.values.department}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm sm:text-base text-black dark:text-white"
                            required
                        >
                            <option value="" disabled>
                                Bo'limni tanlang
                            </option>
                            {departments.map((dept) => (
                                <option key={dept.id} value={dept.id.toString()}>
                                    {dept.name}
                                </option>
                            ))}
                        </select>
                        {formik.touched.department && formik.errors.department && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.department}</p>
                        )}
                    </div>

                    {/* Telegram field */}
                    <div>
                        <input
                            name="telegram"
                            type="text"
                            value={formik.values.telegram}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder="Telegram username"
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm sm:text-base"
                        />
                        {formik.touched.telegram && formik.errors.telegram && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.telegram}</p>
                        )}
                    </div>

                    {/* Phone field */}
                    <div>
                        <input
                            name="phone"
                            type="tel"
                            value={formik.values.phone}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            placeholder="Telefon raqamni kiriting"
                            className="w-full px-3 py-2 rounded-md bg-gray-100 dark:bg-gray-700 border border-gray-300 dark:border-gray-600 focus:outline-none focus:ring-2 focus:ring-purple-600 placeholder:text-gray-500 dark:placeholder:text-gray-400 text-sm sm:text-base"
                        />
                        {formik.touched.phone && formik.errors.phone && (
                            <p className="text-rose-500 text-xs sm:text-sm mt-1">{formik.errors.phone}</p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 mt-4 sm:mt-6">
                        <button
                            type="button"
                            onClick={onClose}
                            className="px-4 py-2 rounded-md bg-gray-200 dark:bg-gray-600 text-black dark:text-white hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors text-sm sm:text-base"
                        >
                            Bekor qilish
                        </button>
                        <button
                            type="submit"
                            disabled={!canSubmit}
                            className="px-4 py-2 rounded-md bg-purple-600 text-white hover:bg-purple-700 dark:bg-purple-600 dark:hover:bg-purple-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 text-sm sm:text-base min-w-[100px] justify-center"
                        >
                            {loading && <FaSpinner className="animate-spin h-4 w-4"/>}
                            {loading ? "" : isUpdate ? "Saqlash" : "Yaratish"}
                        </button>
                    </div>
                </form>

            </div>
        </div>
    );
};

export default UserFormModal;