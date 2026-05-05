const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

/**
 * Make an authenticated API request
 */
export async function apiFetch(endpoint, options = {}) {
  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const headers = {
    'Content-Type': 'application/json',
    ...(token && { Authorization: `Bearer ${token}` }),
    ...options.headers,
  };

  const res = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await res.json();

  if (!data.success) {
    throw new Error(data.message || 'API request failed');
  }

  return data;
}

/**
 * Deposit money
 */
export async function depositMoney(amount) {
  return apiFetch('/api/deposit', {
    method: 'POST',
    body: JSON.stringify({ amount }),
  });
}

/**
 * Transfer money
 */
export async function transferMoney(receiverEmail, amount) {
  return apiFetch('/api/transfer', {
    method: 'POST',
    body: JSON.stringify({ receiverEmail, amount }),
  });
}

/**
 * Get transaction history
 */
export async function getTransactions() {
  return apiFetch('/api/transactions');
}

/**
 * Get receipt download URL
 */
export function getReceiptUrl(transactionId) {
  return `${API_URL}/api/transactions/receipt/${transactionId}`;
}
