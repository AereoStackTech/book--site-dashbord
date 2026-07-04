'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, InventoryLog } from '@/lib/supabase';
import { Warehouse, Package } from 'lucide-react';

type ProductPartial = {
  id: string;
  title: string;
  stock: number;
};

export default function InventoryAdmin() {
  const [logs, setLogs] = useState<InventoryLog[]>([]);
  const [products, setProducts] = useState<ProductPartial[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [selectedProduct, setSelectedProduct] = useState('');
  const [changeAmount, setChangeAmount] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);

  const fetchData = useCallback(async () => {
    if (!supabase) return;

    try {
      const [logsRes, productsRes] = await Promise.all([
        supabase
          .from('inventory_logs')
          .select('*, products(*)')
          .order('created_at', { ascending: false })
          .limit(50),
        supabase.from('products').select('id, title, stock').order('title'),
      ]);

      setLogs(logsRes.data || []);
      setProducts(productsRes.data || []);
    } catch (error) {
      console.error('Error fetching data:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleStockAdjustment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!supabase || !selectedProduct || !changeAmount || !reason) return;

    setSaving(true);
    try {
      const product = products.find((p) => p.id === selectedProduct) as ProductPartial | undefined;
      if (!product) throw new Error('Product not found');

      const change = parseInt(changeAmount);
      const newStock = product.stock + change;

      if (newStock < 0) {
        alert('Insufficient stock for this adjustment.');
        setSaving(false);
        return;
      }

      // Update product stock
      const { error: updateError } = await supabase
        .from('products')
        .update({ stock: newStock })
        .eq('id', selectedProduct);

      if (updateError) throw updateError;

      // Create inventory log
      const { error: logError } = await supabase.from('inventory_logs').insert([
        {
          product_id: selectedProduct,
          change_amount: change,
          reason,
          previous_stock: product.stock,
          new_stock: newStock,
        },
      ]);

      if (logError) throw logError;

      setShowModal(false);
      setSelectedProduct('');
      setChangeAmount('');
      setReason('');
      fetchData();
    } catch (error) {
      console.error('Error adjusting stock:', error);
      alert('Failed to adjust stock.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-section">Inventory</h1>
          <p className="text-cream-muted mt-1">Track stock changes</p>
        </div>
        <button onClick={() => setShowModal(true)} className="btn-primary">
          <Package className="w-4 h-4" />
          Adjust Stock
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : logs.length === 0 ? (
        <div className="card-luxury text-center py-12">
          <Warehouse className="w-12 h-12 text-cream-muted mx-auto mb-4" />
          <p className="text-cream-muted">No inventory changes yet.</p>
        </div>
      ) : (
        <div className="card-luxury overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-luxury">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Change</th>
                  <th>Previous</th>
                  <th>New</th>
                  <th>Reason</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id}>
                    <td>{new Date(log.created_at).toLocaleDateString()}</td>
                    <td>{log.products?.title || 'Unknown'}</td>
                    <td>
                      <span
                        className={
                          log.change_amount > 0 ? 'text-emerald-400' : 'text-red-400'
                        }
                      >
                        {log.change_amount > 0 ? '+' : ''}
                        {log.change_amount}
                      </span>
                    </td>
                    <td>{log.previous_stock}</td>
                    <td className="text-gold">{log.new_stock}</td>
                    <td className="text-cream-muted">{log.reason}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {showModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-forest-light border border-cream/10 rounded-sm w-full max-w-md">
            <div className="flex items-center justify-between p-6 border-b border-cream/10">
              <h2 className="font-serif text-xl text-gold">Adjust Stock</h2>
              <button
                onClick={() => setShowModal(false)}
                className="p-2 text-cream-muted hover:text-cream luxury-transition"
              >
                <Warehouse className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleStockAdjustment} className="p-6 space-y-4">
              <div>
                <label className="label-luxury">Product</label>
                <select
                  value={selectedProduct}
                  onChange={(e) => setSelectedProduct(e.target.value)}
                  className="input-luxury"
                  required
                >
                  <option value="">Select product</option>
                  {products.map((product: ProductPartial) => (
                    <option key={product.id} value={product.id}>
                      {product.title} (Stock: {product.stock})
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="label-luxury">Change Amount (positive to add, negative to remove)</label>
                <input
                  type="number"
                  value={changeAmount}
                  onChange={(e) => setChangeAmount(e.target.value)}
                  className="input-luxury"
                  placeholder="10 or -5"
                  required
                />
              </div>

              <div>
                <label className="label-luxury">Reason</label>
                <input
                  type="text"
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="input-luxury"
                  placeholder="Restock, Sale, Returned, etc."
                  required
                />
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
                  {saving ? 'Processing...' : 'Apply'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
