import React from 'react';
import { NavLink } from 'react-router-dom';

const NAV = [
  { to: '/dashboard', icon: '📊', label: 'Dashboard' },
  { to: '/vendors', icon: '🏪', label: 'Vendors' },
  { to: '/bookings', icon: '📅', label: 'Bookings' },
  { to: '/analytics', icon: '📈', label: 'Analytics' },
  { to: '/config', icon: '⚙️', label: 'Config' },
];

export function Sidebar() {
  return (
    <aside className="w-60 bg-[#1A1F36] flex flex-col h-full flex-shrink-0">
      <div className="px-6 py-6 border-b border-white/10">
        <h1 className="text-xl font-bold text-[#C9A84C]">✦ Eventful</h1>
        <p className="text-xs text-gray-400 mt-1">Admin Dashboard</p>
      </div>

      <nav className="flex-1 px-4 py-4 space-y-1">
        {NAV.map(({ to, icon, label }) => (
          <NavLink
            key={to}
            to={to}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-[#C9A84C]/20 text-[#C9A84C]'
                  : 'text-gray-400 hover:bg-white/5 hover:text-white'
              }`
            }
          >
            <span className="text-base">{icon}</span>
            {label}
          </NavLink>
        ))}
      </nav>
    </aside>
  );
}
