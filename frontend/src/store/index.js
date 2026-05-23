import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import toast from 'react-hot-toast';

/* ============================================
   Cart Store
   ============================================ */
export const useCartStore = create(
  persist(
    (set, get) => ({
      items: [],
      coupon: null,
      
      addItem: (product, quantity = 1, prescription = null) => {
        const items = get().items;
        const existing = items.find(item => item.product.id === product.id);
        
        if (existing) {
          set({
            items: items.map(item =>
              item.product.id === product.id
                ? { ...item, quantity: item.quantity + quantity }
                : item
            ),
          });
          toast.success('Quantity updated');
        } else {
          set({
            items: [...items, { product, quantity, prescription }],
          });
          toast.success('Added to cart');
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter(item => item.product.id !== productId) });
        toast.success('Removed from cart');
      },

      updateQuantity: (productId, quantity) => {
        if (quantity < 1) return;
        set({
          items: get().items.map(item =>
            item.product.id === productId ? { ...item, quantity } : item
          ),
        });
      },

      clearCart: () => set({ items: [], coupon: null }),

      applyCoupon: (code) => {
        const coupons = {
          VISION20: { discount: 20, type: 'percentage', minOrder: 2000 },
          FLAT500: { discount: 500, type: 'flat', minOrder: 3000 },
          NEWUSER: { discount: 15, type: 'percentage', minOrder: 1000 },
        };
        
        const coupon = coupons[code.toUpperCase()];
        if (coupon) {
          const subtotal = get().getSubtotal();
          if (subtotal >= coupon.minOrder) {
            set({ coupon: { code: code.toUpperCase(), ...coupon } });
            toast.success(`Coupon ${code.toUpperCase()} applied!`);
          } else {
            toast.error(`Minimum order ₹${coupon.minOrder} required`);
          }
        } else {
          toast.error('Invalid coupon code');
        }
      },

      removeCoupon: () => {
        set({ coupon: null });
        toast.success('Coupon removed');
      },

      getSubtotal: () => {
        return get().items.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      },

      getDiscount: () => {
        const coupon = get().coupon;
        if (!coupon) return 0;
        const subtotal = get().getSubtotal();
        if (coupon.type === 'percentage') return Math.round(subtotal * coupon.discount / 100);
        return coupon.discount;
      },

      getTotal: () => {
        return get().getSubtotal() - get().getDiscount();
      },

      getItemCount: () => {
        return get().items.reduce((count, item) => count + item.quantity, 0);
      },
    }),
    { name: 'visionkart-cart' }
  )
);

/* ============================================
   Wishlist Store
   ============================================ */
export const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [],

      addItem: (product) => {
        if (!get().items.find(item => item.id === product.id)) {
          set({ items: [...get().items, product] });
          toast.success('Added to wishlist');
        }
      },

      removeItem: (productId) => {
        set({ items: get().items.filter(item => item.id !== productId) });
        toast.success('Removed from wishlist');
      },

      toggleItem: (product) => {
        const exists = get().items.find(item => item.id === product.id);
        if (exists) {
          get().removeItem(product.id);
        } else {
          get().addItem(product);
        }
      },

      isInWishlist: (productId) => {
        return get().items.some(item => item.id === productId);
      },
    }),
    { name: 'visionkart-wishlist' }
  )
);

/* ============================================
   Auth Store
   ============================================ */
export const useAuthStore = create(
  persist(
    (set) => ({
      user: null,
      token: null,
      isAuthenticated: false,

      login: (userData, token) => {
        set({ user: userData, token, isAuthenticated: true });
        toast.success(`Welcome back, ${userData.name}!`);
      },

      register: (userData, token) => {
        set({ user: userData, token, isAuthenticated: true });
        toast.success('Account created successfully!');
      },

      logout: () => {
        set({ user: null, token: null, isAuthenticated: false });
        toast.success('Logged out successfully');
      },

      updateProfile: (updates) => {
        set(state => ({
          user: { ...state.user, ...updates },
        }));
        toast.success('Profile updated');
      },
    }),
    { name: 'visionkart-auth' }
  )
);

/* ============================================
   UI Store
   ============================================ */
export const useUIStore = create((set) => ({
  isMobileMenuOpen: false,
  isSearchOpen: false,
  activeMenu: null,
  isCartDrawerOpen: false,
  theme: 'light',

  toggleMobileMenu: () => set(state => ({ isMobileMenuOpen: !state.isMobileMenuOpen })),
  closeMobileMenu: () => set({ isMobileMenuOpen: false }),
  
  toggleSearch: () => set(state => ({ isSearchOpen: !state.isSearchOpen })),
  closeSearch: () => set({ isSearchOpen: false }),
  
  setActiveMenu: (menu) => set({ activeMenu: menu }),
  closeMenu: () => set({ activeMenu: null }),

  toggleCartDrawer: () => set(state => ({ isCartDrawerOpen: !state.isCartDrawerOpen })),
  closeCartDrawer: () => set({ isCartDrawerOpen: false }),

  toggleTheme: () => set(state => ({ theme: state.theme === 'light' ? 'dark' : 'light' })),
}));
