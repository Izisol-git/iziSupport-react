const DepartmentSkeleton: React.FC = () => {
  const skeletonRows = Array(5).fill(0);

  return (
    <>
      {skeletonRows.map((_, i) => (
        <tr
          key={i}
          className="animate-pulse border-b border-gray-100 hover:bg-gray-50"
        >
          <td className="py-4 px-6">
            <div className="h-4 w-10 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </td>

          <td className="py-4 px-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-gray-300 dark:bg-gray-700"></div>
              <div>
                <div className="h-4 w-24 bg-gray-300 dark:bg-gray-700 rounded mb-2"></div>
                <div className="h-3 w-16 bg-gray-200 dark:bg-gray-600 rounded"></div>
              </div>
            </div>
          </td>

          <td className="py-4 px-6">
            <div className="h-4 w-28 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </td>

          <td className="py-4 px-6">
            <div className="h-4 w-28 bg-gray-300 dark:bg-gray-700 rounded"></div>
          </td>

          <td className="py-4 px-6">
            <div className="flex items-center gap-2">
              <div className="h-9 w-9 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
              <div className="h-9 w-9 bg-gray-300 dark:bg-gray-700 rounded-lg"></div>
            </div>
          </td>
        </tr>
      ))}
    </>
  );
};

export default DepartmentSkeleton;
