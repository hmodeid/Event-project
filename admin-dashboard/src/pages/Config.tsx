import React, { useEffect, useState } from 'react';
import { api } from '../services/api';

const CATEGORIES = [
  'decoration', 'catering', 'cake', 'dj_entertainment', 'venue', 'photography',
];

export function Config() {
  const [rates, setRates] = useState<Record<string, number>>({});
  const [saving, setSaving] = useState<string | null>(null);

  useEffect(() => {
    api.get('/admin/config').then((configs: any) => {
      const map: Record<string, number> = {};
      (configs ?? []).forEach((c: any) => {
        const cat = c.key.replace('commission_', '');
        map[cat] = parseFloat(c.value);
      });
      setRates(map);
    });
  }, []);

  const saveRate = async (category: string) => {
    setSaving(category);
    await api.post('/admin/commission', { category, rate: rates[category] });
    setSaving(null);
  };

  return (
    <div className="p-8">
      <h1 className="text-3xl font-bold text-gray-900 mb-8">Platform Configuration</h1>

      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-6 max-w-2xl">
        <h2 className="text-lg font-bold text-gray-900 mb-6">Commission Rates (%)</h2>
        <div className="space-y-4">
          {['default', ...CATEGORIES].map((cat) => (
            <div key={cat} className="flex items-center justify-between gap-4">
              <label className="text-sm font-medium text-gray-700 capitalize w-40">
                {cat.replace('_', ' ')}
              </label>
              <div className="flex items-center gap-3 flex-1">
                <input
                  type="number"
                  min={0}
                  max={100}
                  step={0.5}
                  value={rates[cat] ?? 15}
                  onChange={(e) =>
                    setRates((prev) => ({ ...prev, [cat]: parseFloat(e.target.value) }))
                  }
                  className="w-24 border border-gray-200 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#C9A84C]"
                />
                <span className="text-gray-400 text-sm">%</span>
                <button
                  onClick={() => saveRate(cat)}
                  disabled={saving === cat}
                  className="px-4 py-2 bg-[#1A1F36] text-white rounded-lg text-xs font-medium hover:bg-[#2A3050] disabled:opacity-50"
                >
                  {saving === cat ? 'Saving…' : 'Save'}
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
