import React, { useEffect, useState } from 'react';
import { Pencil, Trash2, Plus, Search } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import DepartmentModal from '@/components/departmentModal';
import DepartmentSkeleton from '@/components/loader/DepartmentSkleton';
import { toast } from 'react-toastify';


interface DepartmentType {
  id: number;
  name: string;
  created_at: string;
  updated_at: string;
}

interface Pagination {
  current_page: number;
  last_page: number;
  next_page_url: string | null;
  prev_page_url: string | null;
  links: { url: string | null; label: string; active: boolean }[];
  total: number;
}

const Department: React.FC = () => {
  const [departments, setDepartments] = useState<DepartmentType[]>([]);
  const [pagination, setPagination] = useState<Pagination | null>(null);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [modalInfo, setModalInfo] = useState<{
    isOpen: boolean;
    type: 'update' | 'delete' | 'create' | null;
    department: DepartmentType | null;
  }>({ isOpen: false, type: null, department: null }); 

  const { token   } = useAuth();

  const fetchDepartments = async (page: number = 1, query: string = '') => {
    setLoading(true);
    try {
      const url = new URL(`${import.meta.env.VITE_API_URL}/departments`);
      url.searchParams.set('page', page.toString());
      if (query) url.searchParams.set('name', query);

      const res = await fetch(url.toString(), {
        headers: {
          Accept: 'application/json',
          Authorization: `Bearer ${token}`,
        },
      });
      const data = await res.json();
      if (res.ok && data.departments) {
        setDepartments(data.departments.data);
        setPagination({
          current_page: data.departments.current_page,
          last_page: data.departments.last_page,
          next_page_url: data.departments.next_page_url,
          prev_page_url: data.departments.prev_page_url,
          links: data.departments.links,
          total: data.departments.total,
        });
        // if (res.status === 200 || res.status === 201) {
        //   toast.success("Ticket muvaffaqiyatli qo'shildi!");
        // }
        // if (res.status === 202) {
        //   toast.info('Ticket qabul qilindi, lekin qo\'shimcha tekshiruv talab qilinadi.');
        // }
        // if (res.status === 204) {
        //   toast.warning('Ticket qabul qilindi, lekin hech qanday kontent qaytarilmadi.');
        // }
        // if (res.status >= 400 && res.status < 500) {
        //   toast.error('Ticket yaratishda mijoz xatosi yuz berdi.');
        // }
        // if (res.status >= 500) {
        //   toast.error('Serverda ticket yaratishda xatolik yuz berdi.');
        // }
        // if (res.status === 304) {
        //   toast.info('Ticket yaratishda o\'zgartirishlar saqlanmadi (304 Not Modified).');
        // }
        // if (res.status === 301 || res.status === 302) {
        //   toast.info('Ticket yaratishda yo\'naltirish yuz berdi.');
        // }
        // if (res.status === 403) {
        //   toast.error('Ticket yaratishda ruxsat rad etildi (403 Forbidden).');
        // }
        // if (res.status === 401) {
        //   logout();
        //   toast.error('Ticket yaratishda avtorizatsiya xatosi (401 Unauthorized).');
        // }
      } else {
        toast.error(data.message || "Bo'limlarni olishda xatolik");
      }
    } catch (err) {
      console.error('Error fetching departments:', err);
      toast.error("Serverda xatolik yuz berdi");
    } finally {
      setLoading(false);
    }
  };

  function debounce<F extends (...args: any[]) => void>(func: F, delay: number) {
    let timer: ReturnType<typeof setTimeout>;
    return (...args: Parameters<F>) => {
      clearTimeout(timer);
      timer = setTimeout(() => {
        func(...args);
      }, delay);
    };
  }

  const debouncedFetchDepartments = debounce((query: string) => {
    fetchDepartments(1, query);
  }, 500);
  // useEffect(() => {
  //   if (token) fetchDepartments();
  // }, [token]);

  useEffect(() => {
    if (token) {
      debouncedFetchDepartments(searchQuery);
    }
  }, [searchQuery, token]);


  console.log(searchQuery);

  const handleClose = () => {
    setModalInfo({ isOpen: false, type: null, department: null });
  };

  const handleConfirm = (updatedDept?: DepartmentType) => {
    if (updatedDept) {
      setDepartments((prev) =>
        modalInfo.type === 'create'
          ? [...prev, updatedDept]
          : prev.map((d) => (d.id === updatedDept.id ? updatedDept : d))
      );
    } else if (modalInfo.type === 'delete' && modalInfo.department) {
      fetchDepartments(pagination?.current_page || 1, searchQuery);
    }
    handleClose();
  };

  const handlePageChange = (page: number) => {
    fetchDepartments(page, searchQuery);
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 p-6 dark:bg-bgDarkTwo">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 gap-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-300 ">Bo'limlar</h2>
        <div className="flex items-center gap-4 w-full sm:w-auto">
          <div className="relative flex-1 sm:flex-none">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Bo'lim nomini qidiring..."
              className="w-full sm:w-64 pl-10 pr-4 py-2 rounded-lg border border-gray-300 focus:outline-none focus:ring-2 focus:ring-purple-600"
            />
            <Search size={20} className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
          </div>
          <button
            onClick={() => setModalInfo({ isOpen: true, type: 'create', department: null })}
            className="flex items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-4 py-2 rounded-lg transition"
          >
            <Plus size={16} />
            Yangi Bo'lim
          </button>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-gray-200">
              <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">ID</th>
              <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">Nomi</th>
              <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">Yaratilgan</th>
              <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">Yangilangan</th>
              <th className="w-20"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <DepartmentSkeleton />
            ) : (
              departments.map((dept) => (
                <tr key={dept.id} className="border-b border-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600 ">
                  <td className="py-4 px-6 text-sm text-gray-900 font-medium dark:text-gray-300">#{dept.id}</td>
                  <td className="py-4 px-6 ">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
                        <span className="text-purple-600 font-medium">{dept.name.charAt(0)}</span>
                      </div>
                      <div>
                        <div className="font-medium text-gray-900 dark:text-gray-300">{dept.name}</div>
                      </div>
                    </div>
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">
                    {new Date(dept.created_at).toLocaleDateString('uz-UZ', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">
                    {new Date(dept.updated_at).toLocaleDateString('uz-UZ', {
                      day: '2-digit',
                      month: '2-digit',
                      year: 'numeric',
                    })}
                  </td>
                  <td className="py-4 px-6">
                    <div className="flex items-center gap-2">
                      <button
                        onClick={() =>
                          setModalInfo({ isOpen: true, type: 'update', department: dept })
                        }
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="Tahrirlash"
                      >
                        <Pencil size={16} />
                      </button>
                      <button
                        onClick={() =>
                          setModalInfo({ isOpen: true, type: 'delete', department: dept })
                        }
                        className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors"
                        title="O'chirish"
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {departments.length === 0 && !loading && (
          <div className="p-6 text-center text-gray-400">Bo'limlar mavjud emas</div>
        )}
      </div>
      {pagination && pagination.last_page > 1 && (
        <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
          <div className="text-sm text-gray-600">Jami bo'limlar: {pagination.total}</div>
          <div className="flex items-center gap-2">
            {pagination.links.map((link, index) => (
              <button
                key={index}
                onClick={() => {
                  if (link.url) {
                    const page = new URL(link.url).searchParams.get('page');
                    if (page) handlePageChange(parseInt(page));
                  }
                }}
                disabled={!link.url || link.active}
                className={`w-8 h-8 flex items-center justify-center rounded text-sm font-medium transition ${link.active
                    ? 'bg-purple-600 text-white'
                    : link.url
                      ? 'text-gray-600 hover:bg-purple-100'
                      : 'text-gray-400 cursor-not-allowed'
                  }`}
              >
                {link.label === '&laquo; Previous' ? 'Oldingi' : link.label === 'Next &raquo;' ? 'Keyingi' : link.label}
              </button>
            ))}
          </div>
        </div>
      )}
      <DepartmentModal
        isOpen={modalInfo.isOpen}
        type={modalInfo.type}
        department={modalInfo.department}
        onClose={handleClose}
        onConfirm={handleConfirm}
      />
    </div>
  );
};

export default Department;