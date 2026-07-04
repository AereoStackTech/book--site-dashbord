'use client';

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured, Product, Order, Category, Post } from '@/lib/supabase';
import { ConnectionStatus } from '@/components/admin/connection-status';
import { Package, ShoppingCart, DollarSign, FileText, TrendingUp, AlertTriangle } from 'lucide-react';

export default function AdminDashboard() {
  const [stats, setStats] = useState({
    totalProducts: 0,
    totalOrders: 0,
    totalRevenue: 0,
    totalPosts: 0,
    lowStockProducts: [] as Product[],
    recentOrders: [] as Order[],
    categories: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchStats() {
      if (!supabase) {
        setLoading(false);
        return;
      }

      try {
        const [productsRes, ordersRes, postsRes, categoriesRes] = await Promise.all([
          supabase.from('products').select('id, stock, title, price'),
          supabase.from('orders').select('id, total, status, created_at').order('created_at', { ascending: false }).limit(5),
          supabase.from('posts').select('id'),
          supabase.from('categories').select('id'),
        ]);

        const products = productsRes.data || [];
        const orders = ordersRes.data || [];
        const lowStock = products.filter((p: Partial<Product>) => (p.stock ?? 0) < 10) as Product[];

        setStats({
          totalProducts: products.length,
          totalOrders: orders.length,
          totalRevenue: orders.reduce((sum: number, o: Partial<Order>) => sum + (o.total ?? 0), 0),
          totalPosts: postsRes.data?.length || 0,
          lowStockProducts: lowStock,
          recentOrders: orders as Order[],
          categories: categoriesRes.data?.length || 0,
        });
      } catch (error) {
        console.error('Error fetching stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchStats();
  }, []);

  const statCards = [
    {
      name: 'Total Products',
      value: stats.totalProducts,
      icon: Package,
      color: 'text-gold',
    },
    {
      name: 'Total Orders',
      value: stats.totalOrders,
      icon: ShoppingCart,
      color: 'text-cream',
    },
    {
      name: 'Total Revenue',
      value: `$${stats.totalRevenue.toFixed(2)}`,
      icon: DollarSign,
      color: 'text-emerald-400',
    },
    {
      name: 'Blog Posts',
      value: stats.totalPosts,
      icon: FileText,
      color: 'text-cream-muted',
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="heading-section">Dashboard</h1>
          <p className="text-cream-muted mt-1">Welcome to Antigravity Admin</p>
        </div>
        <ConnectionStatus />
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-gold"></div>
        </div>
      ) : (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {statCards.map((stat) => (
              <div key={stat.name} className="stat-card">
                <div className="flex items-center justify-between">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                </div>
                <div className="mt-4">
                  <span className="stat-value">{stat.value}</span>
                  <p className="stat-label">{stat.name}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="card-luxury">
              <div className="flex items-center gap-2 mb-4">
                <AlertTriangle className="w-5 h-5 text-amber-400" />
                <h2 className="font-serif text-xl text-gold">Low Stock Alert</h2>
              </div>
              {stats.lowStockProducts.length === 0 ? (
                <p className="text-cream-muted">All products are well stocked.</p>
              ) : (
                <div className="space-y-3">
                  {stats.lowStockProducts.map((product) => (
                    <div
                      key={product.id}
                      className="flex items-center justify-between py-2 border-b border-cream/10 last:border-0"
                    >
                      <span className="text-cream/90">{product.title}</span>
                      <span className={product.stock < 5 ? 'badge-error' : 'badge-warning'}>
                        {product.stock} in stock
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="card-luxury">
              <div className="flex items-center gap-2 mb-4">
                <TrendingUp className="w-5 h-5 text-emerald-400" />
                <h2 className="font-serif text-xl text-gold">Recent Orders</h2>
              </div>
              {stats.recentOrders.length === 0 ? (
                <p className="text-cream-muted">No orders yet.</p>
              ) : (
                <div className="space-y-3">
                  {stats.recentOrders.map((order) => (
                    <div
                      key={order.id}
                      className="flex items-center justify-between py-2 border-b border-cream/10 last:border-0"
                    >
                      <div>
                        <p className="text-cream/90 text-sm font-mono">
                          {order.id.slice(0, 8)}...
                        </p>
                        <p className="text-cream-muted text-xs">
                          {new Date(order.created_at).toLocaleDateString()}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-gold">${order.total.toFixed(2)}</p>
                        <span
                          className={
                            order.status === 'delivered'
                              ? 'badge-success'
                              : order.status === 'cancelled'
                              ? 'badge-error'
                              : 'badge-gold'
                          }
                        >
                          {order.status}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <div className="card-luxury">
            <h2 className="font-serif text-xl text-gold mb-4">Quick Stats</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
              <div>
                <p className="text-2xl font-serif text-cream">{stats.categories}</p>
                <p className="text-xs uppercase tracking-widest text-cream-muted mt-1">Categories</p>
              </div>
              <div>
                <p className="text-2xl font-serif text-cream">
                  {stats.lowStockProducts.filter((p) => p.stock < 5).length}
                </p>
                <p className="text-xs uppercase tracking-widest text-cream-muted mt-1">
                  Critical Stock
                </p>
              </div>
              <div>
                <p className="text-2xl font-serif text-cream">
                  {stats.recentOrders.filter((o) => o.status === 'pending').length}
                </p>
                <p className="text-xs uppercase tracking-widest text-cream-muted mt-1">
                  Pending Orders
                </p>
              </div>
              <div>
                <p className="text-2xl font-serif text-cream">
                  ${stats.totalRevenue > 0 ? (stats.totalRevenue / stats.totalOrders).toFixed(2) : '0.00'}
                </p>
                <p className="text-xs uppercase tracking-widest text-cream-muted mt-1">
                  Avg Order Value
                </p>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
