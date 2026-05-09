import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { DataTable } from '../components/DataTable';

export function Vendors() {
  const [pending, setPending] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.get('/admin/vendors/pending').then((data: any) => setPending(data.vendors ?? []));
  }, []);

  const approve = async (id: string) => {
    setLoading(true);
    await api.patch(`/admin/vendors/${id}/approve`);
    setPending((prev) => prev.filter((v) => v.id !== id));
    setLoading(false);
  };

  const reject = async (id: string) => {
    const reason = prompt('Rejection reason:');
    if (!reason) return;
    setLoading(true);
    await api.patch(`/admin/vendors/${id}/reject`, { reason });
    setPending((prev) => prev.filter((v) => v.id !== id));
    setLoading(false);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Vendor Management</h1>

      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">
          Pending Approvals
          <span className="ml-2 bg-yellow-100 text-yellow-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
            {pending.length}
          </span>
        </h2>
        <DataTable
          columns={[
            { key: 'businessName', label: 'Business Name' },
            { key: 'category', label: 'Category' },
            { key: 'commercialRegistration', label: 'CR Number' },
            { key: 'serviceArea', label: 'Service Area' },
            {
              key: 'actions',
              label: 'Actions',
              render: (row: any) => (
                <div className="flex gap-2">
                  <button
                    onClick={() => approve(row.id)}
                    className="px-3 py-1 bg-green-100 text-green-700 rounded-md text-xs font-medium hover:bg-green-200"
                  >
                    Approve
                  </button>
                  <button
                    onClick={() => reject(row.id)}
                    className="px-3 py-1 bg-red-100 text-red-700 rounded-md text-xs font-medium hover:bg-red-200"
                  >
                    Reject
                  </button>
                </div>
              ),
            },
          ]}
          data={pending}
          emptyMessage="No pending vendor applications"
        />
      </div>
    </div>
  );
}
