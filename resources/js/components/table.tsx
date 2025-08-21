import TableSkeleton from '@/components/ui/tableSkeleton';
import { ArrowDownIcon, ArrowUpIcon } from '@shopify/polaris-icons';
import { JSX } from 'react';

interface Column {
    label: string;
    key?: string;
    sortKey?: string;
    sortable?: boolean;
    width?: string;
    render?: (item: any, index?: number) => React.ReactNode;
}

interface TableProps {
    columns: Column[];
    data: any[];
    loading: boolean;
    sortBy?: string;
    sortDirection?: 'asc' | 'desc';
    onSort?: (sortKey: string, direction: 'asc' | 'desc') => void;
}

export default function Table({ columns, data, loading, sortBy, sortDirection, onSort }: TableProps): JSX.Element {
    if (loading) {
        return <TableSkeleton />;
    }

    const handleSort = (column: Column) => {
        if (!column.sortable || !onSort) return;

        const sortKey = column.sortKey || column.key || column.label.toLowerCase();
        const newDirection = sortBy === sortKey && sortDirection === 'asc' ? 'desc' : 'asc';
        onSort(sortKey, newDirection);
    };

    const getSortIcon = (column: Column) => {
        if (!column.sortable || !sortBy) return null;

        const sortKey = column.sortKey || column.key || column.label.toLowerCase();
        if (sortBy !== sortKey) return <ArrowDownIcon className="size-4 fill-white opacity-30" />;

        return sortDirection === 'asc' ? <ArrowUpIcon className="size-4 fill-white" /> : <ArrowDownIcon className="size-4 fill-white" />;
    };

    return (
        <table className="min-w-full table-fixed">
            <thead className="bg-gray-100 dark:bg-gray-800">
                <tr>
                    {columns.map((col, index) => (
                        <th
                            key={index}
                            className={`px-4 py-2.5 text-left text-xs text-gray-900 dark:text-gray-100 ${
                                col.sortable ? 'cursor-pointer select-none hover:bg-gray-200 dark:hover:bg-gray-700' : ''
                            }`}
                            style={col.width ? { width: col.width } : { width: '128px' }}
                            onClick={() => handleSort(col)}
                        >
                            <div className="flex items-center gap-1 whitespace-nowrap">
                                {col.label}
                                {col.sortable && getSortIcon(col)}
                            </div>
                        </th>
                    ))}
                </tr>
            </thead>
            <tbody>
                {data.length > 0 ? (
                    data.map((row, idx) => {
                        const isLastRow = idx === data.length - 1;
                        return (
                            <tr
                                key={row.id || idx}
                                className="text-gray-900 transition-colors hover:bg-gray-200 dark:text-gray-100 dark:hover:bg-gray-700"
                            >
                                {columns.map((col, index) => (
                                    <td
                                        key={index}
                                        className={`h-[61px] border-r-0 border-l-0 px-4 py-2.5 text-xs dark:border-gray-700 ${isLastRow ? 'border-t border-gray-200' : 'border border-gray-200'}`}
                                    >
                                        {col.render ? col.render(row, idx) : row[col.key]}
                                    </td>
                                ))}
                            </tr>
                        );
                    })
                ) : (
                    <tr>
                        <td colSpan={columns.length} className="px-4 py-4 text-center text-gray-500 dark:text-gray-400">
                            No data found.
                        </td>
                    </tr>
                )}
            </tbody>
        </table>
    );
}
