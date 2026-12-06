import React from 'react';
import { Outlet } from 'react-router-dom';
import { Navbar } from '../common/Navbar';
import { QuickRoleSwitch } from '../common/QuickRoleSwitch';

export const PublicLayout: React.FC = () => {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <QuickRoleSwitch />
      <Navbar />
      <main className="flex-1">
        <Outlet />
      </main>
    </div>
  );
};
