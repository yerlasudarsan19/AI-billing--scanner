import { create } from 'zustand';

export type BillItem = {
  id: string;
  barcode: string;
  name: string;
  brand: string;
  category: string;
  unitPrice: number;
  quantity: number;
  unit: string;
  taxRate: number;
  discount: number;
  discountType: 'flat' | 'percent';
  imageUrl: string;
  note: string;
};

interface AppState {
  user: any | null;
  setUser: (user: any) => void;
  
  cart: BillItem[];
  addToCart: (item: BillItem) => void;
  updateCartItem: (id: string, updates: Partial<BillItem>) => void;
  removeFromCart: (id: string) => void;
  clearCart: () => void;
  
  storeName: string;
  setStoreName: (name: string) => void;
}

export const useStore = create<AppState>((set) => ({
  user: null,
  setUser: (user) => set({ user }),
  
  cart: [],
  addToCart: (item) => set((state) => {
    const existing = state.cart.find(i => i.barcode === item.barcode);
    if (existing) {
      return {
        cart: state.cart.map(i => 
          i.barcode === item.barcode 
            ? { ...i, quantity: i.quantity + item.quantity }
            : i
        )
      };
    }
    return { cart: [...state.cart, item] };
  }),
  updateCartItem: (id, updates) => set((state) => ({
    cart: state.cart.map(item => item.id === id ? { ...item, ...updates } : item)
  })),
  removeFromCart: (id) => set((state) => ({
    cart: state.cart.filter(item => item.id !== id)
  })),
  clearCart: () => set({ cart: [] }),
  
  storeName: 'My Cart',
  setStoreName: (storeName) => set({ storeName }),
}));
