<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Brand;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

class BrandController extends Controller
{
    public function index(Request $request): LengthAwarePaginator
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        return Brand::query()
            ->orderBy('id')
            ->paginate($validated['per_page'] ?? 15);
    }

    public function show(string $identifier): Brand
    {
        $query = Brand::query();

        return is_numeric($identifier)
            ? $query->findOrFail($identifier)
            : $query->where('slug', $identifier)->firstOrFail();
    }

    public function showBySlug(string $slug): Brand
    {
        return Brand::query()->where('slug', $slug)->firstOrFail();
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:170', 'unique:brands,slug'],
            'logo' => ['nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'boolean'],
        ]);

        return response()->json(['data' => Brand::create($validated)], 201);
    }

    public function update(Request $request, string $identifier): JsonResponse
    {
        $brand = $this->findById($identifier);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => ['sometimes', 'required', 'string', 'max:170', 'unique:brands,slug,'.$brand->id],
            'logo' => ['sometimes', 'nullable', 'string', 'max:255'],
            'status' => ['sometimes', 'boolean'],
        ]);

        $brand->update($validated);

        return response()->json(['data' => $brand->refresh()]);
    }

    public function destroy(string $identifier): JsonResponse
    {
        $this->findById($identifier)->delete();

        return response()->json(null, 204);
    }

    private function findById(string $identifier): Brand
    {
        abort_unless(ctype_digit($identifier), 404);

        return Brand::query()->findOrFail($identifier);
    }
}
