import React from "react";

const UserSkeleton: React.FC = () => {
  const skeletonRows = Array(7).fill(0);

  return (
    <tbody>
      {skeletonRows.map((_, i) => (
        <tr key={i} className="border-b border-gray-100 dark:border-gray-700 animate-pulse">
          {/* User Column (Avatar + Name/Email) */}
          <td className="py-4 px-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-200 dark:bg-gray-600"></div>
              <div className="flex flex-col gap-2">
                <div className="h-4 w-24 bg-gray-200 dark:bg-gray-600 rounded"></div>
                <div className="h-3 w-32 bg-gray-200 dark:bg-gray-600 rounded"></div>
              </div>
            </div>
          </td>
          {/* Email Column */}
          <td className="py-4 px-6">
            <div className="h-4 w-40 bg-gray-200 dark:bg-gray-600 rounded"></div>
          </td>
          {/* Role Column */}
          <td className="py-4 px-6">
            <div className="h-4 w-20 bg-gray-200 dark:bg-gray-600 rounded"></div>
          </td>
          {/* Phone Column */}
          <td className="py-4 px-6">
            <div className="h-4 w-28 bg-gray-200 dark:bg-gray-600 rounded"></div>
          </td>
          {/* Telegram Column */}
          <td className="py-4 px-6">
            <div className="h-4 w-32 bg-gray-200 dark:bg-gray-600 rounded"></div>
          </td>
          {/* Registered Column */}
          <td className="py-4 px-6">
            <div className="h-4 w-24 bg-gray-200 dark:bg-gray-600 rounded"></div>
          </td>
          {/* Actions Column */}
          <td className="py-4 px-6">
            <div className="flex items-center gap-2">
              <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded-lg"></div>
              <div className="h-8 w-8 bg-gray-200 dark:bg-gray-600 rounded-lg"></div>
            </div>
          </td>
        </tr>
      ))}
    </tbody>
  );
};

export default UserSkeleton;