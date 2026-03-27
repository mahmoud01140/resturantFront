import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Cart Store - Zustand
 * Manages: add, remove, increment, decrement, clear, and total calculation
 */
const useCartStore = create(
  persist(
    (set, get) => ({
      // ─── State ────────────────────────────────────────────────────────
      items: [], // [{ _id, name, price, image, category, quantity }]

      // ─── Actions ─────────────────────────────────────────────────────

      /** Add a product to the cart or increment quantity if already present */
      addItem: (product) => {
        const existing = get().items.find((i) => i._id === product._id);
        if (existing) {
          set({
            items: get().items.map((i) =>
              i._id === product._id ? { ...i, quantity: i.quantity + 1 } : i
            ),
          });
        } else {
          set({ items: [...get().items, { ...product, quantity: 1 }] });
        }
      },

      /** Remove a product entirely from the cart */
      removeItem: (productId) => {
        set({ items: get().items.filter((i) => i._id !== productId) });
      },

      /** Increase quantity of a cart item */
      incrementQuantity: (productId) => {
        set({
          items: get().items.map((i) =>
            i._id === productId ? { ...i, quantity: i.quantity + 1 } : i
          ),
        });
      },

      /** Decrease quantity of a cart item; removes if reaches 0 */
      decrementQuantity: (productId) => {
        const item = get().items.find((i) => i._id === productId);
        if (!item) return;
        if (item.quantity === 1) {
          set({ items: get().items.filter((i) => i._id !== productId) });
        } else {
          set({
            items: get().items.map((i) =>
              i._id === productId ? { ...i, quantity: i.quantity - 1 } : i
            ),
          });
        }
      },

      /** Clear all items from the cart */
      clearCart: () => set({ items: [] }),

      // ─── Computed Getters ─────────────────────────────────────────────

      /** Total number of items (sum of quantities) */
      getTotalItems: () => get().items.reduce((sum, i) => sum + i.quantity, 0),

      /** Total price of all items in the cart */
      getTotalPrice: () =>
        get().items.reduce((sum, i) => sum + i.price * i.quantity, 0),
    }),
    {
      name: "restaurant-cart", // localStorage key
      partialize: (state) => ({ items: state.items }), // only persist items
    }
  )
);

export default useCartStore;
