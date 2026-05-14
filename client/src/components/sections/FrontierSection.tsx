/*
 * FrontierSection — 科学前沿 + 参考文献
 * 移动端优化：前沿卡片单列、参考文献紧凑显示
 */
import { references } from "@/lib/aipData";
import { ExternalLink, BookOpen, Microscope, Dna, Activity, FlaskConical } from "lucide-react";

const categoryColors: Record<string, { color: string; bg: string; icon: React.ReactNode }> = {
  "诊断指南": { color: "oklch(0.28 0.08 255)", bg: "rgba(30,58,95,0.08)", icon: <BookOpen size={12} /> },
  "分子机制": { color: "#2563eb", bg: "rgba(37,99,235,0.08)", icon: <Microscope size={12} /> },
  "神经毒性": { color: "#7c3aed", bg: "rgba(124,58,237,0.08)", icon: <Activity size={12} /> },
  "并发症管理": { color: "#c17d11", bg: "rgba(193,125,17,0.08)", icon: <FlaskConical size={12} /> },
  "精准治疗": { color: "#059669", bg: "rgba(39,174,96,0.08)", icon: <Dna size={12} /> },
  "生物标志物": { color: "#0891b2", bg: "rgba(8,145,178,0.08)", icon: <Activity size={12} /> },
  "前沿治疗": { color: "#c0392b", bg: "rgba(192,57,43,0.08)", icon: <Dna size={12} /> },
  "基因治疗": { color: "#c0392b", bg: "rgba(192,57,43,0.08)", icon: <Dna size={12} /> },
  "综述": { color: "#64748b", bg: "rgba(100,116,139,0.08)", icon: <BookOpen size={12} /> },
};

const frontierItems = [
  {
    title: "NfL：神经损伤的客观量化",
    badge: "2024 最新",
    badgeColor: "#059669",
    content: "2024 年研究首次确立神经丝轻链（NfL）作为 AHP 生物标志物的价值。急性发作期血清 NfL 水平较正常对照升高 68 倍，且与 ALA/PBG 水平强相关。慢性症状患者的 NfL 水平与进行性神经病变（ATTRv-PN）相当，提示神经损伤在慢性期同样持续进展。",
    implication: "NfL 有望成为监测 AIP 神经毒性、评估治疗反应和预测长期预后的客观生物标志物。",
  },
  {
    title: "mRNA 替代疗法：补偿酶功能缺失",
    badge: "2025 最新",
    badgeColor: "#c0392b",
    content: "2025 年研究在非人灵长类 AIP 模型中验证了肝靶向 mRNA 替代疗法的有效性。通过脂质纳米颗粒（LNP）将 HMBS mRNA 递送至肝细胞，可直接补偿 HMBS 酶功能缺失，从根本上解决通路瓶颈，而非仅仅抑制上游 ALAS1。",
    implication: "与 Givosiran 不同，mRNA 替代疗法直接增强 HMBS 活性，理论上更接近「治愈」，且不影响正常的血红素合成调控。",
  },
  {
    title: "寡基因遗传修饰：解释表型异质性",
    badge: "2024 综述",
    badgeColor: "#2563eb",
    content: "AIP 的低外显率（<1% 携带者发病）不仅取决于 HMBS 变异本身，还受修饰基因影响。CYP2D6 缺陷等位基因携带者发病率较低；PEPT2*1 等位基因携带者对 ALA 的肾小管重吸收更高效，慢性肾功能损害更重。",
    implication: "寡基因遗传模型解释了同一家族中 HMBS 变异携带者临床表现差异悬殊的原因，为个体化风险评估提供新思路。",
  },
  {
    title: "长期并发症：超越急性发作",
    badge: "长期管理",
    badgeColor: "#7c3aed",
    content: "AIP 不仅是急性发作性疾病，还与多种长期并发症相关：慢性动脉高血压（自主神经损伤）、卟啉病相关肾病（PARD，ALA 肾毒性）、肝细胞癌（HCC，风险较普通人群升高 70 倍以上）。建议有症状的 AIP 患者每年行肝脏超声筛查。",
    implication: "AIP 的管理需要超越急性期处理，建立长期随访体系，定期监测血压、肾功能、肝功能和肝脏影像学。",
  },
];

export default function FrontierSection() {
  return (
    <>
      {/* ── 科学前沿 ── */}
      <section id="frontier" className="mb-12">
        <div className="mb-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-amber">科学前沿</span>
          </div>
          <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            精准医学前沿进展
          </h2>
        </div>

        {/* 前沿卡片 — 移动端单列，桌面端双列 */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-5">
          {frontierItems.map((item, idx) => (
            <div
              key={idx}
              className="medical-card p-4 md:p-5 animate-fade-in-up"
              style={{ animationDelay: `${idx * 80}ms` }}
            >
              <div className="flex items-start gap-2 mb-3">
                <h4 className="text-sm font-semibold flex-1 leading-snug" style={{ fontFamily: "'Noto Serif SC', serif" }}>
                  {item.title}
                </h4>
                <span
                  className="text-xs px-2 py-0.5 rounded flex-shrink-0"
                  style={{
                    background: `${item.badgeColor}15`,
                    color: item.badgeColor,
                    border: `1px solid ${item.badgeColor}30`,
                    fontSize: 10,
                  }}
                >
                  {item.badge}
                </span>
              </div>
              <p className="text-xs text-muted-foreground leading-relaxed mb-3">{item.content}</p>
              <div
                className="p-2.5 rounded text-xs"
                style={{ background: "rgba(30,58,95,0.04)", borderLeft: "3px solid oklch(0.28 0.08 255)" }}
              >
                <span className="font-medium" style={{ color: "oklch(0.28 0.08 255)" }}>临床启示：</span>
                <span className="text-muted-foreground ml-1">{item.implication}</span>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* ── 参考文献 ── */}
      <section id="references" className="mb-12">
        <div className="mb-5 animate-fade-in-up">
          <div className="flex items-center gap-2 mb-3">
            <span className="badge-primary">参考文献</span>
          </div>
          <h2 className="section-title text-xl md:text-2xl font-bold mb-2" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            文献支撑
          </h2>
          <p className="text-xs text-muted-foreground">
            {references.length} 篇核心文献，涵盖诊断规范、分子机制、精准治疗与前沿进展
          </p>
        </div>

        {/* 按类别分组 */}
        {Object.entries(
          references.reduce((acc, ref) => {
            if (!acc[ref.category]) acc[ref.category] = [];
            acc[ref.category].push(ref);
            return acc;
          }, {} as Record<string, typeof references>)
        ).map(([category, refs]) => {
          const catStyle = categoryColors[category] || {
            color: "#64748b",
            bg: "rgba(100,116,139,0.08)",
            icon: <BookOpen size={12} />,
          };
          return (
            <div key={category} className="mb-4 animate-fade-in-up">
              <div className="flex items-center gap-2 mb-2">
                <span
                  className="flex items-center gap-1.5 text-xs px-2 py-1 rounded"
                  style={{ background: catStyle.bg, color: catStyle.color }}
                >
                  {catStyle.icon}
                  {category}
                </span>
              </div>
              <div className="space-y-2">
                {refs.map((ref) => (
                  <div key={ref.id} className="medical-card p-3 md:p-4 flex items-start gap-3">
                    <span
                      className="text-xs font-bold flex-shrink-0 w-6 h-6 rounded flex items-center justify-center text-white"
                      style={{ background: catStyle.color, fontSize: 11 }}
                    >
                      {ref.id}
                    </span>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-muted-foreground mb-0.5 leading-tight">{ref.authors}</p>
                      <p className="text-xs md:text-sm font-medium leading-snug mb-1">{ref.title}</p>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span
                          className="text-xs"
                          style={{ fontFamily: "'JetBrains Mono', monospace", color: catStyle.color, fontSize: 10 }}
                        >
                          {ref.journal} · {ref.year}
                        </span>
                        {ref.highlight && (
                          <span
                            className="text-xs px-1.5 py-0.5 rounded"
                            style={{ background: `${catStyle.color}15`, color: catStyle.color, fontSize: 10 }}
                          >
                            {ref.highlight}
                          </span>
                        )}
                      </div>
                    </div>
                    {ref.url && (
                      <a
                        href={ref.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex-shrink-0 p-1.5 rounded hover:bg-muted transition-colors"
                        title="查看原文"
                      >
                        <ExternalLink size={13} className="text-muted-foreground" />
                      </a>
                    )}
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </section>
    </>
  );
}
