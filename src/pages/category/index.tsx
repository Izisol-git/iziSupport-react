import React, {useEffect, useState} from "react";
import {Pencil, Trash2} from "lucide-react";
import {useAuth} from "@/context/AuthContext";
import CategoryModal from "@/components/CategoryModal";
import CategoryFormModal from "@/components/CategoryFormModal";
import {toast} from "react-toastify";
import UserSkeleton from "@/components/loader/UserSkeleton";

interface Category {
    id: number;
    name: string;
    role_id: number;
    created_at: string;
    updated_at: string;
}

interface Role {
    id: number;
    name: string;
}

interface Pagination {
    current_page: number;
    last_page: number;
    next_page_url: string | null;
    prev_page_url: string | null;
    links: { url: string | null; label: string; active: boolean }[];
}

const Category: React.FC = () => {
    const [categories, setCategories] = useState<Category[]>([]);
    const [roles, setRoles] = useState<Role[]>([]);
    const [pagination, setPagination] = useState<Pagination | null>(null);
    const [loading, setLoading] = useState(false);
    const [modalInfo, setModalInfo] = useState<{
        isOpen: boolean;
        type: "create" | "update" | "delete" | null;
        category: Category | null;
    }>({
        isOpen: false,
        type: null,
        category: null,
    });

    const {token, logout , user} = useAuth();

    const fetchRoles = async () => {
        if (!token || user?.role !== 'superadmin') return;
        try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/roles`, {
                headers: {
                    Accept: "application/json",
                    Authorization: `Bearer ${token}`,
                },
            });
            const data = await res.json();
            if (res.ok && data.roles) {
                setRoles(data.roles);
            } else {
                toast.error(data.message || "Rollarni olishda xatolik");
            }
            if (res.status === 202) {
                toast.info("Ticket qabul qilindi, lekin qo'shimcha tekshiruv talab qilinadi.");
            }
            if (res.status === 204) {
                toast.warning('Ticket qabul qilindi, lekin hech qanday kontent qaytarilmadi.');
            }
            if (res.status >= 400 && res.status < 500) {
                toast.error('Ticket yaratishda mijoz xatosi yuz berdi.');
            }
            if (res.status >= 500) {
                toast.error('Serverda ticket yaratishda xatolik yuz berdi.');
            }
            if (res.status === 304) {
                toast.info('Ticket yaratishda o\'zgartirishlar saqlanmadi (304 Not Modified).');
            }
            if (res.status === 301 || res.status === 302) {
                toast.info('Ticket yaratishda yo\'naltirish yuz berdi.');
            }
            if (res.status === 403) {
                toast.error('Ticket yaratishda ruxsat rad etildi (403 Forbidden).');
            }
            if (res.status === 401) {
                logout();
                toast.error('Ticket yaratishda avtorizatsiya xatosi (401 Unauthorized).');
            }
        } catch (err) {
            console.error("Error fetching roles:", err);
            toast.error("Serverda xatolik yuz berdi");
        }
    };


    const fetchCategories = async (page: number = 1) => {
        setLoading(true);
        // if (!token || user?.role !== 'superadmin') return;
        try {
            const res = await fetch(
                `${import.meta.env.VITE_API_URL}/categories?page=${page}`,
                {
                    headers: {
                        Accept: "application/json",
                        Authorization: `Bearer ${token}`,
                    },
                }
            );
            const data = await res.json();
            if (res.ok && data.categories) {
                setCategories(data.categories.data);
                setPagination({
                    current_page: data.categories.current_page,
                    last_page: data.categories.last_page,
                    next_page_url: data.categories.next_page_url,
                    prev_page_url: data.categories.prev_page_url,
                    links: data.categories.links,
                });
            } else {
                toast.error(data.message || "Kategoriyalarni olishda xatolik");
            }
        } catch (err) {
            console.error("Error fetching categories:", err);
            toast.error("Serverda xatolik yuz berdi");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        if (token) {
            fetchRoles();
            fetchCategories();
        }
    }, [token]);

    const handleClose = () => {
        setModalInfo({isOpen: false, type: null, category: null});
    };

    const handleConfirm = (updatedCategory?: Category) => {
        if (updatedCategory) {
            setCategories((prev) =>
                modalInfo.type === "create"
                    ? [...prev, updatedCategory]
                    : prev.map((c) =>
                        c.id === updatedCategory.id ? updatedCategory : c
                    )
            );
        } else if (modalInfo.type === "delete") {
            fetchCategories(pagination?.current_page || 1);
        }
        handleClose();
    };

    const getRoleName = (roleId: number) => {
        return roles.find((r) => r.id === roleId)?.name || "Noma’lum rol";
    };

    const handlePageChange = (page: number) => {
        fetchCategories(page);
    };

    return (
        <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 sm:p-6 w-full mx-auto dark:bg-bgDarkTwo">
            <div className="flex flex-col sm:flex-row justify-between items-center mb-4 sm:mb-6 gap-4">
                <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-300">Kategoriyalar</h2>
                <button
                    onClick={() =>
                        setModalInfo({isOpen: true, type: "create", category: null})
                    }
                    className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 sm:px-4 sm:py-2 rounded-lg transition text-sm sm:text-base"
                >
                    <svg
                        width="14"
                        height="14"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2"
                        className="w-4 h-4 sm:w-5 sm:h-5"
                    >
                        <path d="M12 5v14m7-7H5"/>
                    </svg>
                    Yangi Kategoriya
                </button>
            </div>

            <div className="overflow-x-auto">
                <table className="w-full">
                    <thead className={`${loading ? "hidden" : ""}`}>
                    <tr className="border-b border-gray-200 hidden sm:table-row">
                        <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-gray-600  dark:text-gray-300">ID</th>
                        <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-gray-600  dark:text-gray-300">Kategoriya
                            nomi
                        </th>
                        {/*<th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-gray-600">Rol</th>*/}
                        <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-gray-600  dark:text-gray-300">Yaratilgan</th>
                        <th className="text-left py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm font-medium text-gray-600  dark:text-gray-300">Harakatlar</th>
                    </tr>
                    </thead>
                    <tbody>
                    {loading ? (
                        <UserSkeleton/>
                    ) : (
                        categories.map((category) => (
                            <tr
                                key={category.id}
                                className="border-b border-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600 transition-colors flex flex-col sm:table-row"
                            >
                                <td className="py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                                    <span className="sm:hidden font-medium">ID: </span>{category.id}
                                </td>
                                <td className="py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm text-gray-900 dark:text-gray-300">
                                    <span className="sm:hidden font-medium">Nomi: </span>{category.name}
                                </td>
                                {/*<td className="py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm text-gray-600">*/}
                                {/*    <span className="sm:hidden font-medium">Rol: </span>{getRoleName(category.role_id)}*/}
                                {/*</td>*/}
                                <td className="py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm text-gray-600 dark:text-gray-300">
                                    <span className="sm:hidden font-medium">Yaratilgan: </span>
                                    {new Date(category.created_at).toLocaleDateString("uz-UZ", {
                                        day: "2-digit",
                                        month: "2-digit",
                                        year: "numeric",
                                    })}
                                </td>
                                <td className="py-3 sm:py-4 px-4 sm:px-6 text-xs sm:text-sm dark:text-gray-300">
                                    <div className="flex gap-2">
                                        <button
                                            onClick={() =>
                                                setModalInfo({
                                                    isOpen: true,
                                                    type: "update",
                                                    category,
                                                })
                                            }
                                            className="p-2 rounded-md bg-gray-100 hover:bg-gray-200 text-gray-600 transition"
                                            title="Tahrirlash"
                                        >
                                            <Pencil size={14} className="sm:w-4 sm:h-4"/>
                                        </button>
                                        <button
                                            onClick={() =>
                                                setModalInfo({
                                                    isOpen: true,
                                                    type: "delete",
                                                    category,
                                                })
                                            }
                                            className="p-2 rounded-md text-rose-500 hover:bg-rose-100 transition"
                                            title="O‘chirish"
                                        >
                                            <Trash2 size={14} className="sm:w-4 sm:h-4"/>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        ))
                    )}
                    </tbody>
                </table>
                {categories.length === 0 && !loading && (
                    <div className="p-4 sm:p-6 text-center text-gray-400 text-sm sm:text-base">Kategoriyalar mavjud
                        emas</div>
                )}
            </div>

            {pagination && pagination.last_page > 1 && (
                <div className="flex items-center justify-center gap-2 mt-4 sm:mt-6 flex-wrap">
                    {pagination.links.map((link, index) => (
                        <button
                            key={index}
                            onClick={() => {
                                if (link.url) {
                                    const page = new URL(link.url).searchParams.get("page");
                                    if (page) handlePageChange(parseInt(page));
                                }
                            }}
                            disabled={!link.url || link.active}
                            className={`px-3 py-1 sm:px-4 sm:py-2 rounded-lg text-xs sm:text-sm font-medium transition ${link.active
                                ? "bg-purple-600 text-white"
                                : link.url
                                    ? "bg-gray-200 text-gray-600 hover:bg-gray-300"
                                    : "text-gray-400 cursor-not-allowed"
                            }`}
                        >
                            {link.label.includes("Previous") ? "«" : link.label.includes("Next") ? "»" : link.label}
                        </button>
                    ))}
                </div>
            )}

            {modalInfo.type === "delete" && modalInfo.category && (
                <CategoryModal
                    isOpen={modalInfo.isOpen}
                    title="Kategoriyani o‘chirish"
                    description={`Siz rostdan ham ${modalInfo.category.name} kategoriyasini o‘chirmoqchimisiz?`}
                    categoryId={modalInfo.category.id}
                    onClose={handleClose}
                    onConfirm={handleConfirm}
                    confirmText="O‘chirish"
                    cancelText="Bekor qilish"
                />
            )}

            {(modalInfo.type === "create" || modalInfo.type === "update") && (
                <CategoryFormModal
                    isOpen={modalInfo.isOpen}
                    type={modalInfo.type}
                    category={modalInfo.category}
                    onClose={handleClose}
                    onConfirm={handleConfirm}
                    fetchCategories={fetchCategories}
                />
            )}
        </div>



    );
};

export default Category;