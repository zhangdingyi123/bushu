/*
 * TriggerSimulator — AIP 诱因模拟器
 * 设计哲学：精准医学 × 极简主义科学可视化
 * 勾选诱因 → 动态计算 ALAS1 上调倍数 + AIP 发作风险等级
 * 与通路对比动画联动（通过 props 回调）
 */
import { useState, useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle2, Zap, Info, TrendingUp, Activity } from "lucide-react";

interface Trigger {
  id: string;
  label: string;
  sublabel: string;
  mechanism: string;
  alas1Fold: number;       // 单独作用时 ALAS1 上调倍数
  alaAccumFold: number;    // ALA 积累倍数贡献
  synergy: string[];       // 与哪些诱因有协同效应
  color: string;
  icon: string;
}

const triggers: Trigger[] = [
  {
    id: "lowcarb",
    label: "低碳水化合物饮食",
    sublabel: "< 130 g/d 碳水化合物，持续 ≥ 1 个月",
    mechanism: "激活 PGC-1α → 上调 ALAS1 转录；同时降低葡萄糖效应对 ALAS1 的抑制",
    alas1Fold: 1.8,
    alaAccumFold: 2.5,
    synergy: ["hormone", "drug"],
    color: "#c17d11",
    icon: "🥗",
  },
  {
    id: "hormone",
    label: "月经前期（黄体期）",
    sublabel: "孕激素峰值期，月经前 7–10 天",
    mechanism: "孕激素诱导肝脏 CYP2C9/CYP3A4 → 血红素消耗增加 → ALAS1 解除负反馈抑制",
    alas1Fold: 1.5,
    alaAccumFold: 2.0,
    synergy: ["lowcarb", "drug"],
    color: "#7c3aed",
    icon: "🌙",
  },
  {
    id: "drug",
    label: "致卟啉原性药物",
    sublabel: "镇静药 / 磺胺类 / 某些抗生素",
    mechanism: "强效诱导 CYP450 → 大量消耗血红素 → ALAS1 负反馈完全解除",
    alas1Fold: 2.0,
    alaAccumFold: 3.0,
    synergy: ["lowcarb", "hormone"],
    color: "#c0392b",
    icon: "💊",
  },
  {
    id: "stress",
    label: "感染 / 手术应激",
    sublabel: "急性感染、外科手术、严重创伤",
    mechanism: "应激激活 HPA 轴 → 皮质醇升高 → 诱导 CYP450 + 抑制葡萄糖效应",
    alas1Fold: 1.4,
    alaAccumFold: 1.8,
    synergy: ["drug"],
    color: "#e67e22",
    icon: "🦠",
  },
  {
    id: "fasting",
    label: "禁食 / 热量限制",
    sublabel: "术前禁食、减肥节食、厌食症",
    mechanism: "禁食激活 PGC-1α（与低碳饮食机制相同但更强烈）→ ALAS1 转录显著上调",
    alas1Fold: 2.2,
    alaAccumFold: 3.5,
    synergy: ["lowcarb", "hormone"],
    color: "#059669",
    icon: "⚡",
  },
  {
    id: "alcohol",
    label: "大量饮酒",
    sublabel: "急性酒精摄入或慢性酗酒",
    mechanism: "乙醇诱导 CYP2E1 → 血红素消耗；同时抑制 HMBS 酶活性",
    alas1Fold: 1.3,
    alaAccumFold: 1.6,
    synergy: ["drug"],
    color: "#2563eb",
    icon: "🍺",
  },
];

// 计算协同效应乘数
function calcSynergyMultiplier(selected: string[]): number {
  if (selected.length <= 1) return 1.0;
  let multiplier = 1.0;
  // 低碳 + 月经 + 药物三重叠加（本病例）
  if (selected.includes("lowcarb") && selected.includes("hormone") && selected.includes("drug")) {
    multiplier *= 1.6;
  } else if (selected.includes("lowcarb") && selected.includes("hormone")) {
    multiplier *= 1.25;
  } else if (selected.includes("lowcarb") && selected.includes("drug")) {
    multiplier *= 1.35;
  } else if (selected.includes("hormone") && selected.includes("drug")) {
    multiplier *= 1.3;
  }
  if (selected.includes("fasting") && selected.includes("lowcarb")) {
    multiplier *= 1.2;
  }
  return multiplier;
}

function getRiskLevel(alas1Fold: number): {
  label: string; color: string; bg: string; border: string; description: string;
} {
  if (alas1Fold < 1.2) return {
    label: "基线风险", color: "#27ae60", bg: "rgba(39,174,96,0.08)", border: "rgba(39,174,96,0.25)",
    description: "无明显诱因，ALAS1 受血红素正常负反馈抑制，ALA/PBG 维持正常水平。",
  };
  if (alas1Fold < 1.8) return {
    label: "低风险", color: "#2563eb", bg: "rgba(37,99,235,0.08)", border: "rgba(37,99,235,0.25)",
    description: "单一轻度诱因，ALAS1 轻度上调。HMBS 储备尚足，不足以触发急性发作。",
  };
  if (alas1Fold < 2.5) return {
    label: "中等风险", color: "#c17d11", bg: "rgba(193,125,17,0.08)", border: "rgba(193,125,17,0.25)",
    description: "诱因明显，ALAS1 中度上调。若 HMBS 储备不足（杂合变异携带者），可能触发亚急性发作。",
  };
  if (alas1Fold < 3.5) return {
    label: "高风险", color: "#e67e22", bg: "rgba(230,126,34,0.08)", border: "rgba(230,126,34,0.25)",
    description: "多重诱因叠加，ALAS1 显著上调。HMBS 瓶颈显现，ALA/PBG 积累，神经毒性风险升高。",
  };
  return {
    label: "急性发作风险", color: "#c0392b", bg: "rgba(192,57,43,0.08)", border: "rgba(192,57,43,0.3)",
    description: "三重诱因叠加（本病例情景），ALAS1 极度上调，HMBS 瓶颈完全失代偿，ALA/PBG 大量积累，急性神经内脏发作高度可能。",
  };
}

// 动画数值 hook
function useAnimatedValue(target: number, duration = 500) {
  const [value, setValue] = useState(target);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    if (Math.abs(from - to) < 0.01) return;
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startRef.current = null;
    const animate = (ts: number) => {
      if (!startRef.current) startRef.current = ts;
      const elapsed = ts - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from + (to - from) * eased);
      if (progress < 1) rafRef.current = requestAnimationFrame(animate);
      else fromRef.current = to;
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return value;
}

export default function TriggerSimulator() {
  const [selected, setSelected] = useState<string[]>(["lowcarb", "hormone", "drug"]);

  const toggle = (id: string) => {
    setSelected((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  // 计算综合 ALAS1 上调倍数
  const baseAlas1 = selected.length === 0
    ? 1.0
    : selected.reduce((acc, id) => {
        const t = triggers.find((t) => t.id === id)!;
        return acc + (t.alas1Fold - 1);
      }, 1.0);
  const synergyMult = calcSynergyMultiplier(selected);
  const totalAlas1 = baseAlas1 * synergyMult;

  // 计算 ALA 积累倍数
  const baseAla = selected.length === 0
    ? 1.0
    : selected.reduce((acc, id) => {
        const t = triggers.find((t) => t.id === id)!;
        return acc + (t.alaAccumFold - 1);
      }, 1.0);
  const totalAla = Math.min(baseAla * synergyMult, 12);
  const totalPbg = Math.min(totalAla * 1.35, 15);

  const risk = getRiskLevel(totalAlas1);

  const animAlas1 = useAnimatedValue(totalAlas1);
  const animAla = useAnimatedValue(totalAla);
  const animPbg = useAnimatedValue(totalPbg);

  const isCaseScenario = selected.includes("lowcarb") && selected.includes("hormone") && selected.includes("drug") && selected.length === 3;

  return (
    <div
      className="medical-card overflow-hidden mt-5 animate-fade-in-up"
      style={{
        border: `1.5px solid ${risk.border}`,
        transition: "border-color 0.4s ease",
      }}
    >
      {/* 标题 */}
      <div
        className="px-4 py-3 border-b border-border flex items-center justify-between"
        style={{
          background: `linear-gradient(135deg, ${risk.bg}, transparent)`,
          transition: "background 0.4s ease",
        }}
      >
        <div className="flex items-center gap-2">
          <Zap size={15} style={{ color: risk.color }} />
          <h4 className="text-sm font-semibold" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            AIP 诱因模拟器
          </h4>
        </div>
        <button
          onClick={() => setSelected(["lowcarb", "hormone", "drug"])}
          className="text-xs px-2 py-1 rounded transition-all"
          style={{
            background: "rgba(192,57,43,0.08)",
            color: "#c0392b",
            border: "1px solid rgba(192,57,43,0.2)",
            fontSize: 10,
          }}
        >
          重置为本病例
        </button>
      </div>

      <div className="p-4">
        {/* 诱因勾选区 */}
        <p className="text-xs text-muted-foreground mb-3">勾选诱因，实时观察 ALAS1 上调与发作风险变化：</p>
        <div className="grid grid-cols-1 gap-2 mb-4">
          {triggers.map((trigger) => {
            const isSelected = selected.includes(trigger.id);
            return (
              <button
                key={trigger.id}
                onClick={() => toggle(trigger.id)}
                className="flex items-start gap-3 p-3 rounded-lg text-left transition-all duration-200"
                style={{
                  background: isSelected ? `${trigger.color}10` : "var(--muted)",
                  border: `1.5px solid ${isSelected ? trigger.color + "50" : "transparent"}`,
                  transform: isSelected ? "translateX(2px)" : "translateX(0)",
                }}
              >
                {/* 勾选框 */}
                <div
                  className="flex-shrink-0 mt-0.5 w-4 h-4 rounded flex items-center justify-center transition-all duration-200"
                  style={{
                    background: isSelected ? trigger.color : "var(--border)",
                    border: `1.5px solid ${isSelected ? trigger.color : "var(--border)"}`,
                  }}
                >
                  {isSelected && (
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>

                {/* 内容 */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="text-sm">{trigger.icon}</span>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: isSelected ? trigger.color : "var(--foreground)" }}
                    >
                      {trigger.label}
                    </span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded font-mono"
                      style={{
                        background: isSelected ? `${trigger.color}15` : "var(--border)",
                        color: isSelected ? trigger.color : "var(--muted-foreground)",
                        fontSize: 9,
                      }}
                    >
                      ALAS1 ×{trigger.alas1Fold.toFixed(1)}
                    </span>
                  </div>
                  <p className="text-xs text-muted-foreground mt-0.5 leading-snug">{trigger.sublabel}</p>
                  {isSelected && (
                    <p
                      className="text-xs mt-1 leading-snug"
                      style={{ color: trigger.color, opacity: 0.85 }}
                    >
                      {trigger.mechanism}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        {/* 实时计算结果 */}
        <div
          className="rounded-xl p-4"
          style={{
            background: risk.bg,
            border: `1.5px solid ${risk.border}`,
            transition: "all 0.4s ease",
          }}
        >
          {/* 风险等级 */}
          <div className="flex items-center gap-2 mb-3">
            {totalAlas1 >= 3.5
              ? <AlertTriangle size={16} color={risk.color} />
              : <Activity size={16} color={risk.color} />
            }
            <span
              className="text-sm font-bold"
              style={{ color: risk.color, fontFamily: "'Noto Serif SC', serif" }}
            >
              {risk.label}
            </span>
            {isCaseScenario && (
              <span
                className="text-xs px-2 py-0.5 rounded-full font-medium"
                style={{ background: "#c0392b", color: "white", fontSize: 9 }}
              >
                ← 本病例情景
              </span>
            )}
          </div>

          {/* 三项数值 */}
          <div className="grid grid-cols-3 gap-3 mb-3">
            {[
              { label: "ALAS1 上调", value: animAlas1, unit: "×", decimals: 2, color: risk.color, max: 6 },
              { label: "ALA 积累", value: animAla, unit: "×正常", decimals: 1, color: "#e67e22", max: 12 },
              { label: "PBG 积累", value: animPbg, unit: "×正常", decimals: 1, color: "#c0392b", max: 15 },
            ].map((item) => (
              <div key={item.label} className="text-center">
                <div
                  className="text-xl font-bold"
                  style={{ fontFamily: "'JetBrains Mono', monospace", color: item.color }}
                >
                  {item.value.toFixed(item.decimals)}
                </div>
                <div className="text-xs text-muted-foreground">{item.unit}</div>
                <div className="text-xs font-medium mt-0.5" style={{ color: item.color, fontSize: 10 }}>
                  {item.label}
                </div>
                {/* 进度条 */}
                <div className="mt-1 h-1 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.08)" }}>
                  <div
                    className="h-full rounded-full"
                    style={{
                      width: `${Math.min((item.value / item.max) * 100, 100)}%`,
                      background: item.color,
                      transition: "width 0.5s cubic-bezier(0.4,0,0.2,1)",
                    }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* 协同效应提示 */}
          {synergyMult > 1.0 && (
            <div
              className="flex items-start gap-1.5 text-xs mb-2 p-2 rounded-lg"
              style={{ background: `${risk.color}10`, color: risk.color }}
            >
              <TrendingUp size={11} className="flex-shrink-0 mt-0.5" />
              <span>
                <strong>协同效应 ×{synergyMult.toFixed(2)}：</strong>
                多重诱因叠加产生超加性效应，实际 ALAS1 上调幅度高于各诱因简单相加。
              </span>
            </div>
          )}

          {/* 风险描述 */}
          <p className="text-xs leading-relaxed" style={{ color: "var(--foreground)", opacity: 0.85 }}>
            {risk.description}
          </p>

          {/* HMBS 瓶颈提示 */}
          {totalAlas1 >= 2.5 && (
            <div
              className="mt-2 flex items-start gap-1.5 text-xs p-2 rounded-lg"
              style={{ background: "rgba(192,57,43,0.08)", borderLeft: "2px solid #c0392b" }}
            >
              <Info size={11} className="flex-shrink-0 mt-0.5 text-red-600" />
              <span className="text-muted-foreground">
                <strong style={{ color: "#c0392b" }}>HMBS 瓶颈激活：</strong>
                ALAS1 上调超过 HMBS 酶活性储备（杂合变异者仅剩 ~50%），ALA/PBG 在步骤 3 上游大量积累，神经毒性通路启动。
              </span>
            </div>
          )}
        </div>

        {/* 底部提示 */}
        <p className="text-xs text-muted-foreground mt-3 text-center">
          * 数值为基于文献的半定量估算，用于教学演示，非精确临床预测值
        </p>
      </div>
    </div>
  );
}
