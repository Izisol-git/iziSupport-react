import React, {useEffect, useState} from "react";
import {toast} from "react-toastify";
import {Eye, EyeOff} from "lucide-react";
import api from "@/lib/api.ts";
import {useAuth} from "@/context/AuthContext.tsx";

interface UserProfile {
    name: string;
    email: string;
    password: string;
    phone: string;
    telegram: string;
}


interface ProfileModalProps {
    onClose: () => void;
    showPasswordModal: boolean;
}

export const ProfileModal: React.FC<ProfileModalProps> = ({
                                                              onClose,
                                                              showPasswordModal
                                                          }) => {
    const {user , token} = useAuth()
    const [form, setForm] = useState<UserProfile>({
        name: user?.name || '',
        email: user?.email || '',
        password: '',
        phone: user?.phone || '',
        telegram: user?.telegram || '',
    });
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [error, setError] = useState<any>(null);

    console.log(user)
    console.log(form)


    const handleChange = (field: keyof UserProfile, value: string) => {
        setForm((prev) => ({...prev, [field]: value}));
    };

    const handleSubmit = async () => {
        // if (!form.name || !form.email) {
        //     toast.error("Name and email are required");
        //     return;
        // }

        // if (form.password && form.password.length < 6) {
        //     toast.error("Password must be at least 6 characters");
        //     return;
        // }

        setLoading(true);



        try {
            await api.put(`/users/update/me` , {...form} , {
                headers: {
                    "Content-Type": "application/json",
                    "Authorization": `Bearer ${token}`
                }
            });

            toast.success("Password updated successfully");
            onClose();
        } catch (err) {
            console.log(err);
            const axiosError = err as any; // yoki `as AxiosError` agar Axios ishlatayotgan bo‘lsangiz
            setError(axiosError.response.data.errors);
            toast.error("Something went wrong");

        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (showPasswordModal) {
            document.documentElement.style.overflow = 'hidden'
        } else {
            document.documentElement.style.overflow = "auto";
        }

        return () => {
            document.documentElement.style.overflow = 'auto';
        }
    }, []);

    return (
        <div
            className="fixed inset-0 bg-[#000]/40 flex items-center justify-center z-50 backdrop-blur-sm transition-opacity"
            onClick={onClose} // Backdrop bosilganda yopish
        >
            <div
                className="bg-white rounded-lg w-96 max-w-md mx-4 dark:bg-bgDarkTwo"
                onClick={(e) => e.stopPropagation()} // Ichki clickni ushlash
            >
                <div className="p-6">
                    {/* Header */}
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-semibold dark:text-gray-300">Edit Profile</h2>
                        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
                            <svg
                                className="w-6 h-6 dark:text-gray-300"
                                fill="none"
                                stroke="currentColor"
                                viewBox="0 0 24 24"
                            >
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2}
                                      d="M6 18L18 6M6 6l12 12"/>
                            </svg>
                        </button>
                    </div>

                    {/* Form */}
                    <div className="space-y-4">
                        {/* Name */}
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Name</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => handleChange("name", e.target.value)}
                                className="p-2 w-full border rounded bg-white text-gray-900 border-gray-200 dark:bg-[#B7B7B7]"
                            />
                            {error?.name && error?.name && (
                                <p className="text-rose-500 text-xs sm:text-sm mt-1">{error?.name}</p>
                            )}
                        </div>

                        {/* Email */}
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Email</label>
                            <input
                                type="email"
                                value={form.email}
                                onChange={(e) => handleChange("email", e.target.value)}
                                className="p-2 w-full border rounded bg-white text-gray-900 border-gray-200 dark:bg-[#B7B7B7]"
                            />
                            {error?.email && error?.email && (
                                <p className="text-rose-500 text-xs sm:text-sm mt-1">{error?.email}</p>
                            )}
                        </div>

                        {/* Password */}
                        <div className="relative">
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Password</label>
                            <input
                                type={showPassword ? "text" : "password"}
                                // value={form.password}
                                onChange={(e) => handleChange("password", e.target.value)}
                                placeholder="Leave blank to keep current"
                                className="p-2 w-full border rounded bg-white text-gray-900 border-gray-200 dark:bg-[#B7B7B7]"
                            />
                            {error?.password && error?.password && (
                                <p className="text-rose-500 text-xs sm:text-sm mt-1">{error?.password}</p>
                            )}
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                className="absolute top-9 right-3 text-gray-500"
                            >
                                {showPassword ? <EyeOff size={18}/> : <Eye size={18}/>}
                            </button>
                        </div>

                        {/* Phone */}
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Phone</label>
                            <input
                                type="text"
                                value={form.phone}
                                onChange={(e) => handleChange("phone", e.target.value)}
                                className="p-2 w-full border rounded bg-white text-gray-900 border-gray-200 dark:bg-[#B7B7B7]"
                            />
                            {error?.phone && error?.phone && (
                                <p className="text-rose-500 text-xs sm:text-sm mt-1">{error?.phone}</p>
                            )}
                        </div>

                        {/* Telegram */}
                        <div>
                            <label className="block text-sm font-medium mb-1 dark:text-gray-300">Telegram</label>
                            <input
                                type="text"
                                value={form.telegram}
                                onChange={(e) => handleChange("telegram", e.target.value)}
                                className="p-2 w-full border rounded bg-white text-gray-900 border-gray-200 dark:bg-[#B7B7B7]"
                            />
                        </div>
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-2 mt-6">
                        <button
                            onClick={onClose}
                            className="px-4 py-2 text-sm font-medium bg-gray-200 text-gray-600 rounded hover:bg-gray-300"
                        >
                            Cancel
                        </button>

                        <button
                            onClick={handleSubmit}
                            disabled={loading}
                            className="px-4 py-2 text-sm font-medium bg-teal-500 text-light rounded text-white hover:opacity-80 disabled:opacity-50"
                        >
                            {loading ? "Saving..." : "Save"}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
};
