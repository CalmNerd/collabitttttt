import React from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

interface PaginationProps {
  currentPage: number;
  totalPages: number;
  onPageChange: (page: number) => void;
  onPreviousPage: () => void;
  onNextPage: () => void;
}

const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  onPageChange,
  onPreviousPage,
  onNextPage,
}) => {
  const getPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;

    if (totalPages <= maxVisiblePages) {
      // Show all pages if total pages is less than or equal to maxVisiblePages
      for (let i = 1; i <= totalPages; i++) {
        pages.push(i);
      }
    } else {
      // Always show first page
      pages.push(1);

      let startPage = Math.max(2, currentPage - 1);
      let endPage = Math.min(totalPages - 1, currentPage + 1);

      // Adjust if we're near the start
      if (currentPage <= 3) {
        endPage = 4;
      }

      // Adjust if we're near the end
      if (currentPage >= totalPages - 2) {
        startPage = totalPages - 3;
      }

      // Add ellipsis after first page if needed
      if (startPage > 2) {
        pages.push(-1); // -1 represents ellipsis
      }

      // Add middle pages
      for (let i = startPage; i <= endPage; i++) {
        pages.push(i);
      }

      // Add ellipsis before last page if needed
      if (endPage < totalPages - 1) {
        pages.push(-2); // -2 represents ellipsis
      }

      // Always show last page
      pages.push(totalPages);
    }

    return pages;
  };

  return (
    <div className="relative w-full bg-white flex justify-center items-center gap-2 py-4">
      <button
        onClick={onPreviousPage}
        disabled={currentPage === 1}
        className={`px-3 py-1.5 ${currentPage === 1
            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
            : 'bg-[#F37321] text-white hover:bg-[#d65d0f] cursor-pointer transition-colors duration-300'
          }`}
      >
        <ChevronLeft className="w-5 h-5" />
      </button>

      {getPageNumbers().map((pageNum, index) => {
        if (pageNum < 0) {
          // Render ellipsis
          return <span key={pageNum} className="px-2 py-1">...</span>;
        }

        return (
          <button
            key={index}
            onClick={() => onPageChange(pageNum)}
            className={`px-3 py-1 cursor-pointer transition-colors duration-300 ${currentPage === pageNum
                ? 'bg-[#F37321] text-white'
                : 'bg-gray-200 text-black hover:bg-[#F37321] hover:text-white'
              }`}
          >
            {pageNum}
          </button>
        );
      })}

      <button
        onClick={onNextPage}
        disabled={currentPage === totalPages}
        className={`px-3 py-1.5 ${currentPage === totalPages
            ? 'bg-gray-200 text-gray-500 cursor-not-allowed'
            : 'bg-[#F37321] text-white hover:bg-[#d65d0f] cursor-pointer transition-colors duration-300'
          }`}
      >
        <ChevronRight className="w-5 h-5 " />
      </button>
    </div>
  );
};

export default Pagination;