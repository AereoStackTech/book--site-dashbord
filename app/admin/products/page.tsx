'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, isSupabaseConfigured, Product, Category } from '@/lib/supabase';
import { Plus, Pencil, Trash2, X, Package } from 'lucide-react';

export default function ProductsAdmin() {
  const [products, setProducts] = useState<Product[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formData, setFormData] = useState({
    title: '',
    slug: '',
    description: '',
    price: '',
    stock: '',
    category_id: '',
    author: '',
    genre: '',
    is_active: true,
    theme_tags: '',
    images: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!supabase) return;

    try {
      const [productsRes, categoriesRes] = await Promise.all([
        supabase
          .from('products')
          .select('*, categories(*)')
          .order('created_at', { ascending: false }),
        supabase.from('categories').select('*').order('name'),
      ]);

      setProducts(productsRes.data || []);
      setCategories(categoriesRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const generateSlug = (title: string) => {
    return title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
  };

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormData({
      title: '',
      slug: '',
      description: '',
      price: '',
      stock: '',
      category_id: '',
      author: '',
      genre: '',
      is_active: true,
      theme_tags: '',
      images: '',
    });
    setShowModal(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormData({
      title: product.title,
      slug: product.slug,
      description: product.description || '',
      price: product.price.toString(),
      stock: product.stock.toString(),
      category_id: product.category_id || '',
      author: product.author || '',
      genre: product.genre || '',
      is_active: product.is_active,
      theme_tags: product.theme_tags?.join(', ') || '',
      images: product.images?.join(', ') || '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setSaving(true);
    try {
      const productData = {
        title: formData.title,
        slug: formData.slug || generateSlug(formData.title),
        description: formData.description || null,
        price: parseFloat(formData.price) || 0,
        stock: parseInt(formData.stock) || 0,
        category_id: formData.category_id || null,
        author: formData.author || null,
        genre: formData.genre || null,
        is_active: formData.is_active,
        theme_tags: formData.theme_tags
          ? formData.theme_tags.split(',').map((t) => t.trim())
          : [],
        images: formData.images ? formData.images.split(',').map((i) => i.trim()) : [],
      };

      if (editingProduct) {
        const { error } = await supabase
          .from('products')
          .update(productData)
          .eq('id', editingProduct.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('products').insert([productData]);
        if (error) throw error;
      }

      setShowModal(false);
      fetchData();
    } catch (error) {
      console.error('Error saving product:', error);
      alert('Failed to save product. Please check all fields.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (product: Product) => {
    if (!supabase || !confirm(`Delete "${product.title}"?`)) return;

    try {
      const { error } = await supabase.from('products').delete().eq('id', product.id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error deleting product:', error);
      alert('Failed to delete product.');
    }
  };

  const toggleActive = async (product: Product) => {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('products')
        .update({ is_active: !product.is_active })
        .eq('id', product.id);
      if (error) throw error;
      fetchData();
    } catch (error) {
      console.error('Error updating product:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-section">Products</h1>
          <p className="text-cream-muted mt-1">Manage your luxury products</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Product
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : products.length === 0 ? (
        <div className="card-luxury text-center py-12">
          <Package className="w-12 h-12 text-cream-muted mx-auto mb-4" />
          <p className="text-cream-muted">No products yet. Create your first product.</p>
        </div>
      ) : (
        <div className="card-luxury overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-luxury">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => (
                  <tr key={product.id}>
                    <td>
                      <div className="flex items-center gap-3">
                        {product.images?.[0] ? (
                          <img
                            src={product.images[0]}
                            alt={product.title}
                            className="w-10 h-10 object-cover rounded-sm"
                          />
                        ) : (
                          <div className="w-10 h-10 bg-forest-light rounded-sm flex items-center justify-center">
                            <Package className="w-5 h-5 text-cream-muted" />
                          </div>
                        )}
                        <div>
                          <p className="text-cream font-medium">{product.title}</p>
                          <p className="text-cream-muted text-sm">{product.author}</p>
                        </div>
                      </div>
                    </td>
                    <td>{product.categories?.name || '-'}</td>
                    <td className="text-gold">${product.price.toFixed(2)}</td>
                    <td>
                      <span
                        className={
                          product.stock < 5
                            ? 'badge-error'
                            : product.stock < 10
                            ? 'badge-warning'
                            : 'badge-success'
                        }
                      >
                        {product.stock}
                      </span>
                    </td>
                    <td>
                      <button
                        onClick={() => toggleActive(product)}
                        className={
                          product.is_active ? 'badge-success cursor-pointer' : 'badge-error cursor-pointer'
                        }
                      >
                        {product.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(product)}
                          className="p-2 text-cream-muted hover:text-gold luxury-transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(product)}
                          className="p-2 text-cream-muted hover:text-red-400 luxury-transition"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-forest-light border border-cream/10 rounded-sm w-full max-w-2xl max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-6 border-b border-cream/10">
              <h2 className="font-serif text-xl text-gold">
                {editingProduct ? 'Edit Product' : 'Create Product'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-cream-muted hover:text-cream luxury-transition"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">Title</label>
                  <input
                    type="text"
                    value={formData.title}
                    onChange={(e) => {
                      setFormData((prev) => ({
                        ...prev,
                        title: e.target.value,
                        slug: prev.slug || generateSlug(e.target.value),
                      }));
                    }}
                    className="input-luxury"
                    required
                  />
                </div>
                <div>
                  <label className="label-luxury">Slug</label>
                  <input
                    type="text"
                    value={formData.slug}
                    onChange={(e) => setFormData((prev) => ({ ...prev, slug: e.target.value }))}
                    className="input-luxury"
                  />
                </div>
              </div>

              <div>
                <label className="label-luxury">Description</label>
                <textarea
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  className="input-luxury min-h-[100px]"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="label-luxury">Price ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.price}
                    onChange={(e) => setFormData((prev) => ({ ...prev, price: e.target.value }))}
                    className="input-luxury"
                    required
                  />
                </div>
                <div>
                  <label className="label-luxury">Stock</label>
                  <input
                    type="number"
                    value={formData.stock}
                    onChange={(e) => setFormData((prev) => ({ ...prev, stock: e.target.value }))}
                    className="input-luxury"
                    required
                  />
                </div>
                <div>
                  <label className="label-luxury">Category</label>
                  <select
                    value={formData.category_id}
                    onChange={(e) => setFormData((prev) => ({ ...prev, category_id: e.target.value }))}
                    className="input-luxury"
                  >
                    <option value="">None</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">Author</label>
                  <input
                    type="text"
                    value={formData.author}
                    onChange={(e) => setFormData((prev) => ({ ...prev, author: e.target.value }))}
                    className="input-luxury"
                  />
                </div>
                <div>
                  <label className="label-luxury">Genre</label>
                  <input
                    type="text"
                    value={formData.genre}
                    onChange={(e) => setFormData((prev) => ({ ...prev, genre: e.target.value }))}
                    className="input-luxury"
                  />
                </div>
              </div>

              <div>
                <label className="label-luxury">Theme Tags (comma-separated)</label>
                <input
                  type="text"
                  value={formData.theme_tags}
                  onChange={(e) => setFormData((prev) => ({ ...prev, theme_tags: e.target.value }))}
                  className="input-luxury"
                  placeholder="Deep Woods, Trail Reading"
                />
              </div>

              <div>
                <label className="label-luxury">Images (comma-separated URLs)</label>
                <input
                  type="text"
                  value={formData.images}
                  onChange={(e) => setFormData((prev) => ({ ...prev, images: e.target.value }))}
                  className="input-luxury"
                  placeholder="https://example.com/image.jpg"
                />
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData((prev) => ({ ...prev, is_active: e.target.checked }))}
                  className="w-4 h-4"
                />
                <label htmlFor="is_active" className="text-cream text-sm">
                  Active (visible on storefront)
                </label>
              </div>

              <div className="flex items-center justify-end gap-4 pt-4 border-t border-cream/10">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? 'Saving...' : editingProduct ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
