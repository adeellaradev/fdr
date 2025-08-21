import React, { JSX } from 'react';

export default function Pagination({ currentPage, totalPages, onPageChange }): JSX.Element {
    return (
        <div className="flex items-center justify-end space-x-2 mt-4">
            <button
                onClick={() => onPageChange(currentPage - 1)}
                disabled={currentPage === 1}
                className="px-3 py-1.5 text-xs rounded-md h-7 bg-theme-primary hover:bg-theme-primary-opacity text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
                Prev
            </button>

            <span className="text-sm text-gray-700 dark:text-gray-300">
        Page {currentPage} of {totalPages}
    </span>

            <button
                onClick={() => onPageChange(currentPage + 1)}
                disabled={currentPage === totalPages}
                className="px-3 py-1.5 text-xs rounded-md h-7 bg-theme-primary hover:bg-theme-primary-opacity text-white disabled:opacity-50 disabled:cursor-not-allowed transition"
            >
                Next
            </button>
        </div>

    );
}
