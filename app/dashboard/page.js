'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import TransactionCard from '@/components/TransactionCard';
import { getTransactions } from '@/lib/api';

export default function DashboardPage() {
  const { user, refreshUser } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const router = useRouter();

  useEffect(() => {
    refreshUser();
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const data = await getTransactions();
      setTransactions(data.data.slice(0, 5));
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard>
      <Navbar />
      <main className="page-container">
        {/* Welcome + Balance Section */}
        <div style={{ marginBottom: 32 }} className="animate-fade-in-up">
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>
            Welcome back, {user?.name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
            Here&apos;s an overview of your wallet
          </p>
        </div>

        {/* Stats Cards */}
        <div style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
          gap: 20,
          marginBottom: 36,
        }}>
          {/* Balance Card */}
          <div className="glass-card animate-fade-in-up" style={{ padding: 28, animationDelay: '0.1s', opacity: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 500 }}>Available Balance</span>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'rgba(16, 185, 129, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 20,
              }}>₹</div>
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 36, fontWeight: 700, color: 'var(--accent-emerald)' }}>
              ₹{user?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}
            </div>
            <div style={{ marginTop: 16 }}>
              <Link href="/transfer" style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ padding: '10px 24px', fontSize: 13 }}>
                  Send Money →
                </button>
              </Link>
            </div>
          </div>

          {/* Transactions Summary */}
          <div className="glass-card animate-fade-in-up" style={{ padding: 28, animationDelay: '0.2s', opacity: 0 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <span style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 500 }}>Total Transactions</span>
              <div style={{
                width: 40,
                height: 40,
                borderRadius: 12,
                background: 'rgba(59, 130, 246, 0.1)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 18,
              }}>⇄</div>
            </div>
            <div style={{ fontFamily: 'monospace', fontSize: 36, fontWeight: 700 }}>
              {transactions.length > 0 ? transactions.length : '0'}
            </div>
            <p style={{ color: 'var(--text-muted)', fontSize: 13, marginTop: 8 }}>
              {transactions.filter(t => t.status === 'FLAGGED').length} flagged transactions
            </p>
          </div>

          {/* Quick Actions */}
          <div className="glass-card animate-fade-in-up" style={{ padding: 28, animationDelay: '0.3s', opacity: 0 }}>
            <span style={{ color: 'var(--text-muted)', fontSize: 14, fontWeight: 500, display: 'block', marginBottom: 20 }}>Quick Actions</span>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <Link href="/transfer" style={{ textDecoration: 'none' }}>
                <div style={{
                  padding: '12px 16px',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  transition: 'all 0.2s ease',
                  color: 'var(--text-primary)',
                  fontSize: 14,
                  fontWeight: 500,
                }}>
                  <span style={{ fontSize: 18 }}>↗</span> Transfer Funds
                </div>
              </Link>
              <Link href="/transactions" style={{ textDecoration: 'none' }}>
                <div style={{
                  padding: '12px 16px',
                  background: 'var(--bg-input)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 12,
                  cursor: 'pointer',
                  border: '1px solid var(--border-color)',
                  transition: 'all 0.2s ease',
                  color: 'var(--text-primary)',
                  fontSize: 14,
                  fontWeight: 500,
                }}>
                  <span style={{ fontSize: 18 }}>☰</span> View All Transactions
                </div>
              </Link>
            </div>
          </div>
        </div>

        {/* Recent Transactions */}
        <div className="animate-fade-in-up" style={{ animationDelay: '0.4s', opacity: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
            <h2 style={{ fontSize: 20, fontWeight: 600 }}>Recent Transactions</h2>
            {transactions.length > 0 && (
              <Link href="/transactions" style={{ color: 'var(--accent-blue)', fontSize: 14, textDecoration: 'none', fontWeight: 500 }}>
                View All →
              </Link>
            )}
          </div>

          {loading ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              {[1, 2, 3].map((i) => (
                <div key={i} className="skeleton" style={{ height: 72, width: '100%' }} />
              ))}
            </div>
          ) : transactions.length === 0 ? (
            <div className="glass-card" style={{ padding: 48, textAlign: 'center' }}>
              <div style={{ fontSize: 40, marginBottom: 12 }}>💰</div>
              <h3 style={{ fontSize: 18, fontWeight: 600, marginBottom: 8 }}>No transactions yet</h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 20 }}>
                Start by sending money to another user
              </p>
              <Link href="/transfer" style={{ textDecoration: 'none' }}>
                <button className="btn-primary" style={{ width: 'auto', padding: '10px 28px' }}>
                  Make Your First Transfer
                </button>
              </Link>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {transactions.map((txn, i) => (
                <TransactionCard key={txn._id} transaction={txn} index={i} />
              ))}
            </div>
          )}
        </div>
      </main>
    </AuthGuard>
  );
}
