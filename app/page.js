'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';

export default function Home() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading) {
      router.push(user ? '/dashboard' : '/login');
    }
  }, [user, loading, router]);

  return (
    <div style={{
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '100vh',
    }}>
      <div style={{ textAlign: 'center' }}>
        <div style={{
          width: 60,
          height: 60,
          borderRadius: 16,
          background: 'var(--gradient-primary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 28,
          fontWeight: 700,
          color: 'white',
          margin: '0 auto 16px',
        }}>S</div>
        <h1 style={{ fontSize: 24, fontWeight: 700 }}>SecureWallet</h1>
        <p style={{ color: 'var(--text-muted)', marginTop: 8 }}>Loading...</p>
      </div>
    </div>
  );
}
