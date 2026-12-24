
/** @type {import('tailwindcss').Config} */
module.exports = {
  content: [
    "./app/**/*.{js,jsx,ts,tsx}",
    "./components/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      colors: {
        primary: {
          DEFAULT: "#F68A33",
          dark: "#D96F1F",
          soft: "#FFF0E3",
        },
        accent: {
          DEFAULT: "#FFDF1E",
          soft: "#FFF8CC",
        },
        success: {
          DEFAULT: "#F68A33",
          soft: "#FFF0E3",
        },
        warning: {
          DEFAULT: "#FFDF1E",
          soft: "#FFF8CC",
          dark: "#8A6D00",
        },
        danger: {
          DEFAULT: "#C93B3B",
          soft: "#FBE9E9",
        },
        background: "#FFF9F0",
        surface: "#FFFFFF",
        ink: "#171717",
        muted: "#6B6B6B",
        silver: "#B4B4B4",
        line: "#EAE3D9",
      },
    },
  },
  plugins: [],
};
