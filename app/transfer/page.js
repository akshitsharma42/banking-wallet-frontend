'use client';

import { useState } from 'react';
import { useAuth } from '@/context/AuthContext';
import { useToast } from '@/components/Toast';
import Navbar from '@/components/Navbar';
import AuthGuard from '@/components/AuthGuard';
import { transferMoney } from '@/lib/api';

export default function TransferPage() {
  const { user, refreshUser } = useAuth();
  const { addToast } = useToast();
  const [receiverEmail, setReceiverEmail] = useState('');
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [showConfirm, setShowConfirm] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setResult(null);

    if (!receiverEmail || !amount) {
      addToast('Please fill in all fields', 'error');
      return;
    }

    const numAmount = Number(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      addToast('Please enter a valid amount', 'error');
      return;
    }

    if (receiverEmail === user?.email) {
      addToast('Cannot send money to yourself', 'error');
      return;
    }

    if (numAmount > (user?.balance || 0)) {
      addToast('Insufficient balance', 'error');
      return;
    }

    // If amount > 10,000 show confirmation popup
    if (numAmount > 10000) {
      setShowConfirm(true);
      return;
    }

    // Otherwise transfer directly
    executeTransfer();
  };

  const executeTransfer = async () => {
    setShowConfirm(false);
    setLoading(true);
    try {
      const data = await transferMoney(receiverEmail, Number(amount));
      setResult(data.data);
      await refreshUser();
      addToast(
        data.data.transaction.status === 'SAFE'
          ? `₹${Number(amount).toLocaleString('en-IN')} sent successfully!`
          : `₹${Number(amount).toLocaleString('en-IN')} sent — Transaction FLAGGED for review`,
        data.data.transaction.status === 'SAFE' ? 'success' : 'error'
      );
      setReceiverEmail('');
      setAmount('');
    } catch (err) {
      addToast(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

  const handleDownloadReceipt = async (txnId) => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/api/transactions/receipt/${txnId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${txnId}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      addToast('Failed to download receipt', 'error');
    }
  };

  return (
    <AuthGuard>
      <Navbar />

      {/* Confirmation Popup Overlay */}
      {showConfirm && (
        <div
          style={{
            position: 'fixed',
            inset: 0,
            background: 'rgba(5, 10, 24, 0.85)',
            backdropFilter: 'blur(8px)',
            zIndex: 999,
            display: 'flex',
            justifyContent: 'center',
            alignItems: 'center',
            padding: 20,
          }}
          onClick={() => setShowConfirm(false)}
        >
          <div
            className="glass-card animate-fade-in-up"
            style={{
              width: '100%',
              maxWidth: 440,
              padding: 32,
              borderColor: 'rgba(245, 158, 11, 0.4)',
            }}
            onClick={(e) => e.stopPropagation()}
          >
            {/* Warning Icon */}
            <div style={{ textAlign: 'center', marginBottom: 24 }}>
              <div style={{
                width: 64,
                height: 64,
                borderRadius: '50%',
                background: 'rgba(245, 158, 11, 0.12)',
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: 32,
                marginBottom: 16,
                border: '2px solid rgba(245, 158, 11, 0.3)',
              }}>⚠️</div>
              <h3 style={{ fontSize: 22, fontWeight: 700, marginBottom: 8 }}>
                High-Value Transfer
              </h3>
              <p style={{ color: 'var(--text-muted)', fontSize: 14, lineHeight: 1.6 }}>
                You are about to send a large amount. Please confirm the details below.
              </p>
            </div>

            {/* Transaction Details */}
            <div style={{
              padding: '18px 20px',
              background: 'var(--bg-input)',
              borderRadius: 'var(--radius-md)',
              marginBottom: 24,
              border: '1px solid var(--border-color)',
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>Recipient</span>
                <span style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{receiverEmail}</span>
              </div>
              <div style={{
                height: 1,
                background: 'var(--border-color)',
                marginBottom: 12,
              }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14, marginBottom: 12 }}>
                <span style={{ color: 'var(--text-muted)' }}>Amount</span>
                <span style={{
                  fontWeight: 700,
                  fontFamily: 'monospace',
                  fontSize: 20,
                  color: 'var(--accent-amber)',
                }}>
                  ₹{Number(amount).toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{
                height: 1,
                background: 'var(--border-color)',
                marginBottom: 12,
              }} />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>Balance After</span>
                <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>
                  ₹{((user?.balance || 0) - Number(amount)).toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {/* Buttons */}
            <div style={{ display: 'flex', gap: 10 }}>
              <button
                onClick={() => setShowConfirm(false)}
                className="btn-secondary"
                style={{ flex: 1, padding: '14px 20px' }}
              >
                Cancel
              </button>
              <button
                onClick={executeTransfer}
                className="btn-primary"
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #f59e0b 0%, #d97706 100%)',
                }}
              >
                Yes, Send ₹{Number(amount).toLocaleString('en-IN')}
              </button>
            </div>
          </div>
        </div>
      )}

      <main className="page-container" style={{ maxWidth: 600, margin: '0 auto', padding: '24px 20px' }}>
        <div className="animate-fade-in-up" style={{ marginBottom: 32 }}>
          <h1 style={{ fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Send Money</h1>
          <p style={{ color: 'var(--text-muted)', fontSize: 15 }}>
            Transfer funds to another SecureWallet user
          </p>
        </div>

        {/* Balance Indicator */}
        <div className="glass-card animate-fade-in-up" style={{
          padding: '16px 22px',
          marginBottom: 24,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          animationDelay: '0.1s',
          opacity: 0,
        }}>
          <span style={{ color: 'var(--text-muted)', fontSize: 14 }}>Your Balance</span>
          <span style={{ fontFamily: 'monospace', fontSize: 20, fontWeight: 700, color: 'var(--accent-emerald)' }}>
            ₹{user?.balance?.toLocaleString('en-IN', { minimumFractionDigits: 2 }) || '0.00'}
          </span>
        </div>

        {/* Transfer Form */}
        <div className="glass-card animate-fade-in-up" style={{ padding: 32, animationDelay: '0.2s', opacity: 0 }}>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: 22 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Receiver&apos;s Email
              </label>
              <input
                className="input-field"
                type="email"
                placeholder="recipient@example.com"
                value={receiverEmail}
                onChange={(e) => setReceiverEmail(e.target.value)}
              />
            </div>

            <div style={{ marginBottom: 28 }}>
              <label style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--text-secondary)', marginBottom: 8 }}>
                Amount (₹)
              </label>
              <input
                className="input-field"
                type="number"
                placeholder="0.00"
                min="1"
                step="1"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                style={{ fontFamily: 'monospace', fontSize: 18, fontWeight: 600 }}
              />
              {amount && Number(amount) > 10000 && (
                <div style={{
                  marginTop: 8,
                  padding: '10px 14px',
                  background: 'rgba(245, 158, 11, 0.1)',
                  border: '1px solid rgba(245, 158, 11, 0.2)',
                  borderRadius: 'var(--radius-sm)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: 8,
                }}>
                  <span style={{ fontSize: 16 }}>⚠️</span>
                  <p style={{ color: 'var(--accent-amber)', fontSize: 13, margin: 0 }}>
                    High-value transfer — you will be asked to confirm
                  </p>
                </div>
              )}
            </div>

            <button type="submit" className="btn-primary" disabled={loading}>
              {loading ? 'Processing...' : `Send ₹${Number(amount || 0).toLocaleString('en-IN')}`}
            </button>
          </form>
        </div>

        {/* Transfer Result */}
        {result && (
          <div
            className="glass-card animate-fade-in-up"
            style={{
              padding: 28,
              marginTop: 24,
              borderColor: result.transaction.status === 'SAFE'
                ? 'rgba(16, 185, 129, 0.3)'
                : 'rgba(239, 68, 68, 0.3)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
              <h3 style={{ fontSize: 18, fontWeight: 600 }}>Transfer Complete</h3>
              <span className={result.transaction.status === 'SAFE' ? 'badge-safe' : 'badge-flagged'}>
                {result.transaction.status === 'SAFE' ? '● SAFE' : '⚠ FLAGGED'}
              </span>
            </div>

            <div style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>To</span>
                <span style={{ fontWeight: 500 }}>{result.transaction.toUser.name} ({result.transaction.toUser.email})</span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>Amount</span>
                <span style={{ fontWeight: 700, fontFamily: 'monospace', color: 'var(--accent-emerald)' }}>
                  ₹{result.transaction.amount?.toLocaleString('en-IN')}
                </span>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 14 }}>
                <span style={{ color: 'var(--text-muted)' }}>New Balance</span>
                <span style={{ fontWeight: 600, fontFamily: 'monospace' }}>
                  ₹{result.newBalance?.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
                </span>
              </div>
            </div>

            {result.transaction.fraudFlags && result.transaction.fraudFlags.length > 0 && (
              <div style={{
                marginTop: 16,
                padding: 14,
                background: 'var(--accent-red-glow)',
                borderRadius: 'var(--radius-sm)',
                border: '1px solid rgba(239, 68, 68, 0.2)',
              }}>
                <p style={{ fontSize: 13, fontWeight: 600, color: 'var(--accent-red)', marginBottom: 8 }}>Fraud Flags:</p>
                {result.transaction.fraudFlags.map((flag, i) => (
                  <p key={i} style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4 }}>• {flag}</p>
                ))}
              </div>
            )}

            <button
              className="btn-secondary"
              onClick={() => handleDownloadReceipt(result.transaction._id)}
              style={{ marginTop: 20, width: '100%' }}
            >
              ↓ Download Receipt (PDF)
            </button>
          </div>
        )}
      </main>
    </AuthGuard>
  );
}
