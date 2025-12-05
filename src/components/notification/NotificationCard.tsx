import type { Notification } from '@/interface';
import Check from '@/assets/Check.png';
import Close from '@/assets/close.png';
import { Clock, User, Tag, Building, AlertCircle } from 'lucide-react';

interface NotificationCardProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}



export default function NotificationCard({ notification, onMarkAsRead }: NotificationCardProps) {
  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
    console.log(notification);
    if (diffInSeconds < 60) return 'Hozir';
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} daqiqa oldin`;
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} soat oldin`;
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} kun oldin`;
    
    return date.toLocaleDateString('uz-UZ', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getPriorityColor = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'yuqori':
        return 'bg-red-100 text-red-800 border-red-200';
      case 'medium':
      case "o'rta":
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'low':
      case 'past':
        return 'bg-green-100 text-green-800 border-green-200';
      default:
        return 'bg-blue text-blue border-blue';
    }
  };

  const getPriorityIcon = (priority?: string) => {
    switch (priority?.toLowerCase()) {
      case 'high':
      case 'yuqori':
        return <AlertCircle className="w-3 h-3 text-red-600" />;
      default:
        return null;
    }
  };

  return (
    <div
      className={`relative border rounded-xl p-4 cursor-pointer transition-all duration-300 hover:shadow-lg active:scale-[0.98] ${
        notification?.read_at 
          ? 'bg-white border-gray-200 hover:border-gray-300' 
          : 'bg-gradient-to-br from-purple-50 to-blue border-purple-200 shadow-sm hover:shadow-md '
      } dark:bg-[#3A3A3A]`}
      onClick={() => !notification?.read_at && onMarkAsRead(notification?.id)}
    >
      {/* Unread indicator */}
      {!notification?.read_at && (
        <div className="absolute top-3 right-3 w-3 h-3 bg-purple-500 rounded-full animate-pulse" />
      )}

      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex-1">
          {notification?.data.ticket_id ? (
            <div className="flex items-center gap-2 mb-1">
              <span className="inline-flex items-center px-2 py-1 rounded-md bg-purple-100 text-purple-800 text-xs font-semibold ">
                #{notification?.data.ticket_id}
              </span>
              {notification?.data.priority && (
                <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-medium border ${getPriorityColor(notification?.data?.priority)}`}>
                  {getPriorityIcon(notification?.data?.priority)}
                  {notification?.data?.priority}
                </span>
              )}
            </div>
          ) : (
            <div className="flex items-center gap-2 mb-1">
              <div className="w-2 h-2 bg-gray-400 rounded-full" />
              <span className={`text-xs text-gray-500 ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>Umumiy bildirishnoma</span>
            </div>
          )}
        </div>

        <div className="flex items-center gap-2 ml-2">
          <span
            className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full text-xs font-medium ${
              notification?.read_at ? 'bg-emerald-100 text-emerald-800' : 'bg-orange-100 text-orange-800'
            }`}
          >
            <img
              src={notification?.read_at ? Check : Close}
              alt={notification?.read_at ? 'Read' : 'Unread'}
              className="w-3 h-3"
            />
            {notification?.read_at ? "O'qilgan" : "Yangi"}
          </span>
        </div>
      </div>

      {/* Message Content */}
      <div className="mb-4">
        <h3 className={`text-sm font-semibold text-gray-900 mb-2 leading-5 ${notification?.read_at ? 'dark:text-gray-300' : ''} `}>
          {notification?.data?.message || 'Bildirishnoma'}
        </h3>
        {notification?.data?.description && (
          <p className={`text-sm text-gray-600 line-clamp-3 leading-5 ${notification?.read_at ? 'dark:text-gray-400' : ''}`}>
            {notification?.data?.description}
          </p>
        )}
      </div>

      {/* Additional Information */}
      <div className="space-y-2 mb-4">
        {notification?.data?.category && (
          <div className="flex items-center gap-2 text-xs">
            <Tag className="w-3 h-3 text-gray-400" />
            <span className={`text-gray-600 ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>Kategoriya:</span>
            <span className={`text-gray-800 font-medium ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>{notification?.data?.category}</span>
          </div>
        )}

        {notification?.data?.department && (
          <div className="flex items-center gap-2 text-xs">
            <Building className="w-3 h-3 text-gray-400" />
            <span className={`text-gray-600 ${notification?.read_at ? 'dark:text-gray-300'    : ''}`}>Bo'lim:</span>
            <span className={`text-gray-800 font-medium ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>{notification?.data?.department?.name}</span>
          </div>
        )}

        {notification?.data?.user_name && (
          <div className="flex items-center gap-2 text-xs">
            <User className="w-3 h-3 text-gray-400" />
            <span className={`text-gray-600 ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>Yaratuvchi:</span>
            <span className={`text-gray-800 font-medium ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>{notification?.data?.user_name}</span>
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="flex items-center justify-between pt-3 border-t border-gray-100">
        <div className={`flex items-center gap-2 text-xs text-gray-500 ${notification?.read_at ? 'dark:text-gray-300' : ''}`}>
          <Clock className="w-3 h-3" />
          <span>{formatDate(notification?.created_at)}</span>
        </div>

        {!notification?.read_at && (
          <div className="text-xs text-purple-600 font-medium">
            O'qish uchun bosing
          </div>
        )}
      </div>

      {/* Loading overlay when marking as read */}
      {!notification?.read_at && (
        <div className="absolute inset-0 bg-white/70 opacity-0 hover:opacity-100 transition-opacity duration-200 rounded-xl flex items-center justify-center">
          <div className="bg-purple-600 text-white px-3 py-1 rounded-full text-xs font-medium">
            O'qilgan deb belgilash
          </div>
        </div>
      )}
    </div>
  );
}
