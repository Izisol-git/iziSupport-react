import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import type { UserRole } from "@/interface";
import { toast } from "react-toastify";

interface UserFiltersProps {
  searchQuery: string;
  setSearchQuery: (query: string) => void;
  roleFilter: string;
  setRoleFilter: (role: string) => void;
  perPage: number;
  setPerPage: (perPage: number) => void;
}

const useDebounce = (value: string, delay: number): string => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

const UserFilters: React.FC<UserFiltersProps> = ({
  searchQuery,
  setSearchQuery,
  roleFilter,
  setRoleFilter,
  perPage,
  setPerPage,
}) => {
  const debouncedSearch = useDebounce(searchQuery, 500);
  const { token , user } = useAuth();
  const [roles, setRoles] = useState<UserRole[]>([]);

  useEffect(() => {
    if (token && user?.role === 'superadmin') {
      const fetchRoles = async () => {
        try {
          const response = await fetch(`${import.meta.env.VITE_API_URL}/roles`, {
            method: "GET",
            headers: {
              Accept: "application/json",
              Authorization: `Bearer ${token}`,
            },
          });

          if (!response.ok) {
            throw new Error("Failed to fetch roles");
          }

          const data = await response.json();
          setRoles(data.roles || []);
        } catch (error) {
          console.error("Error fetching roles:", error);
          toast.error("Rollar yuklanmadi");
        }
      };

      fetchRoles();
    }
  }, [token]);

  useEffect(() => {
    setSearchQuery(debouncedSearch);
  }, [debouncedSearch, setSearchQuery]);

  return (
    <div className="flex flex-row gap-2 sm:gap-4 mb-4 sm:mb-6">
      <div className="w-1/3 sm:w-1/5">
        <input
          type="text"
          placeholder="Qidirish..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="border border-gray-300  rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm sm:text-base"
        />
      </div>
      <div className="w-1/3 sm:w-1/5">
        <select
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm sm:text-base"
        >
          <option value="">Roleni tanlang</option>
          {roles.map((role) => (
            <option key={role.id} value={role.name}>
              {role.name}
            </option>
          ))}
        </select>
      </div>
      <div className="w-1/3 sm:w-1/5">

        <select
          value={perPage}
          onChange={(e) => setPerPage(Number(e.target.value))}
          className="border border-gray-300 rounded-lg px-3 py-2 w-full sm:w-24 focus:outline-none focus:ring-2 focus:ring-purple-600 text-sm sm:text-base"
        >
          <option value="10">10</option>
          <option value="15">15</option>
          <option value="25">25</option>
          <option value="50">50</option>
        </select>
      </div>
    </div>
  );
};

export default UserFilters;