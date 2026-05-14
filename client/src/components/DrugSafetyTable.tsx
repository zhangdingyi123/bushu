/*
 * DrugSafetyTable — AIP 药物安全速查表
 * 设计哲学：精准医学 × 极简主义科学可视化
 * 按药物类别分组，三级安全分级：安全 / 慎用 / 禁用
 * 支持：类别筛选 Tab + 搜索框 + 展开机制说明
 * 数据来源：www.drugs-porphyria.org / EASL 2022 / GeneReviews 2024
 */
import { useState, useMemo } from "react";
import { Search, CheckCircle2, AlertTriangle, XCircle, ChevronDown, ChevronUp, ExternalLink, Shield } from "lucide-react";

type SafetyLevel = "safe" | "caution" | "unsafe";

interface Drug {
  name: string;
  nameEn?: string;
  level: SafetyLevel;
  mechanism?: string;
  note?: string;
}

interface DrugCategory {
  id: string;
  label: string;
  icon: string;
  drugs: Drug[];
}

const categories: DrugCategory[] = [
  {
    id: "analgesic",
    label: "镇痛药",
    icon: "💊",
    drugs: [
      { name: "吗啡", nameEn: "Morphine", level: "safe", mechanism: "阿片类受体激动剂，不诱导 CYP450，AIP 首选镇痛药" },
      { name: "哌替啶", nameEn: "Pethidine", level: "safe", mechanism: "阿片类，不诱导 CYP450，可安全使用" },
      { name: "芬太尼", nameEn: "Fentanyl", level: "safe", mechanism: "强效阿片类，CYP3A4 底物但不诱导，安全" },
      { name: "对乙酰氨基酚", nameEn: "Paracetamol", level: "safe", mechanism: "不诱导 CYP450，常规剂量安全" },
      { name: "布洛芬", nameEn: "Ibuprofen", level: "caution", mechanism: "NSAIDs 可致肾毒性，AIP 发作期肾灌注不足时慎用", note: "急性发作期避免" },
      { name: "双氯芬酸", nameEn: "Diclofenac", level: "caution", mechanism: "NSAIDs，同布洛芬，慎用", note: "急性发作期避免" },
      { name: "阿司匹林", nameEn: "Aspirin", level: "caution", mechanism: "大剂量可能诱导 CYP450，小剂量抗血小板相对安全", note: "大剂量慎用" },
    ],
  },
  {
    id: "anesthesia",
    label: "麻醉药",
    icon: "🩺",
    drugs: [
      { name: "丙泊酚", nameEn: "Propofol", level: "safe", mechanism: "不诱导 CYP450，AIP 患者全麻首选" },
      { name: "氯胺酮", nameEn: "Ketamine", level: "safe", mechanism: "不诱导 CYP450，可安全使用" },
      { name: "琥珀酰胆碱", nameEn: "Succinylcholine", level: "safe", mechanism: "肌松药，不诱导 CYP450" },
      { name: "罗库溴铵", nameEn: "Rocuronium", level: "safe", mechanism: "非去极化肌松药，安全" },
      { name: "氧化亚氮", nameEn: "Nitrous oxide", level: "safe", mechanism: "吸入麻醉，不诱导 CYP450" },
      { name: "硫喷妥钠", nameEn: "Thiopental", level: "unsafe", mechanism: "巴比妥类，强效诱导 CYP450 → 血红素大量消耗 → ALAS1 解除抑制", note: "AIP 禁忌，可触发致命发作" },
      { name: "苯巴比妥", nameEn: "Phenobarbital", level: "unsafe", mechanism: "巴比妥类，强效 CYP 诱导剂，AIP 绝对禁忌", note: "绝对禁忌" },
      { name: "依托咪酯", nameEn: "Etomidate", level: "caution", mechanism: "可能诱导 CYP450，证据有限，慎用", note: "证据不足，慎用" },
    ],
  },
  {
    id: "antibiotic",
    label: "抗菌药物",
    icon: "🦠",
    drugs: [
      { name: "青霉素类", nameEn: "Penicillins", level: "safe", mechanism: "不诱导 CYP450，AIP 感染治疗首选" },
      { name: "头孢菌素类", nameEn: "Cephalosporins", level: "safe", mechanism: "不诱导 CYP450，安全" },
      { name: "阿莫西林", nameEn: "Amoxicillin", level: "safe", mechanism: "青霉素类，安全" },
      { name: "万古霉素", nameEn: "Vancomycin", level: "safe", mechanism: "糖肽类，不诱导 CYP450" },
      { name: "甲硝唑", nameEn: "Metronidazole", level: "caution", mechanism: "可能轻度诱导 CYP450，短期使用相对安全", note: "短期可用，避免长期" },
      { name: "磺胺类", nameEn: "Sulfonamides", level: "unsafe", mechanism: "诱导 CYP450 + 直接抑制 HMBS 酶活性，双重致卟啉原性", note: "禁用" },
      { name: "氟喹诺酮类", nameEn: "Fluoroquinolones", level: "caution", mechanism: "部分品种诱导 CYP450，证据不一，慎用", note: "尽量避免" },
      { name: "利福平", nameEn: "Rifampicin", level: "unsafe", mechanism: "强效 CYP 诱导剂（CYP3A4/2C9），AIP 禁忌", note: "禁用" },
      { name: "克林霉素", nameEn: "Clindamycin", level: "caution", mechanism: "可能轻度诱导 CYP450，慎用", note: "慎用" },
    ],
  },
  {
    id: "antiepileptic",
    label: "抗癫痫药",
    icon: "🧠",
    drugs: [
      { name: "加巴喷丁", nameEn: "Gabapentin", level: "safe", mechanism: "不经 CYP450 代谢，AIP 神经性疼痛首选" },
      { name: "普瑞巴林", nameEn: "Pregabalin", level: "safe", mechanism: "不经 CYP450 代谢，安全" },
      { name: "左乙拉西坦", nameEn: "Levetiracetam", level: "safe", mechanism: "不诱导 CYP450，AIP 合并癫痫首选" },
      { name: "苯妥英钠", nameEn: "Phenytoin", level: "unsafe", mechanism: "强效 CYP 诱导剂，AIP 绝对禁忌", note: "绝对禁忌" },
      { name: "卡马西平", nameEn: "Carbamazepine", level: "unsafe", mechanism: "强效 CYP3A4 诱导剂，AIP 绝对禁忌", note: "绝对禁忌" },
      { name: "丙戊酸", nameEn: "Valproate", level: "caution", mechanism: "轻度 CYP 抑制，但有个案报道触发发作，慎用", note: "慎用，监测" },
      { name: "拉莫三嗪", nameEn: "Lamotrigine", level: "caution", mechanism: "证据有限，部分指南列为慎用", note: "慎用" },
      { name: "奥卡西平", nameEn: "Oxcarbazepine", level: "unsafe", mechanism: "CYP3A4 诱导剂，与卡马西平类似，禁用", note: "禁用" },
    ],
  },
  {
    id: "hormone",
    label: "激素类",
    icon: "⚗️",
    drugs: [
      { name: "GnRH 类似物", nameEn: "GnRH analogues", level: "safe", mechanism: "抑制排卵，减少孕激素波动，用于月经相关 AIP 预防" },
      { name: "地塞米松", nameEn: "Dexamethasone", level: "caution", mechanism: "糖皮质激素诱导 CYP3A4，短期使用相对安全", note: "短期可用" },
      { name: "泼尼松", nameEn: "Prednisone", level: "caution", mechanism: "同地塞米松，短期可用", note: "短期可用" },
      { name: "口服避孕药（孕激素为主）", nameEn: "Progestogen-dominant OCP", level: "unsafe", mechanism: "孕激素诱导 CYP2C9/3A4 → 血红素消耗 → ALAS1 上调，是 AIP 重要诱因", note: "禁用；雌激素为主的 OCP 相对安全" },
      { name: "甲地孕酮", nameEn: "Megestrol", level: "unsafe", mechanism: "孕激素类，同上，禁用", note: "禁用" },
    ],
  },
  {
    id: "cardiovascular",
    label: "心血管药",
    icon: "❤️",
    drugs: [
      { name: "普萘洛尔", nameEn: "Propranolol", level: "safe", mechanism: "β 受体阻滞剂，可用于控制 AIP 心动过速和高血压" },
      { name: "美托洛尔", nameEn: "Metoprolol", level: "safe", mechanism: "选择性 β1 阻滞剂，安全" },
      { name: "硝苯地平", nameEn: "Nifedipine", level: "caution", mechanism: "CYP3A4 底物，轻度诱导，慎用", note: "慎用" },
      { name: "氨氯地平", nameEn: "Amlodipine", level: "safe", mechanism: "CYP3A4 底物但不诱导，相对安全" },
      { name: "地高辛", nameEn: "Digoxin", level: "safe", mechanism: "不经 CYP450 代谢，安全" },
      { name: "胺碘酮", nameEn: "Amiodarone", level: "caution", mechanism: "CYP 抑制剂，可能影响其他药物代谢，慎用", note: "慎用，监测" },
      { name: "他汀类", nameEn: "Statins", level: "caution", mechanism: "部分经 CYP3A4 代谢，与 Givosiran 合用时注意相互作用", note: "监测肝功能" },
    ],
  },
  {
    id: "psychiatric",
    label: "精神科药物",
    icon: "🧬",
    drugs: [
      { name: "氟哌啶醇", nameEn: "Haloperidol", level: "safe", mechanism: "典型抗精神病药，不诱导 CYP450，AIP 精神症状可用" },
      { name: "奥氮平", nameEn: "Olanzapine", level: "safe", mechanism: "非典型抗精神病药，不诱导 CYP450" },
      { name: "地西泮", nameEn: "Diazepam", level: "unsafe", mechanism: "苯二氮䓬类，诱导 CYP450，AIP 禁忌", note: "禁用" },
      { name: "咪达唑仑", nameEn: "Midazolam", level: "unsafe", mechanism: "苯二氮䓬类，强效 CYP3A4 诱导，禁用", note: "禁用" },
      { name: "氯丙嗪", nameEn: "Chlorpromazine", level: "caution", mechanism: "吩噻嗪类，轻度 CYP 诱导，慎用", note: "慎用" },
      { name: "氟西汀", nameEn: "Fluoxetine", level: "caution", mechanism: "CYP2D6/3A4 抑制剂，与 AIP 药物相互作用复杂，慎用", note: "慎用，监测" },
      { name: "舍曲林", nameEn: "Sertraline", level: "safe", mechanism: "SSRI，CYP 影响较小，相对安全" },
    ],
  },
];

const levelConfig = {
  safe: {
    label: "安全",
    color: "#059669",
    bg: "rgba(5,150,105,0.08)",
    border: "rgba(5,150,105,0.25)",
    icon: <CheckCircle2 size={13} />,
    badgeBg: "rgba(5,150,105,0.12)",
  },
  caution: {
    label: "慎用",
    color: "#c17d11",
    bg: "rgba(193,125,17,0.08)",
    border: "rgba(193,125,17,0.25)",
    icon: <AlertTriangle size={13} />,
    badgeBg: "rgba(193,125,17,0.12)",
  },
  unsafe: {
    label: "禁用",
    color: "#c0392b",
    bg: "rgba(192,57,43,0.08)",
    border: "rgba(192,57,43,0.25)",
    icon: <XCircle size={13} />,
    badgeBg: "rgba(192,57,43,0.12)",
  },
};

export default function DrugSafetyTable() {
  const [activeCategory, setActiveCategory] = useState<string>("all");
  const [activeLevelFilter, setActiveLevelFilter] = useState<SafetyLevel | "all">("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [expandedDrug, setExpandedDrug] = useState<string | null>(null);

  // 统计各级别数量
  const totalCounts = useMemo(() => {
    const all = categories.flatMap((c) => c.drugs);
    return {
      safe: all.filter((d) => d.level === "safe").length,
      caution: all.filter((d) => d.level === "caution").length,
      unsafe: all.filter((d) => d.level === "unsafe").length,
    };
  }, []);

  // 过滤后的药物列表
  const filteredDrugs = useMemo(() => {
    const q = searchQuery.toLowerCase();
    return categories
      .filter((c) => activeCategory === "all" || c.id === activeCategory)
      .flatMap((c) =>
        c.drugs
          .filter((d) => activeLevelFilter === "all" || d.level === activeLevelFilter)
          .filter(
            (d) =>
              !q ||
              d.name.toLowerCase().includes(q) ||
              (d.nameEn?.toLowerCase().includes(q) ?? false) ||
              (d.mechanism?.toLowerCase().includes(q) ?? false)
          )
          .map((d) => ({ ...d, categoryLabel: c.label, categoryIcon: c.icon }))
      );
  }, [activeCategory, activeLevelFilter, searchQuery]);

  return (
    <div className="medical-card overflow-hidden mt-5 animate-fade-in-up">
      {/* 标题 */}
      <div
        className="px-4 py-3 border-b border-border"
        style={{ background: "linear-gradient(135deg, rgba(30,58,95,0.04), transparent)" }}
      >
        <div className="flex items-center justify-between flex-wrap gap-2">
          <div className="flex items-center gap-2">
            <Shield size={15} style={{ color: "oklch(0.28 0.08 255)" }} />
            <h4 className="text-sm font-semibold" style={{ fontFamily: "'Noto Serif SC', serif" }}>
              AIP 药物安全速查表
            </h4>
          </div>
          <a
            href="https://www.drugs-porphyria.org"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 text-xs text-muted-foreground hover:underline"
          >
            <ExternalLink size={10} />
            drugs-porphyria.org
          </a>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          数据来源：EASL 2022 指南 · GeneReviews 2024 · drugs-porphyria.org
        </p>

        {/* 三级统计徽章 */}
        <div className="flex items-center gap-2 mt-2 flex-wrap">
          {(["safe", "caution", "unsafe"] as SafetyLevel[]).map((level) => {
            const cfg = levelConfig[level];
            return (
              <button
                key={level}
                onClick={() => setActiveLevelFilter(activeLevelFilter === level ? "all" : level)}
                className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium transition-all"
                style={{
                  background: activeLevelFilter === level ? cfg.bg : "var(--muted)",
                  border: `1px solid ${activeLevelFilter === level ? cfg.border : "transparent"}`,
                  color: activeLevelFilter === level ? cfg.color : "var(--muted-foreground)",
                }}
              >
                <span style={{ color: cfg.color }}>{cfg.icon}</span>
                {cfg.label}
                <span
                  className="px-1 rounded font-mono"
                  style={{ background: cfg.badgeBg, color: cfg.color, fontSize: 10 }}
                >
                  {totalCounts[level]}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="p-4">
        {/* 搜索框 */}
        <div className="relative mb-3">
          <Search size={13} className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="text"
            placeholder="搜索药物名称或机制..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 rounded-lg text-xs outline-none transition-all"
            style={{
              background: "var(--muted)",
              border: "1px solid var(--border)",
              color: "var(--foreground)",
            }}
          />
        </div>

        {/* 类别 Tab — 横向滚动 */}
        <div className="flex gap-1.5 mb-4 overflow-x-auto pb-1" style={{ scrollbarWidth: "none" }}>
          <button
            onClick={() => setActiveCategory("all")}
            className="flex-shrink-0 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{
              background: activeCategory === "all" ? "oklch(0.28 0.08 255)" : "var(--muted)",
              color: activeCategory === "all" ? "white" : "var(--muted-foreground)",
            }}
          >
            全部
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveCategory(activeCategory === cat.id ? "all" : cat.id)}
              className="flex-shrink-0 flex items-center gap-1 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
              style={{
                background: activeCategory === cat.id ? "oklch(0.28 0.08 255)" : "var(--muted)",
                color: activeCategory === cat.id ? "white" : "var(--muted-foreground)",
              }}
            >
              <span>{cat.icon}</span>
              <span>{cat.label}</span>
            </button>
          ))}
        </div>

        {/* 药物列表 */}
        {filteredDrugs.length === 0 ? (
          <div className="text-center py-8 text-muted-foreground text-sm">
            未找到匹配的药物
          </div>
        ) : (
          <div className="space-y-1.5">
            {filteredDrugs.map((drug, idx) => {
              const cfg = levelConfig[drug.level];
              const key = `${drug.name}-${idx}`;
              const isExpanded = expandedDrug === key;
              return (
                <div
                  key={key}
                  className="rounded-lg overflow-hidden transition-all duration-200"
                  style={{
                    border: `1px solid ${isExpanded ? cfg.border : "var(--border)"}`,
                    background: isExpanded ? cfg.bg : "var(--card)",
                  }}
                >
                  <button
                    className="w-full flex items-center gap-2.5 px-3 py-2.5 text-left"
                    onClick={() => setExpandedDrug(isExpanded ? null : key)}
                  >
                    {/* 安全级别图标 */}
                    <span style={{ color: cfg.color, flexShrink: 0 }}>{cfg.icon}</span>

                    {/* 药物名称 */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-xs font-semibold" style={{ color: "var(--foreground)" }}>
                          {drug.name}
                        </span>
                        {drug.nameEn && (
                          <span
                            className="text-xs font-mono"
                            style={{ color: "var(--muted-foreground)", fontSize: 10 }}
                          >
                            {drug.nameEn}
                          </span>
                        )}
                        {/* 类别标签（全部视图时显示） */}
                        {activeCategory === "all" && (
                          <span
                            className="text-xs px-1.5 py-0.5 rounded"
                            style={{
                              background: "var(--muted)",
                              color: "var(--muted-foreground)",
                              fontSize: 9,
                            }}
                          >
                            {drug.categoryIcon} {drug.categoryLabel}
                          </span>
                        )}
                      </div>
                      {drug.note && (
                        <p className="text-xs mt-0.5" style={{ color: cfg.color, fontSize: 10 }}>
                          {drug.note}
                        </p>
                      )}
                    </div>

                    {/* 安全级别徽章 */}
                    <span
                      className="flex-shrink-0 text-xs px-2 py-0.5 rounded-full font-semibold"
                      style={{ background: cfg.badgeBg, color: cfg.color, fontSize: 10 }}
                    >
                      {cfg.label}
                    </span>

                    {/* 展开箭头（有机制说明时显示） */}
                    {drug.mechanism && (
                      <span className="flex-shrink-0 text-muted-foreground">
                        {isExpanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
                      </span>
                    )}
                  </button>

                  {/* 展开内容：机制说明 */}
                  {isExpanded && drug.mechanism && (
                    <div
                      className="px-3 pb-3"
                      style={{ borderTop: `1px solid ${cfg.border}` }}
                    >
                      <div
                        className="mt-2 p-2.5 rounded-lg"
                        style={{
                          background: "rgba(30,58,95,0.04)",
                          borderLeft: "2px solid oklch(0.28 0.08 255)",
                        }}
                      >
                        <p className="text-xs font-medium mb-0.5" style={{ color: "oklch(0.28 0.08 255)" }}>
                          分子机制
                        </p>
                        <p className="text-xs leading-relaxed text-muted-foreground">
                          {drug.mechanism}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {/* 底部免责声明 */}
        <div
          className="mt-4 p-3 rounded-lg text-xs leading-relaxed"
          style={{
            background: "rgba(193,125,17,0.06)",
            border: "1px solid rgba(193,125,17,0.2)",
            color: "var(--muted-foreground)",
          }}
        >
          <span style={{ color: "#c17d11", fontWeight: 600 }}>⚠ 临床提示：</span>
          本表为教学参考，实际用药请查阅{" "}
          <a
            href="https://www.drugs-porphyria.org"
            target="_blank"
            rel="noopener noreferrer"
            className="underline"
            style={{ color: "#c17d11" }}
          >
            drugs-porphyria.org
          </a>{" "}
          数据库（每季度更新）。AIP 患者用药前务必核查，并告知麻醉科、急诊科医生病史。
        </div>
      </div>
    </div>
  );
}
