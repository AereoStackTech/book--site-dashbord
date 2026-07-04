'use client';

import { useEffect, useState } from 'react';
import { supabase, isSupabaseConfigured } from '@/lib/supabase';
import { Wifi, WifiOff, Loader2 } from 'lucide-react';

type ConnectionStatus = 'checking' | 'connected' | 'disconnected';

export function ConnectionStatus() {
  const [status, setStatus] = useState<ConnectionStatus>('checking');

  useEffect(() => {
    async function checkConnection() {
      if (!isSupabaseConfigured || !supabase) {
        setStatus('disconnected');
        return;
      }

      try {
        const { error } = await supabase.from('products').select('id').limit(1);
        setStatus(error ? 'disconnected' : 'connected');
      } catch {
        setStatus('disconnected');
      }
    }

    checkConnection();
  }, []);

  return (
    <div
      className={`flex items-center gap-2 px-3 py-2 rounded-sm text-sm ${
        status === 'checking'
          ? 'text-cream-muted'
          : status === 'connected'
          ? 'status-connected'
          : 'status-disconnected'
      }`}
    >
      {status === 'checking' ? (
        <>
          <Loader2 className="w-4 h-4 animate-spin" />
          <span>Checking connection...</span>
        </>
      ) : status === 'connected' ? (
        <>
          <Wifi className="w-4 h-4" />
          <span>Connected to Supabase</span>
        </>
      ) : (
        <>
          <WifiOff className="w-4 h-4" />
          <span>Disconnected</span>
        </>
      )}
    </div>
  );
}
