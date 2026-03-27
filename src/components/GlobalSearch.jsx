import { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Search, X, UtensilsCrossed } from "lucide-react";
import axios from "../lib/axios.js";
import { useNavigate } from "react-router-dom";
import useCartStore from "../store/useCartStore";
import toast from "react-hot-toast";

const GlobalSearch = () => {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const inputRef = useRef(null);
  const containerRef = useRef(null);
  const navigate = useNavigate();
  const { addItem } = useCartStore();

  // Debounced search
  useEffect(() => {
    if (!query.trim()) { setResults([]); return; }
    const timeout = setTimeout(async () => {
      try {
        setLoading(true);
        const { data } = await axios.get("/products", { params: { search: query } });
        // client-side filter as fallback
        const filtered = (data.data || []).filter((p) =>
          p.name.toLowerCase().includes(query.toLowerCase()) ||
          (p.description || "").toLowerCase().includes(query.toLowerCase())
        );
        setResults(filtered.slice(0, 6));
      } catch {
        setResults([]);
      } finally {
        setLoading(false);
      }
    }, 350);
    return () => clearTimeout(timeout);
  }, [query]);

  // Close on outside click
  useEffect(() => {
    const handler = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Focus input when opened
  useEffect(() => {
    if (open) setTimeout(() => inputRef.current?.focus(), 50);
  }, [open]);

  const handleOpen = () => setOpen(true);
  const handleClose = () => { setOpen(false); setQuery(""); setResults([]); };

  const handleAdd = (product) => {
    addItem(product);
    toast.success(`✅ تمت إضافة ${product.name} إلى السلة`, {
      style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
    });
    handleClose();
  };

  const handleViewAll = () => {
    handleClose();
    navigate("/");
    setTimeout(() => {
      document.getElementById("menu-section")?.scrollIntoView({ behavior: "smooth" });
    }, 300);
  };

  return (
    <div ref={containerRef} className="relative">
      {/* Search trigger button */}
      {!open ? (
        <button
          onClick={handleOpen}
          className="btn btn-ghost btn-sm gap-2 text-base-content/60 hover:text-base-content"
        >
          <Search size={18} />
          <span className="hidden md:inline text-sm">بحث...</span>
        </button>
      ) : (
        <div className="flex items-center gap-2">
          <motion.div
            initial={{ width: 0, opacity: 0 }}
            animate={{ width: "auto", opacity: 1 }}
            className="relative"
          >
            <Search
              size={16}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/40"
            />
            <input
              ref={inputRef}
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="ابحث عن وجبة..."
              className="input input-bordered input-sm pr-9 w-48 md:w-64 bg-base-300"
              dir="rtl"
            />
          </motion.div>
          <button onClick={handleClose} className="btn btn-ghost btn-sm btn-circle">
            <X size={16} />
          </button>
        </div>
      )}

      {/* Dropdown results */}
      <AnimatePresence>
        {open && query.trim() && (
          <motion.div
            initial={{ opacity: 0, y: 8, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 8, scale: 0.97 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 top-full mt-2 w-72 md:w-80 bg-base-200 border border-base-300 rounded-2xl shadow-2xl z-[999] overflow-hidden"
          >
            {loading ? (
              <div className="flex items-center justify-center py-8">
                <span className="loading loading-spinner loading-md text-primary" />
              </div>
            ) : results.length === 0 ? (
              <div className="flex flex-col items-center py-8 gap-2 text-base-content/40">
                <UtensilsCrossed size={28} />
                <p className="text-sm">لا توجد نتائج</p>
              </div>
            ) : (
              <ul>
                {results.map((product) => (
                  <li
                    key={product._id}
                    className="flex items-center gap-3 px-4 py-3 hover:bg-base-300 transition-colors group cursor-default"
                  >
                    {/* Mini image */}
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        className="w-10 h-10 rounded-lg object-cover shrink-0"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-lg bg-base-300 flex items-center justify-center shrink-0">
                        <span className="text-lg">🍽️</span>
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-semibold text-sm text-base-content truncate">
                        {product.name}
                      </p>
                      <p className="text-xs text-primary font-bold">
                        {product.price?.toFixed(2)} ر.س
                      </p>
                    </div>
                    <button
                      onClick={() => handleAdd(product)}
                      disabled={!product.isAvailable}
                      className="btn btn-primary btn-xs opacity-0 group-hover:opacity-100 transition-opacity shrink-0"
                    >
                      أضف
                    </button>
                  </li>
                ))}
                {results.length >= 6 && (
                  <li
                    onClick={handleViewAll}
                    className="text-center py-3 text-sm text-primary hover:bg-base-300 cursor-pointer border-t border-base-300 font-semibold"
                  >
                    عرض كل النتائج ←
                  </li>
                )}
              </ul>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default GlobalSearch;
