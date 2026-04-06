import React from 'react';
import { motion } from 'motion/react';
import { ScanBarcode } from 'lucide-react';
import { Button } from '@/src/components/ui/Button';
import { loginWithGoogle } from '@/src/lib/firebase';

export function AuthScreen() {
  const handleLogin = async () => {
    try {
      await loginWithGoogle();
    } catch (error) {
      console.error("Login failed", error);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 bg-bg-base relative overflow-hidden">
      {/* Background glow */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 w-96 h-96 bg-accent-primary/20 rounded-full blur-[100px] pointer-events-none" />
      
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, ease: "easeOut" }}
        className="flex flex-col items-center z-10 w-full max-w-sm"
      >
        <div className="w-24 h-24 bg-bg-glass border border-border-glass rounded-3xl flex items-center justify-center mb-8 shadow-2xl shadow-accent-primary/20">
          <ScanBarcode size={48} className="text-accent-primary" />
        </div>
        
        <h1 className="text-4xl font-bold tracking-tight mb-3 text-center">ScanBill Pro</h1>
        <p className="text-text-secondary text-center mb-12 text-lg">
          Instant bills. Smart analytics.<br/>Zero friction.
        </p>
        
        <Button onClick={handleLogin} className="w-full" size="lg">
          Continue with Google
        </Button>
      </motion.div>
    </div>
  );
}
