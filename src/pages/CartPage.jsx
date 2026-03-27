import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, Plus, Minus, ShoppingBag, ArrowLeft, LogIn } from "lucide-react";
import { Link } from "react-router-dom";
import useCartStore from "../store/useCartStore";
import useAuthStore from "../store/useAuthStore";
import axios from "../lib/axios.js";
import toast from "react-hot-toast";
import DeliveryLocationPicker from "../components/DeliveryLocationPicker.jsx";

const pageVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, x: -20 },
};

const CartPage = () => {
  const { items, removeItem, incrementQuantity, decrementQuantity, clearCart, getTotalPrice } =
    useCartStore();
  const { user, isAuthenticated } = useAuthStore();

  const [customerName, setCustomerName] = useState(user?.name || "");
  const [tableNumber, setTableNumber] = useState("");
  const [note, setNote] = useState("");
  const [loading, setLoading] = useState(false);
  const [deliveryLocation, setDeliveryLocation] = useState(null);

  const handlePlaceOrder = async () => {
    if (!customerName.trim()) return toast.error("يرجى إدخال اسمك");
    if (items.length === 0) return toast.error("السلة فارغة");

    try {
      setLoading(true);
      const orderItems = items.map((i) => ({
        product: i._id,
        name: i.name,
        price: i.price,
        quantity: i.quantity,
      }));

      await axios.post("/orders", {
        customerName: customerName.trim(),
        tableNumber: tableNumber ? parseInt(tableNumber) : null,
        items: orderItems,
        note: note.trim(),
        deliveryLocation: deliveryLocation || null,
      });

      clearCart();
      toast.success("🎉 تم إرسال طلبك بنجاح!", {
        duration: 4000,
        style: { background: "#1e293b", color: "#f1f5f9" },
      });
      setCustomerName("");
      setTableNumber("");
      setNote("");
      setDeliveryLocation(null);
    } catch (err) {
      toast.error("حدث خطأ أثناء إرسال الطلب");
    } finally {
      setLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center"
      >
        <span className="text-7xl">🔐</span>
        <h2 className="text-2xl font-bold text-base-content">يرجى تسجيل الدخول أولاً</h2>
        <p className="text-base-content/50">سجّل دخولك لتتمكن من إرسال طلبك ومتابعته</p>
        <Link to="/auth" className="btn btn-primary gap-2">
          <LogIn size={18} />
          تسجيل الدخول
        </Link>
      </motion.div>
    );
  }

  if (items.length === 0) {
    return (
      <motion.div
        variants={pageVariants}
        initial="initial"
        animate="animate"
        exit="exit"
        className="flex flex-col items-center justify-center min-h-[60vh] gap-4 text-center"
      >
        <span className="text-8xl">🛒</span>
        <h2 className="text-2xl font-bold text-base-content">السلة فارغة</h2>
        <p className="text-base-content/50">أضف بعض الوجبات من القائمة</p>
        <Link to="/" className="btn btn-primary gap-2">
          <ArrowLeft size={18} />
          العودة للمنيو
        </Link>
      </motion.div>
    );
  }

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-4xl mx-auto px-4 py-8"
    >
      <h1 className="text-3xl font-extrabold gradient-text mb-8">🛒 سلة المشتريات</h1>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Items List */}
        <div className="lg:col-span-2 space-y-3">
          <AnimatePresence>
            {items.map((item) => (
              <motion.div
                key={item._id}
                layout
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: -100 }}
                className="card card-side bg-base-200 border border-base-300 shadow"
              >
                {item.image && (
                  <figure className="w-24 shrink-0">
                    <img src={item.image} alt={item.name} className="h-full w-full object-cover" />
                  </figure>
                )}
                <div className="card-body p-4 flex-row items-center justify-between">
                  <div>
                    <h3 className="font-bold text-base-content">{item.name}</h3>
                    <p className="text-primary font-semibold">
                      {(item.price * item.quantity).toFixed(2)} ر.س
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => decrementQuantity(item._id)}
                      className="btn btn-xs btn-circle btn-ghost border border-base-300"
                    >
                      <Minus size={12} />
                    </button>
                    <span className="font-bold w-6 text-center">{item.quantity}</span>
                    <button
                      onClick={() => incrementQuantity(item._id)}
                      className="btn btn-xs btn-circle btn-ghost border border-base-300"
                    >
                      <Plus size={12} />
                    </button>
                    <button
                      onClick={() => removeItem(item._id)}
                      className="btn btn-xs btn-circle btn-error btn-ghost mr-2"
                    >
                      <Trash2 size={12} />
                    </button>
                  </div>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>

        {/* Order Summary */}
        <div className="card bg-base-200 border border-base-300 h-fit sticky top-24">
          <div className="card-body gap-4">
            <h2 className="card-title text-base-content">تفاصيل الطلب</h2>

            <input
              type="text"
              placeholder="اسمك *"
              className="input input-bordered input-sm w-full bg-base-300"
              value={customerName}
              onChange={(e) => setCustomerName(e.target.value)}
            />
            <input
              type="number"
              placeholder="رقم الطاولة (اختياري)"
              className="input input-bordered input-sm w-full bg-base-300"
              value={tableNumber}
              onChange={(e) => setTableNumber(e.target.value)}
            />
            <textarea
              placeholder="ملاحظات إضافية..."
              className="textarea textarea-bordered textarea-sm w-full bg-base-300 resize-none"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />

            <div className="divider my-0" />

            <DeliveryLocationPicker
              location={deliveryLocation}
              onChange={setDeliveryLocation}
            />

            <div className="divider my-0" />

            <div className="flex justify-between text-lg font-bold">
              <span>الإجمالي</span>
              <span className="text-primary">{getTotalPrice().toFixed(2)} ر.س</span>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handlePlaceOrder}
              disabled={loading}
              className="btn btn-primary w-full gap-2 font-bold"
            >
              {loading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <ShoppingBag size={18} />
              )}
              {loading ? "جاري الإرسال..." : "تأكيد الطلب"}
            </motion.button>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default CartPage;
