import React, { useEffect, useState, useCallback } from 'react';
import ContactCard from './ContactCard';
import { useAuth } from '@/context/AuthContext';
import { toast } from 'react-toastify';
import ContactSkleton from '@/components/loader/ContactSkleton';
import axios from 'axios';
import type { UserRole } from '@/interface';

interface ContactUser {
  id: number;
  name: string;
  role: string;
  telegram: string;
  phone: string;
}

interface ApiResponse {
  users: {
    data: ContactUser[];
    current_page: number;
    last_page: number;
    per_page: number;
    total: number;
    next_page_url: string | null;
    prev_page_url: string | null;
  };
}

const Contact: React.FC = () => {
  const [contacts, setContacts] = useState<ContactUser[]>([]);
  const [loading, setLoading] = useState(false);
  const [paginationLoading, setPaginationLoading] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [lastPage, setLastPage] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  const { token, logout , user } = useAuth();
  const [role, setRole] = useState<UserRole[]>([]);

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
    }, 500);

    return () => clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    if (debouncedSearch !== search || currentPage !== 1) {
      setCurrentPage(1);
    }
  }, [debouncedSearch, roleFilter]);

  const fetchRoles = useCallback(async () => {
    if (!token  ||  user?.role !== 'superadmin') return;

    try {
      const res = await axios.get(`${import.meta.env.VITE_API_URL}/roles`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.status === 200 && res.data?.roles) {
        setRole(res.data.roles);
      } else if (res.status === 401) {
        logout();
        toast.error('Avtorizatsiya xatosi');
      } else {
        toast.error(res.data?.message || 'Rollarni olishda xatolik');
      }
    } catch (err: any) {
      console.error('Xatolik rollarni olishda:', err);
      if (err.response?.status === 401) {
        logout();
        toast.error('Avtorizatsiya xatosi');
      } else {
        toast.error('Server bilan boglanishda xatolik yuz berdi');
      }
    }
  }, [token, logout]);

  const fetchContacts = useCallback(async (page: number = 1, searchQuery: string = '', roleQuery: string = '', isPagination: boolean = false) => {
    if (!token ||  user?.role !== 'superadmin') return;

    if (isPagination) {
      setPaginationLoading(true);
    } else {
      setLoading(true);
    } 
    try {
      const queryParams = new URLSearchParams({
        page: page.toString(),
        ...(searchQuery && { search: searchQuery }),
        ...(roleQuery && { role: roleQuery }),
      });

      const res = await fetch(`${import.meta.env.VITE_API_URL}/users?${queryParams}`, {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });

      const data: ApiResponse = await res.json();

      if (res.ok && data.users) {
        const usersWithDefaults = data.users.data.map((u: ContactUser) => ({
          id: Number(u.id),
          name: u.name || '',
          role: u.role || '',
          telegram: u.telegram || '',
          phone: u.phone || '',
        }));
        setContacts(usersWithDefaults);
        setCurrentPage(data.users.current_page);
        setLastPage(data.users.last_page);
        setTotalItems(data.users.total);

        if (isInitialLoad) {
          setIsInitialLoad(false);
        }
      }
      else if (res.status === 401) {
        logout();
        toast.error('Avtorizatsiya xatosi');

      } else {
        // @ts-ignore
        toast.error(data?.message || 'Foydalanuvchilarni olishda xatolik');
        if (!isPagination) {
          setContacts([]);
          setLastPage(1);
          setTotalItems(0);
        }
      }
    } catch (err: any) {
      console.error('Xatolik foydalanuvchilarni olishda:', err);
      if (err.name === 'AbortError') {
        return;
      }
      toast.error('Server bilan boglanishda xatolik yuz berdi');
      if (!isPagination) {
        setContacts([]);
        setLastPage(1);
        setTotalItems(0);
      }
    } finally {
      if (isPagination) {
        setPaginationLoading(false);
      } else {
        setLoading(false);
      }
    }
  }, [token, logout, isInitialLoad]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  useEffect(() => {
    fetchContacts(currentPage, debouncedSearch, roleFilter);
  }, [fetchContacts, currentPage, debouncedSearch, roleFilter]);

  useEffect(() => {
    fetchRoles();
  }, [fetchRoles]);

  const handlePageChange = useCallback((page: number) => {
    if (page >= 1 && page <= lastPage && page !== currentPage && !loading && !paginationLoading) {
      setCurrentPage(page);
    }
  }, [currentPage, lastPage, loading, paginationLoading]);

  const handleSearch = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    setSearch(e.target.value);
  }, []);

  const handleRoleFilter = useCallback((e: React.ChangeEvent<HTMLSelectElement>) => {
    setRoleFilter(e.target.value);
  }, []);

  // Generate pagination buttons with smart truncation
  const getPaginationButtons = () => {
    const buttons: (number | string)[] = [];
    const delta = 2; // Number of pages to show on each side of current page

    if (lastPage <= 7) {
      // Show all pages if total pages <= 7
      for (let i = 1; i <= lastPage; i++) {
        buttons.push(i);
      }
    } else {
      // Always show first page
      buttons.push(1);

      // Calculate range around current page
      const start = Math.max(2, currentPage - delta);
      const end = Math.min(lastPage - 1, currentPage + delta);

      // Add dots if there's a gap after first page
      if (start > 2) {
        buttons.push('...');
      }

      // Add pages around current page
      for (let i = start; i <= end; i++) {
        buttons.push(i);
      }

      // Add dots if there's a gap before last page
      if (end < lastPage - 1) {
        buttons.push('...');
      }

      // Always show last page
      if (lastPage > 1) {
        buttons.push(lastPage);
      }
    }

    return buttons;
  };

  return (
    <section className="p-4 sm:p-6 rounded-lg border-gray-200 border bg-white min-h-screen text-black transition-colors mt-4 lg:mt-0 dark:bg-bgDarkTwo">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between mb-4 sm:mb-6">
        <h2 className="text-lg sm:text-xl font-semibold leading-10 mb-2 sm:mb-0 dark:text-gray-300">
          Contact
          {totalItems > 0 && (
            <span className="text-sm font-normal text-gray-500 ml-2">
              ({totalItems} ta)
            </span>
          )}
        </h2>
      </div>

      <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:gap-4">
        <div className="relative flex-1 sm:max-w-md">
          <input
            type="text"
            placeholder="Ism bo'yicha qidirish..."
            value={search}
            onChange={handleSearch}
            className="w-full p-2 pl-4 pr-10 border border-gray-300 rounded-md bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            disabled={loading}
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              disabled={loading}
            >
              ✕
            </button>
          )}
        </div>
        <select
          value={roleFilter}
          onChange={handleRoleFilter}
          className="p-2 border border-gray-300 rounded-md bg-white text-black focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent min-w-[140px]"
          disabled={loading}
        >
          <option value="">Barcha rollar</option>
          {role?.map((rol: any) => (
            <option key={rol.id} value={rol.name}>
              {rol.name}
            </option>
          ))}
        </select>
      </div>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {Array.from({ length: 8 }).map((_, idx) => (
            <ContactSkleton key={idx} />
          ))}
        </div>
      ) : contacts.length > 0 ? (
        <>
          <div className={`grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 w1500:grid-cols-4 gap-4 sm:gap-6 transition-opacity duration-200 ${paginationLoading ? 'opacity-60' : 'opacity-100'}`}>
            {contacts.map((c) => (
              <ContactCard
                key={c.id}
                id={c.id}
                name={c.name}
                role={c.role}
                telegram={c.telegram}
                phone={c.phone}
                isFavorite={false}
              />
            ))}
          </div>

          {paginationLoading && (
            <div className="flex justify-center items-center py-4">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
              <span className="ml-2 text-sm text-gray-600">Yuklanmoqda...</span>
            </div>
          )}

          {lastPage > 1 && (
            <div className="mt-6 sm:mt-8">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                <div className="text-sm text-gray-600 text-center sm:text-left dark:text-gray-300">
                  Sahifa {currentPage} dan {lastPage} ({totalItems} ta natija)
                </div>

                <div className="flex justify-center gap-1 flex-wrap">
                  <button
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1 || loading || paginationLoading}
                    className="px-3 py-2 bg-gray-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors text-sm font-medium"
                  >
                    ‹ Oldingi
                  </button>

                  {getPaginationButtons().map((page, index) => (
                    <React.Fragment key={index}>
                      {page === '...' ? (
                        <span className="px-3 py-2 text-gray-500 text-sm">...</span>
                      ) : (
                        <button
                          onClick={() => handlePageChange(page as number)}
                          disabled={loading || paginationLoading}
                          className={`px-3 py-2 rounded-md text-sm font-medium transition-colors disabled:cursor-not-allowed relative ${currentPage === page
                            ? 'bg-blue-500 text-white shadow-md'
                            : 'bg-gray-200 hover:bg-gray-300 text-gray-700'
                            } ${paginationLoading && currentPage !== page ? 'opacity-60' : ''}`}
                        >
                          {page}
                          {paginationLoading && currentPage === page && (
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            </div>
                          )}
                        </button>
                      )}
                    </React.Fragment>
                  ))}

                  <button
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === lastPage || loading || paginationLoading}
                    className="px-3 py-2 bg-gray-200 rounded-md disabled:opacity-50 disabled:cursor-not-allowed hover:bg-gray-300 transition-colors text-sm font-medium"
                  >
                    Keyingi ›
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-12">
          <div className="text-gray-400 text-lg mb-2">
            {search || roleFilter ? 'Qidiruv natijasi topilmadi' : 'Kontaktlar mavjud emas'}
          </div>
          {(search || roleFilter) && (
            <button
              onClick={() => {
                setSearch('');
                setRoleFilter('');
              }}
              className="text-blue-500 hover:text-blue-600 text-sm underline"
            >
              Filterni tozalash
            </button>
          )}
        </div>
      )}
    </section>
  );
};

export default Contact;