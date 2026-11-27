import React from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import { User, Package, Settings } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export const CustomerDashboardLayout: React.FC = () => {
  const { user } = useAuth();

  const navItems = [
    { label: 'Profile Overview', path: '/dashboard', icon: User, end: true },
    { label: 'Order History', path: '/dashboard/orders', icon: Package, end: false },
    { label: 'Account Settings', path: '/dashboard/settings', icon: Settings, end: false },
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
      <div className="mb-8">
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Customer Account</h1>
        <p className="text-sm text-slate-500 mt-1">
          Welcome back, <span className="font-semibold text-slate-800">{user?.name}</span> ({user?.email})
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Navigation Sidebar */}
        <aside className="lg:col-span-1">
          <div className="bg-white rounded-2xl border border-slate-200 p-3 shadow-xs space-y-1">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  end={item.end}
                  className={({ isActive }) =>
                    `flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-teal-50 text-teal-700 font-semibold shadow-xs'
                        : 'text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                    }`
                  }
                >
                  <Icon className="w-4 h-4" />
                  {item.label}
                </NavLink>
              );
            })}
          </div>
        </aside>

        {/* Dynamic Outlet Area */}
        <div className="lg:col-span-3">
          <Outlet />
        </div>
      </div>
    </div>
  );
};
