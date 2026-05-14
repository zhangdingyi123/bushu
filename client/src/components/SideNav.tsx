/*
 * SideNav — 双端自适应导航
 * 桌面端 (md+)：左侧固定侧边栏 w-56
 * 移动端 (<md)：底部固定 Tab 栏，6个主要章节
 */
import { useState, useEffect } from "react";
import { navSections } from "@/lib/aipData";
import {
  Clipboard, Layers, Zap, AlertTriangle, Search, Target, Telescope, BookOpen
} from "lucide-react";
import ThemeToggle from "@/components/ThemeToggle";

const iconMap: Record<string, React.ReactNode> = {
  clipboard: <Clipboard size={14} />,
  layers: <Layers size={14} />,
  zap: <Zap size={14} />,
  "alert-triangle": <AlertTriangle size={14} />,
  search: <Search size={14} />,
  target: <Target size={14} />,
  telescope: <Telescope size={14} />,
  "book-open": <BookOpen size={14} />,
};

const mobileIconMap: Record<string, React.ReactNode> = {
  clipboard: <Clipboard size={19} />,
  layers: <Layers size={19} />,
  zap: <Zap size={19} />,
  "alert-triangle": <AlertTriangle size={19} />,
  search: <Search size={19} />,
  target: <Target size={19} />,
  telescope: <Telescope size={19} />,
  "book-open": <BookOpen size={19} />,
};

// 移动端 Tab 栏只显示 6 个核心章节
const mobileNav = navSections.filter((s) =>
  ["case-intro", "structure", "imbalance", "diagnosis", "intervention", "references"].includes(s.id)
);

export default function SideNav() {
  const [activeSection, setActiveSection] = useState("case-intro");
  const [isVisible, setIsVisible] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 300);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) setActiveSection(entry.target.id);
        });
      },
      { rootMargin: "-20% 0px -60% 0px", threshold: 0 }
    );
    navSections.forEach(({ id }) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, []);

  const scrollTo = (id: string) => {
    const el = document.getElementById(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <>
      {/* ═══ 桌面端：左侧固定侧边栏 ═══ */}
      <nav
        className="hidden md:flex fixed left-0 top-0 h-full w-56 bg-white border-r border-border z-40 flex-col"
        style={{
          opacity: isVisible ? 1 : 0,
          transform: isVisible ? "translateX(0)" : "translateX(-20px)",
          transition: "opacity 0.5s ease, transform 0.5s ease",
        }}
      >
        {/* Logo */}
        <div className="p-5 border-b border-border">
          <div className="flex items-center gap-2 mb-1">
            <div
              className="w-7 h-7 rounded flex items-center justify-center text-white text-xs font-bold"
              style={{ background: "oklch(0.28 0.08 255)", fontFamily: "'JetBrains Mono', monospace" }}
            >
              AIP
            </div>
            <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">分子医学</span>
          </div>
          <p className="text-xs text-muted-foreground leading-tight mt-2">
            急性间歇性卟啉病<br />病例分析
          </p>
        </div>

        {/* 导航链接 */}
        <div className="flex-1 py-4 overflow-y-auto">
          {navSections.map(({ id, label, icon }, idx) => {
            const isActive = activeSection === id;
            return (
              <button
                key={id}
                onClick={() => scrollTo(id)}
                className="w-full flex items-center gap-3 px-5 py-2.5 text-left transition-all duration-200"
                style={{
                  opacity: isVisible ? 1 : 0,
                  transition: `opacity 0.4s ease ${idx * 50}ms, background 0.2s ease`,
                  background: isActive ? "rgba(30, 58, 95, 0.06)" : "transparent",
                  borderRight: isActive ? "2px solid oklch(0.28 0.08 255)" : "2px solid transparent",
                }}
              >
                <span style={{ color: isActive ? "oklch(0.28 0.08 255)" : "oklch(0.52 0.02 255)" }}>
                  {iconMap[icon]}
                </span>
                <span
                  className="text-sm"
                  style={{
                    color: isActive ? "oklch(0.28 0.08 255)" : "oklch(0.35 0.02 255)",
                    fontWeight: isActive ? 600 : 400,
                  }}
                >
                  {label}
                </span>
              </button>
            );
          })}
        </div>

        {/* 框架图例 + 主题切换 */}
        <div className="p-4 border-t border-border">
          <div className="text-xs text-muted-foreground space-y-1">
            {[
              { color: "oklch(0.28 0.08 255)", label: "结构" },
              { color: "#059669", label: "功能" },
              { color: "#c0392b", label: "失衡" },
              { color: "#c17d11", label: "干预" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5">
                <div className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>
          <div className="mt-3 pt-3 border-t border-border flex items-center justify-between">
            <span className="text-xs text-muted-foreground">外观</span>
            <ThemeToggle />
          </div>
        </div>
      </nav>

      {/* ═══ 移动端：底部固定 Tab 栏 ═══ */}
      <nav
        className="md:hidden fixed bottom-0 left-0 right-0 z-50 flex items-stretch"
        style={{
          background: "rgba(255,255,255,0.97)",
          backdropFilter: "blur(16px)",
          WebkitBackdropFilter: "blur(16px)",
          borderTop: "1px solid oklch(0.9 0.01 255)",
          paddingBottom: "env(safe-area-inset-bottom, 4px)",
          boxShadow: "0 -4px 20px rgba(30,58,95,0.08)",
        }}
      >
        {mobileNav.map(({ id, label, icon }) => {
          const isActive = activeSection === id;
          return (
            <button
              key={id}
              onClick={() => scrollTo(id)}
              className="flex-1 flex flex-col items-center justify-center gap-0.5 py-2 transition-all duration-200"
              style={{
                color: isActive ? "oklch(0.28 0.08 255)" : "oklch(0.58 0.02 255)",
                borderTop: isActive ? "2px solid oklch(0.28 0.08 255)" : "2px solid transparent",
                background: isActive ? "rgba(30,58,95,0.05)" : "transparent",
                minWidth: 0,
              }}
            >
              <span style={{ opacity: isActive ? 1 : 0.5 }}>{mobileIconMap[icon]}</span>
              <span
                style={{
                  fontSize: 10,
                  fontWeight: isActive ? 700 : 400,
                  fontFamily: "'Noto Sans SC', sans-serif",
                  whiteSpace: "nowrap",
                  letterSpacing: "0.01em",
                }}
              >
                {label}
              </span>
            </button>
          );
        })}
      </nav>
    </>
  );
}
