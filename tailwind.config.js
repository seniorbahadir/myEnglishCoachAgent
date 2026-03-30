/** @type {import('tailwindcss').Config} */
module.exports = {
  content: ["./app/**/*.{js,jsx,ts,tsx}", "./src/**/*.{js,jsx,ts,tsx}"],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        background: "#0F0F14",
        surface: "#1A1A24",
        primary: "#6C63FF",
        success: "#4CAF50",
        error: "#F44336",
        muted: "#9E9E9E",
      },
      borderRadius: {
        card: "20px",
        ui: "12px",
      },
    },
  },
  plugins: [],
};
