import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type { Cart, CartItem } from '@/types';
import { useAuthStore } from './authStore';

interface CartStore extends Cart {
  userId: string | null;
  addItem: (item: Omit<CartItem, 'quantity'>) => void;
  removeItem: (artworkId: string) => void;
  updateQuantity: (artworkId: string, quantity: number) => void;
  clearCart: () => void;
  getItemCount: () => number;
  loadCart: () => void;
  syncWithUser: () => void; 
}

export const useCartStore = create<CartStore>()(
  persist(
    (set, get) => ({
      items: [],
      totalItems: 0,
      totalPrice: 0,
      userId: null,

      addItem: (item) => {
        const currentItems = get().items;
        const existingItem = currentItems.find(i => i.artworkId === item.artworkId);

        let newItems;
        if (existingItem) {
          newItems = currentItems.map(i =>
            i.artworkId === item.artworkId
              ? { ...i, quantity: i.quantity + 1 }
              : i
          );
        } else {
          newItems = [...currentItems, { ...item, quantity: 1 }];
        }

        const totalItems = newItems.reduce((sum, i) => sum + i.quantity, 0);
        const totalPrice = newItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);

        set({ items: newItems, totalItems, totalPrice });
        
        // حفظ السلة بعد التغيير
        get().syncWithUser();
      },

      removeItem: (artworkId) => {
        const newItems = get().items.filter(i => i.artworkId !== artworkId);
        const totalItems = newItems.reduce((sum, i) => sum + i.quantity, 0);
        const totalPrice = newItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        set({ items: newItems, totalItems, totalPrice });
        get().syncWithUser();
      },

      updateQuantity: (artworkId, quantity) => {
        if (quantity <= 0) {
          get().removeItem(artworkId);
          return;
        }

        const newItems = get().items.map(i =>
          i.artworkId === artworkId ? { ...i, quantity } : i
        );
        const totalItems = newItems.reduce((sum, i) => sum + i.quantity, 0);
        const totalPrice = newItems.reduce((sum, i) => sum + (i.price * i.quantity), 0);
        set({ items: newItems, totalItems, totalPrice });
        get().syncWithUser();
      },

      clearCart: () => {
        set({ items: [], totalItems: 0, totalPrice: 0 });
        get().syncWithUser();
      },

      getItemCount: () => {
        return get().totalItems;
      },

      loadCart: () => {
        const saved = localStorage.getItem('cart-storage');
        if (saved) {
          try {
            const parsed = JSON.parse(saved);
            if (parsed.state) {
              set(parsed.state);
            }
          } catch (e) {
            console.error('Failed to load cart', e);
          }
        }
      },

      syncWithUser: () => {
        const { user } = useAuthStore.getState();
        const currentUserId = user?.id || null;
        const stateUserId = get().userId;
        
        if (currentUserId !== stateUserId) {
          const savedCartKey = `cart-${currentUserId}`;
          const savedCart = localStorage.getItem(savedCartKey);
          
          if (savedCart) {
            try {
              const parsed = JSON.parse(savedCart);
              set({ ...parsed, userId: currentUserId });
            } catch (e) {
              console.error('Failed to load user cart', e);
            }
          } else {
            set({ items: [], totalItems: 0, totalPrice: 0, userId: currentUserId });
          }
        } else if (currentUserId) {
          const cartToSave = {
            items: get().items,
            totalItems: get().totalItems,
            totalPrice: get().totalPrice,
            userId: currentUserId,
          };
          localStorage.setItem(`cart-${currentUserId}`, JSON.stringify(cartToSave));
        }
      },
    }),
    {
      name: 'cart-storage',
    }
  )
);