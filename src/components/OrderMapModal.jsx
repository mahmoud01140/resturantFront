import { useEffect } from "react";
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { X, Clock, ChefHat, PackageCheck, CheckCircle, XCircle } from "lucide-react";

// Fix Leaflet default icon issue with bundlers
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

// Custom colored marker factory
const coloredIcon = (color) =>
  L.divIcon({
    className: "",
    html: `<div style="
      width:32px;height:32px;border-radius:50% 50% 50% 0;
      background:${color};border:3px solid white;
      transform:rotate(-45deg);
      box-shadow:0 2px 8px rgba(0,0,0,0.4);
    "></div>`,
    iconSize: [32, 32],
    iconAnchor: [16, 32],
    popupAnchor: [0, -34],
  });

const restaurantIcon = coloredIcon("#ef4444"); // red
const customerIcon  = coloredIcon("#22c55e"); // green

// Fixed restaurant location (default Saudi Arabia center — adjust as needed)
const RESTAURANT_POS = { lat: 24.7136, lng: 46.6753 };

// Status config
const STATUS_STEPS = [
  { key: "pending",   label: "بانتظار التأكيد", Icon: Clock,        color: "#f59e0b" },
  { key: "preparing", label: "قيد التحضير",      Icon: ChefHat,      color: "#3b82f6" },
  { key: "ready",     label: "جاهز للتوصيل",    Icon: PackageCheck, color: "#8b5cf6" },
  { key: "delivered", label: "تم التسليم",        Icon: CheckCircle,  color: "#22c55e" },
];
const STATUS_ORDER = { pending: 0, preparing: 1, ready: 2, delivered: 3 };

// Auto-fit map bounds
const FitBounds = ({ positions }) => {
  const map = useMap();
  useEffect(() => {
    if (positions.length >= 2) {
      map.fitBounds(positions, { padding: [50, 50] });
    }
  }, [map, positions]);
  return null;
};

// ─── OrderMapModal ──────────────────────────────────────────────────────────
const OrderMapModal = ({ order, onClose }) => {
  if (!order) return null;

  const hasDelivery =
    order.deliveryLocation?.lat != null && order.deliveryLocation?.lng != null;

  const deliveryPos = hasDelivery
    ? [order.deliveryLocation.lat, order.deliveryLocation.lng]
    : null;

  const restaurantPos = [RESTAURANT_POS.lat, RESTAURANT_POS.lng];
  const positions = deliveryPos ? [restaurantPos, deliveryPos] : [restaurantPos];

  const isCancelled = order.status === "cancelled";
  const currentIdx = isCancelled ? -1 : (STATUS_ORDER[order.status] ?? 0);

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4"
      style={{ background: "rgba(0,0,0,0.7)", backdropFilter: "blur(6px)" }}
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-2xl rounded-2xl overflow-hidden shadow-2xl border border-base-300"
        style={{ maxHeight: "90vh" }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between bg-base-200 px-5 py-3 border-b border-base-300">
          <div>
            <h2 className="font-extrabold text-lg gradient-text">🗺️ تتبع طلبك</h2>
            <p className="text-xs text-base-content/40">{order.customerName}</p>
          </div>
          <button
            onClick={onClose}
            className="btn btn-ghost btn-sm btn-circle"
          >
            <X size={18} />
          </button>
        </div>

        {/* Status Bar */}
        <div className="bg-base-300 px-5 py-3">
          {isCancelled ? (
            <div className="flex items-center gap-2 text-error text-sm font-semibold">
              <XCircle size={16} /> تم إلغاء الطلب
            </div>
          ) : (
            <div className="flex items-center gap-1 overflow-x-auto">
              {STATUS_STEPS.map(({ key, label, Icon, color }, i) => (
                <div key={key} className="flex items-center gap-1 shrink-0">
                  <div className="flex flex-col items-center gap-0.5">
                    <div
                      className={`w-8 h-8 rounded-full flex items-center justify-center border-2 transition-all`}
                      style={{
                        background: i <= currentIdx ? color + "33" : "transparent",
                        borderColor: i <= currentIdx ? color : "#374151",
                        color: i <= currentIdx ? color : "#6b7280",
                      }}
                    >
                      <Icon size={14} />
                    </div>
                    <span
                      className="text-[10px] w-max"
                      style={{ color: i <= currentIdx ? color : "#6b7280" }}
                    >
                      {label}
                    </span>
                  </div>
                  {i < STATUS_STEPS.length - 1 && (
                    <div
                      className="h-0.5 w-6 mb-4 rounded-full shrink-0 transition-all"
                      style={{ background: i < currentIdx ? color : "#374151" }}
                    />
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Map */}
        <div style={{ height: "380px" }}>
          <MapContainer
            center={restaurantPos}
            zoom={13}
            style={{ height: "100%", width: "100%" }}
            zoomControl={true}
          >
            <TileLayer
              attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            />

            {/* Restaurant Marker */}
            <Marker position={restaurantPos} icon={restaurantIcon}>
              <Popup>🍽️ موقع المطعم</Popup>
            </Marker>

            {/* Delivery Marker */}
            {deliveryPos && (
              <Marker position={deliveryPos} icon={customerIcon}>
                <Popup>🏠 موقع التسليم</Popup>
              </Marker>
            )}

            {/* Route line */}
            {deliveryPos && (
              <Polyline
                positions={[restaurantPos, deliveryPos]}
                pathOptions={{ color: "#6366f1", weight: 3, dashArray: "8 6", opacity: 0.9 }}
              />
            )}

            <FitBounds positions={positions} />
          </MapContainer>
        </div>

        {/* Legend */}
        <div className="bg-base-200 px-5 py-2 border-t border-base-300 flex gap-6 text-xs text-base-content/60">
          <span className="flex items-center gap-1.5">
            <span className="w-3 h-3 rounded-full bg-red-500 inline-block" />
            موقع المطعم
          </span>
          {deliveryPos && (
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-green-500 inline-block" />
              موقع التسليم
            </span>
          )}
          {deliveryPos && (
            <span className="flex items-center gap-1.5">
              <span
                className="inline-block"
                style={{ width: 20, height: 3, background: "#6366f1", borderRadius: 2 }}
              />
              مسار التوصيل
            </span>
          )}
        </div>
      </div>
    </div>
  );
};

export default OrderMapModal;
