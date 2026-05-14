/*
 * PathwaySection — 血红素合成通路
 * 移动端：卡片轮播 + 点击翻转查看详情（3D flip）
 * 桌面端：原有竖向列表 + 点击展开详情面板
 */
import { useState, useRef } from "react";
import { pathwaySteps } from "@/lib/aipData";
import { X, FlaskConical, AlertTriangle, Target, Info, ChevronLeft, ChevronRight, RotateCcw } from "lucide-react";
import PathwayComparison from "@/components/PathwayComparison";

// ── 移动端翻转卡片 ──────────────────────────────────────────
function FlipCard({ step, index, total, onPrev, onNext }: {
  step: typeof pathwaySteps[0];
  index: number;
  total: number;
  onPrev: () => void;
  onNext: () => void;
}) {
  const [flipped, setFlipped] = useState(false);

  const isBottleneck = step.isBottleneck;
  const isRateLimit = step.isRateLimit;
  const isFeedback = step.isFeedback;

  let ringColor = "transparent";
  if (isBottleneck) ringColor = "#c0392b";
  else if (isRateLimit) ringColor = "oklch(0.28 0.08 255)";
  else if (isFeedback) ringColor = "#c17d11";

  return (
    <div className="flex flex-col items-center gap-3">
      {/* 步骤指示器 */}
      <div className="flex items-center gap-2">
        <button
          onClick={onPrev}
          disabled={index === 0}
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
          style={{
            background: index === 0 ? "rgba(30,58,95,0.05)" : "rgba(30,58,95,0.1)",
            color: index === 0 ? "oklch(0.75 0.02 255)" : "oklch(0.28 0.08 255)",
          }}
        >
          <ChevronLeft size={16} />
        </button>

        {/* 步骤点 */}
        <div className="flex items-center gap-1">
          {pathwaySteps.map((s, i) => (
            <div
              key={i}
              className="rounded-full transition-all duration-300"
              style={{
                width: i === index ? 20 : 6,
                height: 6,
                background: i === index ? step.color : (s.isBottleneck ? "#c0392b40" : "oklch(0.88 0.01 255)"),
              }}
            />
          ))}
        </div>

        <button
          onClick={onNext}
          disabled={index === total - 1}
          className="w-8 h-8 rounded-full flex items-center justify-center transition-all"
          style={{
            background: index === total - 1 ? "rgba(30,58,95,0.05)" : "rgba(30,58,95,0.1)",
            color: index === total - 1 ? "oklch(0.75 0.02 255)" : "oklch(0.28 0.08 255)",
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>

      {/* 翻转卡片容器 */}
      <div
        className="w-full cursor-pointer"
        style={{ perspective: "1000px", height: 220 }}
        onClick={() => setFlipped(!flipped)}
      >
        <div
          className="relative w-full h-full"
          style={{
            transformStyle: "preserve-3d",
            transition: "transform 0.5s cubic-bezier(0.4, 0, 0.2, 1)",
            transform: flipped ? "rotateY(180deg)" : "rotateY(0deg)",
          }}
        >
          {/* 正面 */}
          <div
            className="absolute inset-0 rounded-xl p-5 flex flex-col justify-between"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              background: "white",
              border: `2px solid ${ringColor !== "transparent" ? ringColor : step.color}30`,
              boxShadow: `0 4px 24px ${step.color}18`,
            }}
          >
            {/* 顶部：步骤编号 + 标签 */}
            <div className="flex items-start justify-between">
              <div
                className="w-10 h-10 rounded-full flex items-center justify-center text-white font-bold text-sm"
                style={{
                  background: step.color,
                  boxShadow: ringColor !== "transparent" ? `0 0 0 3px ${ringColor}40` : "none",
                }}
              >
                {step.step}
              </div>
              <div className="flex flex-col items-end gap-1">
                {isBottleneck && (
                  <span className="badge-danger flex items-center gap-0.5" style={{ fontSize: 10 }}>
                    <AlertTriangle size={9} /> AIP 瓶颈
                  </span>
                )}
                {isRateLimit && (
                  <span className="badge-primary flex items-center gap-0.5" style={{ fontSize: 10 }}>
                    <Target size={9} /> 限速
                  </span>
                )}
                {isFeedback && (
                  <span className="badge-amber flex items-center gap-0.5" style={{ fontSize: 10 }}>
                    <FlaskConical size={9} /> 负反馈
                  </span>
                )}
              </div>
            </div>

            {/* 中部：酶名 + 反应 */}
            <div>
              <p
                className="text-base font-bold mb-1"
                style={{ color: step.color, fontFamily: "'JetBrains Mono', monospace" }}
              >
                {step.enzyme}
              </p>
              <p className="text-xs text-muted-foreground mb-2">
                {step.substrate} <span style={{ color: step.color }}>→</span> {step.product}
              </p>
              <span
                className="text-xs px-2 py-0.5 rounded"
                style={{
                  background: step.location === "线粒体" ? "rgba(30,58,95,0.08)" : "rgba(39,174,96,0.08)",
                  color: step.location === "线粒体" ? "oklch(0.28 0.08 255)" : "#27ae60",
                  fontFamily: "'JetBrains Mono', monospace",
                }}
              >
                {step.location}
              </span>
            </div>

            {/* 底部提示 */}
            <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
              <RotateCcw size={11} />
              <span>点击翻转查看详情</span>
              <span className="ml-auto text-xs" style={{ color: "oklch(0.75 0.02 255)" }}>
                {index + 1} / {total}
              </span>
            </div>
          </div>

          {/* 背面 */}
          <div
            className="absolute inset-0 rounded-xl p-4 flex flex-col gap-3 overflow-y-auto"
            style={{
              backfaceVisibility: "hidden",
              WebkitBackfaceVisibility: "hidden",
              transform: "rotateY(180deg)",
              background: `linear-gradient(135deg, ${step.color}08, ${step.color}04)`,
              border: `2px solid ${step.color}30`,
            }}
          >
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold" style={{ color: step.color, fontFamily: "'JetBrains Mono', monospace" }}>
                步骤 {step.step} 详情
              </span>
              <RotateCcw size={11} style={{ color: step.color, opacity: 0.6 }} />
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1">
                <Info size={11} style={{ color: "oklch(0.28 0.08 255)" }} />
                <span className="text-xs font-semibold" style={{ color: "oklch(0.28 0.08 255)" }}>酶学特征</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.description}</p>
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1">
                <AlertTriangle size={11} style={{ color: "#c0392b" }} />
                <span className="text-xs font-semibold" style={{ color: "#c0392b" }}>AIP 相关性</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.clinicalRelevance}</p>
            </div>
            <div>
              <div className="flex items-center gap-1 mb-1">
                <Target size={11} style={{ color: "#c17d11" }} />
                <span className="text-xs font-semibold" style={{ color: "#c17d11" }}>治疗靶点</span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{step.therapeuticTarget}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── 主组件 ──────────────────────────────────────────────────
export default function PathwaySection() {
  const [selectedStep, setSelectedStep] = useState<typeof pathwaySteps[0] | null>(null);
  const [currentIndex, setCurrentIndex] = useState(0);
  const touchStartX = useRef<number | null>(null);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (Math.abs(diff) > 40) {
      if (diff > 0 && currentIndex < pathwaySteps.length - 1) setCurrentIndex(currentIndex + 1);
      if (diff < 0 && currentIndex > 0) setCurrentIndex(currentIndex - 1);
    }
    touchStartX.current = null;
  };

  return (
    <section id="structure" className="mb-12">
      <div className="mb-5 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3">
          <span className="badge-primary">结构</span>
        </div>
        <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
          血红素合成通路与 HMBS 瓶颈
        </h2>
        <p className="text-xs text-muted-foreground">
          <span className="md:hidden">左右滑动浏览 · 点击卡片翻转查看详情</span>
          <span className="hidden md:inline">点击各步骤节点，探索酶的功能、AIP 相关性与治疗靶点</span>
        </p>
      </div>

      {/* ── 通路对比动画（两端都显示） ── */}
      <PathwayComparison />

      {/* ── 移动端：卡片轮播 ── */}
      <div
        className="md:hidden animate-fade-in-up"
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <FlipCard
          step={pathwaySteps[currentIndex]}
          index={currentIndex}
          total={pathwaySteps.length}
          onPrev={() => setCurrentIndex(Math.max(0, currentIndex - 1))}
          onNext={() => setCurrentIndex(Math.min(pathwaySteps.length - 1, currentIndex + 1))}
        />

        {/* 负反馈说明 */}
        <div
          className="mt-4 p-3 rounded-lg text-xs"
          style={{ background: "rgba(193,125,17,0.06)", border: "1px solid rgba(193,125,17,0.2)" }}
        >
          <span className="font-medium" style={{ color: "#c17d11" }}>负反馈调控：</span>
          <span className="text-muted-foreground ml-1 leading-relaxed">
            血红素（步骤8产物）对 ALAS1（步骤1）形成负反馈抑制。AIP 中 HMBS 瓶颈导致血红素减少，负反馈减弱，ALAS1 进一步上调，形成恶性循环。
          </span>
        </div>

        {/* ALAS1 vs ALAS2 对比 — 移动端 */}
        <div className="grid grid-cols-1 gap-3 mt-4">
          {[
            {
              name: "ALAS1",
              badge: "AIP 核心",
              badgeClass: "badge-danger",
              color: "oklch(0.28 0.08 255)",
              items: ["表达于肝脏等非红系组织", "受血红素负反馈调控", "受 PGC-1α（饥饿信号）上调", "受 CYP450 诱导剂上调", "受孕激素等性激素影响"],
            },
            {
              name: "ALAS2",
              badge: "红系专用",
              badgeClass: "badge-amber",
              color: "#059669",
              items: ["表达于红系细胞（骨髓）", "主要受铁供应调控", "受红细胞生成需求调控", "不受 PGC-1α 或 CYP 诱导剂影响", "X 连锁铁粒幼细胞贫血的致病基因"],
            },
          ].map((item) => (
            <div key={item.name} className="medical-card p-4">
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2"
                style={{ fontFamily: "'JetBrains Mono', monospace", color: item.color }}>
                {item.name}
                <span className={item.badgeClass} style={{ fontSize: 10 }}>{item.badge}</span>
              </h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                {item.items.map((li) => <li key={li}>• {li}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* ── 桌面端：原有竖向列表 ── */}
      <div className="hidden md:block">
        <div className="medical-card p-6 mb-5 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
          {/* 图例 */}
          <div className="flex flex-wrap gap-4 mb-4 pb-4 border-b border-border">
            {[
              { color: "oklch(0.28 0.08 255)", label: "限速步骤 / 治疗靶点" },
              { color: "#c0392b", label: "AIP 致病位点（瓶颈）" },
              { color: "#c17d11", label: "终产物负反馈" },
              { color: "#60a5fa", label: "正常步骤" },
            ].map((item) => (
              <div key={item.label} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-2.5 h-2.5 rounded-full flex-shrink-0" style={{ background: item.color }} />
                <span>{item.label}</span>
              </div>
            ))}
          </div>

          {/* 步骤列表 */}
          <div className="space-y-1">
            {pathwaySteps.map((step, idx) => {
              const isBottleneck = step.isBottleneck;
              const isRateLimit = step.isRateLimit;
              const isFeedback = step.isFeedback;
              const isSelected = selectedStep?.id === step.id;

              let ringColor = "transparent";
              if (isBottleneck) ringColor = "#c0392b";
              else if (isRateLimit) ringColor = "oklch(0.28 0.08 255)";
              else if (isFeedback) ringColor = "#c17d11";

              return (
                <div key={step.id} className="flex items-start gap-3">
                  <div className="flex flex-col items-center flex-shrink-0" style={{ width: 32 }}>
                    <button
                      className="pathway-node w-8 h-8 rounded-full flex items-center justify-center text-white text-xs font-bold"
                      style={{
                        background: step.color,
                        boxShadow: isSelected
                          ? `0 0 0 3px ${ringColor || step.color}, 0 4px 12px rgba(0,0,0,0.2)`
                          : ringColor !== "transparent" ? `0 0 0 2px ${ringColor}` : "0 2px 4px rgba(0,0,0,0.1)",
                      }}
                      onClick={() => setSelectedStep(isSelected ? null : step)}
                    >
                      {step.step}
                    </button>
                    {idx < pathwaySteps.length - 1 && (
                      <div className="w-0.5 flex-1 mt-1" style={{
                        minHeight: 10,
                        background: idx === 1 ? "linear-gradient(to bottom, #2563eb, #c0392b)" : "#e2e8f0",
                      }} />
                    )}
                  </div>
                  <button
                    className="flex-1 text-left p-3 rounded-lg transition-all duration-200 mb-1"
                    style={{
                      background: isSelected ? "rgba(30,58,95,0.06)" : isBottleneck ? "rgba(192,57,43,0.04)" : "transparent",
                      border: isSelected ? "1px solid rgba(30,58,95,0.2)" : isBottleneck ? "1px solid rgba(192,57,43,0.2)" : "1px solid transparent",
                    }}
                    onClick={() => setSelectedStep(isSelected ? null : step)}
                  >
                    <div className="flex items-start justify-between gap-1">
                      <div>
                        <span className="text-sm font-semibold block" style={{ fontFamily: "'JetBrains Mono', monospace", color: step.color }}>
                          {step.enzyme}
                        </span>
                        <span className="text-xs text-muted-foreground">{step.substrate} → {step.product}</span>
                      </div>
                      <div className="flex flex-col items-end gap-1 flex-shrink-0">
                        <span className="text-xs px-1.5 py-0.5 rounded" style={{
                          background: step.location === "线粒体" ? "rgba(30,58,95,0.08)" : "rgba(39,174,96,0.08)",
                          color: step.location === "线粒体" ? "oklch(0.28 0.08 255)" : "#27ae60",
                          fontFamily: "'JetBrains Mono', monospace", fontSize: 11,
                        }}>
                          {step.location}
                        </span>
                        {isBottleneck && <span className="badge-danger flex items-center gap-0.5" style={{ fontSize: 10 }}><AlertTriangle size={9} />AIP 瓶颈</span>}
                        {isRateLimit && <span className="badge-primary flex items-center gap-0.5" style={{ fontSize: 10 }}><Target size={9} />限速</span>}
                        {isFeedback && <span className="badge-amber flex items-center gap-0.5" style={{ fontSize: 10 }}><FlaskConical size={9} />反馈</span>}
                      </div>
                    </div>
                  </button>
                </div>
              );
            })}
          </div>

          <div className="mt-4 p-3 rounded-lg text-xs" style={{ background: "rgba(193,125,17,0.06)", border: "1px solid rgba(193,125,17,0.2)" }}>
            <span className="font-medium" style={{ color: "#c17d11" }}>负反馈调控：</span>
            <span className="text-muted-foreground ml-1">血红素（步骤8产物）对 ALAS1（步骤1）形成负反馈抑制，维持通路稳态。AIP 中 HMBS 瓶颈导致血红素生成减少，负反馈减弱，ALAS1 进一步上调，形成恶性循环。</span>
          </div>
        </div>

        {/* 桌面端详情面板 */}
        {selectedStep && (
          <div className="medical-card p-5 mb-5 animate-fade-in-up" style={{
            borderColor: selectedStep.isBottleneck ? "rgba(192,57,43,0.3)" : "rgba(30,58,95,0.2)",
            background: selectedStep.isBottleneck ? "rgba(192,57,43,0.02)" : "rgba(30,58,95,0.02)",
          }}>
            <div className="flex items-start justify-between mb-4">
              <div>
                <span className="text-lg font-bold" style={{ color: selectedStep.color, fontFamily: "'JetBrains Mono', monospace" }}>
                  步骤 {selectedStep.step}：{selectedStep.enzyme}
                </span>
                <p className="text-xs text-muted-foreground mt-0.5">{selectedStep.substrate} → {selectedStep.product} · {selectedStep.location}</p>
              </div>
              <button onClick={() => setSelectedStep(null)} className="p-1 rounded hover:bg-muted transition-colors">
                <X size={16} />
              </button>
            </div>
            <div className="grid grid-cols-3 gap-4">
              {[
                { icon: <Info size={13} style={{ color: "oklch(0.28 0.08 255)" }} />, label: "酶学特征", color: "oklch(0.28 0.08 255)", text: selectedStep.description },
                { icon: <AlertTriangle size={13} style={{ color: "#c0392b" }} />, label: "AIP 临床相关性", color: "#c0392b", text: selectedStep.clinicalRelevance },
                { icon: <Target size={13} style={{ color: "#c17d11" }} />, label: "治疗靶点", color: "#c17d11", text: selectedStep.therapeuticTarget },
              ].map((item) => (
                <div key={item.label}>
                  <div className="flex items-center gap-1.5 mb-2">{item.icon}<span className="text-xs font-semibold" style={{ color: item.color }}>{item.label}</span></div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.text}</p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 桌面端 ALAS 对比 */}
        <div className="grid grid-cols-2 gap-4 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          {[
            { name: "ALAS1", badge: "AIP 核心", badgeClass: "badge-danger", color: "oklch(0.28 0.08 255)", items: ["表达于肝脏等非红系组织", "受血红素负反馈调控", "受 PGC-1α（饥饿信号）上调", "受 CYP450 诱导剂上调", "受孕激素等性激素影响"] },
            { name: "ALAS2", badge: "红系专用", badgeClass: "badge-amber", color: "#059669", items: ["表达于红系细胞（骨髓）", "主要受铁供应调控", "受红细胞生成需求调控", "不受 PGC-1α 或 CYP 诱导剂影响", "X 连锁铁粒幼细胞贫血的致病基因"] },
          ].map((item) => (
            <div key={item.name} className="medical-card p-4">
              <h4 className="text-sm font-semibold mb-2 flex items-center gap-2" style={{ fontFamily: "'JetBrains Mono', monospace", color: item.color }}>
                {item.name}<span className={item.badgeClass} style={{ fontSize: 10 }}>{item.badge}</span>
              </h4>
              <ul className="text-xs text-muted-foreground space-y-1">
                {item.items.map((li) => <li key={li}>• {li}</li>)}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
