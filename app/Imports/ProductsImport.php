<?php

namespace App\Imports;

use App\Models\Product;
use App\Models\Company;
use App\Models\Country;
use Illuminate\Support\Collection;
use Maatwebsite\Excel\Concerns\ToCollection;
use Maatwebsite\Excel\Concerns\WithHeadingRow;

final class ProductsImport implements ToCollection, WithHeadingRow
{
    public int $successCount = 0;
    public int $failCount = 0;
    public array $errors = [];

    public function collection(Collection $rows): void
    {
        foreach ($rows as $row) {
            try {
                if (!blank($row['description']) && strlen($row['description']) > 255) {
                    $this->failCount++;
                    $this->errors[] = [
                        'sku' => $row['code'] ?? null,
                        'status' => 'QC Failed',
                        'error' => "Description is greater than 75 characters long",
                        'value' => $row['description'],
                    ];
                    continue;
                }
                Product::query()
                    ->updateOrCreate(
                        [
                            'code' => $row['code'] ?? null,
                            'brand_id' => Company::find(data_get($row, 'brand_id'))?->id,
                        ],
                        [
                            'description' => $row['description'] ?? null,
                            'description_customs' => $row['description_customs'] ?? null,
                            'hs_code' => $row['hs_code'] ?? null,
                            'whs_ins_value' => $row['whs_ins_value'] ?? 0,
                            'ship_ins_value' => $row['ship_ins_value'] ?? 0,
                            'low_inv_alert' => $row['low_inv_alert'] ?? 0,
                            'country_id' => Country::find(data_get($row, 'country_id'))?->id,
                            'velocity' => $row['velocity'] ?? null,
                            'oversize_sku' => $row['oversize_sku'] ?? null,
                            'heavy_sku' => $row['heavy_sku'] ?? null,
                            'ref1' => $row['ref1'] ?? null,
                            'ref2' => $row['ref2'] ?? null,
                            'ref3' => $row['ref3'] ?? null,
                            'ref4' => $row['ref4'] ?? null,
                            'ref5' => $row['ref5'] ?? null,
                            'comments' => $row['comments'] ?? null,
                            'status' => $row['status'] ?? 'active',
                            'reason_on_hold' => $row['reason_on_hold'] ?? null,
                            'error_fields' => $row['error_fields'] ?? null,
                        ]
                    );

                $this->successCount++;
            } catch (\Exception $e) {
                $this->failCount++;
                $this->errors[] = [
                    'sku' => $row['code'] ?? null,
                    'status' => 'Import Failed',
                    'error' => null,
                ];
            }
        }
    }
}
