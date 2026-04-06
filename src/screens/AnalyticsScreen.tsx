import React, { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { TrendingUp, ShoppingBag, Sparkles } from 'lucide-react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';
import { useStore } from '@/src/store/useStore';
import { db } from '@/src/lib/firebase';
import { collection, query, where, getDocs } from 'firebase/firestore';
import { generateInsights } from '@/src/lib/gemini';
import { formatCurrency } from '@/src/lib/utils';
import { format, subDays } from 'date-fns';

const COLORS = ['#00D4AA', '#6C63FF', '#FF5B5B', '#FFB347', '#4FC3F7', '#9E9E9E'];

export function AnalyticsScreen() {
  const user = useStore(state => state.user);
  const [bills, setBills] = useState<any[]>([]);
  const [insights, setInsights] = useState<string | null>(null);
  const [isGeneratingInsights, setIsGeneratingInsights] = useState(false);

  useEffect(() => {
    const fetchAnalytics = async () => {
      if (!user) return;
      const q = query(collection(db, 'bills'), where('userId', '==', user.uid));
      const snapshot = await getDocs(q);
      const fetchedBills = snapshot.docs.map(doc => doc.data());
      setBills(fetchedBills);

      if (fetchedBills.length > 0) {
        setIsGeneratingInsights(true);
        // Extract items for insights
        const allItems = fetchedBills.flatMap(b => b.items).slice(0, 50); // limit to 50 for token size
        const generated = await generateInsights(allItems);
        setInsights(generated);
        setIsGeneratingInsights(false);
      }
    };
    fetchAnalytics();
  }, [user]);

  // Calculate metrics
  const totalSpent = bills.reduce((sum, b) => sum + b.grandTotal, 0);
  
  // Aggregate category data
  const categoryMap = new Map<string, number>();
  bills.forEach(bill => {
    bill.items.forEach((item: any) => {
      const current = categoryMap.get(item.category) || 0;
      categoryMap.set(item.category, current + (item.unitPrice * item.quantity));
    });
  });
  
  const pieData = Array.from(categoryMap.entries()).map(([name, value], idx) => ({
    name,
    value,
    color: COLORS[idx % COLORS.length]
  })).sort((a, b) => b.value - a.value);

  // Aggregate daily spend (last 7 days)
  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = subDays(new Date(), 6 - i);
    return {
      date: format(d, 'yyyy-MM-dd'),
      name: format(d, 'EEE'),
      spend: 0
    };
  });

  bills.forEach(bill => {
    if (!bill.createdAt?.toDate) return;
    const dateStr = format(bill.createdAt.toDate(), 'yyyy-MM-dd');
    const day = last7Days.find(d => d.date === dateStr);
    if (day) {
      day.spend += bill.grandTotal;
    }
  });

  return (
    <motion.div 
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="p-6 pt-12 pb-32"
    >
      <header className="mb-8">
        <h1 className="text-2xl font-bold">Analytics</h1>
        <p className="text-text-secondary text-sm mt-1">All Time</p>
      </header>

      <div className="grid grid-cols-2 gap-4 mb-8">
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 text-text-secondary mb-2">
            <TrendingUp size={14} />
            <span className="text-xs font-semibold uppercase tracking-wider">Total Spent</span>
          </div>
          <p className="text-2xl font-bold">{formatCurrency(totalSpent)}</p>
        </GlassCard>
        <GlassCard className="p-4">
          <div className="flex items-center gap-2 text-text-secondary mb-2">
            <ShoppingBag size={14} />
            <span className="text-xs font-semibold uppercase tracking-wider">Bills</span>
          </div>
          <p className="text-2xl font-bold">{bills.length}</p>
          <p className="text-xs text-text-hint mt-1">
            Avg {bills.length ? formatCurrency(totalSpent / bills.length) : '₹0'}/bill
          </p>
        </GlassCard>
      </div>

      <h2 className="text-lg font-semibold mb-4">AI Insights</h2>
      <GlassCard className="p-5 mb-8 border-accent-primary/30 bg-accent-primary/5">
        <div className="flex items-center gap-2 mb-3 text-accent-primary">
          <Sparkles size={18} />
          <h3 className="font-bold">Gemini Analysis</h3>
        </div>
        {isGeneratingInsights ? (
          <div className="animate-pulse space-y-2">
            <div className="h-4 bg-white/10 rounded w-3/4"></div>
            <div className="h-4 bg-white/10 rounded w-full"></div>
            <div className="h-4 bg-white/10 rounded w-5/6"></div>
          </div>
        ) : insights ? (
          <div className="text-sm text-text-secondary leading-relaxed whitespace-pre-wrap">
            {insights}
          </div>
        ) : (
          <p className="text-sm text-text-hint">Not enough data to generate insights yet.</p>
        )}
      </GlassCard>

      <h2 className="text-lg font-semibold mb-4">Spending Trend (Last 7 Days)</h2>
      <GlassCard className="p-4 mb-8 h-64">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={last7Days}>
            <defs>
              <linearGradient id="colorSpend" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#6C63FF" stopOpacity={0.3}/>
                <stop offset="95%" stopColor="#6C63FF" stopOpacity={0}/>
              </linearGradient>
            </defs>
            <XAxis dataKey="name" stroke="rgba(255,255,255,0.2)" fontSize={12} tickLine={false} axisLine={false} />
            <YAxis stroke="rgba(255,255,255,0.2)" fontSize={12} tickLine={false} axisLine={false} tickFormatter={(val) => `₹${val}`} width={40} />
            <Tooltip 
              contentStyle={{ backgroundColor: '#13131A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
              itemStyle={{ color: '#fff' }}
              formatter={(value: number) => [formatCurrency(value), 'Spend']}
            />
            <Area type="monotone" dataKey="spend" stroke="#6C63FF" strokeWidth={3} fillOpacity={1} fill="url(#colorSpend)" />
          </AreaChart>
        </ResponsiveContainer>
      </GlassCard>

      {pieData.length > 0 && (
        <>
          <h2 className="text-lg font-semibold mb-4">Category Breakdown</h2>
          <GlassCard className="p-4 h-64 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="value"
                  stroke="none"
                >
                  {pieData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip 
                  contentStyle={{ backgroundColor: '#13131A', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '12px' }}
                  itemStyle={{ color: '#fff' }}
                  formatter={(value: number) => [formatCurrency(value), 'Amount']}
                />
              </PieChart>
            </ResponsiveContainer>
          </GlassCard>
        </>
      )}
    </motion.div>
  );
}
