import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mail, Lock, User, LogIn, UserPlus, Eye, EyeOff } from "lucide-react";
import { useNavigate } from "react-router-dom";
import useAuthStore from "../store/useAuthStore";
import toast from "react-hot-toast";

const pageVariants = {
  initial: { opacity: 0, y: 30 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } },
  exit: { opacity: 0, y: -20 },
};

const AuthPage = () => {
  const navigate = useNavigate();
  const { register, login, isLoading } = useAuthStore();
  const [tab, setTab] = useState("login"); // "login" | "register"
  const [showPass, setShowPass] = useState(false);

  const [form, setForm] = useState({ name: "", email: "", password: "" });

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    let result;
    if (tab === "register") {
      if (!form.name.trim()) return toast.error("يرجى إدخال الاسم");
      result = await register({ name: form.name, email: form.email, password: form.password });
    } else {
      result = await login({ email: form.email, password: form.password });
    }
    if (result.success) {
      toast.success(tab === "register" ? "🎉 تم إنشاء حسابك بنجاح!" : "👋 مرحباً بعودتك!");
      navigate("/");
    } else {
      toast.error(result.message);
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="flex items-center justify-center min-h-[80vh] px-4"
    >
      <div className="w-full max-w-md">
        {/* Card */}
        <div className="card bg-base-200 border border-base-300 shadow-2xl shadow-black/30">
          {/* Header */}
          <div className="card-body gap-6">
            <div className="text-center">
              <span className="text-5xl">🍽️</span>
              <h1 className="text-2xl font-extrabold gradient-text mt-2">مطعمي</h1>
              <p className="text-base-content/50 text-sm mt-1">
                {tab === "login" ? "سجّل دخولك وتابع طلباتك" : "أنشئ حسابك وابدأ الطلب"}
              </p>
            </div>

            {/* Tabs */}
            <div className="tabs tabs-boxed bg-base-300 p-1">
              <button
                onClick={() => setTab("login")}
                className={`tab flex-1 gap-2 transition-all ${tab === "login" ? "tab-active" : ""}`}
              >
                <LogIn size={16} /> دخول
              </button>
              <button
                onClick={() => setTab("register")}
                className={`tab flex-1 gap-2 transition-all ${tab === "register" ? "tab-active" : ""}`}
              >
                <UserPlus size={16} /> تسجيل
              </button>
            </div>

            {/* Form */}
            <AnimatePresence mode="wait">
              <motion.form
                key={tab}
                initial={{ opacity: 0, x: tab === "login" ? -20 : 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onSubmit={handleSubmit}
                className="space-y-4"
              >
                {/* Name — register only */}
                {tab === "register" && (
                  <div className="form-control">
                    <label className="label pb-1">
                      <span className="label-text text-base-content/70">الاسم الكامل</span>
                    </label>
                    <div className="relative">
                      <User size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/30" />
                      <input
                        type="text"
                        name="name"
                        placeholder="محمد أحمد"
                        className="input input-bordered w-full pr-9 bg-base-300"
                        value={form.name}
                        onChange={handleChange}
                        required
                      />
                    </div>
                  </div>
                )}

                {/* Email */}
                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-base-content/70">البريد الإلكتروني</span>
                  </label>
                  <div className="relative">
                    <Mail size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/30" />
                    <input
                      type="email"
                      name="email"
                      placeholder="example@email.com"
                      className="input input-bordered w-full pr-9 bg-base-300"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                {/* Password */}
                <div className="form-control">
                  <label className="label pb-1">
                    <span className="label-text text-base-content/70">كلمة المرور</span>
                  </label>
                  <div className="relative">
                    <Lock size={16} className="absolute right-3 top-1/2 -translate-y-1/2 text-base-content/30" />
                    <input
                      type={showPass ? "text" : "password"}
                      name="password"
                      placeholder="••••••••"
                      className="input input-bordered w-full pr-9 pl-10 bg-base-300"
                      value={form.password}
                      onChange={handleChange}
                      required
                      minLength={6}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPass(!showPass)}
                      className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/30 hover:text-base-content"
                    >
                      {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                    </button>
                  </div>
                </div>

                {/* Submit */}
                <motion.button
                  type="submit"
                  whileTap={{ scale: 0.97 }}
                  disabled={isLoading}
                  className="btn btn-primary w-full gap-2 font-bold mt-2"
                >
                  {isLoading ? (
                    <span className="loading loading-spinner loading-sm" />
                  ) : tab === "login" ? (
                    <LogIn size={18} />
                  ) : (
                    <UserPlus size={18} />
                  )}
                  {isLoading ? "جاري التحميل..." : tab === "login" ? "دخول" : "إنشاء حساب"}
                </motion.button>
              </motion.form>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default AuthPage;
