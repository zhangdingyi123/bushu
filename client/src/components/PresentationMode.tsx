/*
 * PresentationMode — 全屏演示模式
 * 设计哲学：精准医学 × 极简主义科学可视化
 * 进入后隐藏导航，每个章节变成全屏卡片
 * 支持：键盘左右箭头翻页 / 点击翻页按钮 / ESC 退出
 * 每张幻灯片展示章节核心内容摘要（适合课堂投影）
 */
import { useState, useEffect, useCallback } from "react";
import {
  Maximize2, Minimize2, ChevronLeft, ChevronRight, X,
  Clipboard, Layers, Zap, AlertTriangle, Search, Target, Telescope, BookOpen
} from "lucide-react";

interface Slide {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  badgeColor: string;
  bgGradient: string;
  accentColor: string;
  icon: React.ReactNode;
  keyPoints: string[];
  molecule?: string;
  moleculeNote?: string;
  quote?: string;
}

const slides: Slide[] = [
  {
    id: "case-intro",
    title: "临床切入点",
    subtitle: "当「急腹症」不是外科疾病",
    badge: "病例摘要",
    badgeColor: "#c0392b",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.18 0.04 10) 100%)",
    accentColor: "#c0392b",
    icon: <Clipboard size={28} />,
    keyPoints: [
      "23 岁女性，反复剧烈腹痛 3 天，影像学阴性",
      "生命体征：心率 118 次/分，血压 158/96 mmHg，血钠 126 mmol/L",
      "三重诱因叠加：低碳饮食 + 月经前期 + 可疑致卟啉原性药物",
      "尿色红棕色（光照后加深）→ 代谢指纹",
    ],
    molecule: "HMBS 杂合致病变异",
    moleculeNote: "酶活性储备下降 ~50%，平静状态代偿，诱因叠加时失代偿",
    quote: "疼痛强烈而体征轻微，影像学阴性——这是代谢性疾病的典型「迷惑性」。",
  },
  {
    id: "structure",
    title: "血红素合成通路",
    subtitle: "8 步酶促反应 · 线粒体-胞质穿梭",
    badge: "结构",
    badgeColor: "oklch(0.28 0.08 255)",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.16 0.04 255) 100%)",
    accentColor: "#2563eb",
    icon: <Layers size={28} />,
    keyPoints: [
      "限速步骤：ALAS1（线粒体）— 受血红素负反馈调控",
      "AIP 致病位点：HMBS（步骤 3）— 杂合变异致酶活性 ↓50%",
      "ALAS1 三层调控：转录（PGC-1α）/ 线粒体导入 / 蛋白降解",
      "HMBS 外显率差异：靠近活性位点突变外显率 50%，远离者 13%",
    ],
    molecule: "ALAS1 → ALA → PBG → [HMBS ⚠] → 血红素",
    moleculeNote: "HMBS 瓶颈是 AIP 的遗传基础，诱因上调 ALAS1 时瓶颈效应显现",
  },
  {
    id: "function",
    title: "正常生理功能",
    subtitle: "血红素的四大核心生理角色",
    badge: "功能",
    badgeColor: "#059669",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.15 0.03 145) 100%)",
    accentColor: "#059669",
    icon: <Zap size={28} />,
    keyPoints: [
      "氧气运输：血红蛋白辅基，携带全身 98% 氧气",
      "电子传递：细胞色素 c / 复合物 III/IV，驱动 ATP 合成",
      "药物代谢：CYP450 辅基，参与 75% 临床药物代谢",
      "基因调控：ALAS1 负反馈核心，维持通路动态平衡",
    ],
    molecule: "血红素 → ALAS1 负反馈",
    moleculeNote: "血红素充足时抑制 ALAS1，形成精密的自稳调节回路",
  },
  {
    id: "imbalance",
    title: "失衡机制",
    subtitle: "三重诱因 → ALAS1 上调 → HMBS 瓶颈 → ALA/PBG 积累",
    badge: "失衡",
    badgeColor: "#c0392b",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.17 0.05 25) 100%)",
    accentColor: "#c0392b",
    icon: <AlertTriangle size={28} />,
    keyPoints: [
      "ALA 神经毒性：竞争 GABA 受体 + 氧化应激 + 线粒体损伤",
      "SIADH 低钠血症：疼痛刺激 ADH + ALA 下丘脑直接毒性",
      "自主神经危象：心动过速（118 次/分）+ 高血压（158/96）",
      "协同效应：三重诱因叠加产生超加性 ALAS1 上调",
    ],
    molecule: "ALA × 8.5 倍 · PBG × 12 倍",
    moleculeNote: "本病例三重诱因叠加，ALA/PBG 积累至正常值 8–12 倍",
    quote: "神经毒性的本质：ALA 结构类似 GABA，竞争性拮抗抑制性神经传递。",
  },
  {
    id: "diagnosis",
    title: "诊断推理",
    subtitle: "从「排除外科病」到「捕捉代谢指纹」",
    badge: "诊断",
    badgeColor: "#2563eb",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.16 0.03 255) 100%)",
    accentColor: "#2563eb",
    icon: <Search size={28} />,
    keyPoints: [
      "第一步：急性期随机尿 PBG（避光）— 阳性即启动治疗",
      "第二步：尿 ALA 定量 + 24h 尿卟啉谱 — 分型依据",
      "第三步：HMBS 基因检测 — 确认 AIP，指导家系筛查",
      "鉴别：铅中毒（PBG 不升高）/ 其他急性卟啉病（基因分型）",
    ],
    molecule: "尿 PBG 阳性 → 急性肝性卟啉病",
    moleculeNote: "尿 PBG 灵敏度 >95%，是 AIP 急性发作的特异性生物标志物",
  },
  {
    id: "intervention",
    title: "分子干预策略",
    subtitle: "三靶点共同指向 ALAS1 轴",
    badge: "干预",
    badgeColor: "#c17d11",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.16 0.04 65) 100%)",
    accentColor: "#c17d11",
    icon: <Target size={28} />,
    keyPoints: [
      "葡萄糖（0h）：抑制 PGC-1α → 降低 ALAS1 转录，≥300 g/d",
      "Hemin（6h）：外源性血红素 → 激活 ALAS1 负反馈，3–4 mg/kg × 4d",
      "Givosiran（维持）：siRNA 沉默 ALAS1 mRNA，发作频率 ↓74%",
      "时间轴：0h 停药+补糖 → 2h 评估 → 6h Hemin → 24h 复查 PBG",
    ],
    molecule: "Givosiran → ALAS1 mRNA 降解",
    moleculeNote: "ENVISION 试验证实，Givosiran 可将年发作次数从 12 次降至 3 次",
    quote: "从葡萄糖到 siRNA，三种干预策略均指向同一分子靶点：ALAS1。",
  },
  {
    id: "frontier",
    title: "科学前沿",
    subtitle: "2024–2025 最新进展",
    badge: "科学前沿",
    badgeColor: "#7c3aed",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.16 0.04 290) 100%)",
    accentColor: "#7c3aed",
    icon: <Telescope size={28} />,
    keyPoints: [
      "NfL 生物标志物：急性期升高 68 倍，慢性神经损伤早期预警（2024）",
      "mRNA 替代疗法：肝靶向 HMBS mRNA，从源头补偿酶缺陷（Gut 2025）",
      "寡基因遗传修饰：CYP2D6/PEPT2 变异解释低外显率（10–50%）差异",
      "HCC 风险：AIP 患者肝细胞癌风险升高 70 倍，需每 6 个月筛查",
    ],
    molecule: "HMBS mRNA → 酶替代",
    moleculeNote: "mRNA 疗法绕过基因编辑，直接补充功能性 HMBS 蛋白，是下一代精准治疗方向",
  },
  {
    id: "references",
    title: "核心文献",
    subtitle: "10 篇高质量参考文献",
    badge: "参考文献",
    badgeColor: "oklch(0.28 0.08 255)",
    bgGradient: "linear-gradient(135deg, oklch(0.12 0.015 255) 0%, oklch(0.14 0.02 255) 100%)",
    accentColor: "oklch(0.55 0.12 255)",
    icon: <BookOpen size={28} />,
    keyPoints: [
      "Balwani M et al. GeneReviews 2024 — AIP 综述（最新版）",
      "Balwani M et al. NEJM 2020 — ENVISION 试验（Givosiran）",
      "Sardh E et al. Gut 2025 — 肝靶向 mRNA 替代疗法",
      "Stein P et al. Lancet 2021 — AIP 长期并发症与 HCC 风险",
    ],
    molecule: "循证医学 + 分子机制",
    moleculeNote: "文献涵盖基础机制、临床试验、前沿疗法和长期预后，支撑全部分析结论",
  },
];

interface PresentationModeProps {
  isOpen: boolean;
  onClose: () => void;
}

export function PresentationMode({ isOpen, onClose }: PresentationModeProps) {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [animating, setAnimating] = useState(false);

  const goTo = useCallback((idx: number, dir: "next" | "prev") => {
    if (animating) return;
    setDirection(dir);
    setAnimating(true);
    setTimeout(() => {
      setCurrentSlide(idx);
      setAnimating(false);
    }, 200);
  }, [animating]);

  const prev = useCallback(() => {
    if (currentSlide > 0) goTo(currentSlide - 1, "prev");
  }, [currentSlide, goTo]);

  const next = useCallback(() => {
    if (currentSlide < slides.length - 1) goTo(currentSlide + 1, "next");
  }, [currentSlide, goTo]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === "ArrowRight" || e.key === "ArrowDown" || e.key === " ") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowLeft" || e.key === "ArrowUp") {
        e.preventDefault();
        prev();
      } else if (e.key === "Escape") {
        onClose();
      }
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [isOpen, next, prev, onClose]);

  // 进入时重置到第一张
  useEffect(() => {
    if (isOpen) setCurrentSlide(0);
  }, [isOpen]);

  if (!isOpen) return null;

  const slide = slides[currentSlide];

  return (
    <div
      className="fixed inset-0 z-[100] flex flex-col"
      style={{ background: slide.bgGradient, transition: "background 0.5s ease" }}
    >
      {/* 顶部控制栏 */}
      <div
        className="flex items-center justify-between px-6 py-3 flex-shrink-0"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.08)" }}
      >
        {/* AIP 标识 */}
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded flex items-center justify-center text-white text-xs font-bold"
            style={{ background: slide.accentColor, fontFamily: "'JetBrains Mono', monospace" }}
          >
            AIP
          </div>
          <div>
            <p className="text-xs font-medium text-white/60 uppercase tracking-wider">分子医学病例分析</p>
            <p className="text-xs text-white/40" style={{ fontFamily: "'JetBrains Mono', monospace" }}>
              急性间歇性卟啉病
            </p>
          </div>
        </div>

        {/* 幻灯片计数 */}
        <div className="flex items-center gap-3">
          <span
            className="text-sm font-mono"
            style={{ color: "rgba(255,255,255,0.5)", fontFamily: "'JetBrains Mono', monospace" }}
          >
            {currentSlide + 1} / {slides.length}
          </span>
          <button
            onClick={onClose}
            className="flex items-center justify-center w-8 h-8 rounded-full transition-all"
            style={{ background: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.7)" }}
          >
            <X size={16} />
          </button>
        </div>
      </div>

      {/* 主内容区 */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-8 overflow-hidden">
        <div
          className="w-full max-w-3xl"
          style={{
            opacity: animating ? 0 : 1,
            transform: animating
              ? `translateX(${direction === "next" ? "30px" : "-30px"})`
              : "translateX(0)",
            transition: "opacity 0.2s ease, transform 0.2s ease",
          }}
        >
          {/* 章节图标 + 徽章 */}
          <div className="flex items-center gap-3 mb-6">
            <div
              className="w-14 h-14 rounded-2xl flex items-center justify-center text-white flex-shrink-0"
              style={{ background: `${slide.accentColor}30`, border: `1.5px solid ${slide.accentColor}50` }}
            >
              <span style={{ color: slide.accentColor }}>{slide.icon}</span>
            </div>
            <div>
              <span
                className="inline-block text-xs px-2.5 py-1 rounded-full font-semibold mb-1"
                style={{ background: `${slide.badgeColor}25`, color: slide.badgeColor, border: `1px solid ${slide.badgeColor}40` }}
              >
                {slide.badge}
              </span>
              <h1
                className="text-2xl md:text-3xl font-bold text-white leading-tight"
                style={{ fontFamily: "'Noto Serif SC', serif" }}
              >
                {slide.title}
              </h1>
            </div>
          </div>

          {/* 副标题 */}
          <p className="text-base md:text-lg text-white/60 mb-8 leading-relaxed">
            {slide.subtitle}
          </p>

          {/* 要点列表 */}
          <div className="space-y-3 mb-8">
            {slide.keyPoints.map((point, idx) => (
              <div
                key={idx}
                className="flex items-start gap-3 p-4 rounded-xl"
                style={{
                  background: "rgba(255,255,255,0.05)",
                  border: "1px solid rgba(255,255,255,0.08)",
                  animationDelay: `${idx * 80}ms`,
                }}
              >
                <div
                  className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center text-xs font-bold mt-0.5"
                  style={{ background: `${slide.accentColor}30`, color: slide.accentColor }}
                >
                  {idx + 1}
                </div>
                <p className="text-sm md:text-base text-white/85 leading-relaxed">{point}</p>
              </div>
            ))}
          </div>

          {/* 核心分子机制 */}
          {slide.molecule && (
            <div
              className="p-4 rounded-xl mb-4"
              style={{
                background: `${slide.accentColor}12`,
                border: `1px solid ${slide.accentColor}30`,
              }}
            >
              <p
                className="text-sm font-bold mb-1"
                style={{ color: slide.accentColor, fontFamily: "'JetBrains Mono', monospace" }}
              >
                {slide.molecule}
              </p>
              <p className="text-xs text-white/55 leading-relaxed">{slide.moleculeNote}</p>
            </div>
          )}

          {/* 引用 */}
          {slide.quote && (
            <div
              className="p-4 rounded-xl"
              style={{
                background: "rgba(255,255,255,0.04)",
                borderLeft: `3px solid ${slide.accentColor}`,
              }}
            >
              <p className="text-sm italic text-white/60 leading-relaxed">"{slide.quote}"</p>
            </div>
          )}
        </div>
      </div>

      {/* 底部导航 */}
      <div
        className="flex items-center justify-between px-6 py-4 flex-shrink-0"
        style={{ borderTop: "1px solid rgba(255,255,255,0.08)" }}
      >
        {/* 上一页 */}
        <button
          onClick={prev}
          disabled={currentSlide === 0}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
          style={{
            background: currentSlide === 0 ? "transparent" : "rgba(255,255,255,0.08)",
            color: currentSlide === 0 ? "rgba(255,255,255,0.2)" : "rgba(255,255,255,0.7)",
            border: "1px solid rgba(255,255,255,0.1)",
            cursor: currentSlide === 0 ? "not-allowed" : "pointer",
          }}
        >
          <ChevronLeft size={16} />
          <span className="hidden sm:inline">上一张</span>
        </button>

        {/* 进度点 */}
        <div className="flex items-center gap-1.5">
          {slides.map((s, idx) => (
            <button
              key={s.id}
              onClick={() => goTo(idx, idx > currentSlide ? "next" : "prev")}
              className="rounded-full transition-all duration-300"
              style={{
                width: idx === currentSlide ? 20 : 6,
                height: 6,
                background: idx === currentSlide ? slide.accentColor : "rgba(255,255,255,0.25)",
              }}
            />
          ))}
        </div>

        {/* 下一页 */}
        <button
          onClick={next}
          disabled={currentSlide === slides.length - 1}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm transition-all"
          style={{
            background: currentSlide === slides.length - 1 ? "transparent" : slide.accentColor,
            color: currentSlide === slides.length - 1 ? "rgba(255,255,255,0.2)" : "white",
            border: "1px solid rgba(255,255,255,0.1)",
            cursor: currentSlide === slides.length - 1 ? "not-allowed" : "pointer",
          }}
        >
          <span className="hidden sm:inline">下一张</span>
          <ChevronRight size={16} />
        </button>
      </div>

      {/* 键盘提示（桌面端） */}
      <div
        className="hidden md:flex items-center gap-4 justify-center pb-3 text-xs"
        style={{ color: "rgba(255,255,255,0.25)" }}
      >
        <span>← → 方向键翻页</span>
        <span>·</span>
        <span>Space 下一张</span>
        <span>·</span>
        <span>ESC 退出</span>
      </div>
    </div>
  );
}

// 演示模式触发按钮
export function PresentationButton() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button
        onClick={() => setIsOpen(true)}
        className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200"
        style={{
          background: "rgba(30,58,95,0.08)",
          border: "1px solid rgba(30,58,95,0.2)",
          color: "oklch(0.28 0.08 255)",
        }}
        title="进入全屏演示模式（适合课堂投影）"
      >
        <Maximize2 size={14} />
        <span className="hidden sm:inline">演示模式</span>
      </button>
      <PresentationMode isOpen={isOpen} onClose={() => setIsOpen(false)} />
    </>
  );
}
