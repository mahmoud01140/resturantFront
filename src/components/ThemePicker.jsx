import { useState, useRef, useEffect } from "react";
import { Palette, Check } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import useThemeStore from "../store/useThemeStore";

const ThemePicker = () => {
  const { theme, themes, setTheme } = useThemeStore();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  // Close when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  return (
    <div className="relative" ref={ref}>
      {/* Toggle button */}
      <motion.button
        whileTap={{ scale: 0.9 }}
        onClick={() => setOpen((v) => !v)}
        className="btn btn-ghost btn-sm gap-2"
        title="تغيير السمة"
      >
        <Palette size={18} />
        <span className="hidden sm:inline text-xs font-medium max-w-[60px] truncate">
          {themes.find((t) => t.value === theme)?.label.split(" ").slice(1).join(" ") || theme}
        </span>
      </motion.button>

      {/* Dropdown */}
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ opacity: 0, y: -8, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.95 }}
            transition={{ duration: 0.18 }}
            className="absolute left-0 top-full mt-2 z-[999] w-52 rounded-2xl border border-base-300 bg-base-200 shadow-2xl overflow-hidden"
            style={{ maxHeight: "70vh", overflowY: "auto" }}
          >
            <div className="p-2 border-b border-base-300 flex items-center gap-2">
              <Palette size={14} className="text-primary" />
              <span className="text-xs font-bold text-base-content/70">اختر السمة</span>
            </div>
            <ul className="p-1">
              {themes.map((t) => (
                <li key={t.value}>
                  <button
                    onClick={() => { setTheme(t.value); setOpen(false); }}
                    className={`w-full flex items-center justify-between gap-3 px-3 py-2 rounded-xl text-sm transition-all
                      ${theme === t.value
                        ? "bg-primary text-primary-content font-bold"
                        : "hover:bg-base-300 text-base-content"
                      }`}
                  >
                    {/* Mini color preview */}
                    <div className="flex items-center gap-2">
                      <div
                        data-theme={t.value}
                        className="flex gap-0.5 p-0.5 rounded-md bg-base-100"
                      >
                        <span className="w-2 h-4 rounded-sm bg-primary" />
                        <span className="w-2 h-4 rounded-sm bg-secondary" />
                        <span className="w-2 h-4 rounded-sm bg-accent" />
                      </div>
                      <span>{t.label}</span>
                    </div>
                    {theme === t.value && <Check size={13} />}
                  </button>
                </li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default ThemePicker;
