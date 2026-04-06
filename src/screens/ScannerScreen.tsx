import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner, Html5QrcodeScanType } from 'html5-qrcode';
import { motion } from 'motion/react';
import { useNavigate } from 'react-router-dom';
import { X, Flashlight, Plus, Sparkles } from 'lucide-react';
import { useStore } from '@/src/store/useStore';
import { GlassCard } from '@/src/components/ui/GlassCard';
import { Button } from '@/src/components/ui/Button';
import { resolveProductWithGemini } from '@/src/lib/gemini';

export function ScannerScreen() {
  const navigate = useNavigate();
  const [scannedCode, setScannedCode] = useState<string | null>(null);
  const [isResolving, setIsResolving] = useState(false);
  const [resolvedProduct, setResolvedProduct] = useState<any>(null);
  const addToCart = useStore(state => state.addToCart);

  useEffect(() => {
    const scanner = new Html5QrcodeScanner(
      "reader",
      { 
        fps: 10, 
        qrbox: { width: 250, height: 250 },
        supportedScanTypes: [Html5QrcodeScanType.SCAN_TYPE_CAMERA],
        aspectRatio: 1,
      },
      false
    );

    scanner.render(
      async (decodedText) => {
        setScannedCode(decodedText);
        scanner.pause(true);
        
        setIsResolving(true);
        const productData = await resolveProductWithGemini(decodedText);
        setIsResolving(false);
        
        if (productData) {
          setResolvedProduct(productData);
        } else {
          setResolvedProduct({
            name: `Unknown Product (${decodedText.slice(-4)})`,
            brand: 'Generic',
            category: 'Other',
            estimatedPriceINR: 100
          });
        }
      },
      (error) => {
        // ignore errors
      }
    );

    return () => {
      scanner.clear().catch(console.error);
    };
  }, []);

  const handleAddToCart = () => {
    if (!scannedCode || !resolvedProduct) return;
    
    addToCart({
      id: Math.random().toString(36).substr(2, 9),
      barcode: scannedCode,
      name: resolvedProduct.name,
      brand: resolvedProduct.brand || 'Generic',
      category: resolvedProduct.category || 'Other',
      unitPrice: resolvedProduct.estimatedPriceINR || 100,
      quantity: 1,
      unit: 'pcs',
      taxRate: 0.18,
      discount: 0,
      discountType: 'flat',
      imageUrl: '',
      note: ''
    });
    
    navigate('/cart');
  };

  return (
    <div className="fixed inset-0 bg-black z-50 flex flex-col">
      <header className="flex justify-between items-center p-6 pt-12 z-10">
        <button onClick={() => navigate(-1)} className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
          <X size={24} />
        </button>
        <button className="w-10 h-10 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center text-white">
          <Flashlight size={20} />
        </button>
      </header>

      <div className="flex-1 relative">
        <div id="reader" className="w-full h-full [&>div]:border-none [&_video]:object-cover" />
        
        {/* Custom Reticle Overlay */}
        <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
          <div className="w-64 h-64 border-2 border-white/20 rounded-3xl relative overflow-hidden">
            <motion.div 
              animate={{ y: [0, 256, 0] }}
              transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
              className="w-full h-0.5 bg-accent-teal shadow-[0_0_8px_2px_rgba(0,212,170,0.5)]"
            />
            {/* Corner brackets */}
            <div className="absolute top-0 left-0 w-8 h-8 border-t-4 border-l-4 border-accent-teal rounded-tl-xl" />
            <div className="absolute top-0 right-0 w-8 h-8 border-t-4 border-r-4 border-accent-teal rounded-tr-xl" />
            <div className="absolute bottom-0 left-0 w-8 h-8 border-b-4 border-l-4 border-accent-teal rounded-bl-xl" />
            <div className="absolute bottom-0 right-0 w-8 h-8 border-b-4 border-r-4 border-accent-teal rounded-br-xl" />
          </div>
        </div>
      </div>

      <div className="p-6 pb-12 bg-gradient-to-t from-black via-black/80 to-transparent z-10">
        {scannedCode ? (
          <GlassCard className="bg-bg-surface/90 border-accent-teal/30">
            <h3 className="text-sm text-accent-teal font-semibold mb-1">Barcode Detected</h3>
            <p className="font-mono text-lg mb-4">{scannedCode}</p>
            
            {isResolving ? (
              <div className="flex items-center gap-2 text-text-secondary mb-4">
                <Sparkles size={16} className="animate-pulse text-accent-primary" />
                <span className="text-sm">AI resolving product...</span>
              </div>
            ) : resolvedProduct ? (
              <div className="mb-4">
                <p className="font-bold">{resolvedProduct.name}</p>
                <p className="text-sm text-text-hint">{resolvedProduct.brand} • {resolvedProduct.category}</p>
                <p className="text-accent-teal font-semibold mt-1">₹{resolvedProduct.estimatedPriceINR}</p>
              </div>
            ) : null}

            <Button onClick={handleAddToCart} className="w-full" disabled={isResolving}>
              <Plus size={18} className="mr-2" /> Add to Bill
            </Button>
          </GlassCard>
        ) : (
          <p className="text-center text-white/70 font-medium">Point camera at any barcode</p>
        )}
      </div>
    </div>
  );
}
