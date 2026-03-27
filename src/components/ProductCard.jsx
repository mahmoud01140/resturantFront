import { motion } from "framer-motion";
import { ShoppingCart, Star, Clock, Flame, Heart } from "lucide-react";
import useCartStore from "../store/useCartStore";
import useWishlistStore from "../store/useWishlistStore";
import toast from "react-hot-toast";

// ─── Category badge colors ────────────────────────────────────────────────────
const categoryColors = {
  burgers: "badge-secondary",
  pizza: "badge-warning",
  pasta: "badge-info",
  salads: "badge-success",
  drinks: "badge-accent",
  desserts: "badge-primary",
  other: "badge-neutral",
};

const categoryLabels = {
  burgers: "برجر",
  pizza: "بيتزا",
  pasta: "باستا",
  salads: "سلطات",
  drinks: "مشروبات",
  desserts: "حلويات",
  other: "أخرى",
};

// ─── Animation variants ───────────────────────────────────────────────────────
const cardVariants = {
  hidden: { opacity: 0, y: 30, scale: 0.95 },
  visible: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: { type: "spring", stiffness: 120, damping: 14 },
  },
  hover: { y: -6, transition: { type: "spring", stiffness: 200, damping: 15 } },
};

const buttonVariants = {
  idle: { scale: 1 },
  tap: { scale: 0.9 },
};

// ─── ProductCard Component ────────────────────────────────────────────────────
const ProductCard = ({ product }) => {
  const { addItem } = useCartStore();
  const { toggle, items: wishlistItems } = useWishlistStore();
  const wishlisted = wishlistItems.some((i) => i._id === product._id);

  // ── Discount logic ────────────────────────────────────────────────────────
  const now = new Date();
  const hasDiscount =
    product.discountPercent > 0 &&
    (!product.discountExpiry || new Date(product.discountExpiry) > now);
  const discountedPrice = hasDiscount
    ? product.price * (1 - product.discountPercent / 100)
    : product.price;
  const effectivePrice = hasDiscount ? discountedPrice : product.price;

  const handleToggleWishlist = (e) => {
    e.stopPropagation();
    toggle(product);
    if (!wishlisted) {
      toast.success(`❤️ تمت إضافة ${product.name} إلى المفضلة`, {
        style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
      });
    } else {
      toast(`💔 تمت إزالة ${product.name} من المفضلة`, {
        style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
      });
    }
  };

  const handleAddToCart = () => {
    addItem({ ...product, price: effectivePrice });
    toast.success(`✅ تمت إضافة ${product.name} إلى السلة`, {
      style: {
        background: "#1e293b",
        color: "#f1f5f9",
        border: "1px solid #334155",
      },
      iconTheme: { primary: "#f59e0b", secondary: "#0f172a" },
    });
  };

  return (
    <motion.div
      variants={cardVariants}
      initial="hidden"
      animate="visible"
      whileHover="hover"
      className="card bg-base-200 shadow-xl border border-base-300 overflow-hidden group"
    >
      {/* ── Image ─────────────────────────────────────────────────────── */}
      <figure className="relative h-52 overflow-hidden">
        {product.image ? (
          <img
            src={product.image}
            alt={product.name}
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
          />
        ) : (
          <div className="w-full h-full bg-base-300 flex items-center justify-center">
            <span className="text-6xl opacity-30">🍽️</span>
          </div>
        )}

        {/* Wishlist heart */}
        <motion.button
          whileTap={{ scale: 0.85 }}
          onClick={handleToggleWishlist}
          className="absolute top-3 left-3 btn btn-circle btn-xs bg-base-200/80 border-0 hover:bg-base-200"
        >
          <Heart
            size={14}
            className={wishlisted ? "fill-red-500 text-red-500" : "text-base-content/40"}
          />
        </motion.button>

        {/* Featured badge */}
        {product.isFeatured && !hasDiscount && (
          <motion.div
            initial={{ x: -50, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            className="absolute top-3 right-3"
          >
            <span className="badge badge-warning gap-1 font-bold shadow-lg">
              <Flame size={12} />
              مميز
            </span>
          </motion.div>
        )}

        {/* Discount badge */}
        {hasDiscount && (
          <motion.div
            initial={{ scale: 0, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="absolute top-3 right-3"
          >
            <span className="badge badge-error gap-1 font-bold shadow-lg text-white">
              🏷️ خصم {product.discountPercent}%
            </span>
          </motion.div>
        )}

        {/* Unavailable overlay */}
        {!product.isAvailable && (
          <div className="absolute inset-0 bg-black/60 flex items-center justify-center">
            <span className="badge badge-error badge-lg font-bold">غير متاح</span>
          </div>
        )}

        {/* Gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-base-200/80 via-transparent to-transparent pointer-events-none" />
      </figure>

      {/* ── Card Body ─────────────────────────────────────────────────── */}
      <div className="card-body p-4 gap-2">
        {/* Header row */}
        <div className="flex items-start justify-between gap-2">
          <h2 className="card-title text-base-content text-lg leading-tight line-clamp-1">
            {product.name}
          </h2>
          <span
            className={`badge ${categoryColors[product.category] || "badge-neutral"} shrink-0`}
          >
            {categoryLabels[product.category] || product.category}
          </span>
        </div>

        {/* Description */}
        {product.description && (
          <p className="text-base-content/60 text-sm line-clamp-2">
            {product.description}
          </p>
        )}

        {/* Meta row */}
        <div className="flex items-center gap-3 text-xs text-base-content/40 mt-1">
          <span className="flex items-center gap-1">
            <Star
              size={12}
              className={product.numReviews > 0 ? "fill-warning text-warning" : "text-base-content/20"}
            />
            {product.numReviews > 0 ? (
              <span>
                {product.avgRating.toFixed(1)}
                <span className="text-base-content/30 mr-1">({product.numReviews})</span>
              </span>
            ) : (
              "لا يوجد تقييم"
            )}
          </span>
          <span className="flex items-center gap-1">
            <Clock size={12} />
            15-25 دقيقة
          </span>
        </div>

        {/* Footer */}
        <div className="card-actions items-center justify-between mt-2">
          {/* Price */}
          <div className="flex flex-col">
            <span className="text-xs text-base-content/40">السعر</span>
            {hasDiscount ? (
              <div className="flex flex-col">
                <span className="text-xs line-through text-base-content/40">
                  {product.price.toFixed(2)} ر.س
                </span>
                <span className="text-2xl font-extrabold text-error">
                  {effectivePrice.toFixed(2)}
                  <span className="text-sm font-normal text-base-content/50 mr-1">ر.س</span>
                </span>
              </div>
            ) : (
              <span className="text-2xl font-extrabold text-primary">
                {product.price.toFixed(2)}
                <span className="text-sm font-normal text-base-content/50 mr-1">ر.س</span>
              </span>
            )}
          </div>

          {/* Add to Cart button */}
          <motion.button
            variants={buttonVariants}
            initial="idle"
            whileTap="tap"
            onClick={handleAddToCart}
            disabled={!product.isAvailable}
            className="btn btn-primary btn-sm gap-2 font-bold shadow-lg shadow-primary/20 disabled:opacity-50"
          >
            <ShoppingCart size={16} />
            أضف للسلة
          </motion.button>
        </div>
      </div>
    </motion.div>
  );
};

export default ProductCard;
