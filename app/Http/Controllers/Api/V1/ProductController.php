<?php

declare(strict_types=1);

namespace App\Http\Controllers\Api\V1;

use App\Http\Controllers\Controller;
use App\Http\Requests\Api\ProductRequest;
use App\Http\Resources\ProductResource;
use App\Models\Product;
use Illuminate\Http\Resources\Json\JsonResource;

final class ProductController extends Controller
{
    /**
     * @OA\Get(
     *     path="/products",
     *     summary="Get paginated list of products",
     *     description="Retrieve a paginated list of products with optional per-page limit.",
     *     security={{"sanctum":{}}},
     *     tags={"Products"},
     *     @OA\Parameter(
     *         name="per_page",
     *         in="query",
     *         required=false,
     *         description="Number of items per page (default 50)",
     *         @OA\Schema(type="integer", example=50)
     *     ),
     *     @OA\Parameter(
     *         name="page",
     *         in="query",
     *         required=false,
     *         description="Number of page (default 1)",
     *         @OA\Schema(type="integer", example=1)
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="List of products retrieved successfully",
     *         @OA\JsonContent(
     *             type="object",
     *             @OA\Property(property="data", type="array",
     *                 @OA\Items(ref="#/components/schemas/Product")
     *             ),
     *             @OA\Property(property="links", type="object",
     *                 @OA\Property(property="prev", type="string", nullable=true, example="http://api.test/api/v1/products?page=1"),
     *                 @OA\Property(property="first", type="string", nullable=true, example="http://api.test/api/v1/products?page=1"),
     *                 @OA\Property(property="last", type="string", nullable=true, example="http://api.test/api/v1/products?page=10"),
     *                 @OA\Property(property="next", type="string", nullable=true, example="http://api.test/api/v1/products?page=2")
     *             ),
     *             @OA\Property(property="meta", type="object",
     *                 @OA\Property(property="per_page", type="integer", example=50),
     *                 @OA\Property(property="current_page", type="integer", example=1),
     *                 @OA\Property(property="from", type="integer", example=1),
     *                 @OA\Property(property="to", type="integer", example=50)
     *             )
     *         )
     *     )
     * )
     */
    public function index(): JsonResource
    {
        $perPage = request('per_page', 50);

        $products = Product::query()->simplePaginate($perPage);

        return ProductResource::collection($products);
    }

    /**
     * @OA\Post(
     *     path="/products",
     *     summary="Create a new product",
     *     description="Create a new product in the system",
     *     security={{"sanctum":{}}},
     *     tags={"Products"},
     *     @OA\RequestBody(
     *         required=true,
     *         @OA\JsonContent(
     *            type="object",
     *            @OA\Property(property="code", type="string", example="98363919"),
     *            @OA\Property(property="description", type="string", example="Dr."),
     *            @OA\Property(property="description_customs", type="string", nullable=true, example="Miss"),
     *            @OA\Property(property="brand_id", type="integer", nullable=true, example=1),
     *            @OA\Property(property="hs_code", type="string", nullable=true, example="123456"),
     *            @OA\Property(property="whs_ins_value", type="number", format="decimal", example=261.50),
     *            @OA\Property(property="ship_ins_value", type="number", format="decimal", example=985.75),
     *            @OA\Property(property="low_inv_alert", type="integer", example=100),
     *            @OA\Property(property="country_id", type="integer", nullable=true, example=182),
     *            @OA\Property(property="velocity", type="string", nullable=true, example="vec 52"),
     *            @OA\Property(property="oversize_sku", type="boolean", example=false),
     *            @OA\Property(property="heavy_sku", type="boolean", example=false),
     *            @OA\Property(property="ref1", type="string", nullable=true, example="ref1"),
     *            @OA\Property(property="ref2", type="string", nullable=true, example="ref2"),
     *            @OA\Property(property="ref3", type="string", nullable=true, example="ref3"),
     *            @OA\Property(property="ref4", type="string", nullable=true, example="ref4"),
     *            @OA\Property(property="ref5", type="string", nullable=true, example="ref5"),
     *            @OA\Property(property="comments", type="string", nullable=true, example="Product comments"),
     *            @OA\Property(property="status", type="string", enum={"active", "inactive", "hold"}, example="active"),
     *            @OA\Property(property="reason_on_hold", type="string", nullable=true, example="Quality issue"),
     *            @OA\Property(property="error_fields", type="string", nullable=true, example="Field errors description")
     *         )
     *     ),
     *     @OA\Response(
     *         response=201,
     *         description="Product created successfully",
     *         @OA\JsonContent(ref="#/components/schemas/Product")
     *     ),
     *     @OA\Response(
     *         response=401,
     *         description="Unauthorized"
     *     ),
     *     @OA\Response(
     *         response=422,
     *         description="Validation error"
     *     )
     * )
     */
    public function store(ProductRequest $request): JsonResource
    {
        $product = Product::query()->create($request->validated());

        return ProductResource::make($product);
    }

    /**
     * @OA\Get(
     *     path="/products/{id}",
     *     summary="Get a single product",
     *     description="Retrieve details of a single product by ID",
     *     security={{"sanctum":{}}},
     *     tags={"Products"},
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         required=true,
     *         description="ID of the product",
     *         @OA\Schema(type="string", example="451")
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Product retrieved successfully",
     *         @OA\JsonContent(ref="#/components/schemas/Product")
     *     ),
     *     @OA\Response(
     *         response=401,
     *         description="Unauthorized"
     *     ),
     *     @OA\Response(
     *         response=404,
     *         description="Product not found"
     *     )
     * )
     */
    public function show(string $id): JsonResource
    {
        $product = Product::query()->findOrFail($id);

        return ProductResource::make($product);
    }

    /**
     * @OA\Put(
     *     path="/products/{id}",
     *     summary="Update a product",
     *     description="Update details of a single product by ID",
     *     security={{"sanctum":{}}},
     *     tags={"Products"},
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         required=true,
     *         description="ID of the product to update",
     *         @OA\Schema(type="integer", example=451)
     *     ),
     * @OA\RequestBody(
     *      required=true,
     *      @OA\JsonContent(
     *           type="object",
     *           @OA\Property(property="code", type="string", example="98363919"),
     *           @OA\Property(property="description", type="string", example="Dr."),
     *           @OA\Property(property="description_customs", type="string", nullable=true, example="Miss"),
     *           @OA\Property(property="brand_id", type="integer", nullable=true, example=1),
     *           @OA\Property(property="hs_code", type="string", nullable=true, example="123456"),
     *           @OA\Property(property="whs_ins_value", type="number", format="decimal", example=261.50),
     *           @OA\Property(property="ship_ins_value", type="number", format="decimal", example=985.75),
     *           @OA\Property(property="low_inv_alert", type="integer", example=100),
     *           @OA\Property(property="country_id", type="integer", nullable=true, example=182),
     *           @OA\Property(property="velocity", type="string", nullable=true, example="vec 52"),
     *           @OA\Property(property="oversize_sku", type="boolean", example=false),
     *           @OA\Property(property="heavy_sku", type="boolean", example=false),
     *           @OA\Property(property="ref1", type="string", nullable=true, example="ref1"),
     *           @OA\Property(property="ref2", type="string", nullable=true, example="ref2"),
     *           @OA\Property(property="ref3", type="string", nullable=true, example="ref3"),
     *           @OA\Property(property="ref4", type="string", nullable=true, example="ref4"),
     *           @OA\Property(property="ref5", type="string", nullable=true, example="ref5"),
     *           @OA\Property(property="comments", type="string", nullable=true, example="Product comments"),
     *           @OA\Property(property="status", type="string", enum={"active", "inactive", "hold"}, example="active"),
     *           @OA\Property(property="reason_on_hold", type="string", nullable=true, example="Quality issue"),
     *           @OA\Property(property="error_fields", type="string", nullable=true, example="Field errors description")
     *     )
     * ),
     *     @OA\Response(
     *         response=200,
     *         description="Product updated successfully",
     *         @OA\JsonContent(ref="#/components/schemas/Product")
     *     ),
     *     @OA\Response(
     *         response=401,
     *         description="Unauthorized"
     *     ),
     *     @OA\Response(
     *         response=404,
     *         description="Product not found"
     *     )
     * )
     */
    public function update(ProductRequest $request, Product $product): JsonResource
    {
        $product->update($request->validated());

        return new ProductResource($product);
    }

    /**
     * @OA\Delete(
     *     path="/products/{id}",
     *     summary="Delete a product",
     *     description="Remove a single product by ID",
     *     security={{"sanctum":{}}},
     *     tags={"Products"},
     *     @OA\Parameter(
     *         name="id",
     *         in="path",
     *         required=true,
     *         description="ID of the product to delete",
     *         @OA\Schema(type="integer", example=451)
     *     ),
     *     @OA\Response(
     *         response=200,
     *         description="Product deleted successfully",
     *         @OA\JsonContent(
     *             @OA\Property(property="message", type="string", example="Product deleted successfully")
     *         )
     *     ),
     *     @OA\Response(
     *         response=401,
     *         description="Unauthorized"
     *     ),
     *     @OA\Response(
     *         response=404,
     *         description="Product not found"
     *     )
     * )
     */
    public function destroy(Product $product): \Illuminate\Http\JsonResponse
    {
        $product->delete();

        return response()->json([
            'message' => 'Product deleted successfully'
        ]);
    }
}
