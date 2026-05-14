/*
 * DiagnosisSection — 诊断 + 干预
 * 移动端优化：鉴别诊断表改为可折叠卡片列表，治疗靶点单列，ALAS1轴垂直排列
 */
import { differentialDiagnosis, treatmentTargets } from "@/lib/aipData";
import { useState } from "react";
import { CheckCircle2, FlaskConical, Syringe, Dna, ChevronDown, ChevronUp } from "lucide-react";
import DiagnosisMindMap from "@/components/DiagnosisMindMap";
import TreatmentTimeline from "@/components/TreatmentTimeline";
import DrugSafetyTable from "@/components/DrugSafetyTable";

const treatmentIcons: Record<string, React.ReactNode> = {
  glucose: <FlaskConical size={18} />,
  hemin: <Syringe size={18} />,
  givosiran: <Dna size={18} />,
};

export default function DiagnosisSection() {
  const [selectedTreatment, setSelectedTreatment] = useState<typeof treatmentTargets[0] | null>(null);
  const [expandedDiff, setExpandedDiff] = useState<number | null>(null);

  return (
    <>
      {/* ── 诊断部分 ── */}
      <section id="diagnosis" className="mb-12">
        <div className="mb-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-primary">诊断</span>
          </div>
          <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            从「排除外科病」到「捕捉代谢指纹」
          </h2>
        </div>

        {/* 诊断思维导图 */}
        <DiagnosisMindMap />

        {/* 诊断流程 */}
        <div className="medical-card p-4 md:p-5 mb-5 animate-fade-in-up mt-5" style={{ animationDelay: "100ms" }}>
          <h4 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            疑似 AIP 急性发作诊断流程
          </h4>
          <div className="space-y-3">
            {[
              {
                step: "1",
                action: "急性期随机尿 PBG/肌酐",
                detail: "尿样避光保存，优先定量检测。急性神经内脏症状 + 尿 PBG 显著升高 → 支持急性肝性卟啉病发作",
                color: "#c0392b",
                critical: true,
              },
              {
                step: "2",
                action: "同时检测尿 ALA",
                detail: "ALA 与 PBG 共同构成代谢指纹。ALA 升高但 PBG 不升高需考虑铅中毒（ALAD 受抑制）",
                color: "#c17d11",
                critical: false,
              },
              {
                step: "3",
                action: "卟啉谱分型",
                detail: "尿、血、粪卟啉谱检测，区分 AIP（HMBS）、HCP（CPOX）、VP（PPOX）等不同类型",
                color: "oklch(0.28 0.08 255)",
                critical: false,
              },
              {
                step: "4",
                action: "基因检测与家系筛查",
                detail: "HMBS 基因检测确认分型。注意：仅凭基因变异不能诊断「正在发作的 AIP」，因为携带者外显率低",
                color: "#059669",
                critical: false,
              },
            ].map((item, idx) => (
              <div key={idx} className="flex items-start gap-3">
                <div
                  className="w-7 h-7 rounded-full flex items-center justify-center text-white text-xs font-bold flex-shrink-0 mt-0.5"
                  style={{ background: item.color }}
                >
                  {item.step}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1 flex-wrap">
                    <span className="text-sm font-semibold">{item.action}</span>
                    {item.critical && <span className="badge-danger" style={{ fontSize: 10 }}>首要步骤</span>}
                  </div>
                  <p className="text-xs text-muted-foreground leading-relaxed">{item.detail}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* 鉴别诊断 — 移动端折叠卡片，桌面端表格 */}
        <div className="medical-card overflow-hidden animate-fade-in-up" style={{ animationDelay: "150ms" }}>
          <div className="p-4 border-b border-border">
            <h4 className="text-sm font-semibold" style={{ fontFamily: "'Noto Serif SC', serif" }}>鉴别诊断</h4>
          </div>

          {/* 移动端：折叠卡片 */}
          <div className="md:hidden">
            {differentialDiagnosis.map((item, idx) => (
              <div key={idx} className="border-b border-border last:border-0">
                <button
                  className="w-full px-4 py-3 flex items-center justify-between text-left"
                  onClick={() => setExpandedDiff(expandedDiff === idx ? null : idx)}
                >
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-medium">{item.condition}</span>
                    <span className="badge-danger" style={{ fontSize: 10 }}>{item.keyDiff}</span>
                  </div>
                  {expandedDiff === idx ? <ChevronUp size={14} /> : <ChevronDown size={14} />}
                </button>
                {expandedDiff === idx && (
                  <div className="px-4 pb-4 space-y-2">
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-0.5">支持点</p>
                      <p className="text-xs text-foreground leading-relaxed">{item.supporting}</p>
                    </div>
                    <div>
                      <p className="text-xs font-semibold text-muted-foreground mb-0.5">与 AIP 的区分点</p>
                      <p className="text-xs text-foreground leading-relaxed">{item.against}</p>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* 桌面端：表格 */}
          <div className="hidden md:block overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr style={{ background: "rgba(30,58,95,0.04)" }}>
                  <th className="text-left p-3 font-semibold text-muted-foreground">鉴别对象</th>
                  <th className="text-left p-3 font-semibold text-muted-foreground">支持点</th>
                  <th className="text-left p-3 font-semibold text-muted-foreground">与 AIP 的区分点</th>
                  <th className="text-left p-3 font-semibold text-muted-foreground">关键鉴别</th>
                </tr>
              </thead>
              <tbody>
                {differentialDiagnosis.map((item, idx) => (
                  <tr
                    key={idx}
                    className="border-t border-border"
                    style={{ background: idx % 2 === 0 ? "transparent" : "rgba(30,58,95,0.01)" }}
                  >
                    <td className="p-3 font-medium">{item.condition}</td>
                    <td className="p-3 text-muted-foreground">{item.supporting}</td>
                    <td className="p-3 text-muted-foreground">{item.against}</td>
                    <td className="p-3"><span className="badge-danger">{item.keyDiff}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </section>

      {/* ── 干预部分 ── */}
      <section id="intervention" className="mb-12">
        <div className="mb-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-amber">干预</span>
          </div>
          <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            从代谢状态、终产物反馈到 RNAi 靶向沉默
          </h2>
          <p className="text-xs text-muted-foreground">三种治疗策略共同指向同一分子轴：ALAS1</p>
        </div>

        {/* 交互式治疗时间轴 */}
        <TreatmentTimeline />

        {/* 治疗靶点卡片 — 移动端单列 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {treatmentTargets.map((treatment) => (
            <button
              key={treatment.id}
              className="medical-card p-4 md:p-5 text-left transition-all duration-200"
              style={{
                borderColor: selectedTreatment?.id === treatment.id ? treatment.color : undefined,
                background: selectedTreatment?.id === treatment.id ? `${treatment.color}08` : undefined,
              }}
              onClick={() => setSelectedTreatment(selectedTreatment?.id === treatment.id ? null : treatment)}
            >
              <div className="flex items-center gap-3 mb-3">
                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                  style={{ background: treatment.color }}
                >
                  {treatmentIcons[treatment.id]}
                </div>
                <div className="min-w-0">
                  <p className="text-xs text-muted-foreground">{treatment.type}</p>
                  <h4
                    className="text-sm font-bold truncate"
                    style={{ fontFamily: "'JetBrains Mono', monospace", color: treatment.color }}
                  >
                    {treatment.name}
                  </h4>
                </div>
              </div>
              <div
                className="text-xs p-2 rounded mb-2"
                style={{ background: `${treatment.color}10`, color: treatment.color }}
              >
                <span className="font-medium">靶点：</span>{treatment.target}
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed">{treatment.indication}</p>
              <div className="mt-3 pt-3 border-t border-border">
                <span className="badge-primary" style={{ fontSize: 10 }}>{treatment.evidence}</span>
              </div>
            </button>
          ))}
        </div>

        {/* 选中治疗详情 */}
        {selectedTreatment && (
          <div
            className="medical-card p-4 md:p-5 mb-5 animate-fade-in-up"
            style={{
              borderColor: `${selectedTreatment.color}40`,
              background: `${selectedTreatment.color}04`,
            }}
          >
            <h4
              className="text-sm md:text-base font-bold mb-3"
              style={{ color: selectedTreatment.color, fontFamily: "'Noto Serif SC', serif" }}
            >
              {selectedTreatment.name} — 分子机制详解
            </h4>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">作用机制</p>
                <p className="text-sm text-foreground leading-relaxed">{selectedTreatment.mechanism}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-1">详细说明</p>
                <p className="text-xs text-muted-foreground leading-relaxed">{selectedTreatment.details}</p>
              </div>
            </div>
          </div>
        )}

        {/* ALAS1 轴示意图 — 移动端垂直排列 */}
        <div className="medical-card p-4 md:p-5 animate-fade-in-up" style={{ animationDelay: "200ms" }}>
          <h4 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            三种治疗策略共同靶向 ALAS1 轴
          </h4>

          {/* 移动端：2+1 布局 */}
          <div className="flex flex-col md:flex-row items-center justify-center gap-4 md:gap-6">
            {/* 三种疗法 */}
            <div className="flex flex-row md:flex-row items-center gap-3 md:gap-6 w-full md:w-auto justify-around md:justify-start">
              {[
                { icon: <FlaskConical size={18} />, color: "#059669", name: "葡萄糖", sub: "抑制 PGC-1α", effect: "↓ ALAS1 转录" },
                { icon: <Syringe size={18} />, color: "oklch(0.28 0.08 255)", name: "Hemin", sub: "补充终产物", effect: "↓ ALAS1 负反馈" },
                { icon: <Dna size={18} />, color: "#c17d11", name: "Givosiran", sub: "siRNA 沉默", effect: "↓ ALAS1 mRNA" },
              ].map((item) => (
                <div key={item.name} className="text-center">
                  <div
                    className="w-10 h-10 rounded-full mx-auto mb-1.5 flex items-center justify-center text-white"
                    style={{ background: item.color }}
                  >
                    {item.icon}
                  </div>
                  <p className="text-xs font-semibold" style={{ color: item.color }}>{item.name}</p>
                  <p className="text-xs text-muted-foreground leading-tight">{item.sub}</p>
                  <div className="text-xs mt-0.5" style={{ color: item.color }}>{item.effect}</div>
                </div>
              ))}
            </div>

            <div className="text-muted-foreground text-xl md:text-2xl">
              <span className="hidden md:inline">=</span>
              <span className="md:hidden">↓</span>
            </div>

            {/* 结果 */}
            <div className="text-center">
              <div
                className="w-10 h-10 rounded-full mx-auto mb-1.5 flex items-center justify-center text-white"
                style={{ background: "linear-gradient(135deg, #059669, oklch(0.28 0.08 255), #c17d11)" }}
              >
                <CheckCircle2 size={18} />
              </div>
              <p className="text-xs font-semibold text-foreground">ALA/PBG ↓</p>
              <p className="text-xs text-muted-foreground">神经毒性减轻</p>
              <div className="text-xs mt-0.5 text-green-600">症状缓解</div>
            </div>
          </div>
        </div>
        {/* 药物安全速查表 */}
        <DrugSafetyTable />
      </section>
    </>
  );
}
