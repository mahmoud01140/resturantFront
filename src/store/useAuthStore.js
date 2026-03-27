import { create } from "zustand";
import { persist } from "zustand/middleware";
import axios from "../lib/axios.js";

/**
 * Auth Store — Zustand
 * Real API integration with cookie-based JWT
 */
const useAuthStore = create(
  persist(
    (set, get) => ({
      // ─── State ────────────────────────────────────────────────────────
      user: null,
      isAuthenticated: false,
      isAdmin: false,
      isLoading: false,

      // ─── Register ─────────────────────────────────────────────────────
      register: async ({ name, email, password }) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post("/auth/register", { name, email, password });
          set({
            user: data.data,
            isAuthenticated: true,
            isAdmin: data.data.role === "admin",
            isLoading: false,
          });
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, message: err.response?.data?.message || "خطأ في التسجيل" };
        }
      },

      // ─── Login ────────────────────────────────────────────────────────
      login: async ({ email, password }) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.post("/auth/login", { email, password });
          set({
            user: data.data,
            isAuthenticated: true,
            isAdmin: data.data.role === "admin",
            isLoading: false,
          });
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, message: err.response?.data?.message || "بيانات الدخول غير صحيحة" };
        }
      },

      // ─── Logout ───────────────────────────────────────────────────────
      logout: async () => {
        try {
          await axios.post("/auth/logout");
        } catch (_) { /* silent */ }
        set({ user: null, isAuthenticated: false, isAdmin: false });
      },

      // ─── Get Profile ──────────────────────────────────────────────────
      getProfile: async () => {
        try {
          const { data } = await axios.get("/auth/profile");
          set({ user: data.data, isAuthenticated: true, isAdmin: data.data.role === "admin" });
        } catch (_) {
          set({ user: null, isAuthenticated: false, isAdmin: false });
        }
      },

      // ─── Update Profile ───────────────────────────────────────────────
      updateProfile: async (payload) => {
        set({ isLoading: true });
        try {
          const { data } = await axios.patch("/auth/profile", payload);
          set({ user: data.data, isLoading: false });
          return { success: true };
        } catch (err) {
          set({ isLoading: false });
          return { success: false, message: err.response?.data?.message || "خطأ في تحديث الملف الشخصي" };
        }
      },

      // ─── Admin login (kept for demo compatibility) ────────────────────
      loginAsAdmin: (credentials) => {
        if (credentials.username === "admin" && credentials.password === "admin123") {
          set({ user: { name: "Admin", role: "admin" }, isAdmin: true, isAuthenticated: true });
          return { success: true };
        }
        return { success: false, message: "بيانات الدخول غير صحيحة" };
      },
    }),
    {
      name: "restaurant-auth",
      partialize: (state) => ({ user: state.user, isAuthenticated: state.isAuthenticated, isAdmin: state.isAdmin }),
    }
  )
);

export default useAuthStore;
