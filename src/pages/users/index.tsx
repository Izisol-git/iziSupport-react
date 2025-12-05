import { useEffect, useState, useCallback } from "react";
import { toast } from "react-toastify";
import type { PaginatedUsers, User } from "@/interface";
import { useAuth } from "@/context/AuthContext";
import UserFilters from "@/components/users/UserFilters";
import UserRow from "@/components/users/UserRow";
import Pagination from "@/components/users/Paginition";
import UserModal from "@/components/userModal";
import UserFormModal from "@/components/userFormModal";
import UserSkeleton from "@/components/loader/UserSkeleton";

const Users: React.FC = () => {
  const [usersData, setUsersData] = useState<PaginatedUsers>({
    current_page: 1,
    data: [],
    first_page_url: "",
    from: null,
    last_page: 1,
    last_page_url: "",
    links: [],
    next_page_url: null,
    path: "",
    per_page: 10,
    prev_page_url: null,
    to: null,
    total: 0,
  });
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("");
  const [perPage, setPerPage] = useState(10);
  const [page, setPage] = useState(1);
  const {user } = useAuth()
  const [modalInfo, setModalInfo] = useState<{
    isOpen: boolean;
    type: "create" | "update" | "delete" | null;
    user: User | null;
  }>({
    isOpen: false,
    type: null,
    user: null,
  });
  const { token, logout } = useAuth();

  const fetchUsers = useCallback(
    async (
      pageNum: number = 1,
      query: string = "",
      role: string = "",
      itemsPerPage: number = 10
    ) => {
      setLoading(true);
      try {
        const url = new URL(`${import.meta.env.VITE_API_URL}/users`);
        url.searchParams.append("page", pageNum.toString());
        url.searchParams.append("per_page", itemsPerPage.toString());
        if (query) url.searchParams.append("search", query);
        if (role) url.searchParams.append("role", role);

        const res = await fetch(url.toString(), {
          headers: {
            Accept: "application/json",
            Authorization: `Bearer ${token}`,
          },
        });
        const data = await res.json();
        if (res.ok && data.users) {
          const normalizedUsers: PaginatedUsers = {
            ...data.users,
            data: data.users.data.map((user: any) => ({
              id: user.id || "",
              name: typeof user.name === "object" ? user.name.name : user.name || "Unknown",
              email: user.email || "N/A",
              role: user.role || "N/A",
              telegram: user.telegram || null,
              phone: user.phone || null,
              created_at: user.created_at,
              updated_at: user.updated_at,
              email_verified_at: user.email_verified_at || null,
              department: user.department
                ? {
                  id: Number(user.department.id),
                  name: user.department.name || "N/A",
                }
                : null,
            })),
          };
          setUsersData(normalizedUsers);
          console.log(normalizedUsers)

          if (res.status === 202) {
            toast.info('Ticket qabul qilindi, lekin qo\'shimcha tekshiruv talab qilinadi.');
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
        } else {
          toast.error(data.message || "Foydalanuvchilarni olishda xatolik");
        }
      } catch (err) {
        console.error("Error fetching users:", err);
        toast.error("Serverda xatolik yuz berdi");
      } finally {
        setLoading(false);
      }
    },
    [token]
  );

  useEffect(() => {
    if (token && user?.role === 'superadmin') void fetchUsers(page, searchQuery, roleFilter, perPage);
  }, [fetchUsers, page, searchQuery, roleFilter, perPage]);

  const handleClose = () => {
    setModalInfo({ isOpen: false, type: null, user: null });
  };

  const handleConfirm = (updatedUser?: User) => {
    if (updatedUser) {
      setUsersData((prev) => ({
        ...prev,
        data:
          modalInfo.type === "create"
            ? [...prev.data, updatedUser]
            : prev.data.map((u) => (u.id === updatedUser.id ? updatedUser : u)),
      }));
    } else if (modalInfo.type === "delete") {
      fetchUsers(page, searchQuery, roleFilter, perPage);
    }
    handleClose();
  };

  const handlePageChange = (pageNum: number) => {
    setPage(pageNum);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-4 mt-4 lg:mt-0 sm:p-6 w-full mx-auto dark:bg-bgDarkTwo">
      <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-4">
        <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-300">Foydalanuvchilar</h2>
        <button
          onClick={() => setModalInfo({ isOpen: true, type: "create", user: null })}
          className="flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700   text-white px-3 py-2 rounded-lg transition text-sm sm:text-base"
        >
          <svg
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
          >
            <path d="M12 5v14m7-7H5" />
          </svg>
          Add User
        </button>
      </div>

      <UserFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        roleFilter={roleFilter}
        setRoleFilter={setRoleFilter}
        perPage={perPage}
        setPerPage={setPerPage}
      />

      <div className="overflow-x-auto">
        {loading ? (
          <UserSkeleton />
        ) : usersData.data.length === 0 ? (
          <div className="p-6 text-center text-gray-400 dark:text-gray-300">Foydalanuvchilar mavjud emas</div>
        ) : (
          <div className="block sm:hidden space-y-4">
            {usersData.data.map((user, index) => (
              <UserRow
                key={user?.id ?? index}
                user={user}
                onEdit={() => setModalInfo({ isOpen: true, type: "update", user })}
                onDelete={() => setModalInfo({ isOpen: true, type: "delete", user })}
              />
            ))}
          </div>
        )}
        <table className="w-full hidden sm:table">
          <thead className={`${loading ? "hidden" : ""}`} >
            <tr className="border-b border-gray-200">
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">
                Foydalanuvchi
              </th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">Email</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">Rol</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">Department</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">Telefon</th>
              <th className="text-left py-3 px-4 text-sm font-medium text-gray-600 dark:text-gray-300">Telegram</th>
              <th className="w-20"></th>
            </tr>
          </thead>
          <tbody>
            {usersData.data.map((user, index) => (
              <UserRow
                key={user?.id ?? index}
                user={user}
                onEdit={() => setModalInfo({ isOpen: true, type: "update", user })}
                onDelete={() => setModalInfo({ isOpen: true, type: "delete", user })}
              />
            ))}
          </tbody>
        </table>
      </div>
      <Pagination usersData={usersData} handlePageChange={handlePageChange} />
      {modalInfo.type === "delete" && modalInfo.user && (
        <UserModal
          isOpen={modalInfo.isOpen}
          title="Foydalanuvchini o‘chirish"
          description={`Siz rostdan ham ${modalInfo.user.name} foydalanuvchisini o‘chirmoqchimisiz?`}
          userId={modalInfo.user.id}
          onClose={handleClose}
          onConfirm={handleConfirm}
          confirmText="O‘chirish"
          cancelText="Bekor qilish"
        />
      )}
      {(modalInfo.type === "create" || modalInfo.type === "update") && (
        <UserFormModal
          isOpen={modalInfo.isOpen}
          type={modalInfo.type}
          user={modalInfo.user || null}
          onClose={handleClose}
          onConfirm={handleConfirm}
          fetchUsers={fetchUsers}
        />
      )}
    </div>
  );
};

export default Users;