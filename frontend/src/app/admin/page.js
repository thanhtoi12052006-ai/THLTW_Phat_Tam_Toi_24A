"use client";

import { useCallback, useEffect, useState } from "react";

const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api";

async function api(path, options = {}) {
  const response = await fetch(`${API_URL}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options.headers,
    },
  });

  if (response.status === 204) return null;

  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    const message =
      body.message ||
      (body.errors ? Object.values(body.errors).flat().join(" ") : "Yeu cau that bai");
    throw new Error(message);
  }
  return body;
}

const emptyBrand = {
  name: "",
  slug: "",
  logo: "",
  status: true,
};

const emptyCategory = {
  name: "",
  slug: "",
  image: "",
  description: "",
  parent_id: "",
  is_featured: false,
  status: true,
};

const emptyProduct = {
  category_id: "",
  brand_id: "",
  name: "",
  slug: "",
  thumbnail: "",
  price: "",
  sale_price: "",
  short_desc: "",
  description: "",
  stock: 0,
  is_bestseller: false,
  status: true,
};

export default function AdminCatalogPage() {
  const [activeTab, setActiveTab] = useState("brands");
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
  const [brandForm, setBrandForm] = useState(emptyBrand);
  const [categoryForm, setCategoryForm] = useState(emptyCategory);
  const [productForm, setProductForm] = useState(emptyProduct);
  const [editingBrand, setEditingBrand] = useState(null);
  const [editingCategory, setEditingCategory] = useState(null);
  const [editingProduct, setEditingProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [notice, setNotice] = useState("");
  const [error, setError] = useState("");

  const loadData = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const [brandResponse, categoryResponse, productResponse] = await Promise.all([
        api("/admin/brands?per_page=100"),
        api("/admin/categories?per_page=100"),
        api("/admin/products?per_page=100"),
      ]);
      setBrands(brandResponse.data || []);
      setCategories(categoryResponse.data || []);
      setProducts(productResponse.data || []);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadData();
    }, 0);

    return () => window.clearTimeout(timer);
  }, [loadData]);

  function showNotice(message) {
    setNotice(message);
    setError("");
    window.setTimeout(() => setNotice(""), 3000);
  }

  function updateBrandField(event) {
    const { name, type, checked, value } = event.target;
    setBrandForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function updateCategoryField(event) {
    const { name, type, checked, value } = event.target;
    setCategoryForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  function updateProductField(event) {
    const { name, type, checked, value } = event.target;
    setProductForm((current) => ({
      ...current,
      [name]: type === "checkbox" ? checked : value,
    }));
  }

  async function submitBrand(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = {
        ...brandForm,
        status: Boolean(brandForm.status),
      };
      if (editingBrand) {
        await api(`/admin/brands/${editingBrand.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showNotice("Da cap nhat brand");
      } else {
        await api("/admin/brands", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotice("Da them brand");
      }
      setBrandForm(emptyBrand);
      setEditingBrand(null);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function submitCategory(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = {
        ...categoryForm,
        parent_id: categoryForm.parent_id ? Number(categoryForm.parent_id) : null,
        is_featured: Boolean(categoryForm.is_featured),
        status: Boolean(categoryForm.status),
      };
      if (editingCategory) {
        await api(`/admin/categories/${editingCategory.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showNotice("Da cap nhat danh muc");
      } else {
        await api("/admin/categories", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotice("Da them danh muc");
      }
      setCategoryForm(emptyCategory);
      setEditingCategory(null);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function submitProduct(event) {
    event.preventDefault();
    setError("");
    try {
      const payload = {
        ...productForm,
        category_id: Number(productForm.category_id),
        brand_id: productForm.brand_id ? Number(productForm.brand_id) : null,
        price: Number(productForm.price),
        sale_price: productForm.sale_price === "" ? null : Number(productForm.sale_price),
        stock: Number(productForm.stock),
        is_bestseller: Boolean(productForm.is_bestseller),
        status: Boolean(productForm.status),
      };
      if (editingProduct) {
        await api(`/admin/products/${editingProduct.id}`, {
          method: "PATCH",
          body: JSON.stringify(payload),
        });
        showNotice("Da cap nhat san pham");
      } else {
        await api("/admin/products", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        showNotice("Da them san pham");
      }
      setProductForm(emptyProduct);
      setEditingProduct(null);
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function editBrand(brand) {
    setEditingBrand(brand);
    setBrandForm({
      name: brand.name,
      slug: brand.slug,
      logo: brand.logo || "",
      status: Boolean(brand.status),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function editCategory(category) {
    setEditingCategory(category);
    setCategoryForm({
      name: category.name,
      slug: category.slug,
      image: category.image || "",
      description: category.description || "",
      parent_id: category.parent_id ? String(category.parent_id) : "",
      is_featured: Boolean(category.is_featured),
      status: Boolean(category.status),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteBrand(brand) {
    if (!window.confirm(`Xoa brand "${brand.name}"?`)) return;
    try {
      await api(`/admin/brands/${brand.id}`, { method: "DELETE" });
      showNotice("Da xoa brand");
      if (editingBrand?.id === brand.id) {
        setEditingBrand(null);
        setBrandForm(emptyBrand);
      }
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  async function deleteCategory(category) {
    if (!window.confirm(`Xoa danh muc "${category.name}"?`)) return;
    try {
      await api(`/admin/categories/${category.id}`, { method: "DELETE" });
      showNotice("Da xoa danh muc");
      if (editingCategory?.id === category.id) {
        setEditingCategory(null);
        setCategoryForm(emptyCategory);
      }
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function editProduct(product) {
    setEditingProduct(product);
    setProductForm({
      category_id: String(product.category_id),
      brand_id: product.brand_id ? String(product.brand_id) : "",
      name: product.name,
      slug: product.slug,
      thumbnail: product.thumbnail || "",
      price: String(product.price),
      sale_price: product.sale_price === null ? "" : String(product.sale_price),
      short_desc: product.short_desc || "",
      description: product.description || "",
      stock: product.stock,
      is_bestseller: Boolean(product.is_bestseller),
      status: Boolean(product.status),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function deleteProduct(product) {
    if (!window.confirm(`Xoa san pham "${product.name}"?`)) return;
    try {
      await api(`/admin/products/${product.id}`, { method: "DELETE" });
      showNotice("Da xoa san pham");
      if (editingProduct?.id === product.id) {
        setEditingProduct(null);
        setProductForm(emptyProduct);
      }
      await loadData();
    } catch (requestError) {
      setError(requestError.message);
    }
  }

  function cancelBrandEdit() {
    setEditingBrand(null);
    setBrandForm(emptyBrand);
  }

  function cancelCategoryEdit() {
    setEditingCategory(null);
    setCategoryForm(emptyCategory);
  }

  function cancelProductEdit() {
    setEditingProduct(null);
    setProductForm(emptyProduct);
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">QUAN TRI SAN PHAM</p>
          <h1>Danh muc & Brand</h1>
        </div>
        <button className="refresh-button" type="button" onClick={loadData}>
          Lam moi
        </button>
      </header>

      {notice && <div className="notice success">{notice}</div>}
      {error && <div className="notice error">{error}</div>}

      <nav className="tabs" aria-label="Quan ly danh muc">
        <button
          type="button"
          className={activeTab === "brands" ? "active" : ""}
          onClick={() => setActiveTab("brands")}
        >
          Brand <span>{brands.length}</span>
        </button>
        <button
          type="button"
          className={activeTab === "categories" ? "active" : ""}
          onClick={() => setActiveTab("categories")}
        >
          Danh muc <span>{categories.length}</span>
        </button>
        <button
          type="button"
          className={activeTab === "products" ? "active" : ""}
          onClick={() => setActiveTab("products")}
        >
          San pham <span>{products.length}</span>
        </button>
      </nav>

      {activeTab === "brands" ? (
        <section className="content-grid">
          <form className="panel form-panel" onSubmit={submitBrand}>
            <h2>{editingBrand ? "Sua brand" : "Them brand"}</h2>
            <label>
              Ten brand
              <input name="name" value={brandForm.name} onChange={updateBrandField} required />
            </label>
            <label>
              Slug
              <input name="slug" value={brandForm.slug} onChange={updateBrandField} required />
            </label>
            <label>
              Logo (duong dan)
              <input name="logo" value={brandForm.logo} onChange={updateBrandField} />
            </label>
            <label className="checkbox-row">
              <input
                name="status"
                type="checkbox"
                checked={brandForm.status}
                onChange={updateBrandField}
              />
              Dang hoat dong
            </label>
            <div className="form-actions">
              <button className="primary-button" type="submit">
                {editingBrand ? "Cap nhat" : "Them brand"}
              </button>
              {editingBrand && (
                <button className="secondary-button" type="button" onClick={cancelBrandEdit}>
                  Huy
                </button>
              )}
            </div>
          </form>

          <div className="panel table-panel">
            <h2>Danh sach brand</h2>
            {loading ? (
              <p className="empty-state">Dang tai...</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Brand</th>
                      <th>Slug</th>
                      <th>Trang thai</th>
                      <th>Thao tac</th>
                    </tr>
                  </thead>
                  <tbody>
                    {brands.map((brand) => (
                      <tr key={brand.id}>
                        <td>
                          <strong>{brand.name}</strong>
                        </td>
                        <td><code>{brand.slug}</code></td>
                        <td>
                          <span className={brand.status ? "badge active" : "badge"}>
                            {brand.status ? "Hoat dong" : "An"}
                          </span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button type="button" onClick={() => editBrand(brand)}>Sua</button>
                            <button className="delete" type="button" onClick={() => deleteBrand(brand)}>Xoa</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!brands.length && <p className="empty-state">Chua co brand nao</p>}
              </div>
            )}
          </div>
        </section>
      ) : activeTab === "categories" ? (
        <section className="content-grid">
          <form className="panel form-panel" onSubmit={submitCategory}>
            <h2>{editingCategory ? "Sua danh muc" : "Them danh muc"}</h2>
            <label>
              Ten danh muc
              <input name="name" value={categoryForm.name} onChange={updateCategoryField} required />
            </label>
            <label>
              Slug
              <input name="slug" value={categoryForm.slug} onChange={updateCategoryField} required />
            </label>
            <label>
              Danh muc cha
              <select
                name="parent_id"
                value={categoryForm.parent_id}
                onChange={updateCategoryField}
              >
                <option value="">Khong co (danh muc cha)</option>
                {categories
                  .filter((category) => !editingCategory || category.id !== editingCategory.id)
                  .map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
              </select>
            </label>
            <label>
              Anh (duong dan)
              <input name="image" value={categoryForm.image} onChange={updateCategoryField} />
            </label>
            <label>
              Mo ta
              <textarea name="description" value={categoryForm.description} onChange={updateCategoryField} />
            </label>
            <label className="checkbox-row">
              <input
                name="is_featured"
                type="checkbox"
                checked={categoryForm.is_featured}
                onChange={updateCategoryField}
              />
              Danh muc noi bat
            </label>
            <label className="checkbox-row">
              <input
                name="status"
                type="checkbox"
                checked={categoryForm.status}
                onChange={updateCategoryField}
              />
              Dang hoat dong
            </label>
            <div className="form-actions">
              <button className="primary-button" type="submit">
                {editingCategory ? "Cap nhat" : "Them danh muc"}
              </button>
              {editingCategory && (
                <button className="secondary-button" type="button" onClick={cancelCategoryEdit}>
                  Huy
                </button>
              )}
            </div>
          </form>

          <div className="panel table-panel">
            <h2>Danh sach danh muc</h2>
            {loading ? (
              <p className="empty-state">Dang tai...</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>Danh muc</th>
                      <th>Cha</th>
                      <th>Trang thai</th>
                      <th>Thao tac</th>
                    </tr>
                  </thead>
                  <tbody>
                    {categories.map((category) => (
                      <tr key={category.id}>
                        <td>
                          <strong>{category.name}</strong>
                          <code>{category.slug}</code>
                        </td>
                        <td>{category.parent?.name || "-"}</td>
                        <td>
                          <span className={category.status ? "badge active" : "badge"}>
                            {category.status ? "Hoat dong" : "An"}
                          </span>
                        </td>
                        <td>
                          <div className="row-actions">
                            <button type="button" onClick={() => editCategory(category)}>Sua</button>
                            <button className="delete" type="button" onClick={() => deleteCategory(category)}>Xoa</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!categories.length && <p className="empty-state">Chua co danh muc nao</p>}
              </div>
            )}
          </div>
        </section>
      ) : (
        <section className="content-grid">
          <form className="panel form-panel" onSubmit={submitProduct}>
            <h2>{editingProduct ? "Sua san pham" : "Them san pham"}</h2>
            <label>
              Ten san pham
              <input name="name" value={productForm.name} onChange={updateProductField} required />
            </label>
            <label>
              Slug
              <input name="slug" value={productForm.slug} onChange={updateProductField} required />
            </label>
            <label>
              Danh muc
              <select name="category_id" value={productForm.category_id} onChange={updateProductField} required>
                <option value="">Chon danh muc</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
            </label>
            <label>
              Brand
              <select name="brand_id" value={productForm.brand_id} onChange={updateProductField}>
                <option value="">Khong co brand</option>
                {brands.map((brand) => (
                  <option key={brand.id} value={brand.id}>{brand.name}</option>
                ))}
              </select>
            </label>
            <label>
              Anh (duong dan)
              <input name="thumbnail" value={productForm.thumbnail} onChange={updateProductField} />
            </label>
            <label>
              Gia
              <input name="price" type="number" min="0" value={productForm.price} onChange={updateProductField} required />
            </label>
            <label>
              Gia khuyen mai
              <input name="sale_price" type="number" min="0" value={productForm.sale_price} onChange={updateProductField} />
            </label>
            <label>
              Ton kho
              <input name="stock" type="number" min="0" value={productForm.stock} onChange={updateProductField} />
            </label>
            <label>
              Mo ta ngan
              <input name="short_desc" value={productForm.short_desc} onChange={updateProductField} />
            </label>
            <label>
              Mo ta
              <textarea name="description" value={productForm.description} onChange={updateProductField} />
            </label>
            <label className="checkbox-row">
              <input name="is_bestseller" type="checkbox" checked={productForm.is_bestseller} onChange={updateProductField} />
              San pham ban chay
            </label>
            <label className="checkbox-row">
              <input name="status" type="checkbox" checked={productForm.status} onChange={updateProductField} />
              Dang hoat dong
            </label>
            <div className="form-actions">
              <button className="primary-button" type="submit">
                {editingProduct ? "Cap nhat" : "Them san pham"}
              </button>
              {editingProduct && (
                <button className="secondary-button" type="button" onClick={cancelProductEdit}>Huy</button>
              )}
            </div>
          </form>

          <div className="panel table-panel">
            <h2>Danh sach san pham</h2>
            {loading ? (
              <p className="empty-state">Dang tai...</p>
            ) : (
              <div className="table-wrap">
                <table>
                  <thead>
                    <tr>
                      <th>San pham</th>
                      <th>Danh muc</th>
                      <th>Brand</th>
                      <th>Gia</th>
                      <th>Ton kho</th>
                      <th>Thao tac</th>
                    </tr>
                  </thead>
                  <tbody>
                    {products.map((product) => (
                      <tr key={product.id}>
                        <td>
                          <strong>{product.name}</strong>
                          <code>{product.slug}</code>
                        </td>
                        <td>{product.category?.name || "-"}</td>
                        <td>{product.brand?.name || "-"}</td>
                        <td>{Number(product.price).toLocaleString("vi-VN")} VND</td>
                        <td>{product.stock}</td>
                        <td>
                          <div className="row-actions">
                            <button type="button" onClick={() => editProduct(product)}>Sua</button>
                            <button className="delete" type="button" onClick={() => deleteProduct(product)}>Xoa</button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
                {!products.length && <p className="empty-state">Chua co san pham nao</p>}
              </div>
            )}
          </div>
        </section>
      )}
    </main>
  );
}
