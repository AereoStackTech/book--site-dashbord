'use client';

import { useState, useEffect } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { ConnectionStatus } from '@/components/admin/connection-status';
import { Settings, Database, Server, Shield, Globe } from 'lucide-react';

export default function SettingsAdmin() {
  const [tables, setTables] = useState<{ name: string; count: number }[]>([]);
  const [loading, setLoading] = useState(true);
  const [supabaseUrl, setSupabaseUrl] = useState('');

  useEffect(() => {
    async function fetchTableStats() {
      setSupabaseUrl(process.env.NEXT_PUBLIC_SUPABASE_URL || 'Not configured');

      if (!supabase) {
        setLoading(false);
        return;
      }

      const client = supabase;

      try {
        const tableNames = [
          'products',
          'categories',
          'orders',
          'order_items',
          'inventory_logs',
          'discount_codes',
          'posts',
          'profiles',
        ];

        const stats = await Promise.all(
          tableNames.map(async (table) => {
            const { count, error } = await client
              .from(table)
              .select('*', { count: 'exact', head: true });
            return { name: table, count: error ? 0 : count || 0 };
          })
        );

        setTables(stats);
      } catch (error) {
        console.error('Error fetching table stats:', error);
      } finally {
        setLoading(false);
      }
    }

    fetchTableStats();
  }, []);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="heading-section">Settings</h1>
        <p className="text-cream-muted mt-1">Configure your Antigravity dashboard</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="card-luxury">
          <div className="flex items-center gap-3 mb-6">
            <Server className="w-5 h-5 text-gold" />
            <h2 className="font-serif text-xl text-gold">Connection Status</h2>
          </div>
          <ConnectionStatus />
        </div>

        <div className="card-luxury">
          <div className="flex items-center gap-3 mb-6">
            <Database className="w-5 h-5 text-gold" />
            <h2 className="font-serif text-xl text-gold">Database Tables</h2>
          </div>
          {loading ? (
            <div className="flex items-center justify-center h-24">
              <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-gold"></div>
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-4">
              {tables.map((table) => (
                <div key={table.name} className="flex items-center justify-between py-2">
                  <span className="text-cream-muted text-sm">{table.name}</span>
                  <span className="text-gold font-mono">{table.count}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="card-luxury">
          <div className="flex items-center gap-3 mb-6">
            <Globe className="w-5 h-5 text-gold" />
            <h2 className="font-serif text-xl text-gold">Environment</h2>
          </div>
          <div className="space-y-4">
            <div>
              <label className="label-luxury">Supabase URL</label>
              <p className="text-cream text-sm font-mono break-all">
                {supabaseUrl}
              </p>
            </div>
            <div>
              <label className="label-luxury">Configured</label>
              <p className={isSupabaseConfigured ? 'text-emerald-400' : 'text-red-400'}>
                {isSupabaseConfigured ? 'Yes' : 'No'}
              </p>
            </div>
          </div>
        </div>

        <div className="card-luxury">
          <div className="flex items-center gap-3 mb-6">
            <Shield className="w-5 h-5 text-gold" />
            <h2 className="font-serif text-xl text-gold">Security</h2>
          </div>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-cream-muted text-sm">Row Level Security</span>
              <span className="badge-success">Enabled</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-cream-muted text-sm">Anon Key Access</span>
              <span className="badge-gold">Read/Write</span>
            </div>
          </div>
        </div>
      </div>

      <div className="card-luxury">
        <div className="flex items-center gap-3 mb-6">
          <Settings className="w-5 h-5 text-gold" />
          <h2 className="font-serif text-xl text-gold">Dashboard Information</h2>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          <div>
            <p className="text-cream-muted text-xs uppercase mb-1">Version</p>
            <p className="text-cream">1.0.0</p>
          </div>
          <div>
            <p className="text-cream-muted text-xs uppercase mb-1">Framework</p>
            <p className="text-cream">Next.js 13</p>
          </div>
          <div>
            <p className="text-cream-muted text-xs uppercase mb-1">Database</p>
            <p className="text-cream">Supabase</p>
          </div>
          <div>
            <p className="text-cream-muted text-xs uppercase mb-1">Theme</p>
            <p className="text-cream">Luxury Dark</p>
          </div>
        </div>
      </div>
    </div>
  );
}
