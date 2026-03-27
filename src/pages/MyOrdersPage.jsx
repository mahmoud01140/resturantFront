import { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Clock, ChefHat, PackageCheck, CheckCircle, XCircle,
  ShoppingBag, Star, ChevronDown, ChevronUp, RotateCcw, Bell, BellOff, Map
} from "lucide-react";
import { Link } from "react-router-dom";
import axios from "../lib/axios.js";
import ReviewModal from "../components/ReviewModal.jsx";
import OrderMapModal from "../components/OrderMapModal.jsx";
import useCartStore from "../store/useCartStore";
import toast from "react-hot-toast";
import {
  registerServiceWorker,
  subscribeToPush,
  unsubscribeFromPush,
  isPushSubscribed,
} from "../lib/pushNotifications.js";

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0 },
};

// ─── Status Timeline Config ───────────────────────────────────────────────────
const STEPS = [
  { key: "pending",   label: "انتظار",    Icon: Clock },
  { key: "preparing", label: "يُحضَّر",   Icon: ChefHat },
  { key: "ready",     label: "جاهز",      Icon: PackageCheck },
  { key: "delivered", label: "تم التسليم", Icon: CheckCircle },
];

const STATUS_ORDER = { pending: 0, preparing: 1, ready: 2, delivered: 3 };

const StatusTimeline = ({ status }) => {
  if (status === "cancelled") {
    return (
      <div className="flex items-center gap-2 text-error text-sm font-semibold">
        <XCircle size={16} /> تم إلغاء الطلب
      </div>
    );
  }

  const currentIdx = STATUS_ORDER[status] ?? 0;

  return (
    <div className="flex items-center gap-1 overflow-x-auto py-1">
      {STEPS.map(({ key, label, Icon }, i) => (
        <div key={key} className="flex items-center gap-1 shrink-0">
          <div
            className={`flex flex-col items-center gap-1 ${
              i <= currentIdx ? "text-primary" : "text-base-content/25"
            }`}
          >
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all ${
                i < currentIdx
                  ? "bg-primary border-primary text-primary-content"
                  : i === currentIdx
                  ? "border-primary bg-primary/20"
                  : "border-base-300"
              }`}
            >
              <Icon size={14} />
            </div>
            <span className="text-xs w-max">{label}</span>
          </div>
          {i < STEPS.length - 1 && (
            <div
              className={`h-0.5 w-6 mb-4 flex-shrink-0 rounded-full transition-all ${
                i < currentIdx ? "bg-primary" : "bg-base-300"
              }`}
            />
          )}
        </div>
      ))}
    </div>
  );
};

// ─── Single Order Card ────────────────────────────────────────────────────────
const OrderCard = ({ order, onReviewClick, onMapClick }) => {
  const [expanded, setExpanded] = useState(false);
  const { addItem } = useCartStore();
  const isDelivered = order.status === "delivered";
  const hasLocation =
    order.deliveryLocation?.lat != null && order.deliveryLocation?.lng != null;

  const handleReorder = () => {
    order.items.forEach((item) => {
      if (item.product) {
        for (let i = 0; i < item.quantity; i++) {
          addItem({ ...item.product, price: item.price });
        }
      }
    });
    toast.success("✅ تمت إضافة الوجبات إلى السلة!", {
      style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
    });
  };

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      className="card bg-base-200 border border-base-300 shadow"
    >
      <div className="card-body p-4 gap-3">
        {/* Header */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="text-xs text-base-content/40">
              {new Date(order.createdAt).toLocaleString("ar-SA", {
                day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit",
              })}
            </p>
            <p className="font-bold text-base-content mt-0.5">
              {order.items.length} {order.items.length === 1 ? "وجبة" : "وجبات"}
              {order.tableNumber && (
                <span className="text-base-content/40 font-normal text-sm"> · طاولة {order.tableNumber}</span>
              )}
            </p>
          </div>
          <span className="text-xl font-extrabold text-primary shrink-0">
            {order.totalAmount.toFixed(2)} ر.س
          </span>
          <button
            onClick={handleReorder}
            className="btn btn-outline btn-sm gap-1 shrink-0"
            title="اطلب مجدداً"
          >
            <RotateCcw size={14} />
            <span className="hidden sm:inline">إعادة الطلب</span>
          </button>
          {hasLocation && (
            <button
              onClick={() => onMapClick(order)}
              className="btn btn-primary btn-sm gap-1 shrink-0"
              title="تتبع الطلب على الخريطة"
            >
              <Map size={14} />
              <span className="hidden sm:inline">تتبع</span>
            </button>
          )}
        </div>

        {/* Timeline */}
        <StatusTimeline status={order.status} />

        {/* Expand toggle */}
        <button
          onClick={() => setExpanded(!expanded)}
          className="btn btn-ghost btn-xs gap-1 self-start text-base-content/50"
        >
          {expanded ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
          {expanded ? "إخفاء التفاصيل" : "عرض التفاصيل"}
        </button>

        {/* Item list */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <ul className="space-y-2 pt-2 border-t border-base-300">
                {order.items.map((item, idx) => (
                  <li key={idx} className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-3">
                      {item.product?.image && (
                        <img
                          src={item.product.image}
                          alt={item.name}
                          className="w-10 h-10 rounded-lg object-cover"
                        />
                      )}
                      <div>
                        <p className="text-sm font-medium">{item.name}</p>
                        <p className="text-xs text-base-content/40">× {item.quantity}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm font-semibold text-primary">
                        {(item.price * item.quantity).toFixed(2)} ر.س
                      </span>
                      {/* Rate button — only after delivery */}
                      {isDelivered && item.product && (
                        <button
                          onClick={() => onReviewClick(item.product)}
                          className="btn btn-xs btn-outline btn-warning gap-1"
                        >
                          <Star size={12} /> قيّم
                        </button>
                      )}
                    </div>
                  </li>
                ))}
              </ul>
              {order.note && (
                <p className="text-xs text-base-content/40 mt-2 pt-2 border-t border-base-300">
                  📝 {order.note}
                </p>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// ─── MyOrdersPage ─────────────────────────────────────────────────────────────
const MyOrdersPage = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [reviewTarget, setReviewTarget] = useState(null);
  const [mapOrder, setMapOrder] = useState(null);
  const [pushEnabled, setPushEnabled] = useState(false);
  const [pushLoading, setPushLoading] = useState(false);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get("/orders/my");
      setOrders(data.data);
    } catch (err) {
      toast.error("تعذّر تحميل طلباتك");
    } finally {
      setLoading(false);
    }
  };

  // Register SW and check subscription state on mount
  useEffect(() => {
    fetchOrders();
    registerServiceWorker().then(() => {
      isPushSubscribed().then(setPushEnabled);
    });
  }, []);

  const handleTogglePush = async () => {
    setPushLoading(true);
    try {
      if (pushEnabled) {
        await unsubscribeFromPush();
        setPushEnabled(false);
        toast("🔕 تم إيقاف الإشعارات", {
          style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
        });
      } else {
        const success = await subscribeToPush();
        if (success) {
          setPushEnabled(true);
          toast.success("🔔 تم تفعيل الإشعارات! ستصلك تنبيهات عند تغيير حالة طلبك.", {
            style: { background: "#1e293b", color: "#f1f5f9", border: "1px solid #334155" },
            duration: 4000,
          });
        } else {
          toast.error("تعذّر تفعيل الإشعارات. تأكد من السماح بالإشعارات في متصفحك.");
        }
      }
    } finally {
      setPushLoading(false);
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-3xl mx-auto px-4 py-8"
    >
      <div className="flex items-center justify-between mb-8 gap-3 flex-wrap">
        <h1 className="text-3xl font-extrabold gradient-text">📋 طلباتي</h1>
        {("Notification" in window) && (
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleTogglePush}
            disabled={pushLoading}
            className={`btn btn-sm gap-2 ${
              pushEnabled
                ? "btn-error btn-outline"
                : "btn-primary"
            }`}
          >
            {pushLoading ? (
              <span className="loading loading-spinner loading-xs" />
            ) : pushEnabled ? (
              <><BellOff size={15} /> إيقاف الإشعارات</>
            ) : (
              <><Bell size={15} /> تفعيل الإشعارات 🔔</>
            )}
          </motion.button>
        )}
      </div>

      {loading ? (
        <div className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="card bg-base-200 h-36 animate-pulse" />
          ))}
        </div>
      ) : orders.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-20 gap-4 text-center">
          <ShoppingBag size={56} className="text-base-content/20" />
          <p className="text-xl font-bold text-base-content/50">ليس لديك أي طلبات بعد</p>
          <Link to="/" className="btn btn-primary">ابدأ الطلب الآن</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {orders.map((order) => (
            <OrderCard
              key={order._id}
              order={order}
              onReviewClick={(product) => setReviewTarget(product)}
              onMapClick={(o) => setMapOrder(o)}
            />
          ))}
        </div>
      )}

      {/* Review Modal */}
      {reviewTarget && (
        <ReviewModal
          product={reviewTarget}
          onClose={() => setReviewTarget(null)}
          onSubmitted={fetchOrders}
        />
      )}

      {/* Map Modal */}
      {mapOrder && (
        <OrderMapModal
          order={mapOrder}
          onClose={() => setMapOrder(null)}
        />
      )}
    </motion.div>
  );
};

export default MyOrdersPage;
