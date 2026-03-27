import { motion } from "framer-motion";
import { Heart, ShoppingCart } from "lucide-react";
import useWishlistStore from "../store/useWishlistStore";
import useCartStore from "../store/useCartStore";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0 },
};

const WishlistPage = () => {
  const { items, toggle } = useWishlistStore();
  const { addItem } = useCartStore();

  const handleAddToCart = (product) => {
    addItem(product);
    toast.success(`✅ تمت إضافة ${product.name} إلى السلة`, {
      style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
    });
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-5xl mx-auto px-4 py-10"
    >
      <div className="flex items-center gap-3 mb-8">
        <Heart size={28} className="fill-red-500 text-red-500" />
        <h1 className="text-3xl font-extrabold gradient-text">المفضلة</h1>
        <span className="badge badge-primary">{items.length}</span>
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 text-center">
          <Heart size={60} className="text-base-content/20" />
          <p className="text-xl font-bold text-base-content/50">قائمة المفضلة فارغة</p>
          <p className="text-sm text-base-content/40">أضف وجباتك المفضلة بالنقر على ❤️</p>
          <Link to="/" className="btn btn-primary mt-2">
            استعرض القائمة
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {items.map((product, i) => (
            <motion.div
              key={product._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0, transition: { delay: i * 0.06 } }}
              className="card bg-base-200 border border-base-300 shadow-lg overflow-hidden group"
            >
              {/* Image */}
              <figure className="relative h-48 overflow-hidden">
                {product.image ? (
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                ) : (
                  <div className="w-full h-full bg-base-300 flex items-center justify-center">
                    <span className="text-5xl opacity-30">🍽️</span>
                  </div>
                )}
                {/* Remove from wishlist */}
                <button
                  onClick={() => toggle(product)}
                  className="absolute top-3 right-3 btn btn-circle btn-sm bg-base-200/80 border-0 hover:bg-red-500 hover:text-white"
                >
                  <Heart size={14} className="fill-red-500 text-red-500 group-hover:fill-white" />
                </button>
              </figure>

              <div className="card-body p-4 gap-2">
                <h2 className="font-bold text-base-content">{product.name}</h2>
                {product.description && (
                  <p className="text-sm text-base-content/50 line-clamp-2">{product.description}</p>
                )}
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xl font-extrabold text-primary">
                    {product.price?.toFixed(2)}
                    <span className="text-xs font-normal text-base-content/40 mr-1">ر.س</span>
                  </span>
                  <button
                    onClick={() => handleAddToCart(product)}
                    disabled={!product.isAvailable}
                    className="btn btn-primary btn-sm gap-1 font-bold"
                  >
                    <ShoppingCart size={14} />
                    أضف للسلة
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      )}
    </motion.div>
  );
};

export default WishlistPage;
