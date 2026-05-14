/*
 * FunctionSection — 功能 + 失衡
 * 移动端优化：功能卡单列、血红素功能图谱2列、失衡流程垂直排列
 */
import { imbalanceMechanisms } from "@/lib/aipData";
import { useState } from "react";
import { Zap, Droplets, Activity, ChevronDown, ChevronUp } from "lucide-react";

const iconMap: Record<string, React.ReactNode> = {
  zap: <Zap size={16} />,
  droplets: <Droplets size={16} />,
  activity: <Activity size={16} />,
};

export default function FunctionSection() {
  const [expandedMech, setExpandedMech] = useState<string | null>(null);
  const [expandedItem, setExpandedItem] = useState<string | null>(null);

  return (
    <>
      {/* ── 功能部分 ── */}
      <section id="function" className="mb-12">
        <div className="mb-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-primary">功能</span>
          </div>
          <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            正常血红素通路如何维持肝脏与神经稳态
          </h2>
        </div>

        {/* 功能卡片 — 移动端单列，桌面端三列 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-5">
          {[
            {
              title: "ALAS1 负反馈调控",
              color: "oklch(0.28 0.08 255)",
              bg: "rgba(30,58,95,0.04)",
              border: "rgba(30,58,95,0.15)",
              content: "正常肝细胞中，游离血红素池对 ALAS1 形成负反馈。血红素充足时，ALAS1 的转录、线粒体导入与蛋白稳定性受到限制，通路入口关闭；血红素需求增加时，ALAS1 被解除抑制，ALA 生成增加。该反馈使肝脏能够动态调节血红素供应。",
            },
            {
              title: "肝脏药物代谢耦联",
              color: "#c17d11",
              bg: "rgba(193,125,17,0.04)",
              border: "rgba(193,125,17,0.15)",
              content: "肝脏 CYP450 是血红素蛋白。某些药物可诱导 CYP450 表达，肝细胞因此需要更多血红素作为 CYP 辅基。对正常人而言，这是可调节的代谢适应；对 AIP 易感者而言，CYP 诱导与血红素需求上升会推动 ALAS1 上调，放大 HMBS 半量不足造成的瓶颈。",
            },
            {
              title: "神经系统能量代谢",
              color: "#059669",
              bg: "rgba(39,174,96,0.04)",
              border: "rgba(39,174,96,0.15)",
              content: "神经系统高度依赖线粒体能量代谢、离子泵稳定和轴突运输。血红素相关蛋白参与线粒体电子传递链复合体 I、II、III 和 IV，为神经元提供 ATP。AIP 中 ALA/PBG 积累通过多种机制干扰这一过程，导致神经功能紊乱。",
            },
          ].map((item) => (
            <div
              key={item.title}
              className="medical-card p-4 animate-fade-in-up"
              style={{ background: item.bg, borderColor: item.border }}
            >
              <h4 className="text-sm font-semibold mb-2" style={{ color: item.color, fontFamily: "'Noto Serif SC', serif" }}>
                {item.title}
              </h4>
              <p className="text-xs text-muted-foreground leading-relaxed">{item.content}</p>
            </div>
          ))}
        </div>

        {/* 血红素功能图谱 — 移动端 2列，桌面端 5列 */}
        <div className="medical-card p-4 md:p-5 animate-fade-in-up" style={{ animationDelay: "150ms" }}>
          <h4 className="text-sm font-semibold mb-4" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            血红素：多系统辅基，而非「血液专属分子」
          </h4>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-3">
            {[
              { system: "氧运输", protein: "血红蛋白 / 肌红蛋白", color: "#c0392b" },
              { system: "药物代谢", protein: "细胞色素 P450", color: "#c17d11" },
              { system: "氧化还原", protein: "过氧化氢酶 / 过氧化物酶", color: "#2563eb" },
              { system: "能量代谢", protein: "线粒体呼吸链复合体", color: "#059669" },
              { system: "信号转导", protein: "一氧化氮合酶", color: "#7c3aed" },
            ].map((item) => (
              <div
                key={item.system}
                className="text-center p-3 rounded-lg"
                style={{ background: `${item.color}12`, border: `1px solid ${item.color}30` }}
              >
                <div
                  className="w-7 h-7 rounded-full mx-auto mb-2 flex items-center justify-center text-white text-xs font-bold"
                  style={{ background: item.color }}
                >
                  ⬡
                </div>
                <p className="text-xs font-semibold mb-1 leading-tight" style={{ color: item.color }}>{item.system}</p>
                <p className="text-xs text-muted-foreground leading-tight">{item.protein}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 失衡部分 ── */}
      <section id="imbalance" className="mb-12">
        <div className="mb-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-danger">失衡</span>
          </div>
          <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            从诱因到神经内脏危象的分子链条
          </h2>
          <p className="text-xs text-muted-foreground">失衡过程分为四层：诱因层 → 通量层 → 毒性层 → 表型层</p>
        </div>

        {/* 四层失衡流程 — 移动端垂直排列 */}
        <div className="medical-card p-4 mb-5 animate-fade-in-up" style={{ animationDelay: "100ms" }}>
          {/* 移动端：垂直箭头流程 */}
          <div className="flex flex-col md:flex-row items-stretch md:items-center gap-2">
            {[
              { label: "诱因层", desc: "低碳饮食\n激素波动\n药物暴露", color: "#c17d11" },
              { label: "通量层", desc: "ALAS1 上调\nHMBS 瓶颈\nALA/PBG 积累", color: "#c0392b" },
              { label: "毒性层", desc: "GABA 受体抑制\n氧化应激\n线粒体损伤", color: "#7c3aed" },
              { label: "表型层", desc: "腹痛/便秘\n心动过速/高血压\n低钠血症/神经病变", color: "oklch(0.28 0.08 255)" },
            ].map((item, idx, arr) => (
              <div key={idx} className="flex md:flex-1 md:items-center gap-2">
                <div
                  className="flex-1 p-3 rounded-lg"
                  style={{ background: `${item.color}10`, border: `1px solid ${item.color}25` }}
                >
                  <p className="text-xs font-bold mb-1" style={{ color: item.color }}>{item.label}</p>
                  <p className="text-xs text-muted-foreground whitespace-pre-line leading-relaxed">{item.desc}</p>
                </div>
                {idx < arr.length - 1 && (
                  <div className="text-muted-foreground flex-shrink-0 md:text-lg text-sm">
                    <span className="hidden md:inline">→</span>
                    <span className="md:hidden">↓</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 毒性机制详情 — 折叠卡片 */}
        <div className="space-y-3">
          {imbalanceMechanisms.map((mech) => (
            <div key={mech.id} className="medical-card overflow-hidden animate-fade-in-up" style={{ animationDelay: "150ms" }}>
              <button
                className="w-full p-4 flex items-center justify-between text-left"
                onClick={() => setExpandedMech(expandedMech === mech.id ? null : mech.id)}
              >
                <div className="flex items-center gap-3">
                  <div
                    className="w-8 h-8 rounded-lg flex items-center justify-center text-white flex-shrink-0"
                    style={{ background: mech.color }}
                  >
                    {iconMap[mech.icon]}
                  </div>
                  <div>
                    <h4 className="text-sm font-semibold text-left" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                      {mech.title}
                    </h4>
                    <p className="text-xs text-muted-foreground">{mech.mechanisms.length} 个分子机制</p>
                  </div>
                </div>
                {expandedMech === mech.id ? <ChevronUp size={16} className="flex-shrink-0" /> : <ChevronDown size={16} className="flex-shrink-0" />}
              </button>

              {expandedMech === mech.id && (
                <div className="border-t border-border">
                  {mech.mechanisms.map((item, idx) => (
                    <div key={idx} className="overflow-hidden">
                      <button
                        className="w-full px-4 py-3 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                        onClick={() => setExpandedItem(expandedItem === `${mech.id}-${idx}` ? null : `${mech.id}-${idx}`)}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <div className="w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: mech.color }} />
                          <span className="text-sm font-medium text-left">{item.name}</span>
                        </div>
                        {expandedItem === `${mech.id}-${idx}` ? <ChevronUp size={12} className="flex-shrink-0" /> : <ChevronDown size={12} className="flex-shrink-0" />}
                      </button>
                      {expandedItem === `${mech.id}-${idx}` && (
                        <div className="px-4 pb-3" style={{ background: `${mech.color}06` }}>
                          <p className="text-xs text-muted-foreground leading-relaxed pl-3.5">{item.detail}</p>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
