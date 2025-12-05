import type { PaginatedUsers } from "@/interface";
import React from "react";

interface PaginationProps {
  usersData: PaginatedUsers;
  handlePageChange: (pageNum: number) => void;
}

const Pagination: React.FC<PaginationProps> = ({ usersData, handlePageChange }) => {
  return (
    <div className="flex flex-col sm:flex-row items-center justify-between px-4 py-4 border-t border-gray-200 gap-4">
      <div className="text-sm text-gray-600 dark:text-gray-300">
        Total users: {usersData.total} | Showing {usersData.from || 0} to {usersData.to || 0}
      </div>
      <div className="flex items-center gap-2 flex-wrap justify-center">
        {usersData?.links?.map((link, index) => (
          <button
            key={index}
            disabled={!link.url}
            onClick={() => {
              if (link.url) {
                const pageNum = new URL(link.url).searchParams.get("page");
                if (pageNum) handlePageChange(Number(pageNum));
              }
            }}
            className={`w-10 h-10 flex items-center justify-center rounded text-sm ${
              link.active
                ? "bg-purple-600 text-white"
                : link.url
                ? "text-gray-600 hover:bg-gray-100"
                : "text-gray-400 cursor-not-allowed"
            }`}
            dangerouslySetInnerHTML={{
              __html: link.label.includes("Previous") ? "«" : link.label.includes("Next") ? "»" : link.label,
            }}
          />
        ))}
      </div>
    </div>
  );
};

export default Pagination;