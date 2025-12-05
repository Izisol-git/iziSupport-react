import type { Notification, PaginationLink } from '@/interface';
import NotificationRow from './NotofocationRow';
import NotificationCard from './NotificationCard';
import Pagination from './Paginition';
import { useState, useEffect } from 'react';

interface NotificationTableProps {
  notifications: Notification[];
  currentPage: number;
  totalPages: number;
  paginationLinks: PaginationLink[];
  onPageChange: (url: string | null) => void;
  onMarkAsRead: (id: string) => void;
  loading?: boolean;
}

export default function NotificationTable({
  notifications,
  currentPage,
  totalPages,
  paginationLinks,
  onPageChange,
  onMarkAsRead,
  loading,
}: NotificationTableProps) {
  const [isMobile, setIsMobile] = useState(false);


  useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  const renderLoader = () => (
    <div className="flex flex-col gap-3 animate-pulse">
      {[...Array(3)].map((_, i) => (
        <div
          key={i}
          className="h-16 bg-gray-200 dark:bg-gray-700 rounded-xl"
        ></div>
      ))}
    </div>
  );

  return (
    <>
      {isMobile ? (
        <div className="space-y-3">
          {loading ? (
            renderLoader()
          ) : notifications.length > 0 ? (
            notifications.map((notif) => (
              <NotificationCard
                key={notif.id}
                notification={notif}
                onMarkAsRead={onMarkAsRead}
              />
            ))
          ) : (
            <div className="text-center py-8 text-gray-400">
              <div className="text-4xl mb-2">📭</div>
              <p>Bildirishnomalar mavjud emas</p>
            </div>
          )}
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-200 ">
                <th className="text-left py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm font-medium text-gray-600 dark:text-white">
                  Ticket ID
                </th>
                <th className="text-left py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm font-medium text-gray-600 dark:text-white">
                  Xabar
                </th>
                <th className="hidden md:table-cell text-left py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm font-medium text-gray-600 dark:text-white">
                  Tavsif
                </th>
                <th className="text-left py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm font-medium text-gray-600 dark:text-white">
                  Sana
                </th>
                <th className="text-left py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm font-medium text-gray-600 dark:text-white">
                  Holat
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [...Array(5)].map((_, i) => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={5} className="p-4">
                      <div className="h-5 bg-gray-200 dark:bg-gray-700 rounded"></div>
                    </td>
                  </tr>
                ))
              ) : notifications.length > 0 ? (
                notifications.map((notif) => (
                  <NotificationRow
                    key={notif.id}
                    notification={notif}
                    onMarkAsRead={onMarkAsRead}
                  />
                ))
              ) : (
                <tr>
                  <td colSpan={5} className="p-6 text-center text-gray-400">
                    <div className="text-4xl mb-2">📭</div>
                    <p>Bildirishnomalar mavjud emas</p>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      <div className="flex flex-col sm:flex-row items-center justify-between px-3 sm:px-4 lg:px-6 py-4 border-t border-gray-200 gap-4 sm:gap-0">
        <div className="text-sm text-gray-600 dark:text-white">
          Jami bildirishnomalar:{' '}
          {loading ? <span className="animate-pulse">...</span> : notifications.length || 0}
        </div>
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          paginationLinks={paginationLinks}
          onPageChange={onPageChange}
        />
      </div>
    </>
  );
}
