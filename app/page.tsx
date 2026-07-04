'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowRight } from 'lucide-react';

export default function Home() {
  const router = useRouter();

  useEffect(() => {
    router.push('/admin');
  }, [router]);

  return (
    <div className="min-h-screen bg-forest flex flex-col items-center justify-center">
      <div className="text-center">
        <div className="w-16 h-16 rounded-sm border border-gold flex items-center justify-center mx-auto mb-6">
          <span className="font-serif text-gold text-2xl">A</span>
        </div>
        <h1 className="heading-display mb-4">Antigravity</h1>
        <p className="text-cream-muted mb-8 max-w-md">
          Production-ready admin dashboard for luxury e-commerce
        </p>
        <Link href="/admin" className="btn-primary">
          Open Admin Dashboard
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
