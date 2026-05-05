'use client';

import { useAuth } from '@/context/AuthContext';

export default function TransactionCard({ transaction, index }) {
  const { user } = useAuth();
  const isSender = transaction.fromUserId?._id === user?._id || transaction.fromUserId === user?._id;

  const otherUser = isSender ? transaction.toUserId : transaction.fromUserId;
  const otherName = otherUser?.name || 'Unknown';
  const otherEmail = otherUser?.email || '';

  const date = new Date(transaction.createdAt).toLocaleDateString('en-IN', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const time = new Date(transaction.createdAt).toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
  });

  const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5000';

  const handleDownloadReceipt = async () => {
    const token = localStorage.getItem('token');
    try {
      const res = await fetch(`${API_URL}/api/transactions/receipt/${transaction._id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('Failed');
      const blob = await res.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `receipt-${transaction._id}.pdf`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error('Download error:', err);
    }
  };

  return (
    <div
      className="animate-fade-in-up"
      style={{
        animationDelay: `${index * 0.05}s`,
        opacity: 0,
        background: 'var(--bg-card)',
        border: '1px solid var(--border-color)',
        borderRadius: 'var(--radius-md)',
        padding: '18px 22px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        gap: 16,
        transition: 'all 0.2s ease',
        cursor: 'default',
      }}
      onMouseOver={(e) => {
        e.currentTarget.style.borderColor = 'rgba(59, 130, 246, 0.3)';
        e.currentTarget.style.background = 'var(--bg-card-hover)';
      }}
      onMouseOut={(e) => {
        e.currentTarget.style.borderColor = 'var(--border-color)';
        e.currentTarget.style.background = 'var(--bg-card)';
      }}
    >
      {/* Left: Icon + Details */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flex: 1 }}>
        <div style={{
          width: 44,
          height: 44,
          borderRadius: 12,
          background: isSender ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: 20,
          flexShrink: 0,
        }}>
          {isSender ? '↑' : '↓'}
        </div>
        <div>
          <div style={{ fontWeight: 600, fontSize: 15, color: 'var(--text-primary)' }}>
            {isSender ? `Sent to ${otherName}` : `Received from ${otherName}`}
          </div>
          <div style={{ fontSize: 13, color: 'var(--text-muted)', marginTop: 2 }}>
            {otherEmail} · {date} at {time}
          </div>
        </div>
      </div>

      {/* Right: Amount + Status + Receipt */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 16, flexShrink: 0 }}>
        <div style={{ textAlign: 'right' }}>
          <div style={{
            fontWeight: 700,
            fontSize: 17,
            color: isSender ? 'var(--accent-red)' : 'var(--accent-emerald)',
            fontFamily: 'monospace',
          }}>
            {isSender ? '-' : '+'}₹{transaction.amount?.toLocaleString('en-IN')}
          </div>
          <span className={transaction.status === 'SAFE' ? 'badge-safe' : 'badge-flagged'}>
            {transaction.status === 'SAFE' ? '● SAFE' : '⚠ FLAGGED'}
          </span>
        </div>

        {transaction.receiptUrl && (
          <button
            onClick={handleDownloadReceipt}
            title="Download Receipt"
            style={{
              width: 38,
              height: 38,
              borderRadius: 'var(--radius-sm)',
              background: 'rgba(59, 130, 246, 0.1)',
              border: '1px solid rgba(59, 130, 246, 0.2)',
              color: 'var(--accent-blue)',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 16,
              transition: 'all 0.2s ease',
              flexShrink: 0,
            }}
            onMouseOver={(e) => { e.target.style.background = 'rgba(59, 130, 246, 0.2)'; }}
            onMouseOut={(e) => { e.target.style.background = 'rgba(59, 130, 246, 0.1)'; }}
          >
            ↓
          </button>
        )}
      </div>
    </div>
  );
}
