'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import { depositMoney } from '@/lib/api';

const quickAmounts = [500, 1000, 2000, 5000, 10000, 25000];

export default function DepositPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(null);

  const handleDeposit = async (e) => {
    e.preventDefault();
    setSuccess(null);

    const numAmount = Number(amount);
    if (!amount || isNaN(numAmount) || numAmount <= 0) {
      addToast('Please enter a valid amount', 'error');
      return;
    }

    if (numAmount > 100000) {
      addToast('Maximum deposit is ₹1,00,000 per transaction', 'error');
      return;
    }

    setLoading(true);
    try {
      const data = await depositMoney(numAmount);
      setSuccess(data);
      await refreshUser();
      addToast(`₹${numAmount.toLocaleString('en-IN')} deposited successfully!`, 'success');
      setAmount('');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthGuard>
      <Navbar />
      <main className="page-container" style={{ maxWidth: 600, margin: '0 auto', padding: '24px 20px' }}>
        <div className="animate-fade-in-up" style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Deposit Money</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
            Add funds to your SecureWallet
          </p>
        </div>

        {/* Balance */}
        <div className="glass-card animate-fade-in-up" style={{
          padding: '16px 22px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          animationDelay: '0.1s',
          opacity: 0,
        }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Current Balance</span>
          <span style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 700, color: 'var(--accent-emerald)' }}>
            ₹{user?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}
          </span>
        </div>

        {/* Deposit Form */}
        <div className="glass-card animate-fade-in-up" style={{ padding: 32, animationDelay: '0.2s', opacity: 0 }}>
          <form onSubmit={handleDeposit}>
            <div style={{ marginBottom: 20 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Amount (₹)
              </label>
              <input
                className="input-field"
                type="number"
                placeholder="0.00"
                min="1"
                max="100000"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: 22, fontWeight: 700, textAlign: 'center', padding: '18px' }}
              />
            </div>

            {/* Quick Amount Buttons */}
            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-muted)', marginBottom: 10 }}>
                Quick Select
              </label>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8 }}>
                {quickAmounts.map((qa) => (
                  <button
                    key={qa}
                    type="button"
                    onClick={() => setAmount(qa.toString())}
                    style={{
                      padding: '12px 8px',
                      background: Number(amount) === qa ? 'rgba(59, 130, 246, 0.15)' : 'var(--bg-input)',
                      border: `1px solid ${Number(amount) === qa ? 'var(--accent-blue)' : 'var(--border-color)'}`,
                      borderRadius: 'var(--radius-sm)',
                      color: Number(amount) === qa ? 'var(--accent-blue)' : 'var(--text-secondary)',
                      fontWeight: 600,
                      fontSize: 14,
                      fontFamily: 'monospace',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                    }}
                  >
                    ₹{qa.toLocaleString('en-IN')}
                  </button>
                ))}
              </div>
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : `Deposit ₹${Number(amount || 0).toLocaleString('en-IN')}`}
            </button>
          </form>
        </div>

        {/* Success Card */}
        {success && (
          <div className="glass-card animate-fade-in-up" style={{
            padding: 28,
            marginTop: 24,
            borderColor: 'rgba(16, 185, 129, 0.3)',
          }}>
            <div style={{ textAlign: 'center' }}>
              <div style={{
                width: 56,
                height: 56,
                borderRadius: '50%',
                background: 'var(--accent-emerald-glow)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 28,
                marginBottom: 16,
                border: '2px solid rgba(16, 185, 129, 0.3)',
              }}>✓</div>
              <h3 style={{ fontSize: 20, fontWeight: 700, marginBottom: 8, color: 'var(--accent-emerald)' }}>
                Deposit Successful
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, marginBottom: 16 }}>
                ₹{success.data?.deposited?.toLocaleString('en-IN')} has been added to your wallet
              </p>
              <div style={{
                padding: '14px 20px',
                background: 'var(--bg-input)',
                borderRadius: 'var(--radius-sm)',
                display: 'inline-block',
              }}>
                <span style={{ color: 'var(--text-muted)', fontSize: 13 }}>New Balance: </span>
                <span style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 700, color: 'var(--accent-emerald)' }}>
                  ₹{success.data?.newBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
