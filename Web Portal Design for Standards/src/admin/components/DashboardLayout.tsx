import React from 'react';
import Sidebar from './Sidebar';
import Navbar from './Navbar';
import PageLoader from '../../app/components/PageLoader';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-gray-100">
      <PageLoader />
      <div className="flex">
        <Sidebar />
        <div className="flex-1 min-h-screen">
          <Navbar />
          <main className="p-6">{children}</main>
        </div>
      </div>
    </div>
  );
}
