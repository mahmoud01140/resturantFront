import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useScroll, useTransform } from "framer-motion";
import {
  Search,
  Star,
  ChevronDown,
  MapPin,
  Clock,
  Phone,
  Quote,
  Flame,
  UtensilsCrossed,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";
import axios from "../lib/axios.js";
import ProductCard from "../components/ProductCard.jsx";

// ─── Constants ────────────────────────────────────────────────────────────────
const CATEGORIES = [
  { value: "", label: "الكل" },
  { value: "burgers", label: "🍔 برجر" },
  { value: "pizza", label: "🍕 بيتزا" },
  { value: "pasta", label: "🍝 باستا" },
  { value: "salads", label: "🥗 سلطات" },
  { value: "drinks", label: "🥤 مشروبات" },
  { value: "desserts", label: "🍰 حلويات" },
];

// ─── Animation variants ───────────────────────────────────────────────────────
const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.4 } },
  exit: { opacity: 0, x: -20 },
};

const containerVariants = {
  animate: { transition: { staggerChildren: 0.07 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 40 },
  visible: (i = 0) => ({
    opacity: 1,
    y: 0,
    transition: { delay: i * 0.12, duration: 0.6, ease: "easeOut" },
  }),
};

// ─── Star display helper ──────────────────────────────────────────────────────
const StarRating = ({ rating, size = 16 }) => (
  <div className="flex gap-0.5">
    {[1, 2, 3, 4, 5].map((s) => (
      <Star
        key={s}
        size={size}
        className={
          s <= Math.round(rating)
            ? "fill-warning text-warning"
            : "text-base-content/20"
        }
      />
    ))}
  </div>
);

// ─── Review Card ─────────────────────────────────────────────────────────────
const ReviewCard = ({ review, index }) => (
  <motion.div
    custom={index}
    variants={fadeUp}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: "-60px" }}
    className="card bg-base-200 border border-base-300 shadow-lg p-6 flex flex-col gap-3 relative"
  >
    <Quote
      size={32}
      className="absolute top-4 left-4 text-primary/10"
    />
    <StarRating rating={review.rating} />
    {review.comment && (
      <p className="text-base-content/70 text-sm leading-relaxed line-clamp-4">
        "{review.comment}"
      </p>
    )}
    <div className="flex items-center gap-3 mt-auto pt-2 border-t border-base-300">
      <div className="avatar placeholder">
        <div className="bg-primary text-primary-content rounded-full w-9 text-sm font-bold">
          <span>{review.user?.name?.charAt(0) || "م"}</span>
        </div>
      </div>
      <div>
        <p className="font-semibold text-sm text-base-content">
          {review.user?.name || "عميل"}
        </p>
        <p className="text-xs text-base-content/40">
          {review.product?.name || ""}
        </p>
      </div>
      <div className="mr-auto badge badge-warning badge-sm font-bold gap-1">
        <Star size={10} className="fill-current" />
        {review.rating}
      </div>
    </div>
  </motion.div>
);

// ─── HomePage ─────────────────────────────────────────────────────────────────
const HomePage = () => {
  // Menu state
  const [products, setProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [productError, setProductError] = useState(null);
  const [activeCategory, setActiveCategory] = useState("");
  const [search, setSearch] = useState("");

  // Reviews state
  const [reviews, setReviews] = useState([]);
  const [loadingReviews, setLoadingReviews] = useState(true);
  const [reviewPage, setReviewPage] = useState(0);
  const REVIEWS_PER_PAGE = 3;

  // Refs for scroll
  const menuRef = useRef(null);
  const reviewsRef = useRef(null);
  const heroRef = useRef(null);

  // Parallax
  const { scrollY } = useScroll();
  const heroY = useTransform(scrollY, [0, 500], [0, 150]);

  // ── Fetch products ───────────────────────────────────────────────────────
  useEffect(() => {
    const fetchProducts = async () => {
      try {
        setLoadingProducts(true);
        const params = activeCategory ? { category: activeCategory } : {};
        const { data } = await axios.get("/products", { params });
        setProducts(data.data);
      } catch {
        setProductError("تعذّر تحميل المنيو، يرجى المحاولة مجدداً.");
      } finally {
        setLoadingProducts(false);
      }
    };
    fetchProducts();
  }, [activeCategory]);

  // ── Fetch all reviews ────────────────────────────────────────────────────
  useEffect(() => {
    const fetchReviews = async () => {
      try {
        setLoadingReviews(true);
        const { data } = await axios.get("/reviews");
        setReviews(data.data || []);
      } catch {
        setReviews([]);
      } finally {
        setLoadingReviews(false);
      }
    };
    fetchReviews();
  }, []);

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(search.toLowerCase())
  );

  // Pagination for reviews
  const totalPages = Math.ceil(reviews.length / REVIEWS_PER_PAGE);
  const paginatedReviews = reviews.slice(
    reviewPage * REVIEWS_PER_PAGE,
    reviewPage * REVIEWS_PER_PAGE + REVIEWS_PER_PAGE
  );

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
    >
      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 1 — HERO / ABOUT
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={heroRef}
        className="relative min-h-[90vh] flex items-center overflow-hidden"
      >
        {/* Parallax background */}
        <motion.div
          style={{ y: heroY }}
          className="absolute inset-0 z-0"
        >
          <div
            className="w-full h-full bg-cover bg-center"
            style={{
              backgroundImage: `url('https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1600&q=80')`,
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-b from-black/70 via-black/50 to-base-100" />
        </motion.div>

        {/* Hero content */}
        <div className="relative z-10 max-w-5xl mx-auto px-6 py-24 text-center w-full">
          {/* Badge */}
          <motion.div
            custom={0}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="inline-flex items-center gap-2 bg-primary/20 border border-primary/40 rounded-full px-4 py-1.5 mb-6 backdrop-blur-sm"
          >
            <Flame size={14} className="text-primary animate-pulse" />
            <span className="text-primary text-sm font-semibold">
              أفضل مطعم في المدينة
            </span>
          </motion.div>

          {/* Title */}
          <motion.h1
            custom={1}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-6xl md:text-8xl font-black text-white mb-4 leading-tight"
          >
            مطعمي
            <span className="block text-2xl md:text-3xl font-light text-white/60 mt-2">
              تجربة طعام لا تُنسى
            </span>
          </motion.h1>

          {/* Description */}
          <motion.p
            custom={2}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="text-white/70 text-lg max-w-2xl mx-auto leading-relaxed mb-10"
          >
            نقدم لكم أشهى الوجبات المطبوخة بأيدي خبراء الطهي، من أفخر المكونات
            الطازجة. تمتع بأجواء دافئة وخدمة راقية في قلب المدينة.
          </motion.p>

          {/* CTA buttons */}
          <motion.div
            custom={3}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-col sm:flex-row gap-4 justify-center"
          >
            <button
              onClick={() => scrollToSection(menuRef)}
              className="btn btn-primary btn-lg gap-2 shadow-lg shadow-primary/30 font-bold"
            >
              <UtensilsCrossed size={20} />
              استعرض القائمة
            </button>
            <button
              onClick={() => scrollToSection(reviewsRef)}
              className="btn btn-outline btn-lg gap-2 text-white border-white/40 hover:bg-white/10 hover:text-white hover:border-white font-bold"
            >
              <Star size={20} />
              آراء العملاء
            </button>
          </motion.div>

          {/* Info chips */}
          <motion.div
            custom={4}
            variants={fadeUp}
            initial="hidden"
            animate="visible"
            className="flex flex-wrap gap-4 justify-center mt-14"
          >
            {[
              { icon: <Clock size={15} />, text: "يوميًا 10ص – 12م" },
              { icon: <MapPin size={15} />, text: "الرياض، الملقا" },
              { icon: <Phone size={15} />, text: "٠٥٠ ١٢٣ ٤٥٦٧" },
            ].map((chip, i) => (
              <div
                key={i}
                className="flex items-center gap-2 bg-white/10 border border-white/20 backdrop-blur-sm rounded-full px-4 py-2 text-white/80 text-sm"
              >
                <span className="text-primary">{chip.icon}</span>
                {chip.text}
              </div>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.button
          onClick={() => scrollToSection(menuRef)}
          animate={{ y: [0, 10, 0] }}
          transition={{ repeat: Infinity, duration: 2 }}
          className="absolute bottom-8 left-1/2 -translate-x-1/2 z-10 text-white/50 hover:text-white transition-colors"
        >
          <ChevronDown size={32} />
        </motion.button>

        {/* Stats bar */}
        <div className="absolute bottom-0 left-0 right-0 z-10">
          <div className="max-w-4xl mx-auto px-6">
            <div className="bg-base-200/90 backdrop-blur-md border border-base-300 rounded-t-3xl px-8 py-5 grid grid-cols-3 gap-4 text-center shadow-2xl">
              {[
                { num: "+٥٠٠", label: "وجبة يومياً" },
                { num: "٤.٨", label: "تقييم العملاء" },
                { num: "+١٠", label: "سنوات خبرة" },
              ].map((stat, i) => (
                <div key={i}>
                  <p className="text-2xl font-black text-primary">{stat.num}</p>
                  <p className="text-xs text-base-content/50">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 2 — MENU
      ══════════════════════════════════════════════════════════════════════ */}
      <section ref={menuRef} className="max-w-7xl mx-auto px-4 py-20">
        {/* Section header */}
        <div className="text-center mb-12">
          <motion.div
            variants={fadeUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="inline-flex items-center gap-2 bg-primary/10 border border-primary/30 rounded-full px-4 py-1 mb-4"
          >
            <UtensilsCrossed size={14} className="text-primary" />
            <span className="text-primary text-sm font-medium">قائمة الطعام</span>
          </motion.div>
          <motion.h2
            variants={fadeUp}
            custom={1}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-4xl md:text-5xl font-black gradient-text mb-3"
          >
            🍽️ اختر وجبتك
          </motion.h2>
          <motion.p
            variants={fadeUp}
            custom={2}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="text-base-content/50 text-lg"
          >
            تشكيلة واسعة من الوجبات الشهية لكل ذوق
          </motion.p>
        </div>

        {/* Search */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="relative max-w-md mx-auto mb-6"
        >
          <Search
            className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/30"
            size={18}
          />
          <input
            type="text"
            placeholder="ابحث عن وجبة..."
            className="input input-bordered w-full pr-10 bg-base-200"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </motion.div>

        {/* Category tabs */}
        <motion.div
          variants={fadeUp}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="flex gap-2 overflow-x-auto pb-2 mb-10 scrollbar-none justify-center flex-wrap"
        >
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
        </motion.div>

        {/* Products grid */}
        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {Array.from({ length: 8 }).map((_, i) => (
              <div key={i} className="card bg-base-200 h-72 animate-pulse" />
            ))}
          </div>
        ) : productError ? (
          <div className="alert alert-error max-w-md mx-auto">{productError}</div>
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
      </section>

      {/* ══════════════════════════════════════════════════════════════════════
          SECTION 3 — CUSTOMER REVIEWS
      ══════════════════════════════════════════════════════════════════════ */}
      <section
        ref={reviewsRef}
        className="py-20 bg-gradient-to-b from-base-100 to-base-200/60 relative overflow-hidden"
      >
        {/* Background decoration */}
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          <div className="absolute -top-20 -right-20 w-80 h-80 bg-primary/5 rounded-full blur-3xl" />
          <div className="absolute -bottom-20 -left-20 w-80 h-80 bg-secondary/5 rounded-full blur-3xl" />
        </div>

        <div className="max-w-6xl mx-auto px-4 relative z-10">
          {/* Section header */}
          <div className="text-center mb-12">
            <motion.div
              variants={fadeUp}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="inline-flex items-center gap-2 bg-warning/10 border border-warning/30 rounded-full px-4 py-1 mb-4"
            >
              <Star size={14} className="text-warning fill-warning" />
              <span className="text-warning text-sm font-medium">آراء عملائنا</span>
            </motion.div>
            <motion.h2
              variants={fadeUp}
              custom={1}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-4xl md:text-5xl font-black gradient-text mb-3"
            >
              ماذا يقول عملاؤنا؟
            </motion.h2>
            <motion.p
              variants={fadeUp}
              custom={2}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true }}
              className="text-base-content/50 text-lg"
            >
              تجارب حقيقية من عملائنا الكرام
            </motion.p>
          </div>

          {/* Reviews */}
          {loadingReviews ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {Array.from({ length: 3 }).map((_, i) => (
                <div key={i} className="card bg-base-200 h-52 animate-pulse" />
              ))}
            </div>
          ) : reviews.length === 0 ? (
            <div className="text-center py-16 text-base-content/40">
              <p className="text-6xl mb-4">💬</p>
              <p className="text-xl">لا توجد تقييمات بعد</p>
              <p className="text-sm mt-2">كن أول من يقيّم وجباتنا!</p>
            </div>
          ) : (
            <>
              <AnimatePresence mode="wait">
                <motion.div
                  key={reviewPage}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                  transition={{ duration: 0.35 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  {paginatedReviews.map((review, i) => (
                    <ReviewCard key={review._id} review={review} index={i} />
                  ))}
                </motion.div>
              </AnimatePresence>

              {/* Pagination */}
              {totalPages > 1 && (
                <div className="flex items-center justify-center gap-4 mt-10">
                  <button
                    onClick={() => setReviewPage((p) => Math.max(0, p - 1))}
                    disabled={reviewPage === 0}
                    className="btn btn-circle btn-sm btn-ghost border border-base-300 disabled:opacity-30"
                  >
                    <ChevronRight size={18} />
                  </button>
                  <div className="flex gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => (
                      <button
                        key={i}
                        onClick={() => setReviewPage(i)}
                        className={`w-2.5 h-2.5 rounded-full transition-all ${
                          i === reviewPage
                            ? "bg-primary w-6"
                            : "bg-base-content/20 hover:bg-base-content/40"
                        }`}
                      />
                    ))}
                  </div>
                  <button
                    onClick={() =>
                      setReviewPage((p) => Math.min(totalPages - 1, p + 1))
                    }
                    disabled={reviewPage === totalPages - 1}
                    className="btn btn-circle btn-sm btn-ghost border border-base-300 disabled:opacity-30"
                  >
                    <ChevronLeft size={18} />
                  </button>
                </div>
              )}

              {/* Overall rating summary */}
              {reviews.length > 0 && (
                <motion.div
                  variants={fadeUp}
                  initial="hidden"
                  whileInView="visible"
                  viewport={{ once: true }}
                  className="mt-12 text-center"
                >
                  <div className="inline-flex flex-col items-center gap-2 bg-base-200 border border-base-300 rounded-2xl px-10 py-6 shadow-xl">
                    <p className="text-5xl font-black text-primary">
                      {(
                        reviews.reduce((acc, r) => acc + r.rating, 0) /
                        reviews.length
                      ).toFixed(1)}
                    </p>
                    <StarRating
                      rating={
                        reviews.reduce((acc, r) => acc + r.rating, 0) /
                        reviews.length
                      }
                      size={20}
                    />
                    <p className="text-base-content/50 text-sm">
                      بناءً على {reviews.length} تقييم
                    </p>
                  </div>
                </motion.div>
              )}
            </>
          )}
        </div>
      </section>
    </motion.div>
  );
};

export default HomePage;
