import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { Plus, Pencil, Trash2, LogIn, LogOut, CheckCircle, Clock, ChefHat, PackageCheck, XCircle, Tag, X } from "lucide-react";
import useAuthStore from "../store/useAuthStore";
import axios from "../lib/axios.js";
import toast from "react-hot-toast";

const pageVariants = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0, transition: { duration: 0.3 } },
  exit: { opacity: 0, y: -20 },
};

const CATEGORIES = ["burgers", "pizza", "pasta", "salads", "drinks", "desserts", "other"];

const STATUS_CONFIG = {
  pending:   { label: "انتظار", color: "badge-warning",   Icon: Clock },
  preparing: { label: "يُحضَّر", color: "badge-info",      Icon: ChefHat },
  ready:     { label: "جاهز",   color: "badge-accent",    Icon: PackageCheck },
  delivered: { label: "سُلِّم",  color: "badge-success",   Icon: CheckCircle },
  cancelled: { label: "ملغي",   color: "badge-error",     Icon: XCircle },
};

const EMPTY_FORM = { name: "", description: "", price: "", category: "burgers", image: "", isAvailable: true, isFeatured: false };

// ─── Login Form ───────────────────────────────────────────────────────────────
const LoginForm = ({ onLogin }) => {
  const [creds, setCreds] = useState({ username: "", password: "" });
  const handleSubmit = (e) => {
    e.preventDefault();
    const result = onLogin(creds);
    if (!result.success) toast.error(result.message);
  };
  return (
    <div className="flex items-center justify-center min-h-[60vh]">
      <motion.div variants={pageVariants} initial="initial" animate="animate" className="card bg-base-200 border border-base-300 w-full max-w-sm">
        <div className="card-body gap-4">
          <h2 className="card-title justify-center text-xl gradient-text">🔐 دخول الإدارة</h2>
          <form onSubmit={handleSubmit} className="space-y-3">
            <input type="text" placeholder="اسم المستخدم" className="input input-bordered w-full bg-base-300"
              value={creds.username} onChange={(e) => setCreds({ ...creds, username: e.target.value })} />
            <input type="password" placeholder="كلمة المرور" className="input input-bordered w-full bg-base-300"
              value={creds.password} onChange={(e) => setCreds({ ...creds, password: e.target.value })} />
            <button type="submit" className="btn btn-primary w-full gap-2">
              <LogIn size={18} /> دخول
            </button>
          </form>
          <p className="text-xs text-center text-base-content/30">admin / admin123</p>
        </div>
      </motion.div>
    </div>
  );
};

// ─── AdminPage ────────────────────────────────────────────────────────────────
const AdminPage = () => {
  const { isAdmin, loginAsAdmin, logout } = useAuthStore();
  const [activeTab, setActiveTab] = useState("products");
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(EMPTY_FORM);
  const [editingId, setEditingId] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);

  // ─── All hooks MUST be called before any conditional return ──────────────
  const fetchProducts = async () => {
    try { const { data } = await axios.get("/products?all=true"); setProducts(data.data); }
    catch { toast.error("خطأ في تحميل المنتجات"); }
  };

  const fetchOrders = async () => {
    try { const { data } = await axios.get("/orders"); setOrders(data.data); }
    catch { toast.error("خطأ في تحميل الطلبات"); }
  };

  useEffect(() => {
    if (isAdmin) { fetchProducts(); fetchOrders(); }
  }, [isAdmin]);

  // ─── Conditional render: show login if not admin ──────────────────────────
  if (!isAdmin) return <LoginForm onLogin={loginAsAdmin} />;

  const handleSaveProduct = async () => {
    if (!form.name || !form.price) return toast.error("الاسم والسعر مطلوبان");
    try {
      setLoading(true);
      if (editingId) {
        await axios.put(`/products/${editingId}`, { ...form, price: Number(form.price) });
        toast.success("✅ تم تحديث المنتج");
      } else {
        await axios.post("/products", { ...form, price: Number(form.price) });
        toast.success("✅ تم إضافة المنتج");
      }
      setShowModal(false);
      setForm(EMPTY_FORM);
      setEditingId(null);
      fetchProducts();
    } catch { toast.error("حدث خطأ"); }
    finally { setLoading(false); }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm("هل أنت متأكد من الحذف؟")) return;
    await axios.delete(`/products/${id}`);
    toast.success("تم الحذف");
    fetchProducts();
  };

  const handleStatusChange = async (orderId, status) => {
    await axios.patch(`/orders/${orderId}/status`, { status });
    fetchOrders();
  };

  // ── Discount helpers ────────────────────────────────────────────────────────
  const [discountModal, setDiscountModal] = useState(null); // product object
  const [discountForm, setDiscountForm] = useState({ discountPercent: "", discountExpiry: "" });

  const openDiscountModal = (product) => {
    setDiscountModal(product);
    setDiscountForm({
      discountPercent: product.discountPercent || "",
      discountExpiry: product.discountExpiry
        ? new Date(product.discountExpiry).toISOString().slice(0, 16)
        : "",
    });
  };

  const handleSaveDiscount = async () => {
    const pct = Number(discountForm.discountPercent);
    if (pct < 0 || pct > 100) return toast.error("نسبة الخصم يجب أن تكون بين 0 و100");
    try {
      await axios.put(`/products/${discountModal._id}`, {
        discountPercent: pct,
        discountExpiry: discountForm.discountExpiry || null,
      });
      toast.success("✅ تم حفظ العرض");
      setDiscountModal(null);
      fetchProducts();
    } catch {
      toast.error("حدث خطأ أثناء حفظ العرض");
    }
  };

  const handleRemoveDiscount = async (productId) => {
    await axios.put(`/products/${productId}`, { discountPercent: 0, discountExpiry: null });
    toast.success("🗑️ تم إزالة العرض");
    fetchProducts();
  };

  const isDiscountActive = (p) => {
    return p.discountPercent > 0 && (!p.discountExpiry || new Date(p.discountExpiry) > new Date());
  };


  return (
    <motion.div variants={pageVariants} initial="initial" animate="animate" exit="exit" className="max-w-6xl mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex items-center justify-between mb-8">
        <h1 className="text-3xl font-extrabold gradient-text">⚙️ لوحة التحكم</h1>
        <button onClick={logout} className="btn btn-ghost btn-sm gap-2 text-error">
          <LogOut size={16} /> خروج
        </button>
      </div>

      {/* Tabs */}
      <div className="tabs tabs-boxed bg-base-200 mb-6 p-1">
        <button onClick={() => setActiveTab("products")} className={`tab flex-1 ${activeTab === "products" ? "tab-active" : ""}`}>🍔 المنتجات</button>
        <button onClick={() => setActiveTab("promotions")} className={`tab flex-1 ${activeTab === "promotions" ? "tab-active" : ""}`}>
          🏷️ العروض {products.filter(isDiscountActive).length > 0 && (
            <span className="badge badge-error badge-sm mr-1">{products.filter(isDiscountActive).length}</span>
          )}
        </button>
        <button onClick={() => setActiveTab("orders")} className={`tab flex-1 ${activeTab === "orders" ? "tab-active" : ""}`}>
          📋 الطلبات {orders.filter((o) => o.status === "pending").length > 0 && (
            <span className="badge badge-secondary badge-sm mr-1">{orders.filter((o) => o.status === "pending").length}</span>
          )}
        </button>
      </div>

      {/* Products Tab */}
      {activeTab === "products" && (
        <div>
          <button onClick={() => { setForm(EMPTY_FORM); setEditingId(null); setShowModal(true); }} className="btn btn-primary btn-sm gap-2 mb-4">
            <Plus size={16} /> إضافة منتج
          </button>
          <div className="overflow-x-auto rounded-xl border border-base-300">
            <table className="table table-zebra bg-base-200">
              <thead><tr><th>الاسم</th><th>الفئة</th><th>السعر</th><th>الحالة</th><th>الإجراءات</th></tr></thead>
              <tbody>
                {products.map((p) => (
                  <tr key={p._id}>
                    <td className="font-medium">{p.name}</td>
                    <td><span className="badge badge-outline badge-sm">{p.category}</span></td>
                    <td className="text-primary font-semibold">{p.price} ر.س</td>
                    <td><span className={`badge badge-sm ${p.isAvailable ? "badge-success" : "badge-error"}`}>{p.isAvailable ? "متاح" : "غير متاح"}</span></td>
                    <td className="flex gap-2">
                      <button onClick={() => { setForm({ ...p, price: String(p.price) }); setEditingId(p._id); setShowModal(true); }} className="btn btn-xs btn-ghost"><Pencil size={14} /></button>
                      <button onClick={() => handleDeleteProduct(p._id)} className="btn btn-xs btn-ghost text-error"><Trash2 size={14} /></button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Promotions Tab */}
      {activeTab === "promotions" && (
        <div className="space-y-3">
          <p className="text-sm text-base-content/50 mb-2">اضغط على أي منتج لتعيين خصم عليه. تظهر العروض النشطة بشارة حمراء.</p>
          <div className="overflow-x-auto rounded-xl border border-base-300">
            <table className="table table-zebra bg-base-200">
              <thead>
                <tr>
                  <th>المنتج</th>
                  <th>السعر الأصلي</th>
                  <th>نسبة الخصم</th>
                  <th>السعر بعد الخصم</th>
                  <th>تاريخ الانتهاء</th>
                  <th>الحالة</th>
                  <th>إجراء</th>
                </tr>
              </thead>
              <tbody>
                {products.map((p) => {
                  const active = isDiscountActive(p);
                  const discountedPrice = p.price * (1 - (p.discountPercent || 0) / 100);
                  return (
                    <tr key={p._id}>
                      <td className="font-medium">{p.name}</td>
                      <td>{p.price.toFixed(2)} ر.س</td>
                      <td>
                        {p.discountPercent > 0
                          ? <span className="badge badge-error badge-sm font-bold">{p.discountPercent}%</span>
                          : <span className="text-base-content/30">—</span>}
                      </td>
                      <td className={active ? "text-error font-bold" : "text-base-content/30"}>
                        {p.discountPercent > 0 ? discountedPrice.toFixed(2) + " ر.س" : "—"}
                      </td>
                      <td className="text-xs text-base-content/50">
                        {p.discountExpiry
                          ? new Date(p.discountExpiry).toLocaleString("ar-SA", { dateStyle: "short", timeStyle: "short" })
                          : p.discountPercent > 0 ? <span className="text-success text-xs">دائم</span> : "—"}
                      </td>
                      <td>
                        {active
                          ? <span className="badge badge-success badge-sm">نشط ✓</span>
                          : p.discountPercent > 0
                          ? <span className="badge badge-error badge-sm">منتهي</span>
                          : <span className="badge badge-ghost badge-sm">لا يوجد</span>}
                      </td>
                      <td className="flex gap-1">
                        <button
                          onClick={() => openDiscountModal(p)}
                          className="btn btn-xs btn-primary gap-1"
                        >
                          <Tag size={12} /> عرض
                        </button>
                        {p.discountPercent > 0 && (
                          <button
                            onClick={() => handleRemoveDiscount(p._id)}
                            className="btn btn-xs btn-ghost text-error"
                            title="إزالة العرض"
                          >
                            <X size={12} />
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Orders Tab */}
      {activeTab === "orders" && (
        <div className="space-y-4">
          {orders.map((order) => {
            const cfg = STATUS_CONFIG[order.status];
            return (
              <motion.div key={order._id} layout className="card bg-base-200 border border-base-300">
                <div className="card-body p-4">
                  <div className="flex items-start justify-between flex-wrap gap-2">
                    <div>
                      <h3 className="font-bold">{order.customerName} {order.tableNumber && <span className="text-xs text-base-content/40">• طاولة {order.tableNumber}</span>}</h3>
                      <p className="text-xs text-base-content/40">{new Date(order.createdAt).toLocaleString("ar")}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className={`badge ${cfg.color} gap-1`}><cfg.Icon size={12} />{cfg.label}</span>
                      <select className="select select-xs select-bordered bg-base-300" value={order.status} onChange={(e) => handleStatusChange(order._id, e.target.value)}>
                        {Object.entries(STATUS_CONFIG).map(([val, { label }]) => <option key={val} value={val}>{label}</option>)}
                      </select>
                    </div>
                  </div>
                  <ul className="text-sm space-y-1 mt-2">
                    {order.items.map((item, i) => (
                      <li key={i} className="flex justify-between text-base-content/70">
                        <span>{item.name} × {item.quantity}</span>
                        <span>{(item.price * item.quantity).toFixed(2)} ر.س</span>
                      </li>
                    ))}
                  </ul>
                  <div className="flex justify-between mt-2 font-bold border-t border-base-300 pt-2">
                    <span>الإجمالي</span>
                    <span className="text-primary">{order.totalAmount.toFixed(2)} ر.س</span>
                  </div>
                  {order.note && <p className="text-xs text-base-content/40 mt-1">📝 {order.note}</p>}
                </div>
              </motion.div>
            );
          })}
          {orders.length === 0 && <p className="text-center text-base-content/40 py-12">لا توجد طلبات بعد</p>}
        </div>
      )}

      {/* Product Modal */}
      {showModal && (
        <div className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300">
            <h3 className="font-bold text-lg mb-4">{editingId ? "تعديل منتج" : "إضافة منتج جديد"}</h3>
            <div className="space-y-3">
              <input placeholder="اسم المنتج *" className="input input-bordered w-full bg-base-300" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
              <textarea placeholder="الوصف" className="textarea textarea-bordered w-full bg-base-300 resize-none" rows={2} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} />
              <input type="number" placeholder="السعر *" className="input input-bordered w-full bg-base-300" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} />
              <select className="select select-bordered w-full bg-base-300" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
              <input placeholder="رابط الصورة" className="input input-bordered w-full bg-base-300" value={form.image} onChange={(e) => setForm({ ...form, image: e.target.value })} />
              <div className="flex gap-4">
                <label className="label cursor-pointer gap-2"><span className="label-text">متاح</span><input type="checkbox" className="toggle toggle-success toggle-sm" checked={form.isAvailable} onChange={(e) => setForm({ ...form, isAvailable: e.target.checked })} /></label>
                <label className="label cursor-pointer gap-2"><span className="label-text">مميز</span><input type="checkbox" className="toggle toggle-warning toggle-sm" checked={form.isFeatured} onChange={(e) => setForm({ ...form, isFeatured: e.target.checked })} /></label>
              </div>
            </div>
            <div className="modal-action">
              <button onClick={() => setShowModal(false)} className="btn btn-ghost">إلغاء</button>
              <button onClick={handleSaveProduct} disabled={loading} className="btn btn-primary">
                {loading ? <span className="loading loading-spinner loading-sm" /> : "حفظ"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Discount Modal */}
      {discountModal && (
        <div className="modal modal-open">
          <div className="modal-box bg-base-200 border border-base-300 max-w-sm">
            <h3 className="font-bold text-lg mb-1">🏷️ تعيين عرض</h3>
            <p className="text-sm text-base-content/50 mb-4">{discountModal.name}</p>
            <div className="space-y-3">
              <div>
                <label className="label pb-1"><span className="label-text text-sm">نسبة الخصم %</span></label>
                <input
                  type="number" min="0" max="100"
                  placeholder="مثال: 20"
                  className="input input-bordered w-full bg-base-300"
                  value={discountForm.discountPercent}
                  onChange={(e) => setDiscountForm({ ...discountForm, discountPercent: e.target.value })}
                />
              </div>
              <div>
                <label className="label pb-1">
                  <span className="label-text text-sm">تاريخ انتهاء العرض (اختياري)</span>
                </label>
                <input
                  type="datetime-local"
                  className="input input-bordered w-full bg-base-300 text-sm"
                  value={discountForm.discountExpiry}
                  onChange={(e) => setDiscountForm({ ...discountForm, discountExpiry: e.target.value })}
                />
              </div>
              {discountForm.discountPercent > 0 && (
                <div className="alert alert-info py-2 text-sm">
                  السعر بعد الخصم:{" "}
                  <strong>{(discountModal.price * (1 - Number(discountForm.discountPercent) / 100)).toFixed(2)} ر.س</strong>
                  {" "}
                  <span className="line-through text-xs opacity-60">({discountModal.price.toFixed(2)} ر.س)</span>
                </div>
              )}
            </div>
            <div className="modal-action">
              <button onClick={() => setDiscountModal(null)} className="btn btn-ghost">إلغاء</button>
              <button onClick={handleSaveDiscount} className="btn btn-primary gap-2">
                <Tag size={14} /> حفظ العرض
              </button>
            </div>
          </div>
        </div>
      )}
    </motion.div>
  );
};

export default AdminPage;
