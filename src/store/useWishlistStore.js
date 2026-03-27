import { create } from "zustand";
import { persist } from "zustand/middleware";

/**
 * Wishlist Store — Zustand
 * Persists favorite products in localStorage
 */
const useWishlistStore = create(
  persist(
    (set, get) => ({
      items: [], // product objects

      toggle: (product) => {
        const exists = get().items.find((i) => i._id === product._id);
        if (exists) {
          set({ items: get().items.filter((i) => i._id !== product._id) });
        } else {
          set({ items: [...get().items, product] });
        }
      },

      isWishlisted: (productId) => get().items.some((i) => i._id === productId),

      clear: () => set({ items: [] }),
    }),
    { name: "restaurant-wishlist" }
  )
);

export default useWishlistStore;
