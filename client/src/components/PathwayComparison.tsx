/*
 * PathwayComparison — 通路状态对比动画
 * 切换开关：正常状态 / AIP 发作状态
 * 动态变化：ALAS1 上调幅度、ALA/PBG 积累量、HMBS 瓶颈高亮、颜色变化
 * 设计：SVG 流量可视化 + 数值动画 + 颜色渐变
 */
import { useState, useEffect, useRef } from "react";
import { AlertTriangle, CheckCircle2, Zap } from "lucide-react";

interface StepState {
  id: string;
  label: string;
  shortLabel: string;
  normalFlow: number;   // 0-100 相对流量
  aipFlow: number;
  isBottleneck?: boolean;
  isRateLimit?: boolean;
  accumulates?: boolean; // AIP 时是否积累
  normalColor: string;
  aipColor: string;
}

const steps: StepState[] = [
  { id: "alas1", label: "ALAS1", shortLabel: "ALAS1", normalFlow: 40, aipFlow: 100, isRateLimit: true, normalColor: "#2563eb", aipColor: "#c0392b" },
  { id: "alad", label: "ALAD", shortLabel: "ALAD", normalFlow: 60, aipFlow: 95, accumulates: true, normalColor: "#3b82f6", aipColor: "#e67e22" },
  { id: "hmbs", label: "HMBS", shortLabel: "HMBS", normalFlow: 60, aipFlow: 30, isBottleneck: true, normalColor: "#60a5fa", aipColor: "#c0392b" },
  { id: "uros", label: "UROS", shortLabel: "UROS", normalFlow: 55, aipFlow: 22, normalColor: "#93c5fd", aipColor: "#e74c3c" },
  { id: "urod", label: "UROD", shortLabel: "UROD", normalFlow: 55, aipFlow: 20, normalColor: "#a5b4fc", aipColor: "#e74c3c" },
  { id: "cpox", label: "CPOX", shortLabel: "CPOX", normalFlow: 50, aipFlow: 18, normalColor: "#818cf8", aipColor: "#e74c3c" },
  { id: "ppox", label: "PPOX", shortLabel: "PPOX", normalFlow: 50, aipFlow: 18, normalColor: "#6366f1", aipColor: "#e74c3c" },
  { id: "fech", label: "FECH→血红素", shortLabel: "血红素", normalFlow: 50, aipFlow: 15, normalColor: "#4f46e5", aipColor: "#7f8c8d" },
];

// 积累的代谢物（AIP 时）
const accumulators = [
  { id: "ala", label: "ALA", normalLevel: 1, aipLevel: 8.5, color: "#e67e22", unit: "×正常" },
  { id: "pbg", label: "PBG", normalLevel: 1, aipLevel: 12, color: "#c0392b", unit: "×正常" },
];

// 动画数值 hook
function useAnimatedValue(target: number, duration = 600) {
  const [value, setValue] = useState(target);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const fromRef = useRef(target);

  useEffect(() => {
    const from = fromRef.current;
    const to = target;
    if (from === to) return;

    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    startRef.current = null;

    const animate = (timestamp: number) => {
      if (!startRef.current) startRef.current = timestamp;
      const elapsed = timestamp - startRef.current;
      const progress = Math.min(elapsed / duration, 1);
      // ease-out-cubic
      const eased = 1 - Math.pow(1 - progress, 3);
      setValue(from + (to - from) * eased);
      if (progress < 1) {
        rafRef.current = requestAnimationFrame(animate);
      } else {
        fromRef.current = to;
      }
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => { if (rafRef.current) cancelAnimationFrame(rafRef.current); };
  }, [target, duration]);

  return value;
}

function AnimatedBar({ value, max, color, isBottleneck }: { value: number; max: number; color: string; isBottleneck?: boolean }) {
  const animValue = useAnimatedValue(value);
  const pct = (animValue / max) * 100;
  return (
    <div className="relative h-2 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.08)" }}>
      <div
        className="h-full rounded-full transition-all"
        style={{
          width: `${pct}%`,
          background: color,
          boxShadow: isBottleneck ? `0 0 6px ${color}80` : "none",
        }}
      />
    </div>
  );
}

function AnimatedNumber({ value, decimals = 1 }: { value: number; decimals?: number }) {
  const anim = useAnimatedValue(value);
  return <span>{anim.toFixed(decimals)}</span>;
}

export default function PathwayComparison() {
  const [isAIP, setIsAIP] = useState(false);

  return (
    <div
      className="medical-card overflow-hidden mt-5"
      style={{
        border: isAIP ? "1.5px solid rgba(192,57,43,0.3)" : "1.5px solid rgba(37,99,235,0.2)",
        transition: "border-color 0.5s ease",
      }}
    >
      {/* 标题 + 切换开关 */}
      <div
        className="px-4 py-3 flex items-center justify-between"
        style={{
          background: isAIP
            ? "linear-gradient(135deg, rgba(192,57,43,0.06), rgba(192,57,43,0.02))"
            : "linear-gradient(135deg, rgba(37,99,235,0.06), rgba(37,99,235,0.02))",
          transition: "background 0.5s ease",
        }}
      >
        <div className="flex items-center gap-2">
          {isAIP
            ? <AlertTriangle size={15} color="#c0392b" />
            : <CheckCircle2 size={15} color="#27ae60" />
          }
          <span
            className="text-sm font-semibold"
            style={{
              fontFamily: "'Noto Serif SC', serif",
              color: isAIP ? "#c0392b" : "#27ae60",
              transition: "color 0.4s ease",
            }}
          >
            {isAIP ? "AIP 急性发作状态" : "正常生理状态"}
          </span>
        </div>

        {/* 切换开关 */}
        <button
          onClick={() => setIsAIP(!isAIP)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-full text-xs font-medium transition-all duration-300"
          style={{
            background: isAIP ? "rgba(192,57,43,0.1)" : "rgba(37,99,235,0.1)",
            border: `1px solid ${isAIP ? "rgba(192,57,43,0.3)" : "rgba(37,99,235,0.3)"}`,
            color: isAIP ? "#c0392b" : "#2563eb",
          }}
        >
          <Zap size={12} />
          {isAIP ? "切换到正常状态" : "模拟 AIP 发作"}
        </button>
      </div>

      <div className="p-4">
        {/* 状态说明 */}
        <div
          className="text-xs p-2.5 rounded-lg mb-4 leading-relaxed"
          style={{
            background: isAIP ? "rgba(192,57,43,0.05)" : "rgba(37,99,235,0.04)",
            borderLeft: `3px solid ${isAIP ? "#c0392b" : "#2563eb"}`,
            color: "var(--muted-foreground)",
            transition: "all 0.4s ease",
          }}
        >
          {isAIP
            ? "诱因（低碳饮食 + 月经前期 + 致卟啉原性药物）激活 PGC-1α → ALAS1 上调至正常的 2.5×。HMBS 半量不足成为代谢瓶颈，ALA/PBG 在瓶颈上游大量积累，神经毒性显现。"
            : "血红素充足，通过负反馈抑制 ALAS1，通路各步骤流量均衡，ALA/PBG 维持在正常水平，无神经毒性。"}
        </div>

        {/* 通路流量可视化 */}
        <div className="space-y-2 mb-4">
          {steps.map((step) => {
            const flow = isAIP ? step.aipFlow : step.normalFlow;
            const color = isAIP ? step.aipColor : step.normalColor;
            const max = 100;

            return (
              <div key={step.id} className="flex items-center gap-2">
                <div
                  className="text-xs font-mono flex-shrink-0 text-right"
                  style={{
                    width: 52,
                    color: step.isBottleneck && isAIP ? "#c0392b" : "var(--muted-foreground)",
                    fontWeight: step.isBottleneck ? 700 : 400,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                  }}
                >
                  {step.shortLabel}
                </div>
                <div className="flex-1">
                  <AnimatedBar value={flow} max={max} color={color} isBottleneck={step.isBottleneck && isAIP} />
                </div>
                <div
                  className="text-xs flex-shrink-0 text-right"
                  style={{
                    width: 32,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                    color: step.isBottleneck && isAIP ? "#c0392b" : "var(--muted-foreground)",
                    fontWeight: step.isBottleneck ? 700 : 400,
                  }}
                >
                  <AnimatedNumber value={flow} decimals={0} />%
                </div>
                {step.isBottleneck && isAIP && (
                  <div className="flex-shrink-0">
                    <AlertTriangle size={11} color="#c0392b" />
                  </div>
                )}
              </div>
            );
          })}
        </div>

        {/* ALA/PBG 积累量 */}
        <div
          className="rounded-lg p-3"
          style={{
            background: isAIP ? "rgba(192,57,43,0.05)" : "rgba(39,174,96,0.04)",
            border: `1px solid ${isAIP ? "rgba(192,57,43,0.2)" : "rgba(39,174,96,0.2)"}`,
            transition: "all 0.5s ease",
          }}
        >
          <p className="text-xs font-semibold mb-2" style={{ color: isAIP ? "#c0392b" : "#27ae60" }}>
            {isAIP ? "⚠ 上游代谢物积累" : "✓ 代谢物正常水平"}
          </p>
          <div className="flex gap-4">
            {accumulators.map((acc) => {
              const level = isAIP ? acc.aipLevel : acc.normalLevel;
              return (
                <div key={acc.id} className="flex-1">
                  <div className="flex items-baseline gap-1 mb-1">
                    <span
                      className="text-lg font-bold"
                      style={{
                        fontFamily: "'JetBrains Mono', monospace",
                        color: isAIP ? acc.color : "#27ae60",
                        transition: "color 0.4s ease",
                      }}
                    >
                      <AnimatedNumber value={level} decimals={1} />
                    </span>
                    <span className="text-xs text-muted-foreground">{acc.unit}</span>
                  </div>
                  <div className="text-xs font-semibold" style={{ color: acc.color }}>{acc.label}</div>
                  <div className="mt-1 h-1.5 rounded-full overflow-hidden" style={{ background: "rgba(0,0,0,0.08)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min((level / 12) * 100, 100)}%`,
                        background: isAIP ? acc.color : "#27ae60",
                        transition: "width 0.6s cubic-bezier(0.4,0,0.2,1), background 0.4s ease",
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* 负反馈箭头说明 */}
        <div className="mt-3 flex items-center gap-2 text-xs text-muted-foreground">
          <div
            className="flex items-center gap-1 px-2 py-1 rounded"
            style={{ background: isAIP ? "rgba(192,57,43,0.06)" : "rgba(37,99,235,0.06)" }}
          >
            <span style={{ color: isAIP ? "#c0392b" : "#2563eb" }}>血红素</span>
            <span>→</span>
            <span>ALAS1 负反馈</span>
            <span style={{ color: isAIP ? "#c0392b" : "#27ae60", fontWeight: 600 }}>
              {isAIP ? "↓ 减弱（血红素↓）" : "✓ 正常抑制"}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
