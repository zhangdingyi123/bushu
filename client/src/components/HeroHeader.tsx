/*
 * HeroHeader — 顶部 Hero 区域
 * 移动端优化：减小内边距、字体大小自适应、底部信息栏垂直堆叠
 */
import { caseData } from "@/lib/aipData";
import { PresentationButton } from "@/components/PresentationMode";

const HERO_BG = "https://d2xsxph8kpxj0f.cloudfront.net/310519663635433389/95CDdo8Y2EXiEZysZHwXmh/aip-hero-bg-eXpk4kexogTcM8dR8MTSAc.webp";

export default function HeroHeader() {
  return (
    <div
      className="relative overflow-hidden mb-8 md:mb-10"
      style={{
        backgroundImage: `url(${HERO_BG})`,
        backgroundSize: "cover",
        backgroundPosition: "center 30%",
        borderRadius: "0.75rem",
        padding: "1.75rem 1.25rem",
        minHeight: "180px",
      }}
    >
      {/* 深色遮罩 */}
      <div
        className="absolute inset-0"
        style={{
          background: "linear-gradient(135deg, rgba(10,20,50,0.84) 0%, rgba(10,20,50,0.72) 60%, rgba(10,20,50,0.58) 100%)",
          borderRadius: "0.75rem",
        }}
      />

      <div className="relative z-10">
        {/* 框架标签 */}
        <div className="flex items-center gap-1.5 mb-3 flex-wrap">
          {[
            { label: "结构", bg: "rgba(255,255,255,0.18)" },
            { label: "功能", bg: "rgba(39,174,96,0.45)" },
            { label: "失衡", bg: "rgba(192,57,43,0.45)" },
            { label: "干预", bg: "rgba(193,125,17,0.45)" },
          ].map((tag) => (
            <span
              key={tag.label}
              className="text-white font-semibold tracking-wide"
              style={{
                background: tag.bg,
                backdropFilter: "blur(6px)",
                border: "1px solid rgba(255,255,255,0.15)",
                fontSize: 11,
                padding: "0.15rem 0.6rem",
                borderRadius: "0.25rem",
              }}
            >
              {tag.label}
            </span>
          ))}
        </div>

        <h1
          className="font-bold text-white mb-1.5"
          style={{
            fontFamily: "'Noto Serif SC', serif",
            letterSpacing: "-0.02em",
            textShadow: "0 2px 8px rgba(0,0,0,0.4)",
            fontSize: "clamp(1.4rem, 5vw, 2.25rem)",
            lineHeight: 1.25,
          }}
        >
          {caseData.title}
        </h1>
        <p
          className="text-white/90 mb-1"
          style={{
            fontFamily: "'Spectral', serif",
            textShadow: "0 1px 4px rgba(0,0,0,0.3)",
            fontSize: "clamp(0.9rem, 3vw, 1.2rem)",
          }}
        >
          {caseData.subtitle}
        </p>
        <p className="text-white/70" style={{ fontSize: 12 }}>{caseData.tagline}</p>

        {/* 底部信息 — 移动端换行显示 */}
        <div className="mt-4 pt-4 border-t border-white/20 flex flex-wrap items-center justify-between gap-y-2">
          <div className="flex flex-wrap gap-x-3 gap-y-1 text-white/60" style={{ fontSize: 11 }}>
            <span>分子医学课程 · 病例汇报</span>
            <span className="opacity-40 hidden sm:inline">|</span>
            <span>结构 — 功能 — 失衡 — 干预 框架</span>
            <span className="opacity-40 hidden sm:inline">|</span>
            <span>10 篇核心文献</span>
          </div>
          <PresentationButton />
        </div>
      </div>
    </div>
  );
}
