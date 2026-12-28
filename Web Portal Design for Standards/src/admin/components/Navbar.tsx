import React from 'react';
import { useAuth } from '../auth/AuthProvider';

export default function Navbar() {
  const { user } = useAuth();

  return (
    <header className="flex items-center justify-between p-4 border-b border-gray-200 bg-white">
      <div className="text-lg font-semibold">Admin Dashboard</div>
      <div className="flex items-center gap-3">
        <span className="text-sm">{user?.email}</span>
      </div>
    </header>
  );
}
