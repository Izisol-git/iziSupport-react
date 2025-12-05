import React, { useEffect, useState, useMemo } from 'react';
import axios from 'axios';
import { useAuth } from '@/context/AuthContext';
import AddTicketModal from './TicketModal';
import { toast } from 'react-toastify';


interface Category {
  id: number;
  name: string;
}

interface TicketFilterProps {
  filters: {
    search:string,
    category_id: string;
    department: {
      id: string;
      name: string;
    }
  };
  onFilterChange: (filters: {
    search:string,
    category_id: string;
    department: {
      id: string;
      name: string;
    }
  }) => void;
  onSubmit: (filters: {
    search:string,
    category_id: string;
    department: {
      id: string;
      name: string;
    }
  }) => void;
}

const TicketFilter: React.FC<TicketFilterProps> = ({
  filters,
  onFilterChange,
  onSubmit,
}) => {
  const [categories, setCategories] = useState<Category[]>([]);
  const [departments, setDepartments] = useState<Category[]>([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { token } = useAuth();

  const api = useMemo(() => {
    if (!token) {
      console.log('Token mavjud emas');
      return null;
    }

    return axios.create({
      baseURL: `${import.meta.env.VITE_API_URL}`,
      headers: {
        'Authorization': `Bearer ${token}`,
        'Accept': 'application/json',
        'Content-Type': 'application/json',
      },
      timeout: 10000,
    });
  }, [token]);

  const getDepartments = async ()=>{
    try {
      const res = api?.get('/departments').then(data=> setDepartments(data.data.departments.data));
      // console.log(res)
    }catch (e) {
      console.error(e);
    }
  }

  useEffect(() => {
    let isMounted = true;

    const fetchData = async () => {
      if (!token) {
        console.log('Token mavjud emas, ma\'lumotlar yuklanmaydi');
        return;
      }

      setIsLoading(true);
      setError(null);

      if (!api) {
        if (isMounted) {
          setError('API instance yaratilmadi');
          setIsLoading(false);
        }
        return;
      }

      try {
        console.log('API so\'rovlarini yuborish...');

        const [categoriesRes] = await Promise.all([
          api.get('/categories'),
        ]);

        if (!isMounted) return;

        const categoriesData = Array.isArray(categoriesRes.data.categories?.data)
          ? categoriesRes.data.categories.data
          : Array.isArray(categoriesRes.data.data)
            ? categoriesRes.data.data
            : Array.isArray(categoriesRes.data)
              ? categoriesRes.data
              : [];

        console.log('Parsed categories:', categoriesData);
        setCategories(categoriesData);

      } catch (err: any) {
        console.error('Ma\'lumotlarni olishda xatolik:', err);

        if (!isMounted) return;

        if (err.response?.status === 401) {
          setError('Avtorizatsiya xatosi. Qayta tizimga kiring.');
          toast.error('Sessiya tugagan. Qayta tizimga kiring.');
        } else if (err.response?.status === 403) {
          setError('Ruxsat berilmagan');
          toast.error('Bu amalni bajarish uchun ruxsatingiz yo\'q');
        } else if (err.response?.status === 404) {
          setError('API endpoint topilmadi');
          toast.error('Server endpoint\'i topilmadi');
        } else if (err.code === 'ECONNABORTED') {
          setError('So\'rov vaqti tugadi');
          toast.error('Server javob bermadi');
        } else {
          setError(err.response?.data?.message || 'Server bilan bog\'lanishda xato yuz berdi');
          toast.error('Ma\'lumotlarni olishda xato yuz berdi');
        }

        setCategories([]);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();
    getDepartments()

    console.log("necha marta ishlADSIHVFJDBV JDJHBDFJHV BDJH VDH BDJH JHD BDJFH DJH JHVF")

    return () => {
      isMounted = false;
    };
  }, [token]);

  useEffect(() => {
    if (!api) return;

    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        console.log('Request yuborilmoqda:', config.url);
        return config;
      },
      (error) => {
        console.error('Request error:', error);
        return Promise.reject(error);
      }
    );

    const responseInterceptor = api.interceptors.response.use(
      (response) => {
        console.log('Response olindi:', response.status);
        return response;
      },
      (error) => {
        console.error('Response error:', error.response?.status);
        if (error.response?.status === 401) {
          toast.error('Avtorizatsiya xatosi. Qayta tizimga kiring.');
        }
        return Promise.reject(error);
      }
    );

    return () => {
      if (api.interceptors.request) {
        api.interceptors.request.eject(requestInterceptor);
      }
      if (api.interceptors.response) {
        api.interceptors.response.eject(responseInterceptor);
      }
    };
  }, [api]);

  const handleChange = (
      e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "department") {
      const selectedDept = departments.find((d) => d.id === Number(value));

      onFilterChange({
        ...filters,
        department: {
          id: value,
          name: selectedDept?.name || "",
        },
      });
    } else {
      onFilterChange({
        ...filters,
        [name]: value,
      });
    }
  };


  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSubmit(filters);
  };

  console.log(filters)

  const handleReset = () => {
    const resetFilters = {
      search:"",
      category_id: '',
      department: {
        id: '',
        name: ''
      }
    };
    onFilterChange(resetFilters);
    onSubmit(resetFilters);
  };                
  const commonInputClasses = `
    px-3 py-2 border rounded-lg w-full bg-white text-gray-900 border-gray-200 
    focus:outline-none focus:ring-2 focus:ring-purple-600 transition-all
    text-sm sm:text-base
    ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:border-gray-300'}
  `;

  const buttonClasses = `
    py-2 px-3 rounded-lg font-medium   transition-all  w-1/2 
    focus:outline-none focus:ring-2 focus:ring-offset-2
    ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:shadow-md'}
  `;

  if (isLoading) {
    return (
      <div className="flex justify-center items-center p-6 bg-white rounded-lg shadow-sm dark:bg-bgDarkTwo">
        <div className="flex items-center gap-2 text-gray-600">
          <div className="animate-spin rounded-full h-6 w-6 border-t-2 border-b-2 border-purple-600"></div>
          <span className="text-sm">Filtrlar yuklanmoqda...</span>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="p-4 sm:p-6 bg-rose-50 border border-rose-200 rounded-lg text-sm text-rose-800 dark:bg-bgDarkTwo">
        <div className="flex items-center justify-between">
          <span>{error}</span>
          <button
            onClick={() => window.location.reload()}
            className="underline hover:no-underline text-rose-600"
          >
            Sahifani yangilash
          </button>
        </div>
      </div>
    );
  }

  return (
      <div className="bg-white border-gray-200 pb-4 dark:bg-bgDarkTwo">

        <div className=" flex-col sm:flex-row sm:justify-between sm:items-center mb-4 sm:mb-6 gap-4 hidden lg:flex">
          <h2 className="text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-300 ">Tikects</h2>
          <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={isLoading || !categories.length}
              className={`
               flex justify-center items-center gap-2 bg-purple-600 hover:bg-purple-700 text-white px-3 py-2 rounded-lg transition text-sm sm:text-base
              `}
          >
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M12 5v14m7-7H5"/>
            </svg>
            Yangi Ticket
          </button>
        </div>


        <div className="flex justify-between items-center mb-4 lg:hidden">
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-300">Filtrlar</h2>
          <button
              type="button"
              onClick={() => setIsModalOpen(true)}
              disabled={isLoading || !categories.length}
              className={`
            ${buttonClasses}
            bg-purple-600 text-white hover:bg-purple-700 
            focus:ring-purple-600 disabled:bg-purple-400
            flex items-center gap-2 px-3 py-2
          `}
          >
            <svg className="w-4 h-4 sm:w-5 sm:h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path d="M12 5v14m7-7H5"/>
            </svg>
            <span className="hidden sm:inline">Yangi Ticket</span>
            <span className="sm:hidden">Yangi</span>
          </button>
        </div>

        <form onSubmit={handleSubmit} className="">
          <div className="lg:hidden space-y-3">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1 dark:text-gray-300">
                Foydalanuvchi ismi
              </label>
              <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleChange}
                  placeholder="Ism kiriting..."
                  className={commonInputClasses}
                  disabled={isLoading}
              />
            </div>

            {/*<div>*/}
            {/*  <label className="block text-xs font-medium text-gray-600 mb-1 dark:text-gray-300">*/}
            {/*    Izoh/Tavsif*/}
            {/*  </label>*/}
            {/*  <input*/}
            {/*      type="text"*/}
            {/*      name="description"*/}
            {/*      value={filters.description}*/}
            {/*      onChange={handleChange}*/}
            {/*      placeholder="Tavsif kiriting..."*/}
            {/*      className={commonInputClasses}*/}
            {/*      disabled={isLoading}*/}
            {/*  />*/}
            {/*</div>*/}

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1 dark:text-gray-300">
                Departments
              </label>
              <select
                  name="department"
                  value={filters.department.id}

                  onChange={handleChange}
                  className={commonInputClasses}
                  disabled={isLoading || categories.length === 0}
              >
                <option value="">Barcha Departments</option>
                {departments.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1 dark:text-gray-300">
                Kategoriya
              </label>
              <select
                  name="category_id"
                  value={filters.category_id}
                  onChange={handleChange}
                  className={commonInputClasses}
                  disabled={isLoading || categories.length === 0}
              >
                <option value="">Barcha kategoriyalar</option>
                {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                ))}
              </select>
            </div>

            <div className="flex    flex-row gap-3 pt-2 w-full">
              <button
                  type="submit"
                  disabled={isLoading}
                  className={`
                    ${buttonClasses}
                    bg-purple-600 text-white hover:bg-purple-700 
                    focus:ring-purple-600 disabled:bg-purple-400
                    
                    
                  `}
                  // flex-1 sm:flex-none

              >
                {isLoading ? (
                    <>
                      <div
                          className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2 dark:text-gray-300"></div>
                      Yuklanmoqda...
                    </>
                ) : (
                    'Filtrlash'
                )}
              </button>

              <button
                  type="button"
                  onClick={handleReset}
                  disabled={isLoading}
                  className={`
                    ${buttonClasses}
                    bg-gray-200 text-gray-700 hover:bg-gray-300 
                    focus:ring-purple-600 disabled:bg-gray-400
                    flex-1 sm:flex-none  
                  `}
              >
                Tozalash
              </button>
            </div>


          </div>

          <div className="hidden lg:grid lg:grid-cols-4 lg:gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1 dark:text-gray-300">
                Foydalanuvchi ismi
              </label>
              <input
                  type="text"
                  name="search"
                  value={filters.search}
                  onChange={handleChange}
                  placeholder="Ism kiriting..."
                  className={`${commonInputClasses} w-full`}
                  disabled={isLoading}
              />
            </div>

            {/*<div>*/}
            {/*  <label className="block text-sm font-medium text-gray-600 mb-1 dark:text-gray-300">*/}
            {/*    Izoh/Tavsif*/}
            {/*  </label>*/}
            {/*  <input*/}
            {/*      type="text"*/}
            {/*      name="description"*/}
            {/*      value={filters.description}*/}
            {/*      onChange={handleChange}*/}
            {/*      placeholder="Tavsif kiriting..."*/}
            {/*      className={`${commonInputClasses} w-full`}*/}
            {/*      disabled={isLoading}*/}
            {/*  />*/}
            {/*</div>*/}

            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1 dark:text-gray-300">
                Departments
              </label>
              <select
                  name="department"
                  value={filters.department.id}
                  onChange={handleChange}
                  className={`${commonInputClasses} w-full`}
                  disabled={isLoading || categories.length === 0}
              >
                <option value="">Barcha Departments</option>
                {departments.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-600 mb-1 dark:text-gray-300">
                Kategoriya
              </label>
              <select
                  name="category_id"
                  value={filters.category_id}
                  onChange={handleChange}
                  className={`${commonInputClasses} w-full`}
                  disabled={isLoading || categories.length === 0}
              >
                <option value="">Barcha kategoriyalar</option>
                {categories.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.name}
                    </option>
                ))}
              </select>
            </div>

            <div className="flex items-end">

              <div className="flex flex-col sm:flex-row gap-3 pt-2 w-full">
                <button
                    type="submit"
                    disabled={isLoading}
                    className={`
                    ${buttonClasses}
                    bg-purple-600 text-white hover:bg-purple-700 
                    focus:ring-purple-600 disabled:bg-purple-400
                    
                    
                  `}
                    // flex-1 sm:flex-none

                >
                  {isLoading ? (
                      <>
                        <div
                            className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white mr-2 dark:text-gray-300"></div>
                        Yuklanmoqda...
                      </>
                  ) : (
                      'Filtrlash'
                  )}
                </button>

                <button
                    type="button"
                    onClick={handleReset}
                    disabled={isLoading}
                    className={`
                    ${buttonClasses}
                    bg-gray-200 text-gray-700 hover:bg-gray-300 
                    focus:ring-purple-600 disabled:bg-gray-400
                    flex-1 sm:flex-none  
                  `}
                >
                  Tozalash
                </button>
              </div>
            </div>
          </div>

        </form>

        <AddTicketModal
            isOpen={isModalOpen}
            onClose={() => setIsModalOpen(false)}
            categories={categories}
            departments={departments}
            onSuccess={() => {
              onSubmit(filters);
            }}
        />
      </div>
  );
};

export default React.memo(TicketFilter);