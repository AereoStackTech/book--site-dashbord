'use client';

import { useEffect, useState, useCallback } from 'react';
import { supabase, Order, OrderItem, Product } from '@/lib/supabase';
import { Eye, ShoppingCart, ChevronDown, ChevronUp } from 'lucide-react';

type OrderWithItems = Order & {
  order_items: (OrderItem & { products: Product | null })[];
};

export default function OrdersAdmin() {
  const [orders, setOrders] = useState<OrderWithItems[]>([]);
  const [loading, setLoading] = useState(true);
  const [expandedOrder, setExpandedOrder] = useState<string | null>(null);
  const [filterStatus, setFilterStatus] = useState<string>('all');

  const fetchOrders = useCallback(async () => {
    if (!supabase) return;

    try {
      const { data, error } = await supabase
        .from('orders')
        .select('*, order_items(*, products(*))')
        .order('created_at', { ascending: false });

      if (error) throw error;
      setOrders(data || []);
    } catch (error) {
      console.error('Error fetching orders:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const updateStatus = async (orderId: string, newStatus: Order['status']) => {
    if (!supabase) return;

    try {
      const { error } = await supabase
        .from('orders')
        .update({ status: newStatus })
        .eq('id', orderId);

      if (error) throw error;
      fetchOrders();
    } catch (error) {
      console.error('Error updating order status:', error);
    }
  };

  const getStatusBadge = (status: Order['status']) => {
    const classes: Record<Order['status'], string> = {
      pending: 'badge-gold',
      processing: 'badge-warning',
      shipped: 'badge-gold',
      delivered: 'badge-success',
      cancelled: 'badge-error',
    };
    return classes[status] || 'badge-gold';
  };

  const filteredOrders = orders.filter(
    (order) => filterStatus === 'all' || order.status === filterStatus
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-section">Orders</h1>
          <p className="text-cream-muted mt-1">Manage customer orders</p>
        </div>
        <div className="flex items-center gap-4">
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="input-luxury w-auto"
          >
            <option value="all">All Orders</option>
            <option value="pending">Pending</option>
            <option value="processing">Processing</option>
            <option value="shipped">Shipped</option>
            <option value="delivered">Delivered</option>
            <option value="cancelled">Cancelled</option>
          </select>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : orders.length === 0 ? (
        <div className="card-luxury text-center py-12">
          <ShoppingCart className="w-12 h-12 text-cream-muted mx-auto mb-4" />
          <p className="text-cream-muted">No orders yet.</p>
        </div>
      ) : (
        <div className="card-luxury overflow-hidden">
          <div className="overflow-x-auto">
            <table className="table-luxury">
              <thead>
                <tr>
                  <th>Order ID</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Total</th>
                  <th>Items</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredOrders.map((order) => (
                  <>
                    <tr key={order.id} className="cursor-pointer">
                      <td>
                        <span className="font-mono text-cream text-sm">
                          {order.id.slice(0, 8)}...
                        </span>
                      </td>
                      <td>{new Date(order.created_at).toLocaleDateString()}</td>
                      <td>
                        <span className={getStatusBadge(order.status)}>{order.status}</span>
                      </td>
                      <td className="text-gold">${order.total.toFixed(2)}</td>
                      <td>{order.order_items?.length || 0} items</td>
                      <td>
                        <div className="flex items-center justify-end gap-2">
                          <button
                            onClick={() =>
                              setExpandedOrder(expandedOrder === order.id ? null : order.id)
                            }
                            className="p-2 text-cream-muted hover:text-gold luxury-transition"
                          >
                            {expandedOrder === order.id ? (
                              <ChevronUp className="w-4 h-4" />
                            ) : (
                              <ChevronDown className="w-4 h-4" />
                            )}
                          </button>
                        </div>
                      </td>
                    </tr>
                    {expandedOrder === order.id && (
                      <tr key={`${order.id}-details`} className="bg-forest-dark/50">
                        <td colSpan={6} className="p-6">
                          <div className="space-y-4">
                            <div className="flex items-center gap-4">
                              <label className="label-luxury mb-0">Update Status:</label>
                              <select
                                value={order.status}
                                onChange={(e) =>
                                  updateStatus(order.id, e.target.value as Order['status'])
                                }
                                className="input-luxury w-auto"
                              >
                                <option value="pending">Pending</option>
                                <option value="processing">Processing</option>
                                <option value="shipped">Shipped</option>
                                <option value="delivered">Delivered</option>
                                <option value="cancelled">Cancelled</option>
                              </select>
                            </div>

                            <div>
                              <h3 className="font-serif text-gold text-sm uppercase tracking-widest mb-3">
                                Order Items
                              </h3>
                              <div className="space-y-2">
                                {order.order_items?.map((item) => (
                                  <div
                                    key={item.id}
                                    className="flex items-center justify-between py-2 border-b border-cream/10"
                                  >
                                    <div>
                                      <p className="text-cream">
                                        {item.products?.title || 'Unknown Product'}
                                      </p>
                                      <p className="text-cream-muted text-sm">
                                        Qty: {item.quantity} x ${item.unit_price.toFixed(2)}
                                      </p>
                                    </div>
                                    <p className="text-gold">
                                      ${(item.quantity * item.unit_price).toFixed(2)}
                                    </p>
                                  </div>
                                ))}
                              </div>
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4 border-t border-cream/10">
                              <div>
                                <p className="text-cream-muted text-xs uppercase">Subtotal</p>
                                <p className="text-cream">${order.subtotal.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-cream-muted text-xs uppercase">Tax</p>
                                <p className="text-cream">${order.tax.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-cream-muted text-xs uppercase">Shipping</p>
                                <p className="text-cream">${order.shipping.toFixed(2)}</p>
                              </div>
                              <div>
                                <p className="text-cream-muted text-xs uppercase">Discount</p>
                                <p className="text-cream">-${order.discount.toFixed(2)}</p>
                              </div>
                            </div>

                            {order.tracking_number && (
                              <div className="pt-4 border-t border-cream/10">
                                <p className="text-cream-muted text-xs uppercase">Tracking Number</p>
                                <p className="text-cream font-mono">{order.tracking_number}</p>
                              </div>
                            )}
                          </div>
                        </td>
                      </tr>
                    )}
                  </>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
