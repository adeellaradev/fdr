import { Table } from '@radix-ui/themes';

interface RadixTableSkeletonProps {
    columns: number;
    rows?: number;
}

export default function RadixTableSkeleton({ columns, rows = 5 }: RadixTableSkeletonProps) {
    return (
        <Table.Root variant="surface" className="overflow-hidden !rounded-md animate-pulse">
            <Table.Header>
                <Table.Row className="cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-900/30">
                    {Array.from({ length: columns }).map((_, index) => (
                        <Table.ColumnHeaderCell key={index} className="!p-3">
                            <div className="h-3 w-20 bg-gray-300 dark:bg-gray-600 rounded" />
                        </Table.ColumnHeaderCell>
                    ))}
                </Table.Row>
            </Table.Header>
            <Table.Body>
                {Array.from({ length: rows }).map((_, rowIndex) => (
                    <Table.Row
                        key={rowIndex}
                        className="h-14 cursor-pointer text-xs transition-colors hover:bg-gray-100 dark:hover:bg-gray-800/30"
                    >
                        {Array.from({ length: columns }).map((_, colIndex) => (
                            <Table.Cell key={colIndex} className="align-middle">
                                <div className="flex h-full items-center !px-3">
                                    <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded" />
                                </div>
                            </Table.Cell>
                        ))}
                    </Table.Row>
                ))}
            </Table.Body>
        </Table.Root>
    );
}