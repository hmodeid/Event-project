import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { StatsCard } from '../components/StatsCard';

export function Dashboard() {
  const [stats, setStats] = useState<any>(null);

  useEffect(() => {
    api.get('/admin/analytics').then(setStats as any).catch(() => setStats(null));
  }, []);

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Dashboard</h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
        <StatsCard
          title="Total Bookings"
          value={stats?.totalBookings ?? '—'}
          icon="📅"
          color="blue"
        />
        <StatsCard
          title="Completed Events"
          value={stats?.completedBookings ?? '—'}
          icon="✅"
          color="green"
        />
        <StatsCard
          title="Platform Revenue"
          value={stats ? `SAR ${Number(stats.platformRevenue).toLocaleString()}` : '—'}
          icon="💰"
          color="gold"
        />
        <StatsCard
          title="Active Vendors"
          value={stats?.totalVendors ?? '—'}
          icon="🏪"
          color="blue"
        />
      </div>

      {stats?.popularCategories && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm mb-6">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Popular Categories</h2>
          <div className="space-y-3">
            {stats.popularCategories.map((cat: any) => (
              <div key={cat.category} className="flex items-center justify-between">
                <span className="text-sm text-gray-700">{cat.category.replace('_', ' ')}</span>
                <div className="flex items-center gap-2">
                  <div
                    className="h-2 bg-[#C9A84C] rounded-full"
                    style={{ width: `${Math.min(100, cat.count * 4)}px` }}
                  />
                  <span className="text-sm font-medium text-gray-900">{cat.count}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {stats?.topVendors && (
        <div className="bg-white rounded-xl border border-gray-100 p-6 shadow-sm">
          <h2 className="text-lg font-bold text-gray-900 mb-4">Top Vendors</h2>
          <div className="space-y-3">
            {stats.topVendors.map((v: any) => (
              <div key={v.id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="text-sm font-medium text-gray-900">{v.businessName}</p>
                  <p className="text-xs text-gray-400">{v.category.replace('_', ' ')}</p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-bold text-[#C9A84C]">★ {Number(v.overallRating).toFixed(1)}</p>
                  <p className="text-xs text-gray-400">{v.totalReviews} reviews</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
