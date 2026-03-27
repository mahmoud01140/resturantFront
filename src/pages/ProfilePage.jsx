import { useState } from "react";
import { motion } from "framer-motion";
import { User, Mail, Phone, Lock, Camera, Save, Eye, EyeOff } from "lucide-react";
import useAuthStore from "../store/useAuthStore";
import toast from "react-hot-toast";

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.35 } },
  exit: { opacity: 0 },
};

const ProfilePage = () => {
  const { user, updateProfile, isLoading } = useAuthStore();

  const [name, setName] = useState(user?.name || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [avatar, setAvatar] = useState(user?.avatar || "");
  const [avatarPreview, setAvatarPreview] = useState(user?.avatar || "");

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [showCurrent, setShowCurrent] = useState(false);
  const [showNew, setShowNew] = useState(false);

  const [activeTab, setActiveTab] = useState("info"); // "info" | "password"

  const handleAvatarUrl = (url) => {
    setAvatar(url);
    setAvatarPreview(url);
  };

  const handleSaveInfo = async () => {
    const result = await updateProfile({ name, phone, avatar });
    if (result.success) {
      toast.success("✅ تم تحديث الملف الشخصي");
    } else {
      toast.error(result.message);
    }
  };

  const handleChangePassword = async () => {
    if (!newPassword) return toast.error("أدخل كلمة المرور الجديدة");
    const result = await updateProfile({ currentPassword, newPassword });
    if (result.success) {
      toast.success("✅ تم تغيير كلمة المرور");
      setCurrentPassword("");
      setNewPassword("");
    } else {
      toast.error(result.message);
    }
  };

  const initials = (user?.name || "م").charAt(0).toUpperCase();

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="animate"
      exit="exit"
      className="max-w-2xl mx-auto px-4 py-10"
    >
      {/* Header */}
      <div className="flex items-center gap-4 mb-8">
        <div className="relative group">
          {avatarPreview ? (
            <img
              src={avatarPreview}
              alt="avatar"
              className="w-20 h-20 rounded-full object-cover border-4 border-primary/30"
            />
          ) : (
            <div className="w-20 h-20 rounded-full bg-primary text-primary-content flex items-center justify-center text-3xl font-bold border-4 border-primary/30">
              {initials}
            </div>
          )}
          <div className="absolute inset-0 rounded-full bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center transition-opacity cursor-pointer">
            <Camera size={20} className="text-white" />
          </div>
        </div>
        <div>
          <h1 className="text-2xl font-extrabold gradient-text">{user?.name}</h1>
          <p className="text-base-content/50 text-sm">{user?.email}</p>
        </div>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-boxed mb-6 bg-base-200">
        <button
          className={`tab gap-2 ${activeTab === "info" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("info")}
        >
          <User size={15} /> المعلومات الشخصية
        </button>
        <button
          className={`tab gap-2 ${activeTab === "password" ? "tab-active" : ""}`}
          onClick={() => setActiveTab("password")}
        >
          <Lock size={15} /> كلمة المرور
        </button>
      </div>

      {/* Info Tab */}
      {activeTab === "info" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-base-200 border border-base-300 shadow-lg"
        >
          <div className="card-body gap-5">
            {/* Name */}
            <div className="form-control gap-1">
              <label className="label pb-1">
                <span className="label-text font-semibold flex items-center gap-2">
                  <User size={14} className="text-primary" /> الاسم
                </span>
              </label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="input input-bordered bg-base-300"
                placeholder="اسمك الكامل"
              />
            </div>

            {/* Email (readonly) */}
            <div className="form-control gap-1">
              <label className="label pb-1">
                <span className="label-text font-semibold flex items-center gap-2">
                  <Mail size={14} className="text-primary" /> البريد الإلكتروني
                </span>
              </label>
              <input
                type="email"
                value={user?.email || ""}
                readOnly
                className="input input-bordered bg-base-300 opacity-60 cursor-not-allowed"
              />
              <span className="text-xs text-base-content/40 mt-1">لا يمكن تغيير البريد الإلكتروني</span>
            </div>

            {/* Phone */}
            <div className="form-control gap-1">
              <label className="label pb-1">
                <span className="label-text font-semibold flex items-center gap-2">
                  <Phone size={14} className="text-primary" /> رقم الهاتف
                </span>
              </label>
              <input
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="input input-bordered bg-base-300"
                placeholder="05xxxxxxxx"
                dir="ltr"
              />
            </div>

            {/* Avatar URL */}
            <div className="form-control gap-1">
              <label className="label pb-1">
                <span className="label-text font-semibold flex items-center gap-2">
                  <Camera size={14} className="text-primary" /> رابط صورة الملف الشخصي
                </span>
              </label>
              <input
                type="url"
                value={avatar}
                onChange={(e) => handleAvatarUrl(e.target.value)}
                className="input input-bordered bg-base-300"
                placeholder="https://..."
                dir="ltr"
              />
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleSaveInfo}
              disabled={isLoading}
              className="btn btn-primary gap-2 font-bold"
            >
              {isLoading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <>
                  <Save size={16} /> حفظ التغييرات
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      )}

      {/* Password Tab */}
      {activeTab === "password" && (
        <motion.div
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="card bg-base-200 border border-base-300 shadow-lg"
        >
          <div className="card-body gap-5">
            {/* Current password */}
            <div className="form-control gap-1">
              <label className="label pb-1">
                <span className="label-text font-semibold flex items-center gap-2">
                  <Lock size={14} className="text-primary" /> كلمة المرور الحالية
                </span>
              </label>
              <div className="relative">
                <input
                  type={showCurrent ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="input input-bordered bg-base-300 w-full pl-10"
                  placeholder="••••••"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowCurrent(!showCurrent)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content"
                >
                  {showCurrent ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {/* New password */}
            <div className="form-control gap-1">
              <label className="label pb-1">
                <span className="label-text font-semibold flex items-center gap-2">
                  <Lock size={14} className="text-primary" /> كلمة المرور الجديدة
                </span>
              </label>
              <div className="relative">
                <input
                  type={showNew ? "text" : "password"}
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="input input-bordered bg-base-300 w-full pl-10"
                  placeholder="6 أحرف على الأقل"
                  dir="ltr"
                />
                <button
                  type="button"
                  onClick={() => setShowNew(!showNew)}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/40 hover:text-base-content"
                >
                  {showNew ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            <motion.button
              whileTap={{ scale: 0.97 }}
              onClick={handleChangePassword}
              disabled={isLoading}
              className="btn btn-primary gap-2 font-bold"
            >
              {isLoading ? (
                <span className="loading loading-spinner loading-sm" />
              ) : (
                <>
                  <Save size={16} /> تغيير كلمة المرور
                </>
              )}
            </motion.button>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default ProfilePage;
