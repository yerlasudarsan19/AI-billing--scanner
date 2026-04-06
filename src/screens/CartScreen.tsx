import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Trash2, Plus, Minus } from 'lucide-react';
import { useStore } from '@/src/store/useStore';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { Button } from '@/src/components/ui/Button';
import { formatCurrency } from '@/src/lib/utils';
import { generateBillPDF } from '@/src/lib/pdf';
import { db } from '@/src/lib/firebase';
import { collection, addDoc, serverTimestamp } from 'firebase/firestore';

export function CartScreen() {
  const navigate = useNavigate();
  const { user, cart, updateCartItem, removeFromCart, clearCart, storeName } = useStore();
  const [isGenerating, setIsGenerating] = useState(false);

  const subtotal = cart.reduce((sum, item) => sum + (item.unitPrice * item.quantity), 0);
  const tax = subtotal * 0.18; // Mock 18% GST
  const grandTotal = subtotal + tax;

  const handleGenerateBill = async () => {
    if (!user || cart.length === 0) return;
    setIsGenerating(true);
    try {
      const billId = `SBP-${Date.now().toString().slice(-6)}`;
      
      // Save to Firestore
      await addDoc(collection(db, 'bills'), {
        id: billId,
        userId: user.uid,
        storeName,
        storeLocation: 'Unknown',
        items: cart,
        subtotal,
        totalDiscount: 0,
        totalTax: tax,
        roundOff: 0,
        grandTotal,
        currency: 'INR',
        paymentMethod: 'UPI',
        status: 'finalised',
        createdAt: serverTimestamp(),
        finalisedAt: serverTimestamp(),
        tags: []
      });

      // Generate PDF
      await generateBillPDF(billId, storeName, cart, subtotal, tax, grandTotal, user.displayName || 'User');
      
      clearCart();
      navigate('/history');
    } catch (error) {
      console.error("Failed to generate bill", error);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="min-h-screen bg-bg-base flex flex-col">
      <header className="sticky top-0 z-20 bg-bg-base/80 backdrop-blur-xl border-b border-border-glass px-6 py-4 flex items-center gap-4">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-bg-glass flex items-center justify-center">
          <ArrowLeft size={20} />
        </button>
        <div>
          <h1 className="text-lg font-bold">{storeName}</h1>
          <p className="text-xs text-text-secondary">{cart.length} items</p>
        </div>
      </header>

      <div className="flex-1 p-6 space-y-4 overflow-y-auto pb-48">
        <AnimatePresence>
          {cart.map((item) => (
            <motion.div
              key={item.id}
              layout
              initial={{ opacity: 0, scale: 0.9, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, x: -100 }}
              className="relative"
            >
              <GlassCard className="flex items-center gap-4 p-3">
                <div className="w-12 h-12 rounded-xl bg-bg-surface flex items-center justify-center text-2xl">
                  📦
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-sm line-clamp-1">{item.name}</h3>
                  <p className="text-xs text-text-hint">{item.brand}</p>
                  <p className="font-bold text-accent-teal mt-1">{formatCurrency(item.unitPrice)}</p>
                </div>
                
                <div className="flex flex-col items-end gap-2">
                  <button onClick={() => removeFromCart(item.id)} className="text-text-hint hover:text-accent-red p-1">
                    <Trash2 size={16} />
                  </button>
                  <div className="flex items-center gap-3 bg-bg-surface rounded-lg p-1">
                    <button 
                      onClick={() => updateCartItem(item.id, { quantity: Math.max(1, item.quantity - 1) })}
                      className="w-6 h-6 rounded bg-bg-glass flex items-center justify-center"
                    >
                      <Minus size={14} />
                    </button>
                    <span className="text-sm font-bold w-4 text-center">{item.quantity}</span>
                    <button 
                      onClick={() => updateCartItem(item.id, { quantity: item.quantity + 1 })}
                      className="w-6 h-6 rounded bg-bg-glass flex items-center justify-center"
                    >
                      <Plus size={14} />
                    </button>
                  </div>
                </div>
              </GlassCard>
            </motion.div>
          ))}
        </AnimatePresence>
        
        {cart.length === 0 && (
          <div className="text-center py-20 text-text-hint">
            Cart is empty. Scan some items!
          </div>
        )}
      </div>

      {cart.length > 0 && (
        <div className="fixed bottom-0 left-0 right-0 p-6 bg-gradient-to-t from-bg-base via-bg-base to-transparent z-30 pointer-events-none">
          <div className="max-w-md mx-auto pointer-events-auto">
            <GlassCard className="bg-bg-surface/95 border-accent-primary/20 shadow-2xl shadow-accent-primary/10">
              <div className="space-y-2 mb-4 text-sm">
                <div className="flex justify-between text-text-secondary">
                  <span>Subtotal</span>
                  <span>{formatCurrency(subtotal)}</span>
                </div>
                <div className="flex justify-between text-text-secondary">
                  <span>GST (18%)</span>
                  <span>{formatCurrency(tax)}</span>
                </div>
                <div className="flex justify-between font-bold text-lg pt-2 border-t border-border-glass">
                  <span>Grand Total</span>
                  <span className="text-accent-teal">{formatCurrency(grandTotal)}</span>
                </div>
              </div>
              <Button className="w-full" onClick={handleGenerateBill} isLoading={isGenerating}>
                Generate Bill
              </Button>
            </GlassCard>
          </div>
        </div>
      )}
    </div>
  );
}
