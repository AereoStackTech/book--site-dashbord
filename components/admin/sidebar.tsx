'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  Package,
  ShoppingCart,
  Tags,
  Percent,
  Warehouse,
  FileText,
  Settings,
} from 'lucide-react';

const navigation = [
  { name: 'Dashboard', href: '/admin', icon: LayoutDashboard },
  { name: 'Products', href: '/admin/products', icon: Package },
  { name: 'Orders', href: '/admin/orders', icon: ShoppingCart },
  { name: 'Categories', href: '/admin/categories', icon: Tags },
  { name: 'Discount Codes', href: '/admin/discounts', icon: Percent },
  { name: 'Inventory', href: '/admin/inventory', icon: Warehouse },
  { name: 'Blog Posts', href: '/admin/posts', icon: FileText },
  { name: 'Settings', href: '/admin/settings', icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="fixed left-0 top-0 h-screen w-64 border-r border-cream/10 bg-forest-dark flex flex-col">
      <div className="p-6 border-b border-cream/10">
        <Link href="/admin" className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-sm border border-gold flex items-center justify-center">
            <span className="font-serif text-gold text-lg">A</span>
          </div>
          <div>
            <h1 className="font-serif text-lg text-cream">Antigravity</h1>
            <p className="text-xs text-cream-muted uppercase tracking-widest">Admin</p>
          </div>
        </Link>
      </div>

      <nav className="flex-1 p-4 space-y-1 overflow-y-auto">
        {navigation.map((item) => {
          const isActive = pathname === item.href ||
            (item.href !== '/admin' && pathname.startsWith(item.href));

          return (
            <Link
              key={item.name}
              href={item.href}
              className={`sidebar-link ${isActive ? 'active' : ''}`}
            >
              <item.icon className="w-5 h-5" />
              <span>{item.name}</span>
            </Link>
          );
        })}
      </nav>

      <div className="p-4 border-t border-cream/10">
        <Link
          href="/"
          className="sidebar-link justify-center text-sm"
        >
          View Storefront
        </Link>
      </div>
    </aside>
  );
}
