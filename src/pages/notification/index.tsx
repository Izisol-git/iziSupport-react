import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Pusher from 'pusher-js';
import { ToastContainer, toast } from 'react-toastify';
import 'react-toastify/dist/ReactToastify.css';
import NotificationTable from '@/components/notification/NotificationTable';
import type { Notification, NotificationsResponse, PaginationLink, NotificationData } from '@/interface';

export default function NotificationPage() {
  const { token, user, logout } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [paginationLinks, setPaginationLinks] = useState<PaginationLink[]>([]);

  const fetchNotifications = async (page: number = 1) => {
    if (!token) return;
    try {
      const res = await fetch(`${import.meta.env.VITE_API_URL}/notifications?page=${page}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      });
      if (!res.ok) throw new Error('Failed to fetch notifications');
      const data: NotificationsResponse = await res.json();

      setNotifications(data.data);
      console.log(data.data);
      setCurrentPage(data.current_page);
      setTotalPages(data.last_page);
      setPaginationLinks(data.links);
    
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
    } catch (error) {
      console.error('Notification fetch error:', error);
      toast.error('Bildirishnomalar yuklanmadi');
    }
  };

  useEffect(() => {
    void fetchNotifications(currentPage);
    if (!token || !user) return;

    const pusher = new Pusher(`${import.meta.env.VITE_PUSHER_APP_KEY}`, {
      cluster: `${import.meta.env.VITE_PUSHER_APP_CLUSTER}`,
      forceTLS: true,
      authEndpoint: `${import.meta.env.VITE_API_URL}/broadcasting/auth`,
      auth: {
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: 'application/json',
        },
      },
    });

    console.log(pusher)

    const channel = pusher.subscribe(`private-App.Models.User.${user.id}`);
    channel.bind(
      'Illuminate\\Notifications\\Events\\BroadcastNotificationCreated',
      (e: NotificationData & { id?: string }) => {
        toast.info(e.message || 'Yangi ticket yaratildi!');
        setNotifications((prev) => [
          {
            id: e.id || `temp-${Date.now()}`,
            type: 'App\\Notifications\\TicketCreatedNotification',
            notifiable_type: 'App\\Models\\User',
            notifiable_id: typeof user.id === 'string' ? parseInt(user.id, 10) : user.id,
            data: {
              ticket_id: e.id || undefined,
              message: e.message,
              description: e.description,
              priority: e.priority,
              user_name: e.user?.name,
              category: e.category,
              department: e.department,
              created_at: e.created_at,
            },
            read_at: null,
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString(),
          } as Notification,
          ...prev,
        ]);
      }
    );

    return () => {
      channel.unbind_all();
      channel.unsubscribe();
      pusher.disconnect();
    };
  }, [token, user, currentPage]);

  const handlePageChange = (url: string | null) => {
    if (!url) return;
    const page = new URL(url).searchParams.get('page');
    if (page) {
      setCurrentPage(Number(page));
      fetchNotifications(Number(page));
    }
  };

  return (
    <div className="bg-white rounded-lg shadow-sm border border-gray-200 dark:border-none  p-3 sm:p-4 lg:p-6 dark:bg-bgDarkTwo">
      <h2 className="text-lg sm:text-xl font-semibold text-gray-900 mb-4 sm:mb-6 dark:text-white">
        Bildirishnomalar
      </h2>
      <NotificationTable
        notifications={notifications}
        currentPage={currentPage}
        totalPages={totalPages}
        paginationLinks={paginationLinks}
        onPageChange={handlePageChange}
        onMarkAsRead={async (id: string) => {
          if (!token) return;
          try {
            const res = await fetch(`${import.meta.env.VITE_API_URL}/notifications/${id}/read`, {
              method: 'POST',
              headers: {
                Authorization: `Bearer ${token}`,
                Accept: 'application/json',
                'Content-Type': 'application/json',
              },
            });
            if (!res.ok) throw new Error('Failed to mark as read');
            await fetchNotifications(currentPage);
          } catch (error) {
            console.error('Mark as read error:', error);
            toast.error("Bildirishnoma o'qilgan deb belgilashda xato");
          }
        }}
      />
      <ToastContainer
        position="top-right"
        autoClose={5000}
        className="mt-16 sm:mt-0"
      />
    </div>
  );
}



// BROADCAST_DRIVER=pusher
// PUSHER_APP_ID=2051976
// PUSHER_APP_KEY=52ed9e8125a77df1e1b6
// PUSHER_APP_SECRET=5685c9bd76471f0da297
// PUSHER_APP_CLUSTER=ap2
