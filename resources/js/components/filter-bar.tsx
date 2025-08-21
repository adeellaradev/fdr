import React, { JSX, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Search, ArrowUpDown, ChevronDown, ArrowUp, ArrowDown } from 'lucide-react';
import SearchFilter from '@/components/search-filter';

export interface FilterOption<T = string> {
    key: T;
    label: string;
    count?: number;
}

export interface SortOption<T = string> {
    key: T;
    label: string;
}

export interface SortCriteriaOption<T = string> {
    key: T;
    label: string;
}

export type SortDirection = 'asc' | 'desc';

// Helper function to convert old sort options to new structure
export function convertToSortCriteria<T extends string>(
    sortOptions: SortOption<T>[]
): { criteria: SortCriteriaOption<string>[], defaultCriteria: string, defaultDirection: SortDirection } {
    const criteriaMap = new Map<string, string>();

    sortOptions.forEach(option => {
        const key = String(option.key);
        if (key.endsWith('_asc')) {
            const base = key.replace('_asc', '');
            criteriaMap.set(base, option.label.replace(/\s*\(.*\)|\s*(asc|ascending|low to high|a-z|oldest|fewest).*$/i, ''));
        } else if (key.endsWith('_desc')) {
            const base = key.replace('_desc', '');
            criteriaMap.set(base, option.label.replace(/\s*\(.*\)|\s*(desc|descending|high to low|z-a|newest|most).*$/i, ''));
        }
    });

    const criteria: SortCriteriaOption<string>[] = Array.from(criteriaMap.entries()).map(([key, label]) => ({
        key,
        label: label.trim()
    }));

    return {
        criteria,
        defaultCriteria: criteria[0]?.key || 'name',
        defaultDirection: 'asc'
    };
}

interface FilterBarProps<FilterType = string, SortCriteriaType = string> {
    // Filter options
    filterOptions: FilterOption<FilterType>[];
    activeFilter: FilterType;
    onFilterChange: (filter: FilterType) => void;

    // Sort options - New structure
    sortCriteriaOptions: SortCriteriaOption<SortCriteriaType>[];
    sortCriteria: SortCriteriaType;
    sortDirection: SortDirection;
    onSortCriteriaChange: (criteria: SortCriteriaType) => void;
    onSortDirectionChange: (direction: SortDirection) => void;

    // Search
    searchTerm: string;
    onSearchChange: (search: string) => void;
    searchPlaceholder?: string;

    // Results count
    resultsCount: number;
    itemName?: string; // e.g., "products", "orders", "customers"

    // Layout options
    showFilters?: boolean; // Hide filter tabs when false, default true
    showSorting?: boolean; // Hide sorting dropdown when false, default true
}

export default function FilterBar<FilterType = string, SortCriteriaType = string>({
    filterOptions,
    activeFilter,
    onFilterChange,
    sortCriteriaOptions= [],
    sortCriteria,
    sortDirection,
    onSortCriteriaChange,
    onSortDirectionChange,
    searchTerm,
    onSearchChange,
    searchPlaceholder = "Search...",
    resultsCount,
    itemName = "items",
    showFilters = true,
    showSorting = true
}: FilterBarProps<FilterType, SortCriteriaType>): JSX.Element {
    const [isSearchMode, setIsSearchMode] = useState<boolean>(false);
    const [showSortDropdown, setShowSortDropdown] = useState<boolean>(false);

    const handleSearchClick = () => {
        setIsSearchMode(true);
    };

    const handleSearchCancel = () => {
        setIsSearchMode(false);
        onSearchChange('');
    };

    const handleSearchSubmit = () => {
        setIsSearchMode(false);
    };

    return (
        <div className='border rounded-tl-xl rounded-tr-xl p-2'>
            {isSearchMode ? (
                /* Expanded Search Mode */
                <div className="flex sm:flex-row flex-col sm:items-center gap-3 w-full">
                    <div className="flex-1">
                        <SearchFilter
                            value={searchTerm}
                            onChange={onSearchChange}
                            placeholder={searchPlaceholder}
                        />
                    </div>
                    <div className='flex gap-2 justify-center'>
                         <Button
                            onClick={handleSearchCancel}
                            className="bg-theme-secondary hover:bg-theme-secondary-opacity text-white h-8"
                            size="sm"
                        >
                            Cancel
                        </Button>
                        {/*<Button*/}
                        {/*    onClick={handleSearchSubmit}*/}
                        {/*    className="bg-theme-primary hover:bg-theme-primary-opacity text-white h-8"*/}
                        {/*    size="sm"*/}
                        {/*>*/}
                        {/*    Search*/}
                        {/*</Button>*/}
                    </div>
                </div>
            ) : (
                <div className={showFilters ? 'flex justify-between' : 'flex justify-end'}>
                    {/* Filter Tabs - Only show if showFilters is true */}
                    {showFilters && (
                        <div className="overflow-x-scroll mr-4 overflow-y-hidden scrollbar-hide">
                            <nav className="-mb-px flex space-x-4">
                                {filterOptions.map((filter) => (
                                    <button
                                        key={String(filter.key)}
                                        onClick={() => onFilterChange(filter.key)}
                                        className={`py-1 px-1 font-medium text-sm whitespace-nowrap transition-colors duration-200 cursor-pointer ${
                                            activeFilter === filter.key
                                                ? 'border-theme-primary text-white dark:text-theme-primary dark:border-theme-primary dark:bg-theme-secondary-opacity bg-theme-primary-opacity rounded-lg px-2'
                                                : 'border-transparent text-gray-500 hover:text-white hover:border-gray-300 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-theme-secondary-opacity hover:bg-theme-primary-opacity rounded-lg px-2'
                                        }`}
                                    >
                                        {filter.label}
                                        {/* {filter.count !== undefined && (
                                            <span className={`ml-2 py-0.5 px-2 rounded-full text-xs ${
                                                activeFilter === filter.key
                                                    ? 'bg-theme-primary text-white dark:bg-theme-primary'
                                                    : 'bg-gray-100 text-theme-secondary dark:bg-theme-secondary dark:text-white'
                                            }`}>
                                                {filter.count}
                                            </span>
                                        )} */}
                                    </button>
                                ))}
                            </nav>
                        </div>
                    )}

                    {/* Search and Sort Controls */}
                    <div className="flex justify-between items-center gap-2">
                        <div className="flex items-center gap-2 flex-1">
                            {/* Search Button */}
                            <button
                                onClick={handleSearchClick}
                                className="flex items-center gap-2 px-3 py-2 border rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 h-7"
                            >
                                <Search className="w-4 h-4" />
                            </button>

                            {/* Sort Dropdown - Only show if showSorting is true */}
                            {showSorting && (
                                <div className="relative">
                                    <button
                                        onClick={() => setShowSortDropdown(!showSortDropdown)}
                                        className="flex items-center gap-2 px-3 py-2 border rounded-md hover:bg-gray-50 dark:hover:bg-gray-700 h-7"
                                    >
                                        <ArrowUpDown className="w-4 h-4" />
                                    </button>

                                    {showSortDropdown && (
                                        <div className="absolute top-full right-0 mt-1 w-64 bg-white dark:bg-gray-800 border rounded-md shadow-lg z-10">
                                            <div className="py-1">
                                                {/* Sort Criteria Options */}
                                                {sortCriteriaOptions.map((criteria) => (
                                                    <button
                                                        key={String(criteria.key)}
                                                        onClick={() => {
                                                            onSortCriteriaChange(criteria.key);
                                                            setShowSortDropdown(false);
                                                        }}
                                                        className={`w-full text-left px-4 py-2 text-sm hover:bg-gray-100 dark:hover:bg-gray-700 ${
                                                            sortCriteria === criteria.key ? 'bg-blue-50 text-blue-600 dark:bg-blue-900 dark:text-blue-300' : ''
                                                        }`}
                                                    >
                                                        {criteria.label}
                                                    </button>
                                                ))}

                                                {/* Divider */}
                                                <div className="border-t border-gray-200 dark:border-gray-600 my-1"></div>

                                                {/* Sort Direction Toggle Button */}
                                                <div className="px-2 py-1">
                                                    <button
                                                        onClick={() => {
                                                            const newDirection = sortDirection === 'asc' ? 'desc' : 'asc';
                                                            onSortDirectionChange(newDirection);
                                                            setShowSortDropdown(false);
                                                        }}
                                                        className="w-full flex items-center justify-center gap-2 px-4 py-2 text-sm rounded-md transition-colors
                                                                bg-theme-primary text-white hover:bg-theme-primary-opacity"
                                                    >
                                                        {sortDirection === 'asc' ? (
                                                            <>
                                                                <ArrowUp className="w-3 h-3" />
                                                                <span>Ascending</span>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <ArrowDown className="w-3 h-3" />
                                                                <span>Descending</span>
                                                            </>
                                                        )}
                                                    </button>
                                                </div>

                                            </div>
                                        </div>
                                    )}
                                </div>
                            )}
                        </div>

                    </div>
                </div>
            )}
        </div>
    );
}
