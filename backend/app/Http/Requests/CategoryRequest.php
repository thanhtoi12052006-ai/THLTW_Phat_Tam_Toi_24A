<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Support\Str;
use Illuminate\Validation\Rule;

class CategoryRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true; // quyen admin do middleware kiem tra (Phan 2)
    }

    // Chay TRUOC rules(): chuan hoa slug
    // - Co gui slug -> chuan hoa lai: "Phu Kien!" -> "phu-kien"
    // - Khong gui slug -> sinh tu name: "Dien thoai" -> "dien-thoai"
    protected function prepareForValidation(): void
    {
        $this->merge([
            'slug' => Str::slug($this->input('slug') ?: $this->input('name')),
        ]);
    }
    public function rules(): array
    {
      // Khi SUA: route co {category} lay id de bo qua chinh no
      // Khi THEM: khong co {category} -> $id = null
      $id = $this->route('category')?->id;

      return [
        'parent_id'   => ['nullable', 'integer', 'exists:categories,id', Rule::notIn([$id])],
        'name'        => ['required', 'string', 'max:150'],
        'slug'        => ['required', 'string', 'max:170',
            Rule::unique('categories', 'slug')->ignore($id),],
        'description'  => ['nullable', 'string'],
        'image'       => ['nullable', 'string', 'max:255'],
        'sort'        => ['sometimes', 'integer', 'min:0'],
        'status'      => ['sometimes', 'boolean'],
      ];
    }
    // Thong bao loi tieng Viet
    public function messages(): array
    {
      return [
        'name.required'      => 'Vui long nhap ten danh muc.',
        'name.max'           => 'Ten danh muc da dat 150 ky tu.',
        'slug.unique'        => 'Slug da ton tai, hay doi ten hoac nhap slug khac.',
        'parent_id.exists'   => 'Danh muc cha khong ton tai.',
        'parent_id.not_in'   => 'Khong the chon danh muc nay lam danh muc cha.',
        'status.boolean'     => 'Trang thai chi nhan 0 hoac 1.',
      ];
    }
}