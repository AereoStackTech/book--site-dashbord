'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, DiscountCode } from '@/lib/supabase';
import { Plus, Pencil, Trash2, Percent } from 'lucide-react';

export default function DiscountsAdmin() {
  const [discounts, setDiscounts] = useState<DiscountCode[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [editingDiscount, setEditingDiscount] = useState<DiscountCode | null>(null);
  const [formData, setFormData] = useState({
    code: '',
    description: '',
    discount_type: 'percentage' as 'percentage' | 'fixed',
    discount_value: '',
    min_order_amount: '0',
    max_uses: '',
    is_active: true,
    expires_at: '',
  });
  const [saving, setSaving] = useState(false);

  const fetchDiscounts = useCallback(async () => {
    if (!supabase) return;

    try {
      const { data, error } = await supabase
        .from('discount_codes')
        .select('*')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setDiscounts(data || []);
    } catch (error) {
      console.error('Error fetching discounts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchDiscounts();
  }, [fetchDiscounts]);

  const openCreateModal = () => {
    setEditingDiscount(null);
    setFormData({
      code: '',
      description: '',
      discount_type: 'percentage',
      discount_value: '',
      min_order_amount: '0',
      max_uses: '',
      is_active: true,
      expires_at: '',
    });
    setShowModal(true);
  };

  const openEditModal = (discount: DiscountCode) => {
    setEditingDiscount(discount);
    setFormData({
      code: discount.code,
      description: discount.description || '',
      discount_type: discount.discount_type,
      discount_value: discount.discount_value.toString(),
      min_order_amount: discount.min_order_amount.toString(),
      max_uses: discount.max_uses?.toString() || '',
      is_active: discount.is_active,
      expires_at: discount.expires_at ? discount.expires_at.slice(0, 16) : '',
    });
    setShowModal(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase) return;

    setSaving(true);
    try {
      const discountData = {
        code: formData.code.toUpperCase(),
        description: formData.description || null,
        discount_type: formData.discount_type,
        discount_value: parseFloat(formData.discount_value) || 0,
        min_order_amount: parseFloat(formData.min_order_amount) || 0,
        max_uses: formData.max_uses ? parseInt(formData.max_uses) : null,
        is_active: formData.is_active,
        expires_at: formData.expires_at ? new Date(formData.expires_at).toISOString() : null,
      };

      if (editingDiscount) {
        const { error } = await supabase
          .from('discount_codes')
          .update(discountData)
          .eq('id', editingDiscount.id);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('discount_codes').insert([discountData]);
        if (error) throw error;
      }

      setShowModal(false);
      fetchDiscounts();
    } catch (error) {
      console.error('Error saving discount:', error);
      alert('Failed to save discount code.');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (discount: DiscountCode) => {
    if (!supabase || !confirm(`Delete "${discount.code}"?`)) return;

    try {
      const { error } = await supabase.from('discount_codes').delete().eq('id', discount.id);
      if (error) throw error;
      fetchDiscounts();
    } catch (error) {
      console.error('Error deleting discount:', error);
      alert('Failed to delete discount code.');
    }
  };

  const toggleActive = async (discount: DiscountCode) => {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('discount_codes')
        .update({ is_active: !discount.is_active })
        .eq('id', discount.id);
      if (error) throw error;
      fetchDiscounts();
    } catch (error) {
      console.error('Error updating discount:', error);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-section">Discount Codes</h1>
          <p className="text-cream-muted mt-1">Manage promotional codes</p>
        </div>
        <button onClick={openCreateModal} className="btn-primary">
          <Plus className="w-4 h-4" />
          Add Code
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : discounts.length === 0 ? (
        <div className="card-luxury text-center py-12">
          <Percent className="w-12 h-12 text-cream-muted mx-auto mb-4" />
          <p className="text-cream-muted">No discount codes yet. Create your first code.</p>
        </div>
      ) : (
        <div className="card-luxury overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-luxury">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Discount</th>
                  <th>Uses</th>
                  <th>Expires</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {discounts.map((discount) => (
                  <tr key={discount.id}>
                    <td>
                      <span className="font-mono text-gold">{discount.code}</span>
                      {discount.description && (
                        <p className="text-cream-muted text-xs mt-1">{discount.description}</p>
                      )}
                    </td>
                    <td>
                      {discount.discount_type === 'percentage'
                        ? `${discount.discount_value}%`
                        : `$${discount.discount_value.toFixed(2)}`}
                      {discount.min_order_amount > 0 && (
                        <p className="text-cream-muted text-xs">
                          Min: ${discount.min_order_amount}
                        </p>
                      )}
                    </td>
                    <td>
                      {discount.current_uses}
                      {discount.max_uses ? ` / ${discount.max_uses}` : ''}
                    </td>
                    <td>
                      {discount.expires_at
                        ? new Date(discount.expires_at).toLocaleDateString()
                        : 'Never'}
                    </td>
                    <td>
                      <button
                        onClick={() => toggleActive(discount)}
                        className={
                          discount.is_active ? 'badge-success cursor-pointer' : 'badge-error cursor-pointer'
                        }
                      >
                        {discount.is_active ? 'Active' : 'Inactive'}
                      </button>
                    </td>
                    <td>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          onClick={() => openEditModal(discount)}
                          className="p-2 text-cream-muted hover:text-gold luxury-transition"
                        >
                          <Pencil className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDelete(discount)}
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
          <div className="bg-forest-light border border-cream/10 rounded-sm w-full max-w-lg">
            <div className="flex items-center justify-between p-6 border-b border-cream/10">
              <h2 className="font-serif text-xl text-gold">
                {editingDiscount ? 'Edit Discount' : 'Create Discount'}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-cream-muted hover:text-cream luxury-transition"
              >
                <Percent className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">Code</label>
                  <input
                    type="text"
                    value={formData.code}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, code: e.target.value.toUpperCase() }))
                    }
                    className="input-luxury uppercase"
                    placeholder="WELCOME15"
                    required
                  />
                </div>
                <div>
                  <label className="label-luxury">Type</label>
                  <select
                    value={formData.discount_type}
                    onChange={(e) =>
                      setFormData((prev) => ({
                        ...prev,
                        discount_type: e.target.value as 'percentage' | 'fixed',
                      }))
                    }
                    className="input-luxury"
                  >
                    <option value="percentage">Percentage</option>
                    <option value="fixed">Fixed Amount</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="label-luxury">Description</label>
                <input
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData((prev) => ({ ...prev, description: e.target.value }))}
                  className="input-luxury"
                  placeholder="Welcome discount for new customers"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">
                    {formData.discount_type === 'percentage' ? 'Percentage (%)' : 'Amount ($)'}
                  </label>
                  <input
                    type="number"
                    step={formData.discount_type === 'percentage' ? '1' : '0.01'}
                    value={formData.discount_value}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, discount_value: e.target.value }))
                    }
                    className="input-luxury"
                    required
                  />
                </div>
                <div>
                  <label className="label-luxury">Min Order ($)</label>
                  <input
                    type="number"
                    step="0.01"
                    value={formData.min_order_amount}
                    onChange={(e) =>
                      setFormData((prev) => ({ ...prev, min_order_amount: e.target.value }))
                    }
                    className="input-luxury"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="label-luxury">Max Uses</label>
                  <input
                    type="number"
                    value={formData.max_uses}
                    onChange={(e) => setFormData((prev) => ({ ...prev, max_uses: e.target.value }))}
                    className="input-luxury"
                    placeholder="Unlimited"
                  />
                </div>
                <div>
                  <label className="label-luxury">Expires At</label>
                  <input
                    type="datetime-local"
                    value={formData.expires_at}
                    onChange={(e) => setFormData((prev) => ({ ...prev, expires_at: e.target.value }))}
                    className="input-luxury"
                  />
                </div>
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
                  Active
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
                  {saving ? 'Saving...' : editingDiscount ? 'Update' : 'Create'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
