import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { Home, ScanBarcode, History, BarChart2 } from 'lucide-react';
import { cn } from '@/src/lib/utils';
import { motion } from 'motion/react';

export function BottomNav() {
  const location = useLocation();

  const navItems = [
    { path: '/', icon: Home, label: 'Home' },
    { path: '/history', icon: History, label: 'History' },
    { path: '/analytics', icon: BarChart2, label: 'Analytics' },
  ];

  return (
    <div className="fixed bottom-4 left-0 right-0 px-6 z-50 pointer-events-none">
      <div className="max-w-md mx-auto relative pointer-events-auto">
        <div className="glass-card flex items-center justify-between px-6 py-3 rounded-full bg-bg-surface/80 backdrop-blur-2xl border-border-glass shadow-2xl">
          
          <NavLink to="/" className={({ isActive }) => cn("flex flex-col items-center gap-1 transition-colors", isActive ? "text-accent-primary" : "text-text-hint hover:text-text-secondary")}>
            {({ isActive }) => (
              <>
                <Home size={24} className={isActive ? "fill-accent-primary/20" : ""} />
                {isActive && <motion.span layoutId="nav-indicator" className="text-[10px] font-bold">Home</motion.span>}
              </>
            )}
          </NavLink>

          <NavLink to="/history" className={({ isActive }) => cn("flex flex-col items-center gap-1 transition-colors mr-8", isActive ? "text-accent-primary" : "text-text-hint hover:text-text-secondary")}>
            {({ isActive }) => (
              <>
                <History size={24} className={isActive ? "fill-accent-primary/20" : ""} />
                {isActive && <motion.span layoutId="nav-indicator" className="text-[10px] font-bold">History</motion.span>}
              </>
            )}
          </NavLink>

          {/* FAB Scanner */}
          <div className="absolute left-1/2 -translate-x-1/2 -top-6">
            <NavLink to="/scanner">
              {({ isActive }) => (
                <motion.div 
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  animate={{ y: [0, -4, 0] }}
                  transition={{ repeat: Infinity, duration: 3, ease: "easeInOut" }}
                  className={cn(
                    "w-16 h-16 rounded-full flex items-center justify-center shadow-xl shadow-accent-primary/30",
                    isActive ? "bg-white text-accent-primary" : "bg-gradient-to-tr from-accent-primary to-[#8A84FF] text-white"
                  )}
                >
                  <ScanBarcode size={32} />
                </motion.div>
              )}
            </NavLink>
          </div>

          <NavLink to="/analytics" className={({ isActive }) => cn("flex flex-col items-center gap-1 transition-colors ml-8", isActive ? "text-accent-primary" : "text-text-hint hover:text-text-secondary")}>
            {({ isActive }) => (
              <>
                <BarChart2 size={24} className={isActive ? "fill-accent-primary/20" : ""} />
                {isActive && <motion.span layoutId="nav-indicator" className="text-[10px] font-bold">Analytics</motion.span>}
              </>
            )}
          </NavLink>

        </div>
      </div>
    </div>
  );
}
