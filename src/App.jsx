import { Routes, Route, Link, useLocation, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  ShoppingCart, LayoutDashboard, UtensilsCrossed,
  ClipboardList, LogIn, LogOut, UserCircle, Heart, User
} from "lucide-react";
import { useEffect } from "react";
import useCartStore from "./store/useCartStore";
import useAuthStore from "./store/useAuthStore";
import useWishlistStore from "./store/useWishlistStore";
import useThemeStore from "./store/useThemeStore";
import HomePage from "./pages/HomePage.jsx";
import CartPage from "./pages/CartPage.jsx";
import AdminPage from "./pages/AdminPage.jsx";
import AuthPage from "./pages/AuthPage.jsx";
import MyOrdersPage from "./pages/MyOrdersPage.jsx";
import ProfilePage from "./pages/ProfilePage.jsx";
import WishlistPage from "./pages/WishlistPage.jsx";
import GlobalSearch from "./components/GlobalSearch.jsx";
import ThemePicker from "./components/ThemePicker.jsx";

const App = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const getTotalItems = useCartStore((state) => state.getTotalItems);
  const { isAdmin, isAuthenticated, user, logout, getProfile } = useAuthStore();
  const wishlistCount = useWishlistStore((s) => s.items.length);
  const theme = useThemeStore((s) => s.theme);

  // Apply persisted theme on mount
  useEffect(() => {
    document.documentElement.setAttribute("data-theme", theme);
  }, [theme]);

  // Restore session on app load
  useEffect(() => {
    if (isAuthenticated) getProfile();
  }, []);

  const handleLogout = async () => {
    await logout();
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-base-100 flex flex-col">
      {/* ── Navbar ──────────────────────────────────────────────────────── */}
      <nav className="navbar bg-base-200/80 backdrop-blur-md sticky top-0 z-50 border-b border-base-300 px-4 shadow-lg">
        <div className="navbar-start">
          <Link to="/" className="btn btn-ghost gap-2 text-xl font-extrabold">
            <UtensilsCrossed className="text-primary" size={24} />
            <span className="gradient-text hidden sm:block">مطعمي</span>
          </Link>
        </div>

        {/* Global Search — center */}
        <div className="navbar-center">
          <GlobalSearch />
        </div>

        <div className="navbar-end gap-1">
          {/* Theme Picker */}
          <ThemePicker />
          {/* My Orders */}
          {isAuthenticated && (
            <Link
              to="/my-orders"
              className={`btn btn-ghost btn-sm gap-2 ${location.pathname === "/my-orders" ? "btn-active" : ""}`}
            >
              <ClipboardList size={18} />
              <span className="hidden sm:inline">طلباتي</span>
            </Link>
          )}

          {/* Wishlist */}
          <Link to="/wishlist" className="btn btn-ghost btn-sm indicator gap-2">
            <Heart size={18} className={wishlistCount > 0 ? "text-red-500 fill-red-500" : ""} />
            {wishlistCount > 0 && (
              <motion.span
                key={wishlistCount}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="indicator-item badge badge-error badge-sm font-bold"
              >
                {wishlistCount}
              </motion.span>
            )}
            <span className="hidden sm:inline">المفضلة</span>
          </Link>

          {/* Admin Dashboard */}
          {isAdmin && (
            <Link
              to="/admin"
              className={`btn btn-ghost btn-sm gap-2 ${location.pathname === "/admin" ? "btn-active" : ""}`}
            >
              <LayoutDashboard size={18} />
              <span className="hidden sm:inline">التحكم</span>
            </Link>
          )}

          {/* Cart */}
          <Link to="/cart" className="btn btn-ghost btn-sm indicator gap-2">
            <ShoppingCart size={20} />
            {getTotalItems() > 0 && (
              <motion.span
                key={getTotalItems()}
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                className="indicator-item badge badge-primary badge-sm font-bold"
              >
                {getTotalItems()}
              </motion.span>
            )}
            <span className="hidden sm:inline">السلة</span>
          </Link>

          {/* Auth */}
          {isAuthenticated ? (
            <div className="dropdown dropdown-end">
              <label tabIndex={0} className="btn btn-ghost btn-sm gap-2 cursor-pointer">
                {user?.avatar ? (
                  <img src={user.avatar} alt="avatar" className="w-6 h-6 rounded-full object-cover" />
                ) : (
                  <UserCircle size={20} />
                )}
                <span className="hidden sm:inline max-w-[80px] truncate">{user?.name}</span>
              </label>
              <ul tabIndex={0} className="dropdown-content menu bg-base-200 border border-base-300 rounded-box shadow z-50 w-44 p-2 mt-2">
                <li>
                  <Link to="/profile" className="gap-2">
                    <User size={14} /> الملف الشخصي
                  </Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="text-error gap-2">
                    <LogOut size={14} /> خروج
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm gap-2">
              <LogIn size={16} />
              <span className="hidden sm:inline">دخول</span>
            </Link>
          )}
        </div>
      </nav>

      {/* ── Pages ───────────────────────────────────────────────────────── */}
      <main className="flex-1">
        <AnimatePresence mode="wait">
          <Routes location={location} key={location.pathname}>
            <Route path="/" element={<HomePage />} />
            <Route path="/cart" element={<CartPage />} />
            <Route path="/admin" element={<AdminPage />} />
            <Route path="/auth" element={<AuthPage />} />
            <Route path="/my-orders" element={<MyOrdersPage />} />
            <Route path="/profile" element={<ProfilePage />} />
            <Route path="/wishlist" element={<WishlistPage />} />
          </Routes>
        </AnimatePresence>
      </main>

      {/* ── Footer ──────────────────────────────────────────────────────── */}
      <footer className="footer footer-center p-4 bg-base-200 text-base-content/40 text-xs border-t border-base-300">
        <p>© 2024 مطعمي — جميع الحقوق محفوظة</p>
      </footer>
    </div>
  );
};

export default App;
