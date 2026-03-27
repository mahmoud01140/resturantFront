import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Star, X } from "lucide-react";
import axios from "../lib/axios.js";
import toast from "react-hot-toast";

const ReviewModal = ({ product, onClose, onSubmitted }) => {
  const [rating, setRating] = useState(0);
  const [hovered, setHovered] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async () => {
    if (rating === 0) return toast.error("يرجى اختيار عدد النجوم");
    try {
      setLoading(true);
      await axios.post(`/reviews/${product._id}`, { rating, comment });
      toast.success("✅ تم إرسال تقييمك، شكراً!");
      onSubmitted?.();
      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "خطأ في إرسال التقييم");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4"
        onClick={(e) => e.target === e.currentTarget && onClose()}
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0, y: 30 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.85, opacity: 0 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="card bg-base-200 border border-base-300 w-full max-w-sm shadow-2xl"
        >
          <div className="card-body gap-4">
            {/* Header */}
            <div className="flex items-start justify-between">
              <div>
                <h3 className="font-bold text-lg text-base-content">قيّم وجبتك</h3>
                <p className="text-base-content/50 text-sm">{product.name}</p>
              </div>
              <button onClick={onClose} className="btn btn-ghost btn-xs btn-circle">
                <X size={16} />
              </button>
            </div>

            {/* Stars */}
            <div className="flex gap-2 justify-center py-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <motion.button
                  key={star}
                  whileHover={{ scale: 1.25 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setRating(star)}
                  onMouseEnter={() => setHovered(star)}
                  onMouseLeave={() => setHovered(0)}
                  className="text-4xl focus:outline-none"
                >
                  <Star
                    size={40}
                    className={`transition-colors ${
                      star <= (hovered || rating)
                        ? "fill-warning text-warning"
                        : "text-base-content/20"
                    }`}
                  />
                </motion.button>
              ))}
            </div>

            {/* Rating label */}
            <p className="text-center text-sm text-base-content/60 -mt-2">
              {rating === 0 && "اختر تقييمك"}
              {rating === 1 && "😞 سيء"}
              {rating === 2 && "😐 مقبول"}
              {rating === 3 && "🙂 جيد"}
              {rating === 4 && "😊 ممتاز"}
              {rating === 5 && "🤩 رائع جداً!"}
            </p>

            {/* Comment */}
            <textarea
              placeholder="أضف تعليقاً (اختياري)..."
              className="textarea textarea-bordered bg-base-300 resize-none text-sm"
              rows={3}
              maxLength={500}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
            />

            {/* Actions */}
            <div className="flex gap-2">
              <button onClick={onClose} className="btn btn-ghost btn-sm flex-1">
                إلغاء
              </button>
              <motion.button
                whileTap={{ scale: 0.96 }}
                onClick={handleSubmit}
                disabled={loading || rating === 0}
                className="btn btn-primary btn-sm flex-1"
              >
                {loading ? <span className="loading loading-spinner loading-xs" /> : "إرسال التقييم"}
              </motion.button>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ReviewModal;
