<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Product;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

class ProductController extends Controller
{
    private const RELATIONS = [
        'category:id,name,slug,parent_id,image,is_featured,status',
        'category.parent:id,name,slug,parent_id,image,is_featured,status',
        'category.children:id,name,slug,parent_id,image,is_featured,status',
        'brand:id,name,slug,logo,status',
    ];

    public function index(Request $request): LengthAwarePaginator
    {
        $validated = $request->validate([
            'search' => ['sometimes', 'string', 'max:255'],
            'category_id' => ['sometimes', 'integer', 'exists:categories,id'],
            'brand_id' => ['sometimes', 'integer', 'exists:brands,id'],
            'min_price' => ['sometimes', 'numeric', 'min:0', 'max:999999999999'],
            'max_price' => ['sometimes', 'numeric', 'min:0', 'max:999999999999', 'gte:min_price'],
            'status' => ['sometimes', 'boolean'],
            'is_bestseller' => ['sometimes', 'boolean'],
            'sort_by' => ['sometimes', 'in:price,name,created_at,id'],
            'sort_order' => ['sometimes', 'in:asc,desc'],
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        $query = Product::query()
            ->with(self::RELATIONS)
            ->when($validated['search'] ?? null, function ($query, string $search): void {
                $query->where(function ($query) use ($search): void {
                    $query->where('name', 'like', '%'.$search.'%')
                        ->orWhere('slug', 'like', '%'.$search.'%')
                        ->orWhere('short_desc', 'like', '%'.$search.'%')
                        ->orWhere('description', 'like', '%'.$search.'%');
                });
            })
            ->when(
                $validated['category_id'] ?? null,
                fn ($query, int $categoryId) => $query->where('category_id', $categoryId)
            )
            ->when(
                $validated['brand_id'] ?? null,
                fn ($query, int $brandId) => $query->where('brand_id', $brandId)
            )
            ->when(
                array_key_exists('min_price', $validated),
                fn ($query) => $query->where('price', '>=', $validated['min_price'])
            )
            ->when(
                array_key_exists('max_price', $validated),
                fn ($query) => $query->where('price', '<=', $validated['max_price'])
            )
            ->when(
                array_key_exists('status', $validated),
                fn ($query) => $query->where('status', $validated['status'])
            )
            ->when(
                array_key_exists('is_bestseller', $validated),
                fn ($query) => $query->where('is_bestseller', $validated['is_bestseller'])
            );

        $sortBy = $validated['sort_by'] ?? 'id';
        $sortOrder = $validated['sort_order'] ?? 'asc';

        return $query
            ->orderBy($sortBy, $sortOrder)
            ->when($sortBy !== 'id', fn ($query) => $query->orderBy('id'))
            ->paginate($validated['per_page'] ?? 15)
            ->withQueryString();
    }

    public function show(string $identifier): Product
    {
        $query = Product::query()->with(self::RELATIONS);

        return is_numeric($identifier)
            ? $query->findOrFail($identifier)
            : $query->where('slug', $identifier)->firstOrFail();
    }

    public function showBySlug(string $slug): Product
    {
        return Product::query()
            ->with(self::RELATIONS)
            ->where('slug', $slug)
            ->firstOrFail();
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'category_id' => ['required', 'integer', 'exists:categories,id'],
            'brand_id' => ['nullable', 'integer', 'exists:brands,id'],
            'name' => ['required', 'string', 'max:255'],
            'slug' => ['required', 'string', 'max:280', 'unique:products,slug'],
            'thumbnail' => ['nullable', 'string', 'max:255'],
            'price' => ['required', 'integer', 'min:0', 'max:999999999999'],
            'sale_price' => ['nullable', 'integer', 'min:0', 'max:999999999999'],
            'short_desc' => ['nullable', 'string', 'max:500'],
            'description' => ['nullable', 'string'],
            'stock' => ['sometimes', 'integer', 'min:0', 'max:2147483647'],
            'is_bestseller' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'boolean'],
        ]);

        $product = Product::create($validated)->load(self::RELATIONS);

        return response()->json(['data' => $product], 201);
    }

    public function update(Request $request, string $identifier): JsonResponse
    {
        $product = $this->findById($identifier);

        $validated = $request->validate([
            'category_id' => ['sometimes', 'required', 'integer', 'exists:categories,id'],
            'brand_id' => ['sometimes', 'nullable', 'integer', 'exists:brands,id'],
            'name' => ['sometimes', 'required', 'string', 'max:255'],
            'slug' => ['sometimes', 'required', 'string', 'max:280', 'unique:products,slug,'.$product->id],
            'thumbnail' => ['sometimes', 'nullable', 'string', 'max:255'],
            'price' => ['sometimes', 'required', 'integer', 'min:0', 'max:999999999999'],
            'sale_price' => ['sometimes', 'nullable', 'integer', 'min:0', 'max:999999999999'],
            'short_desc' => ['sometimes', 'nullable', 'string', 'max:500'],
            'description' => ['sometimes', 'nullable', 'string'],
            'stock' => ['sometimes', 'integer', 'min:0', 'max:2147483647'],
            'is_bestseller' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'boolean'],
        ]);

        $product->update($validated);

        return response()->json(['data' => $product->refresh()->load(self::RELATIONS)]);
    }

    public function destroy(string $identifier): JsonResponse
    {
        $this->findById($identifier)->delete();

        return response()->json(null, 204);
    }

    private function findById(string $identifier): Product
    {
        abort_unless(ctype_digit($identifier), 404);

        return Product::query()->findOrFail($identifier);
    }
}
