import { ImportResponse } from '@/components/product-import-modal';

export default function ImportResponseSummary({ response }: { response: ImportResponse }) {
    if (!response) return null;

    return (
        <div className="mt-4 text-sm">
            <p className="font-medium text-gray-800 dark:text-gray-200">
                {response.success} products imported successfully, {response.failed} failed out of {response.total}.
            </p>

            {response.errors.length > 0 && (
                <ul className="mt-2 max-h-40 list-disc overflow-y-auto pl-5 text-red-600">
                    {response.errors.map((err, idx) => (
                        <li key={idx}>
                            SKU {err.sku ?? "N/A"} → {err.status}.  {err.error}
                        </li>
                    ))}
                </ul>
            )}
        </div>
    );
}
