/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { onAuthStateChanged } from 'firebase/auth';
import { auth } from '@/src/lib/firebase';
import { useStore } from '@/src/store/useStore';

import { Layout } from '@/src/components/layout/Layout';
import { AuthScreen } from '@/src/screens/AuthScreen';
import { HomeScreen } from '@/src/screens/HomeScreen';
import { ScannerScreen } from '@/src/screens/ScannerScreen';
import { CartScreen } from '@/src/screens/CartScreen';
import { HistoryScreen } from '@/src/screens/HistoryScreen';
import { AnalyticsScreen } from '@/src/screens/AnalyticsScreen';

export default function App() {
  const [isAuthReady, setIsAuthReady] = useState(false);
  const { user, setUser } = useStore();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthReady(true);
    });
    return () => unsubscribe();
  }, [setUser]);

  if (!isAuthReady) {
    return (
      <div className="min-h-screen bg-bg-base flex items-center justify-center">
        <div className="w-8 h-8 border-4 border-accent-primary/30 border-t-accent-primary rounded-full animate-spin" />
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        {!user ? (
          <Route path="*" element={<AuthScreen />} />
        ) : (
          <>
            <Route element={<Layout />}>
              <Route path="/" element={<HomeScreen />} />
              <Route path="/history" element={<HistoryScreen />} />
              <Route path="/analytics" element={<AnalyticsScreen />} />
            </Route>
            <Route path="/scanner" element={<ScannerScreen />} />
            <Route path="/cart" element={<CartScreen />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </>
        )}
      </Routes>
    </BrowserRouter>
  );
}
