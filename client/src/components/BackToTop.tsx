/*
 * BackToTop — 返回顶部悬浮按钮
 * 页面滚动超过 300px 时显示，点击平滑返回顶部
 * 移动端：位于底部 Tab 栏上方；桌面端：右下角
 */
import { useState, useEffect } from "react";
import { ArrowUp } from "lucide-react";

export default function BackToTop() {
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setVisible(window.scrollY > 300);
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <button
      onClick={scrollToTop}
      aria-label="返回顶部"
      className="fixed z-40 flex items-center justify-center transition-all duration-300"
      style={{
        // 移动端：底部 Tab 栏上方 (64px Tab + 12px 间距)；桌面端：右下角 24px
        bottom: "calc(64px + 12px + env(safe-area-inset-bottom, 0px))",
        right: 16,
        width: 40,
        height: 40,
        borderRadius: "50%",
        background: "oklch(0.28 0.08 255)",
        boxShadow: "0 4px 16px rgba(30,58,95,0.28)",
        opacity: visible ? 1 : 0,
        transform: visible ? "translateY(0) scale(1)" : "translateY(12px) scale(0.85)",
        pointerEvents: visible ? "auto" : "none",
      }}
    >
      <ArrowUp size={18} color="white" />
    </button>
  );
}
