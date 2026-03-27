import { useState, useCallback } from "react";
import { MapContainer, TileLayer, Marker, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { MapPin, LocateFixed, X } from "lucide-react";

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
});

const customerIcon = L.divIcon({
  className: "",
  html: `<div style="
    width:32px;height:32px;border-radius:50% 50% 50% 0;
    background:#22c55e;border:3px solid white;
    transform:rotate(-45deg);
    box-shadow:0 2px 8px rgba(0,0,0,0.4);
  "></div>`,
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -34],
});

// Clickable map layer
const ClickHandler = ({ onPick }) => {
  useMapEvents({
    click(e) {
      onPick({ lat: e.latlng.lat, lng: e.latlng.lng });
    },
  });
  return null;
};

// Default center: Saudi Arabia
const DEFAULT_CENTER = [24.7136, 46.6753];

const DeliveryLocationPicker = ({ location, onChange }) => {
  const [open, setOpen] = useState(false);
  const [gpsLoading, setGpsLoading] = useState(false);

  const handleGPS = () => {
    if (!navigator.geolocation) return;
    setGpsLoading(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        onChange({ lat: pos.coords.latitude, lng: pos.coords.longitude });
        setGpsLoading(false);
        setOpen(true);
      },
      () => setGpsLoading(false),
      { enableHighAccuracy: true }
    );
  };

  const handlePick = useCallback(
    (pos) => {
      onChange(pos);
    },
    [onChange]
  );

  const center = location ? [location.lat, location.lng] : DEFAULT_CENTER;

  return (
    <div className="space-y-2">
      <div className="flex items-center gap-2">
        <MapPin size={14} className="text-primary shrink-0" />
        <span className="text-sm font-medium">موقع التسليم (اختياري)</span>
      </div>

      <div className="flex gap-2 flex-wrap">
        <button
          type="button"
          onClick={handleGPS}
          disabled={gpsLoading}
          className="btn btn-outline btn-sm gap-1.5"
        >
          {gpsLoading ? (
            <span className="loading loading-spinner loading-xs" />
          ) : (
            <LocateFixed size={13} />
          )}
          تحديد موقعي تلقائياً
        </button>
        <button
          type="button"
          onClick={() => setOpen(!open)}
          className="btn btn-ghost btn-sm gap-1.5 border border-base-300"
        >
          <MapPin size={13} />
          {open ? "إخفاء الخريطة" : "اختر من الخريطة"}
        </button>
        {location && (
          <button
            type="button"
            onClick={() => onChange(null)}
            className="btn btn-ghost btn-xs text-error"
          >
            <X size={12} /> إلغاء الموقع
          </button>
        )}
      </div>

      {location && (
        <p className="text-xs text-success flex items-center gap-1">
          ✅ تم تحديد الموقع:{" "}
          <span className="font-mono">
            {location.lat.toFixed(4)}, {location.lng.toFixed(4)}
          </span>
        </p>
      )}

      {open && (
        <div
          className="rounded-xl overflow-hidden border border-base-300 shadow-lg"
          style={{ height: 240 }}
        >
          <p className="text-xs text-center text-base-content/50 py-1 bg-base-300">
            انقر على الخريطة لتحديد موقع التسليم
          </p>
          <div style={{ height: 210 }}>
            <MapContainer
              center={center}
              zoom={13}
              style={{ height: "100%", width: "100%" }}
            >
              <TileLayer
                attribution='&copy; <a href="https://www.openstreetmap.org/">OpenStreetMap</a>'
                url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              />
              <ClickHandler onPick={handlePick} />
              {location && (
                <Marker
                  position={[location.lat, location.lng]}
                  icon={customerIcon}
                />
              )}
            </MapContainer>
          </div>
        </div>
      )}
    </div>
  );
};

export default DeliveryLocationPicker;
