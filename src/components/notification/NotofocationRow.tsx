import type { Notification } from '@/interface';
import Check from '@/assets/Check.png';
import Close from '@/assets/close.png';

interface NotificationRowProps {
  notification: Notification;
  onMarkAsRead: (id: string) => void;
}

export default function NotificationRow({ notification, onMarkAsRead }: NotificationRowProps) {
  return (
    <tr
      className={`border-b border-gray-100 hover:bg-gray-50 dark:hover:bg-gray-600 cursor-pointer transition-colors ${
        notification.read_at ? '' : 'bg-purple-50 dark:bg-gray-600'
      } `}
      onClick={() => !notification.read_at && onMarkAsRead(notification.id)}
    >
      <td className="py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm text-gray-600 dark:text-gray-300">
        {notification.data.ticket_id ? (
          <span className="font-medium text-purple-600 dark:text-gray-300">
            #{notification.data.ticket_id}
          </span>
        ) : (
          '-'
        )}
      </td>
      <td className="py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm text-gray-900 dark:text-gray-300">
        <div className="line-clamp-2">
          {notification.data.message ?? '-'}
        </div>
      </td>
      <td className="hidden md:table-cell py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm text-gray-600 dark:text-gray-300">
        <div className="line-clamp-2">
          {notification.data.description ?? '-'}
        </div>
      </td>
      <td className="py-3 px-4 lg:py-4 lg:px-6 text-xs lg:text-sm text-gray-600 dark:text-gray-300">
        <div className="whitespace-nowrap">
          {new Date(notification.created_at).toLocaleDateString('uz-UZ', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit',
          })}
        </div>
      </td>
      <td className="py-3 px-4 lg:py-4 lg:px-6">
        <span
          className={`inline-flex items-center gap-2 px-2 py-1 rounded-full text-xs font-medium whitespace-nowrap ${
            notification.read_at ? 'bg-emerald-100 text-emerald-800 dark:bg-gray-300 dark:text-gray-800' : 'bg-rose-100  text-rose-800'
          }`}
        >
          <img
            src={notification.read_at ? Check : Close}
            alt={notification.read_at ? 'Read' : 'Unread'}
            className="w-3 h-3 flex-shrink-0"
          />
          <span className="hidden sm:inline">
            {notification.read_at ? "O'qilgan" : "O'qilmagan"}
          </span>
        </span>
      </td>
    </tr>
  );
}