/*
 * ThemeToggle — 日/夜模式切换按钮
 * 桌面端：显示在侧边栏底部
 * 移动端：显示在汉堡菜单旁边（右上角）
 * 切换时有平滑过渡动画
 */
import { Sun, Moon } from "lucide-react";
import { useTheme } from "@/contexts/ThemeContext";

interface ThemeToggleProps {
  className?: string;
  style?: React.CSSProperties;
}

export default function ThemeToggle({ className = "", style }: ThemeToggleProps) {
  const { theme, toggleTheme } = useTheme();
  const isDark = theme === "dark";

  if (!toggleTheme) return null;

  return (
    <button
      onClick={toggleTheme}
      aria-label={isDark ? "切换到亮色模式" : "切换到暗色模式"}
      className={`flex items-center justify-center transition-all duration-300 ${className}`}
      style={{
        width: 36,
        height: 36,
        borderRadius: "50%",
        background: isDark
          ? "rgba(255,220,80,0.15)"
          : "rgba(30,58,95,0.08)",
        border: isDark
          ? "1px solid rgba(255,220,80,0.3)"
          : "1px solid rgba(30,58,95,0.15)",
        color: isDark ? "#f0b429" : "oklch(0.28 0.08 255)",
        backdropFilter: "blur(8px)",
        ...style,
      }}
    >
      <div
        style={{
          transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease",
          transform: isDark ? "rotate(0deg) scale(1)" : "rotate(-30deg) scale(0.9)",
          opacity: isDark ? 1 : 0,
          position: "absolute",
        }}
      >
        <Sun size={16} />
      </div>
      <div
        style={{
          transition: "transform 0.4s cubic-bezier(0.34,1.56,0.64,1), opacity 0.3s ease",
          transform: isDark ? "rotate(30deg) scale(0.9)" : "rotate(0deg) scale(1)",
          opacity: isDark ? 0 : 1,
          position: "absolute",
        }}
      >
        <Moon size={16} />
      </div>
    </button>
  );
}
