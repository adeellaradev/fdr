export default function TableSkeleton(): JSX.Element {
  return (
    <div className="animate-pulse  overflow-hidden">
      <table className="min-w-full">
        <thead className="bg-gray-100 dark:bg-gray-800">
          <tr>
            {Array.from({ length: 6 }).map((_, index) => (
              <th
                key={index}
                className="px-4 py-3 text-left text-xs text-gray-300 dark:text-gray-600 w-32"
              >
                <div className="h-3 w-20 bg-gray-300 dark:bg-gray-600 rounded" />
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: 5 }).map((_, rowIdx) => (
            <tr key={rowIdx} className="border-t border-gray-200 dark:border-gray-700">
              {Array.from({ length: 6 }).map((_, colIdx) => (
                <td
                  key={colIdx}
                  className="px-4 py-3 text-xs border border-l-0 border-r-0 border-gray-200 dark:border-gray-700"
                >
                  <div className="h-3 w-full bg-gray-200 dark:bg-gray-700 rounded" />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
