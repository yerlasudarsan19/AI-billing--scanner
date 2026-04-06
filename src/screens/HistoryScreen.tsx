import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Search, Filter, FileText } from 'lucide-react';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { db } from '@/src/lib/firebase';
import { collection, query, where, orderBy, onSnapshot } from 'firebase/firestore';
import { useStore } from '@/src/store/useStore';
import { formatCurrency } from '@/src/lib/utils';
import { format } from 'date-fns';

export function HistoryScreen() {
  const user = useStore(state => state.user);
  const [bills, setBills] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    if (!user) return;

    const q = query(
      collection(db, 'bills'),
      where('userId', '==', user.uid),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const fetchedBills = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setBills(fetchedBills);
      setIsLoading(false);
    }, (error) => {
      console.error("Error fetching bills", error);
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [user]);

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-6 pt-12"
    >
      <header className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">Your Bills</h1>
        <button className="w-10 h-10 rounded-full bg-bg-glass flex items-center justify-center">
          <Filter size={18} />
        </button>
      </header>

      <div className="relative mb-8">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-text-hint" size={18} />
        <input 
          type="text" 
          placeholder="Search store, product, or amount..." 
          className="w-full h-12 bg-bg-surface border border-border-glass rounded-2xl pl-12 pr-4 focus:outline-none focus:border-accent-primary transition-colors text-sm"
        />
      </div>

      <div className="space-y-4">
        {isLoading ? (
          <div className="text-center py-10 text-text-hint">Loading bills...</div>
        ) : bills.length === 0 ? (
          <div className="text-center py-10 text-text-hint flex flex-col items-center">
            <FileText size={48} className="mb-4 opacity-20" />
            <p>No bills found.</p>
          </div>
        ) : (
          bills.map((bill) => (
            <GlassCard key={bill.id} className="p-4">
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className="font-bold">🏪 {bill.storeName}</h3>
                  <p className="text-xs text-text-hint mt-1">
                    {bill.createdAt?.toDate ? format(bill.createdAt.toDate(), 'MMM dd, yyyy • h:mm a') : 'Recent'}
                  </p>
                </div>
                <span className="text-lg font-bold text-accent-teal">{formatCurrency(bill.grandTotal)}</span>
              </div>
              <div className="flex gap-2 mb-4 overflow-x-auto pb-2">
                {Array.from(new Set(bill.items.map((i: any) => i.category))).slice(0, 3).map((cat: any, idx) => (
                  <span key={idx} className="px-2 py-1 rounded-full bg-accent-teal/10 text-accent-teal text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                    {cat}
                  </span>
                ))}
                {bill.items.length > 3 && (
                  <span className="px-2 py-1 rounded-full bg-bg-surface text-text-secondary text-[10px] font-bold uppercase tracking-wider whitespace-nowrap">
                    +{bill.items.length - 3}
                  </span>
                )}
              </div>
              <div className="flex gap-2 border-t border-border-glass pt-3">
                <button className="flex-1 text-xs font-semibold text-text-secondary hover:text-white transition-colors">View</button>
                <button className="flex-1 text-xs font-semibold text-accent-primary hover:text-accent-primary/80 transition-colors">Share PDF</button>
              </div>
            </GlassCard>
          ))
        )}
      </div>
    </motion.div>
  );
}
