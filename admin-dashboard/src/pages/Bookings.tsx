import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { DataTable } from '../components/DataTable';

const STATUS_COLORS: Record<string, string> = {
  DRAFT: 'bg-gray-100 text-gray-700',
  PENDING_CONFIRMATION: 'bg-yellow-100 text-yellow-700',
  FULLY_CONFIRMED: 'bg-blue-100 text-blue-700',
  PAYMENT_PENDING: 'bg-orange-100 text-orange-700',
  PAID: 'bg-green-100 text-green-700',
  COMPLETED: 'bg-green-200 text-green-800',
  CANCELLED: 'bg-red-100 text-red-700',
  DISPUTED: 'bg-purple-100 text-purple-700',
};

export function Bookings() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const params = statusFilter ? `?status=${statusFilter}` : '';
    api.get(`/admin/bookings${params}`).then((data: any) => setBookings(data.bookings ?? []));
  }, [statusFilter]);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Bookings</h1>

      <div className="flex gap-2 mb-6 flex-wrap">
        {['', 'PENDING_CONFIRMATION', 'FULLY_CONFIRMED', 'PAID', 'COMPLETED', 'CANCELLED', 'DISPUTED'].map(
          (s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-3 py-1.5 rounded-full text-xs font-medium ${
                statusFilter === s ? 'bg-[#1A1F36] text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
              }`}
            >
              {s || 'All'}
            </button>
          ),
        )}
      </div>

      <DataTable
        columns={[
          { key: 'id', label: 'ID', render: (r) => r.id.slice(0, 8) + '…' },
          { key: 'eventDate', label: 'Event Date' },
          { key: 'eventType', label: 'Type' },
          {
            key: 'status',
            label: 'Status',
            render: (r) => (
              <span className={`px-2 py-0.5 rounded-full text-xs font-medium ${STATUS_COLORS[r.status] ?? ''}`}>
                {r.status}
              </span>
            ),
          },
          {
            key: 'totalAmount',
            label: 'Amount',
            render: (r) => `SAR ${Number(r.totalAmount).toLocaleString()}`,
          },
          {
            key: 'dispute',
            label: 'Dispute',
            render: (r) => r.dispute ? (
              <span className="text-purple-600 font-medium text-xs">OPEN</span>
            ) : null,
          },
        ]}
        data={bookings}
        emptyMessage="No bookings found"
      />
    </div>
  );
}
