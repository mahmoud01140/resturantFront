import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Search } from "lucide-react";
import axios from "../lib/axios.js";
import ProductCard from "../components/ProductCard.jsx";

const CATEGORIES = [
  { value: "", label: "الكل" },
  { value: "burgers", label: "🍔 برجر" },
  { value: "pizza", label: "🍕 بيتزا" },
  { value: "pasta", label: "🍝 باستا" },
  { value: "salads", label: "🥗 سلطات" },
  { value: "drinks", label: "🥤 مشروبات" },
  { value: "desserts", label: "🍰 حلويات" },
];

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -20 },
};

const containerVariants = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const MenuPage = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoading(true);
        const params = activeCategory ? { category: activeCategory } : {};
        const { data } = await axios.get("/products", { params });
        setProducts(data.data);
      } catch (err) {
        setError("تعذّر تحميل المنيو، يرجى المحاولة مجدداً.");
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, [activeCategory]);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-7xl mx-auto px-4 py-8"
    >
      {/* Hero */}
      <div className="text-center mb-10">
        <h1 className="text-5xl font-extrabold gradient-text mb-3">🍽️ قائمة الطعام</h1>
        <p className="text-base-content/50 text-lg">اختر وجبتك المفضلة وتمتع بتجربة لا تُنسى</p>
      </div>

      {/* Search */}
      <div className="relative max-w-md mx-auto mb-6">
        <Search className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/30" size={18} />
        <input
          type="text"
          placeholder="ابحث عن وجبة..."
          className="input input-bordered w-full pr-10 bg-base-200"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {/* Category Tabs */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-8 scrollbar-none justify-center flex-wrap">
        {CATEGORIES.map((cat) => (
          <motion.button
            key={cat.value}
            whileTap={{ scale: 0.95 }}
            onClick={() => setActiveCategory(cat.value)}
            className={`btn btn-sm rounded-full ${
              activeCategory === cat.value
                ? "btn-primary font-bold"
                : "btn-ghost bg-base-200"
            }`}
          >
            {cat.label}
          </motion.button>
        ))}
      </div>

      {/* Content */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="card bg-base-200 h-72 animate-pulse" />
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error max-w-md mx-auto">{error}</div>
      ) : filteredProducts.length === 0 ? (
        <div className="text-center py-20 text-base-content/40">
          <p className="text-6xl mb-4">😔</p>
          <p className="text-xl">لا توجد وجبات في هذه الفئة</p>
        </div>
      ) : (
        <motion.div
          variants={containerVariants}
          animate="animate"
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
        >
          {filteredProducts.map((product) => (
            <ProductCard key={product._id} product={product} />
          ))}
        </motion.div>
      )}
    </motion.div>
  );
};

export default MenuPage;
