import React from 'react';
import { Outlet, useLocation, Link } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { Sidebar } from '../common/Sidebar';
import { QuickRoleSwitch } from '../common/QuickRoleSwitch';
import { useAuth } from '../../context/AuthContext';
import { ChevronRight } from 'lucide-react';

export const DashboardLayout: React.FC = () => {
  const { role, user } = useAuth();
  const location = useLocation();

  // Generate simple breadcrumbs from pathname
  const pathSegments = location.pathname.split('/').filter(Boolean);

  return (
    <div className="min-h-screen flex flex-col bg-slate-100/70">
      <QuickRoleSwitch />
      <Navbar />

      <div className="flex-1 flex overflow-hidden">
        {/* Responsive Collapsible Sidebar */}
        <Sidebar />

        {/* Main Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full">
          {/* Breadcrumb Bar */}
          <nav className="flex items-center gap-1 text-xs text-slate-500 mb-6 font-medium capitalize" aria-label="Breadcrumb">
            <Link to="/" className="hover:text-emerald-700">Home</Link>
            {pathSegments.map((segment, index) => {
              const url = `/${pathSegments.slice(0, index + 1).join('/')}`;
              const isLast = index === pathSegments.length - 1;
              const formatted = segment.replace(/-/g, ' ');

              return (
                <React.Fragment key={url}>
                  <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
                  {isLast ? (
                    <span className="font-semibold text-slate-800">{formatted}</span>
                  ) : (
                    <Link to={url} className="hover:text-emerald-700">{formatted}</Link>
                  )}
                </React.Fragment>
              );
            })}
          </nav>

          <Outlet />
        </main>
      </div>
    </div>
  );
};
