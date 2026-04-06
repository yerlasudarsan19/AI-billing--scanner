import React from 'react';
import { Outlet } from 'react-router-dom';
import { BottomNav } from './BottomNav';

export function Layout() {
  return (
    <div className="min-h-screen bg-bg-base text-text-primary pb-24 overflow-x-hidden">
      <main className="max-w-md mx-auto min-h-screen relative">
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
