'use client';

import { useEffect, useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import TransactionCard from '@/components/TransactionCard';
import { getTransactions } from '@/lib/api';

export default function TransactionsPage() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL'); // ALL, SAFE, FLAGGED

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data.data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'ALL'
    ? transactions
    : transactions.filter((t) => t.status === filter);

  const safeCount = transactions.filter((t) => t.status === 'SAFE').length;
  const flaggedCount = transactions.filter((t) => t.status === 'FLAGGED').length;

  return (
    <AuthGuard>
      <Navbar />
      <main className="page-container">
        <div className="animate-fade-in-up" style={{ marginBottom: 28 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Transaction History</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
            View all your wallet transactions
          </p>
        </div>

        {/* Stats */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
          gap: 12,
          marginBottom: 24,
        }}>
          <div className="glass-card animate-fade-in-up" style={{ padding: '16px 20px', animationDelay: '0.1s', opacity: 0, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'monospace' }}>{transactions.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Total</div>
          </div>
          <div className="glass-card animate-fade-in-up" style={{ padding: '16px 20px', animationDelay: '0.15s', opacity: 0, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-emerald)' }}>{safeCount}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Safe</div>
          </div>
          <div className="glass-card animate-fade-in-up" style={{ padding: '16px 20px', animationDelay: '0.2s', opacity: 0, textAlign: 'center' }}>
            <div style={{ fontSize: 28, fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-red)' }}>{flaggedCount}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4 }}>Flagged</div>
          </div>
        </div>

        {/* Filters */}
        <div className="animate-fade-in-up" style={{
          display: 'flex',
          gap: 8,
          marginBottom: 20,
          animationDelay: '0.25s',
          opacity: 0,
        }}>
          {['ALL', 'SAFE', 'FLAGGED'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              style={{
                padding: '8px 18px',
                borderRadius: 100,
                fontSize: 13,
                fontWeight: 500,
                cursor: 'pointer',
                border: '1px solid',
                borderColor: filter === f
                  ? f === 'FLAGGED' ? 'rgba(239, 68, 68, 0.4)' : f === 'SAFE' ? 'rgba(16, 185, 129, 0.4)' : 'var(--accent-blue)'
                  : 'var(--border-color)',
                background: filter === f
                  ? f === 'FLAGGED' ? 'var(--accent-red-glow)' : f === 'SAFE' ? 'var(--accent-emerald-glow)' : 'rgba(59, 130, 246, 0.1)'
                  : 'transparent',
                color: filter === f
                  ? f === 'FLAGGED' ? 'var(--accent-red)' : f === 'SAFE' ? 'var(--accent-emerald)' : 'var(--accent-blue)'
                  : 'var(--text-muted)',
                transition: 'all 0.2s ease',
              }}
            >
              {f === 'ALL' ? `All (${transactions.length})` : f === 'SAFE' ? `● Safe (${safeCount})` : `⚠ Flagged (${flaggedCount})`}
            </button>
          ))}
        </div>

        {/* Transaction List */}
        {loading ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="skeleton" style={{ height: 72, width: '100%' }} />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
            <div style={{ fontSize: 40, marginBottom: 12 }}>📄</div>
            <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No transactions found</h3>
            <p style={{ color: 'var(--text-muted)', fontSize: 14 }}>
              {filter !== 'ALL' ? `No ${filter.toLowerCase()} transactions` : 'Your transaction history will appear here'}
            </p>
          </div>
        ) : (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {filtered.map((txn, i) => (
              <TransactionCard key={txn._id} transaction={txn} index={i} />
            ))}
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
