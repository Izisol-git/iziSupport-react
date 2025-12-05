import {useEffect, useState} from 'react';
import {useAuth} from '@/context/AuthContext';
import StatusChart from '@/components/dashboard/StatusChart';
import WeeklyStatsChart from '@/components/dashboard/WeeklyChart';
import FilteredStatsChart from '@/components/dashboard/FilteredStatsChart';
import CategoryChart from '@/components/dashboard/CategoryChart';
// import PriorityChart from '@/components/dashboard/PriotoryChart';
import FilteredCategoryChart from '@/components/dashboard/FilteredCategoryChart';
// import FilteredPriorityChart from '@/components/dashboard/FilteredPriotoryChart';
import TopUsersTable from '@/components/dashboard/TopUsers';
import 'react-calendar/dist/Calendar.css';
import Calendar from 'react-calendar';

import type {
    TicketStats,
    WeeklyTicketStats,
    CategoryStat,
    TopUser,
    FilteredStats,
} from '@/interface';
import {useNavigate} from 'react-router-dom';
import {toast} from 'react-toastify';
// import axios from "axios";

// interface UserData {
//     id: number;
//     department_id: number;
//     name: string;
//     email: string;
//     role: string;
//     phone: string;
//     telegram: string;
// }

const TicketDashboard: React.FC = () => {
    const {token, logout , user} = useAuth();
    const [ticketStats, setTicketStats] = useState<TicketStats | null>(null);
    const [weeklyStats, setWeeklyStats] = useState<WeeklyTicketStats | null>(null);
    const [filteredStats, setFilteredStats] = useState<FilteredStats | null>(null);
    const [categoryStats, setCategoryStats] = useState<CategoryStat[]>([]);
    // const [priorityStats, setPriorityStats] = useState<PriorityStat[]>([]);
    const [topUsers, setTopUsers] = useState<TopUser[]>([]);
    const [loading, setLoading] = useState(true);
    const [dateRange, setDateRange] = useState<[Date, Date] | null>([
        new Date('2025-01-01'),
        new Date(),
    ]);
    const navigate = useNavigate();
    const fromDate = dateRange ? dateRange[0].toISOString().split('T')[0] : '';
    const toDate = dateRange && dateRange[1] ? dateRange[1].toISOString().split('T')[0] : fromDate;
    const isLight:string = localStorage.getItem('theme') || 'light';





    const fetchData = async <T, >(url: string, setter: (data: T) => void): Promise<void> => {
        if (!token || user?.role !== 'superadmin') return;
        setLoading(true);
        try {
            const response = await fetch(url, {
                headers: {
                    Authorization: `Bearer ${token}`,
                    Accept: 'application/json',
                },
            });
            if (!response.ok) throw new Error(`Failed to fetch data from ${url}`);
            if (response.status === 204) {
                setter([] as unknown as T); // Handle no content
                return;
            }

            if (response.status === 202) {
                toast.info('Ticket qabul qilindi, lekin qo\'shimcha tekshiruv talab qilinadi.');
            }
            if (response.status === 204) {
                toast.warning('Ticket qabul qilindi, lekin hech qanday kontent qaytarilmadi.');
            }
            if (response.status >= 400 && response.status < 500) {
                toast.error('Ticket yaratishda mijoz xatosi yuz berdi.');
            }
            if (response.status >= 500) {
                toast.error('Serverda ticket yaratishda xatolik yuz berdi.');
            }
            if (response.status === 304) {
                toast.info('Ticket yaratishda o\'zgartirishlar saqlanmadi (304 Not Modified).');
            }
            if (response.status === 301 || response.status === 302) {
                toast.info('Ticket yaratishda yo\'naltirish yuz berdi.');
            }
            if (response.status === 403) {
                toast.error('Ticket yaratishda ruxsat rad etildi (403 Forbidden).');
            }
            if (response.status === 401) {
                logout();
                navigate('/login');
                toast.error('Ticket yaratishda avtorizatsiya xatosi (401 Unauthorized).');
            }
            const data: T = await response.json();
            setter(data);
        } catch (error) {
            console.error(`Error fetching ${url}:`, error);
        } finally {
            setLoading(false);
        }
    };

    // useEffect(() => {
    //     const fetchUserData = async () => {
    //         console.log(token)
    //
    //          try {
    //              setLoading(false);
    //
    //              if (!localStorage.getItem('token')) return;
    //             const meRes = await axios.get<UserData>(
    //                 `${import.meta.env.VITE_API_URL}/me`,
    //                 {
    //                     headers: {
    //                         Authorization: `Bearer ${localStorage.getItem('token')}`,
    //                         Accept: "application/json",
    //                     },
    //                 }
    //             ).then(date => console.log(date))
    //
    //             console.log(meRes)
    //         } catch (error) {
    //             console.error("Failed to fetch user data:", error);
    //         }
    //     };
    //     fetchUserData();
    // }, [token]);

    useEffect(() => {
        if (!fromDate || !toDate) return;

        const endpoints = [
            {url: `${import.meta.env.VITE_API_URL}/tickets/statistics`, setter: setTicketStats},
            {url: `${import.meta.env.VITE_API_URL}/tickets/weekly-ticket-stats`, setter: setWeeklyStats},
            {url: `${import.meta.env.VITE_API_URL}/tickets/category-statistics`, setter: setCategoryStats},
            // { url: `${import.meta.env.VITE_API_URL}/tickets/priority-statistics`, setter: setPriorityStats },
            {url: `${import.meta.env.VITE_API_URL}/tickets/top-users`, setter: setTopUsers},
            {
                url: `${import.meta.env.VITE_API_URL}/tickets/filterStatistics?from=${fromDate}&to=${toDate}`,
                setter: setFilteredStats,
            },
        ];
        //@ts-ignore
        endpoints.forEach(({url, setter}) => fetchData(url, setter));
    }, [token , toDate , fromDate , isLight]);

    return (
        <div className="  min-h-screen">
            <div className=" mx-auto space-y-6">
                <h2 className="text-2xl font-semibold text-gray-900 dark:text-gray-300">Dashboard</h2>

                {
                    user?.role === 'superadmin' ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 w1500:grid-cols-4 gap-4">
                            {loading && (
                                <div className="col-span-1 md:col-span-2 lg:col-span-4">
                                    <p className="text-sm text-gray-600">Yuklanmoqda...</p>
                                </div>
                            )}
                            {ticketStats && (
                                <div className="bg-white rounded-xl p-6 shadow-sm dark:bg-bgDarkTwo">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">Ticket Holati</h3>
                                    <StatusChart  stats={ticketStats}/>
                                </div>
                            )}
                            {weeklyStats && (
                                <div className="bg-white rounded-xl p-6 shadow-sm dark:bg-bgDarkTwo">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">Haftalik Statistikalar</h3>
                                    <WeeklyStatsChart    stats={weeklyStats}/>
                                </div>
                            )}
                            {categoryStats.length > 0 && (
                                <div className="bg-white rounded-xl p-6 shadow-sm dark:bg-bgDarkTwo">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">Kategoriya bo'yicha
                                        taqsimot</h3>
                                    <CategoryChart stats={categoryStats}/>
                                </div>
                            )}
                            {topUsers.length > 0 && (
                                <div className="bg-white rounded-xl p-6 shadow-sm dark:bg-bgDarkTwo">
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">Eng muammoli
                                        foydalanuvchilar</h3>
                                    <TopUsersTable users={topUsers}/>
                                </div>
                            )}
                        </div>
                    )
                        :
                        null
                }
                <div
                    className={"bg-white rounded-xl p-6 shadow-sm grid grid-cols-1 md:grid-cols-2 w1500:grid-cols-3 gap-4  dark:bg-bgDarkTwo"}>
                    {
                        user?.role === 'superadmin' ? (
                                <>
                                    <div className="dark:bg-bgDarkTwo p-3 rounded-xl">
                                        <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">
                                            Sana bo'yicha filtr
                                        </h3>

                                        <Calendar

                                            selectRange={true}
                                            onChange={(value) => setDateRange(value as [Date, Date])}
                                            value={dateRange}
                                            className="calendar-custom rounded-xl border p-2 dark:border-gray-600  "
                                            maxDate={new Date()}
                                            minDate={new Date('2025-09-01')}

                                        />

                                        {dateRange && (
                                            <p className="text-sm text-gray-600 mt-2 dark:text-gray-300">
                                                Tanlangan oraliq: <b>{fromDate}</b> - <b>{toDate}</b>
                                            </p>
                                        )}
                                    </div>

                                       <div className={''}>
                                           {loading && (
                                               <div className="col-span-1 md:col-span-2 lg:col-span-4">
                                                   <p className="text-sm text-gray-600">Yuklanmoqda...</p>
                                               </div>
                                           )}
                                           {filteredStats && filteredStats.total > 0 ? (
                                               <div className="bg-white rounded-xl p-6 shadow-sm dark:bg-bgDarkTwo border">
                                                   <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">Filtrlangan
                                                       Statistikalar</h3>
                                                   <FilteredStatsChart stats={filteredStats}/>
                                               </div>
                                           ) : (
                                               !loading && (
                                                   <div className="bg-white rounded-xl p-6 shadow-sm">
                                                       <p className="text-sm text-gray-600">Filtrlangan ma'lumotlar mavjud emas</p>
                                                   </div>
                                               )
                                           )}
                                       </div>
                                        <div>
                                            {filteredStats && filteredStats.by_category.length > 0 && (
                                                <div className="bg-white rounded-xl p-6 shadow-sm dark:bg-bgDarkTwo border">
                                                    <h3 className="text-lg font-semibold text-gray-900 mb-4 dark:text-gray-300">Filtrlangan
                                                        Kategoriyalar</h3>
                                                    <FilteredCategoryChart stats={filteredStats.by_category}/>
                                                </div>
                                            )}
                                        </div>
                                </>
                            )
                            :
                            (
                                <div className="p-6   text-gray-400 text-center   w-full">Ma'lumotlar topilmadi</div>
                            )
                    }
                </div>


            </div>
        </div>
    );
};

export default TicketDashboard;
