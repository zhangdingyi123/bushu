/*
 * CaseIntro — 病例摘要
 * 移动端优化：2列生命体征卡片、诱因/实验室单列折叠、诊断结论全宽
 */
import { useState } from "react";
import { patientData } from "@/lib/aipData";
import { Heart, Activity, Droplets, Shield, ChevronDown, ChevronUp, AlertCircle, CheckCircle2 } from "lucide-react";
import TriggerSimulator from "@/components/TriggerSimulator";

const iconMap: Record<string, React.ReactNode> = {
  heart: <Heart size={15} />,
  activity: <Activity size={15} />,
  droplets: <Droplets size={15} />,
  shield: <Shield size={15} />,
};

const statusColors = {
  normal: { bg: "rgba(39,174,96,0.1)", border: "rgba(39,174,96,0.3)", text: "#27ae60", label: "正常" },
  abnormal: { bg: "rgba(193,125,17,0.1)", border: "rgba(193,125,17,0.3)", text: "#c17d11", label: "异常" },
  critical: { bg: "rgba(192,57,43,0.1)", border: "rgba(192,57,43,0.3)", text: "#c0392b", label: "危急" },
};

export default function CaseIntro() {
  const [expandedTrigger, setExpandedTrigger] = useState<number | null>(null);
  const [expandedLab, setExpandedLab] = useState<number | null>(null);

  return (
    <section id="case-intro" className="mb-12">
      {/* 标题 */}
      <div className="mb-6 animate-fade-in-up">
        <div className="flex items-center gap-2 mb-3 flex-wrap">
          <span className="badge-primary">病例摘要</span>
          <span className="badge-danger">急性神经内脏发作</span>
        </div>
        <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
          临床切入点
        </h2>
        <p className="text-muted-foreground text-sm">
          {patientData.age} 岁女性 · {patientData.chiefComplaint}
        </p>
      </div>

      {/* 临床迷惑点 */}
      <div className="clinical-quote mb-6 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
        <p className="text-xs font-semibold mb-1" style={{ color: "#c17d11" }}>临床迷惑点</p>
        <p className="text-sm text-foreground leading-relaxed">
          疼痛强烈而体征轻，常规影像学阴性，同时伴自主神经兴奋、低钠血症和尿色改变。
          病例分析的核心并非「腹痛归因」，而是解释为什么
          <strong>肝脏血红素合成通路的动态失衡</strong>会转化为这一系列症状。
        </p>
      </div>

      {/* 生命体征卡片 — 移动端 2×2，桌面端 4列 */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-6 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
        {patientData.vitals.map((vital, idx) => {
          const colors = statusColors[vital.status as keyof typeof statusColors];
          return (
            <div
              key={idx}
              className="medical-card p-3 md:p-4"
              style={{ borderColor: colors.border, background: colors.bg }}
            >
              <div className="flex items-center justify-between mb-2">
                <span style={{ color: colors.text }}>{iconMap[vital.icon]}</span>
                <span
                  className="text-xs px-1.5 py-0.5 rounded"
                  style={{
                    background: colors.border,
                    color: colors.text,
                    fontFamily: "'JetBrains Mono', monospace",
                    fontSize: 10,
                  }}
                >
                  {colors.label}
                </span>
              </div>
              <p className="text-xs text-muted-foreground mb-1 leading-tight">{vital.label}</p>
              <p
                className="font-bold text-sm"
                style={{ color: colors.text, fontFamily: "'JetBrains Mono', monospace" }}
              >
                {vital.value}
              </p>
            </div>
          );
        })}
      </div>

      {/* 诱因 + 实验室：移动端单列堆叠，桌面端双列 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* 诱因分析 */}
        <div className="animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          <h3
            className="text-sm md:text-base font-semibold mb-3 flex items-center gap-2"
            style={{ fontFamily: "'Noto Serif SC', serif" }}
          >
            <AlertCircle size={15} style={{ color: "#c0392b" }} />
            诱因分析
          </h3>
          <div className="space-y-2">
            {patientData.triggers.map((trigger, idx) => (
              <div key={idx} className="medical-card overflow-hidden">
                <button
                  className="w-full p-3 flex items-center justify-between text-left"
                  onClick={() => setExpandedTrigger(expandedTrigger === idx ? null : idx)}
                >
                  <div className="flex items-center gap-2 flex-wrap">
                    <span
                      className="text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                      style={{
                        background: trigger.severity === "high" ? "rgba(192,57,43,0.1)" : "rgba(193,125,17,0.1)",
                        color: trigger.severity === "high" ? "#c0392b" : "#c17d11",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 10,
                      }}
                    >
                      {trigger.type}
                    </span>
                    <span className="text-sm font-medium">{trigger.label}</span>
                  </div>
                  {expandedTrigger === idx ? <ChevronUp size={14} className="flex-shrink-0" /> : <ChevronDown size={14} className="flex-shrink-0" />}
                </button>
                {expandedTrigger === idx && (
                  <div className="px-3 pb-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">
                      <span className="font-medium text-foreground">分子机制：</span>
                      {trigger.mechanism}
                    </p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 代谢指纹 */}
        <div className="animate-fade-in-up" style={{ animationDelay: "250ms" }}>
          <h3
            className="text-sm md:text-base font-semibold mb-3 flex items-center gap-2"
            style={{ fontFamily: "'Noto Serif SC', serif" }}
          >
            <CheckCircle2 size={15} style={{ color: "oklch(0.28 0.08 255)" }} />
            代谢指纹
          </h3>
          <div className="space-y-2">
            {patientData.labResults.map((lab, idx) => (
              <div key={idx} className="medical-card overflow-hidden">
                <button
                  className="w-full p-3 flex items-center justify-between text-left"
                  onClick={() => setExpandedLab(expandedLab === idx ? null : idx)}
                >
                  <div className="flex items-center gap-2 flex-wrap min-w-0">
                    {lab.critical && (
                      <div className="w-1.5 h-1.5 rounded-full bg-red-500 flex-shrink-0" />
                    )}
                    <span className="text-sm font-medium font-mono truncate">{lab.test}</span>
                    <span
                      className="text-xs px-1.5 py-0.5 rounded flex-shrink-0"
                      style={{
                        background: lab.critical ? "rgba(192,57,43,0.1)" : "rgba(30,58,95,0.1)",
                        color: lab.critical ? "#c0392b" : "oklch(0.28 0.08 255)",
                        fontFamily: "'JetBrains Mono', monospace",
                        fontSize: 10,
                      }}
                    >
                      {lab.result}
                    </span>
                  </div>
                  {expandedLab === idx ? <ChevronUp size={14} className="flex-shrink-0" /> : <ChevronDown size={14} className="flex-shrink-0" />}
                </button>
                {expandedLab === idx && (
                  <div className="px-3 pb-3 border-t border-border">
                    <p className="text-xs text-muted-foreground mt-2 leading-relaxed">{lab.interpretation}</p>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 诱因模拟器 */}
      <TriggerSimulator />

      {/* 最终诊断 */}
      <div
        className="mt-5 p-4 rounded-lg border animate-fade-in-up"
        style={{
          animationDelay: "300ms",
          background: "rgba(30,58,95,0.04)",
          borderColor: "rgba(30,58,95,0.2)",
        }}
      >
        <p className="text-xs text-muted-foreground mb-1">最终诊断</p>
        <p
          className="font-bold text-sm md:text-base"
          style={{ color: "oklch(0.28 0.08 255)", fontFamily: "'Noto Serif SC', serif" }}
        >
          {patientData.diagnosis}
        </p>
      </div>
    </section>
  );
}
