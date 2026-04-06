import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { useStore } from '@/src/store/useStore';
import { auth, db } from '@/src/lib/firebase';
import { collection, query, where, orderBy, limit, getDocs } from 'firebase/firestore';
import { LogOut, ShoppingCart } from 'lucide-react';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { formatCurrency } from '@/src/lib/utils';
import { useNavigate } from 'react-router-dom';
import { format } from 'date-fns';

export function HomeScreen() {
  const user = useStore(state => state.user);
  const cart = useStore(state => state.cart);
  const navigate = useNavigate();
  const [recentBills, setRecentBills] = useState<any[]>([]);

  useEffect(() => {
    const fetchRecent = async () => {
      if (!user) return;
      const q = query(
        collection(db, 'bills'),
        where('userId', '==', user.uid),
        orderBy('createdAt', 'desc'),
        limit(3)
      );
      const snapshot = await getDocs(q);
      setRecentBills(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    };
    fetchRecent();
  }, [user]);

  const cartTotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-6 pt-12 pb-32"
    >
      <header className="flex justify-between items-center mb-8">
        <div>
          <p className="text-text-secondary text-sm font-medium mb-1">Good morning,</p>
          <h1 className="text-2xl font-bold">{user?.displayName?.split(' ')[0] || 'User'}</h1>
        </div>
        <button 
          onClick={() => auth.signOut()}
          className="w-10 h-10 rounded-full bg-bg-glass border border-border-glass flex items-center justify-center text-text-secondary hover:text-white transition-colors"
        >
          <LogOut size={18} />
        </button>
      </header>

      <GlassCard className="mb-8 relative overflow-hidden">
        <div className="absolute top-0 right-0 w-32 h-32 bg-accent-primary/20 blur-3xl rounded-full" />
        <div className="relative z-10">
          <h2 className="text-text-secondary text-sm font-medium mb-2">Active Cart</h2>
          <div className="flex justify-between items-end">
            <div>
              <p className="text-3xl font-bold tracking-tight">{formatCurrency(cartTotal)}</p>
              <p className="text-text-hint text-sm mt-1">{cart.length} items scanned</p>
            </div>
            <button 
              onClick={() => navigate('/cart')}
              className="w-12 h-12 rounded-2xl bg-accent-primary text-white flex items-center justify-center shadow-lg shadow-accent-primary/20"
            >
              <ShoppingCart size={20} />
            </button>
          </div>
        </div>
      </GlassCard>

      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-semibold">Recent Bills</h2>
        <button onClick={() => navigate('/history')} className="text-sm text-accent-primary font-semibold">View All</button>
      </div>
      
      <div className="space-y-3">
        {recentBills.length === 0 ? (
          <div className="text-center py-10 text-text-hint bg-bg-glass rounded-2xl border border-border-glass">
            No recent bills. Start scanning!
          </div>
        ) : (
          recentBills.map(bill => (
            <GlassCard key={bill.id} className="p-4 flex justify-between items-center">
              <div>
                <h3 className="font-bold">{bill.storeName}</h3>
                <p className="text-xs text-text-hint mt-1">
                  {bill.createdAt?.toDate ? format(bill.createdAt.toDate(), 'MMM dd • h:mm a') : 'Recent'}
                </p>
              </div>
              <span className="font-bold text-accent-teal">{formatCurrency(bill.grandTotal)}</span>
            </GlassCard>
          ))
        )}
      </div>
    </motion.div>
  );
}
