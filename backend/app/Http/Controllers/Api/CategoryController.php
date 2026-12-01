<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Category;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Pagination\LengthAwarePaginator;

class CategoryController extends Controller
{
    private const RELATIONS = [
        'parent:id,name,slug,parent_id,image,is_featured,status',
        'children:id,name,slug,parent_id,image,is_featured,status',
    ];

    public function index(Request $request): LengthAwarePaginator
    {
        $validated = $request->validate([
            'per_page' => ['sometimes', 'integer', 'min:1', 'max:100'],
        ]);

        return Category::query()
            ->with(self::RELATIONS)
            ->orderBy('id')
            ->paginate($validated['per_page'] ?? 15);
    }

    public function show(string $identifier): Category
    {
        $query = Category::query()->with(self::RELATIONS);

        $category = is_numeric($identifier)
            ? $query->findOrFail($identifier)
            : $query->where('slug', $identifier)->firstOrFail();

        return $category;
    }

    public function showBySlug(string $slug): Category
    {
        return Category::query()
            ->with(self::RELATIONS)
            ->where('slug', $slug)
            ->firstOrFail();
    }

    public function store(Request $request): JsonResponse
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:150'],
            'slug' => ['required', 'string', 'max:170', 'unique:categories,slug'],
            'image' => ['nullable', 'string', 'max:255'],
            'description' => ['nullable', 'string'],
            'parent_id' => ['nullable', 'integer', 'exists:categories,id'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'boolean'],
        ]);

        $category = Category::create($validated)->load(self::RELATIONS);

        return response()->json(['data' => $category], 201);
    }

    public function update(Request $request, string $identifier): JsonResponse
    {
        $category = $this->findById($identifier);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:150'],
            'slug' => ['sometimes', 'required', 'string', 'max:170', 'unique:categories,slug,'.$category->id],
            'image' => ['sometimes', 'nullable', 'string', 'max:255'],
            'description' => ['sometimes', 'nullable', 'string'],
            'parent_id' => ['sometimes', 'nullable', 'integer', 'exists:categories,id'],
            'is_featured' => ['sometimes', 'boolean'],
            'status' => ['sometimes', 'boolean'],
        ]);

        if (array_key_exists('parent_id', $validated)) {
            abort_if(
                $validated['parent_id'] !== null
                    && $this->wouldCreateCycle($category, (int) $validated['parent_id']),
                422,
                'Danh muc khong the la cha cua chinh no hoac quan he tao vong lap.'
            );
        }

        $category->update($validated);

        return response()->json(['data' => $category->refresh()->load(self::RELATIONS)]);
    }

    public function destroy(string $identifier): JsonResponse
    {
        $this->findById($identifier)->delete();

        return response()->json(null, 204);
    }

    private function findById(string $identifier): Category
    {
        abort_unless(ctype_digit($identifier), 404);

        return Category::query()->findOrFail($identifier);
    }

    private function wouldCreateCycle(Category $category, int $parentId): bool
    {
        if ($category->id === $parentId) {
            return true;
        }

        $visited = [$category->id];
        $currentId = $parentId;

        while ($currentId !== null) {
            if (in_array($currentId, $visited, true)) {
                return true;
            }

            $visited[] = $currentId;
            $currentId = Category::query()
                ->whereKey($currentId)
                ->value('parent_id');
        }

        return false;
    }
}
