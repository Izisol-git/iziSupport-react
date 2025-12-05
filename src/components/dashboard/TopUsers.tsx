import type { TopUser } from '@/interface';

interface TopUsersTableProps {
  users: TopUser[];
}

const TopUsersTable: React.FC<TopUsersTableProps> = ({ users }) => {
  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b border-gray-200">
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">#</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">Ism</th>
            <th className="text-left py-4 px-6 text-sm font-medium text-gray-600 dark:text-gray-300">Ticketlar soni</th>
          </tr>
        </thead>
        <tbody>
          {users.map((user) => (
            <tr key={user.user_id} className="border-b border-gray-100 hover:bg-gray-50">
              <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">{user.user_id}</td>
              <td className="py-4 px-6 text-sm text-gray-900 dark:text-gray-300">{user.name}</td>
              <td className="py-4 px-6 text-sm text-gray-600 dark:text-gray-300">{user.ticket_count}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default TopUsersTable;