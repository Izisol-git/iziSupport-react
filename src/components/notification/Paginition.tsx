import type { PaginationLink } from '@/interface';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  paginationLinks: PaginationLink[];
  onPageChange: (url: string | null) => void;
}

export default function Pagination({
  currentPage,
  totalPages,
  paginationLinks,
  onPageChange,
}: PaginationProps) {

  const prevLink = paginationLinks.find((link) => link.label.includes('Previous'));
  const nextLink = paginationLinks.find((link) => link.label.includes('Next'));

  return (
    <div className="flex items-center gap-2">
      <span className="text-xs sm:text-sm text-gray-600 mr-2 sm:mr-4">
        {totalPages > 0 ? `${currentPage} / ${totalPages}` : '0 / 0'}
      </span>

      {/* Mobile: Show only prev/next buttons */}
      <div className="flex items-center gap-1 sm:hidden">
        <button
          onClick={() => onPageChange(prevLink?.url || null)}
          disabled={!prevLink?.url}
          className="w-8 h-8 flex items-center justify-center rounded text-sm font-medium bg-gray-200 text-gray-600 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          «
        </button>
        <span className="px-3 py-1 text-sm font-medium text-gray-700">
          {currentPage}
        </span>
        <button
          onClick={() => onPageChange(nextLink?.url || null)}
          disabled={!nextLink?.url}
          className="w-8 h-8 flex items-center justify-center rounded text-sm font-medium bg-gray-200 text-gray-600 hover:bg-gray-300 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          »
        </button>
      </div>

      {/* Desktop/Tablet: Show all buttons */}
      <div className="hidden sm:flex items-center gap-1">
        {paginationLinks.map((link, index) => {
          const isNumber = !link.label.includes('Previous') && !link.label.includes('Next');
          
          // On tablet, limit the number of page buttons shown
          if (isNumber && window.innerWidth >= 768 && window.innerWidth < 1024) {
            const pageNum = parseInt(link.label);
            if (pageNum > currentPage + 2 || pageNum < currentPage - 2) {
              return null;
            }
          }

          return (
            <button
              key={index}
              onClick={() => onPageChange(link.url)}
              disabled={!link.url || link.active}
              className={`w-8 h-8 flex items-center justify-center rounded text-sm font-medium transition-colors ${
                link.active
                  ? 'bg-purple-600 text-white'
                  : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
              } disabled:opacity-50 disabled:cursor-not-allowed`}
            >
              {link.label.includes('Previous') 
                ? '«' 
                : link.label.includes('Next') 
                ? '»' 
                : link.label
              }
            </button>
          );
        })}
      </div>
    </div>
  );
}