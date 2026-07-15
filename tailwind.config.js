/** @type {import('tailwindcss').Config} */

export default {
  darkMode: "class",
  content: ["./index.html", "./src/**/*.{js,ts,jsx,tsx}"],
  theme: {
    container: {
      center: true,
    },
    extend: {
      colors: {
        // 黑白极简：ink 系列为黑阶背景，paper 系列为白阶前景
        ink: {
          950: "#0A0A0A", // 主背景
          900: "#0F0F0F", // 次背景
          850: "#141414", // 卡片背景
          800: "#1A1A1A", // 面板背景
          700: "#262626", // 边框
          600: "#333333", // 强边框
          500: "#404040", // 分隔线
        },
        paper: {
          50: "#FAFAFA", // 主文字
          100: "#E5E5E5", // 次主文字
          200: "#CCCCCC", // 正文
          300: "#B3B3B3", // 辅助文字
          400: "#999999", // 弱化文字
          500: "#737373", // 占位/禁用
          600: "#525252", // 更弱
        },
      },
      fontFamily: {
        display: ['"Cormorant Garamond"', '"Noto Serif SC"', "serif"],
        sans: ["Manrope", '"Noto Sans SC"', "system-ui", "sans-serif"],
        mono: ['"JetBrains Mono"', "ui-monospace", "monospace"],
        serif: ['"Noto Serif SC"', "serif"],
      },
      fontSize: {
        "hero": ["3.5rem", { lineHeight: "1.1", letterSpacing: "-0.02em" }],
        "display": ["2.5rem", { lineHeight: "1.15", letterSpacing: "-0.01em" }],
        "title": ["1.75rem", { lineHeight: "1.2", letterSpacing: "-0.01em" }],
        "section": ["1.25rem", { lineHeight: "1.3" }],
        "body": ["0.95rem", { lineHeight: "1.6" }],
        "caption": ["0.75rem", { lineHeight: "1.4", letterSpacing: "0.05em" }],
      },
      spacing: {
        "18": "4.5rem",
      },
      transitionTimingFunction: {
        "cinema": "cubic-bezier(0.16, 1, 0.3, 1)",
      },
      animation: {
        "fade-in": "fade-in 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        "fade-up": "fade-up 0.6s cubic-bezier(0.16, 1, 0.3, 1)",
        "blink": "blink 1.2s steps(2) infinite",
      },
      keyframes: {
        "fade-in": {
          "0%": { opacity: "0" },
          "100%": { opacity: "1" },
        },
        "fade-up": {
          "0%": { opacity: "0", transform: "translateY(12px)" },
          "100%": { opacity: "1", transform: "translateY(0)" },
        },
        "blink": {
          "0%, 100%": { opacity: "1" },
          "50%": { opacity: "0" },
        },
      },
    },
  },
  plugins: [],
};
