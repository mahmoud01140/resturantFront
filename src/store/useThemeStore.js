import { create } from "zustand";
import { persist } from "zustand/middleware";

const THEMES = [
  { value: "light",      label: "☀️ Light" },
  { value: "dark",       label: "🌙 Dark" },
  { value: "cupcake",    label: "🧁 Cupcake" },
  { value: "bumblebee",  label: "🐝 Bumblebee" },
  { value: "emerald",    label: "💚 Emerald" },
  { value: "corporate",  label: "🏢 Corporate" },
  { value: "synthwave",  label: "🌆 Synthwave" },
  { value: "retro",      label: "📺 Retro" },
  { value: "cyberpunk",  label: "🤖 Cyberpunk" },
  { value: "valentine",  label: "💖 Valentine" },
  { value: "halloween",  label: "🎃 Halloween" },
  { value: "garden",     label: "🌸 Garden" },
  { value: "forest",     label: "🌲 Forest" },
  { value: "aqua",       label: "🌊 Aqua" },
  { value: "lofi",       label: "🎵 Lo-Fi" },
  { value: "pastel",     label: "🎨 Pastel" },
  { value: "fantasy",    label: "🧝 Fantasy" },
  { value: "wireframe",  label: "📐 Wireframe" },
  { value: "black",      label: "⬛ Black" },
  { value: "luxury",     label: "💎 Luxury" },
  { value: "dracula",    label: "🧛 Dracula" },
  { value: "cmyk",       label: "🖨️ CMYK" },
  { value: "autumn",     label: "🍂 Autumn" },
  { value: "business",   label: "💼 Business" },
  { value: "acid",       label: "🧪 Acid" },
  { value: "lemonade",   label: "🍋 Lemonade" },
  { value: "night",      label: "🌃 Night" },
  { value: "coffee",     label: "☕ Coffee" },
  { value: "winter",     label: "❄️ Winter" },
  { value: "dim",        label: "🌫️ Dim" },
  { value: "nord",       label: "🏔️ Nord" },
  { value: "sunset",     label: "🌅 Sunset" },
];

const useThemeStore = create(
  persist(
    (set) => ({
      theme: "dark",
      themes: THEMES,
      setTheme: (theme) => {
        document.documentElement.setAttribute("data-theme", theme);
        set({ theme });
      },
    }),
    {
      name: "restaurant-theme",
      onRehydrateStorage: () => (state) => {
        // Apply stored theme on app load
        if (state?.theme) {
          document.documentElement.setAttribute("data-theme", state.theme);
        }
      },
    }
  )
);

export default useThemeStore;
