<?php

declare(strict_types=1);

namespace App\Http\Controllers;

use App\Enums\BoxSizeStatus;
use App\Http\Requests\BoxSizeRequest;
use App\Models\BoxSize;
use App\Models\ShopifyOrder;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Validation\Rules\Enum;

final class BoxSizeController extends Controller
{
    public function store(BoxSizeRequest $request, ShopifyOrder $order): JsonResponse
    {
        foreach ($request->validated('boxes') as $box) {
            if (blank($box['id'])) {
                $order->boxes()->create($box);
            }
        }

        return response()->json(['message' => 'box added successfully', 'boxes' => $order->boxes()->get()], 201);
    }

    public function updateStatus(Request $request, BoxSize $boxSize): JsonResponse
    {
        $request->validate([
            'status' => ['required', new Enum(BoxSizeStatus::class)],
        ]);

        $boxSize->update(['status' => $request->status ?? BoxSizeStatus::Shipped]);

        return response()->json(['message' => 'Box size status updated successfully', 'box' => $boxSize->fresh()]);
    }

    public function destroy(BoxSize $box_size): JsonResponse
    {
        $box_size->delete();

        return response()->json(['message' => 'Box size deleted successfully.']);
    }

}
