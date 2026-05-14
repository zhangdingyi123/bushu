/*
 * MobileDrawer — 移动端汉堡菜单 + 抽屉导航
 * 点击右上角汉堡按钮，从右侧滑入全部 8 个章节导航
 * 设计：毛玻璃背景遮罩 + 右侧滑入抽屉 + 章节颜色标识
 */
import { useState, useEffect } from "react";
import { Menu, X, Clipboard, Layers, Zap, AlertTriangle, Search, Target, Telescope, BookOpen } from "lucide-react";
import { navSections } from "@/lib/aipData";
import ThemeToggle from "@/components/ThemeToggle";

const iconMap: Record<string, React.ReactNode> = {
  clipboard: <Clipboard size={16} />,
  layers: <Layers size={16} />,
  zap: <Zap size={16} />,
  "alert-triangle": <AlertTriangle size={16} />,
  search: <Search size={16} />,
  target: <Target size={16} />,
  telescope: <Telescope size={16} />,
  "book-open": <BookOpen size={16} />,
};

// 每个章节对应的颜色标识
const sectionColors: Record<string, string> = {
  "case-intro": "#64748b",
  structure: "oklch(0.28 0.08 255)",
  function: "#059669",
  imbalance: "#c0392b",
  diagnosis: "oklch(0.28 0.08 255)",
  intervention: "#c17d11",
  frontier: "#7c3aed",
  references: "#64748b",
};

interface MobileDrawerProps {
  activeSection: string;
}

export default function MobileDrawer({ activeSection }: MobileDrawerProps) {
  const [isOpen, setIsOpen] = useState(false);

  // 打开时禁止 body 滚动
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [isOpen]);

  const scrollTo = (id: string) => {
    setIsOpen(false);
    setTimeout(() => {
      const el = document.getElementById(id);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    }, 300);
  };

  return (
    <>
      {/* 汉堡按钮 — 固定在右上角，仅移动端显示 */}
      <button
        className="md:hidden fixed top-4 right-4 z-50 w-9 h-9 rounded-full flex items-center justify-center transition-all duration-200"
        style={{
          background: isOpen ? "oklch(0.28 0.08 255)" : "rgba(255,255,255,0.95)",
          boxShadow: "0 2px 12px rgba(30,58,95,0.18)",
          backdropFilter: "blur(8px)",
          border: "1px solid rgba(30,58,95,0.12)",
        }}
        onClick={() => setIsOpen(!isOpen)}
        aria-label={isOpen ? "关闭导航" : "打开导航"}
      >
        {isOpen
          ? <X size={18} color="white" />
          : <Menu size={18} color="oklch(0.28 0.08 255)" />
        }
      </button>

      {/* 遮罩层 */}
      {isOpen && (
        <div
          className="md:hidden fixed inset-0 z-40"
          style={{ background: "rgba(10,20,50,0.45)", backdropFilter: "blur(3px)" }}
          onClick={() => setIsOpen(false)}
        />
      )}

      {/* 抽屉面板 — 从右侧滑入 */}
      <div
        className="md:hidden fixed top-0 right-0 h-full z-40 flex flex-col"
        style={{
          width: "72vw",
          maxWidth: 280,
          background: "rgba(255,255,255,0.98)",
          backdropFilter: "blur(20px)",
          boxShadow: isOpen ? "-8px 0 32px rgba(30,58,95,0.15)" : "none",
          transform: isOpen ? "translateX(0)" : "translateX(100%)",
          transition: "transform 0.32s cubic-bezier(0.4, 0, 0.2, 1)",
          borderLeft: "1px solid oklch(0.9 0.01 255)",
        }}
      >
        {/* 抽屉头部 */}
        <div
          className="p-5 border-b border-border"
          style={{ background: "oklch(0.28 0.08 255)", paddingTop: "calc(1.25rem + env(safe-area-inset-top, 0px))" }}
        >
          <div className="flex items-center gap-2.5 mb-1">
            <div
              className="w-7 h-7 rounded flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "rgba(255,255,255,0.2)", fontFamily: "'JetBrains Mono', monospace" }}
            >
              AIP
            </div>
            <span className="text-sm font-semibold text-white" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              分子医学病例分析
            </span>
          </div>
          <p className="text-xs text-white/60 mt-1">急性间歇性卟啉病 · 8 个章节</p>
        </div>

        {/* 章节列表 */}
        <div className="flex-1 overflow-y-auto py-3">
          {navSections.map(({ id, label, icon }, idx) => {
            const isActive = activeSection === id;
            const color = sectionColors[id] || "#64748b";
            return (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="w-full flex items-center gap-3 px-5 py-3.5 text-left transition-all duration-200"
                style={{
                  background: isActive ? `${color}10` : "transparent",
                  borderLeft: isActive ? `3px solid ${color}` : "3px solid transparent",
                  animationDelay: `${idx * 40}ms`,
                }}
              >
                <div
                  className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
                  style={{
                    background: isActive ? `${color}20` : "rgba(30,58,95,0.06)",
                    color: isActive ? color : "oklch(0.52 0.02 255)",
                  }}
                >
                  {iconMap[icon]}
                </div>
                <span
                  className="text-sm"
                  style={{
                    color: isActive ? color : "oklch(0.28 0.05 255)",
                    fontWeight: isActive ? 600 : 400,
                    fontFamily: isActive ? "'Noto Serif SC', serif" : undefined,
                  }}
                >
                  {label}
                </span>
                {isActive && (
                  <div
                    className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0"
                    style={{ background: color }}
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* 抽屉底部 — 框架标签 + 主题切换 */}
        <div className="p-4 border-t border-border">
          <div className="flex items-center justify-between mb-3">
            <span className="text-xs text-muted-foreground">外观</span>
            <ThemeToggle />
          </div>
          <p className="text-xs text-muted-foreground mb-2">分析框架</p>
          <div className="flex gap-2 flex-wrap">
            {[
              { label: "结构", color: "oklch(0.28 0.08 255)" },
              { label: "功能", color: "#059669" },
              { label: "失衡", color: "#c0392b" },
              { label: "干预", color: "#c17d11" },
            ].map((item) => (
              <span
                key={item.label}
                className="text-xs px-2 py-0.5 rounded"
                style={{
                  background: `${item.color}12`,
                  color: item.color,
                  border: `1px solid ${item.color}30`,
                }}
              >
                {item.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}
