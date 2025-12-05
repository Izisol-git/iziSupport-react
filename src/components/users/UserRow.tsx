import { Pencil, Trash2 } from "lucide-react";
import type { User } from "@/interface";

interface UserRowProps {
  user: User;
  onEdit: (user: User) => void;
  onDelete: (user: User) => void;
}

const UserRow: React.FC<UserRowProps> = ({ user, onEdit, onDelete }) => {
  return (
    <div className="block sm:table-row border-b border-gray-100 sm:hover:bg-gray-50 dark:hover:bg-gray-600 p-4 sm:p-0 bg-white sm:bg-transparent rounded-lg sm:rounded-none shadow sm:shadow-none dark:bg-bgDarkTwo">
      <div className="sm:table-cell sm:py-4 sm:px-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-gradient-to-tl from-red-200 to-blue-300 flex items-center justify-center">
            {user?.name?.split(" " , 2).map((value)=>(<span className="text-gray-600 font-medium">{value[0]}</span>)) ?? "?"}
          </div>
          <div>
            <div className="font-medium text-gray-900 dark:text-gray-300">{user?.name}</div>
            <div className="text-sm text-gray-500 dark:text-gray-300">{user?.email}</div>
          </div>
        </div>
      </div>
      <div className="sm:table-cell sm:py-4 sm:px-4 text-sm text-gray-600 mt-2 sm:mt-0 dark:text-gray-300">{user?.email}</div>
      <div className="sm:table-cell sm:py-4 sm:px-4 text-sm text-gray-600 mt-2 sm:mt-0 dark:text-gray-300">{user?.role}</div>
      <div className="sm:table-cell sm:py-4 sm:px-4 text-sm text-gray-600 mt-2 sm:mt-0 dark:text-gray-300">{user?.department?.name}</div>
      <div className="sm:table-cell sm:py-4 sm:px-4 text-sm text-gray-600 mt-2 sm:mt-0 dark:text-gray-300">
        {user?.phone ? (
          <a href={`tel:${user.phone}`} className="text-blue hover:underline" title="Telefon qilish">
            {user.phone}
          </a>
        ) : (
          "-"
        )}
      </div>
      <div className="sm:table-cell sm:py-4 sm:px-4 text-sm text-gray-600 mt-2 sm:mt-0 dark:text-gray-300">
        {user?.telegram ? (
          <a
            href={`https://t.me/${user.telegram.replace("@", "")}`}
            className="text-blue hover:underline"
            target="_blank"
            rel="noopener noreferrer"
            title="Telegramda ochish"
          > 
            {user.telegram}
          </a>
        ) : (
          "-"
        )}
      </div>
      <div className="sm:table-cell sm:py-4 sm:px-4 mt-4 sm:mt-0">
        <div className="flex items-center gap-2">
          <button
            onClick={() => onEdit(user)}
            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors h-10 w-10 flex items-center justify-center"
            title="Tahrirlash"
          >
            <Pencil size={20} />
          </button>
          <button
            onClick={() => onDelete(user)}
            className="p-2 text-purple-600 hover:bg-purple-50 rounded-lg transition-colors h-10 w-10 flex items-center justify-center"
            title="O‘chirish"
          >
            <Trash2 size={20} />
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserRow;