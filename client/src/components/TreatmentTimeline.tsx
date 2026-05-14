/*
 * TreatmentTimeline — AIP 急性发作交互式治疗时间轴
 * 设计哲学：精准医学 × 极简主义科学可视化
 * 时间节点：0h → 2h → 6h → 24h → 72h → 出院 → 长期管理
 * 交互：点击时间节点展开干预措施 + 监测指标，进度条动画
 */
import { useState } from "react";
import {
  AlertTriangle, Syringe, FlaskConical, Dna, ShieldCheck,
  Activity, Microscope, ChevronDown, ChevronUp, Clock, Heart,
  TrendingDown, Eye, Calendar
} from "lucide-react";

interface MonitorItem {
  label: string;
  target: string;
  frequency: string;
  critical?: boolean;
}

interface InterventionItem {
  action: string;
  detail: string;
  rationale: string;
  priority: "urgent" | "high" | "standard";
}

interface TimePoint {
  id: string;
  time: string;
  timeShort: string;
  phase: string;
  phaseColor: string;
  bgColor: string;
  borderColor: string;
  icon: React.ReactNode;
  summary: string;
  interventions: InterventionItem[];
  monitoring: MonitorItem[];
  keyMolecule?: string;
  keyMoleculeNote?: string;
}

const timePoints: TimePoint[] = [
  {
    id: "t0",
    time: "0 h",
    timeShort: "0h",
    phase: "急诊评估",
    phaseColor: "#c0392b",
    bgColor: "rgba(192,57,43,0.06)",
    borderColor: "rgba(192,57,43,0.3)",
    icon: <AlertTriangle size={16} />,
    summary: "识别「非外科急腹症」，启动代谢筛查，立即停用一切可疑致卟啉原性药物",
    interventions: [
      {
        action: "停用所有可疑药物",
        detail: "立即停用镇静药、激素类、磺胺类等已知致卟啉原性药物；参照 AIP 药物安全数据库（www.drugs-porphyria.org）逐一核查",
        rationale: "致卟啉原性药物诱导 CYP450，消耗血红素 → ALAS1 解除负反馈抑制 → ALA/PBG 进一步积累",
        priority: "urgent",
      },
      {
        action: "采集尿液标本（避光保存）",
        detail: "留取随机尿，立即送检尿 PBG（Hoesch 试验或定量 HPLC）、尿 ALA；标本需避光，防止 PBG 氧化降解",
        rationale: "尿 PBG 是 AIP 急性发作的特异性生物标志物（灵敏度 >95%），阳性即可启动紧急治疗",
        priority: "urgent",
      },
      {
        action: "建立静脉通路，开始高糖补液",
        detail: "10% 葡萄糖溶液 300–500 mL/h（目标：葡萄糖摄入 ≥300 g/d），同时补充电解质",
        rationale: "葡萄糖通过抑制 PGC-1α 降低 ALAS1 转录（葡萄糖效应），是最快速可获得的 ALAS1 抑制手段",
        priority: "urgent",
      },
      {
        action: "疼痛管理",
        detail: "阿片类镇痛（吗啡/哌替啶）为 AIP 安全用药；避免 NSAIDs（肾毒性风险）；避免苯二氮䓬类（致卟啉原性）",
        rationale: "疼痛刺激 ADH 分泌，加重 SIADH；有效镇痛可减轻低钠血症",
        priority: "high",
      },
      {
        action: "心电监护 + 自主神经评估",
        detail: "持续心电监护；记录心率、血压每小时；评估肠鸣音、尿量",
        rationale: "AIP 自主神经危象可致心动过速（118 次/分）、高血压（158/96 mmHg），严重时可发生心律失常",
        priority: "high",
      },
    ],
    monitoring: [
      { label: "尿 PBG", target: "定性阳性 → 定量基线", frequency: "即刻", critical: true },
      { label: "血钠", target: "基线（本例 126 mmol/L）", frequency: "即刻", critical: true },
      { label: "心率 / 血压", target: "基线记录", frequency: "每小时", critical: true },
      { label: "神经系统查体", target: "肌力、腱反射、感觉", frequency: "即刻", critical: false },
    ],
    keyMolecule: "PGC-1α → ALAS1",
    keyMoleculeNote: "葡萄糖抑制 PGC-1α，降低 ALAS1 转录，是第一道防线",
  },
  {
    id: "t2",
    time: "2 h",
    timeShort: "2h",
    phase: "紧急稳定",
    phaseColor: "#e67e22",
    bgColor: "rgba(230,126,34,0.06)",
    borderColor: "rgba(230,126,34,0.3)",
    icon: <FlaskConical size={16} />,
    summary: "尿 PBG 结果回报，评估高糖治疗反应，决策是否升级至 Hemin 治疗",
    interventions: [
      {
        action: "评估高糖治疗反应",
        detail: "若 2h 内腹痛 VAS 评分下降 ≥2 分、心率下降 ≥10 次/分 → 继续高糖治疗；若无明显改善 → 立即启动 Hemin",
        rationale: "高糖治疗对轻-中度发作有效（约 40% 患者），但重度发作（神经系统受累、电解质紊乱）需尽早 Hemin",
        priority: "high",
      },
      {
        action: "低钠血症处理（SIADH 机制）",
        detail: "血钠 126 mmol/L：限水（500–800 mL/d）+ 缓慢补钠（目标：每 24h 升高 ≤8 mmol/L，防止脑桥中央髓鞘溶解症）；避免快速纠正",
        rationale: "AIP 低钠血症由双重机制驱动：① 疼痛刺激 ADH 分泌；② ALA 直接作用下丘脑渗透压感受器。纠正速度过快可致不可逆神经损伤",
        priority: "urgent",
      },
      {
        action: "启动 Hemin 治疗决策",
        detail: "适应证：① 重度腹痛（VAS ≥7）；② 神经系统症状（肌无力、感觉异常）；③ 高糖治疗 2h 无效；④ 血钠 <130 mmol/L。剂量：3–4 mg/kg/d × 4 天，静脉滴注",
        rationale: "Hemin（外源性血红素）直接补充血红素池，通过负反馈抑制 ALAS1，是目前最有效的急性期治疗",
        priority: "high",
      },
    ],
    monitoring: [
      { label: "血钠", target: "每 24h 升高 ≤8 mmol/L", frequency: "每 4h", critical: true },
      { label: "尿量", target: ">0.5 mL/kg/h", frequency: "每小时", critical: true },
      { label: "腹痛 VAS", target: "目标 <4 分", frequency: "每 2h", critical: false },
      { label: "血糖", target: "6–10 mmol/L", frequency: "每 2h", critical: false },
    ],
    keyMolecule: "ADH → SIADH",
    keyMoleculeNote: "疼痛 + ALA 双重刺激 ADH，低钠血症纠正速度是关键安全指标",
  },
  {
    id: "t6",
    time: "6 h",
    timeShort: "6h",
    phase: "Hemin 启动",
    phaseColor: "#c17d11",
    bgColor: "rgba(193,125,17,0.06)",
    borderColor: "rgba(193,125,17,0.3)",
    icon: <Syringe size={16} />,
    summary: "Hemin 第 1 剂输注，监测凝血功能，评估神经系统状态，防范并发症",
    interventions: [
      {
        action: "Hemin 第 1 次输注",
        detail: "Normosang（精氨酸血红素）3–4 mg/kg，溶于 100 mL 人血白蛋白（4%），经中心静脉缓慢滴注（30 min）；避免外周静脉（静脉炎风险高）",
        rationale: "精氨酸血红素比羟高铁血红素稳定性更高，与白蛋白混合可降低血栓性静脉炎发生率",
        priority: "high",
      },
      {
        action: "神经系统精细评估",
        detail: "四肢肌力（MRC 分级）、腱反射、感觉平面；若出现上肢无力 → 警惕 AIP 运动神经病变（类 GBS 样表现）",
        rationale: "AIP 运动神经病变可在发作后 1–4 天内快速进展，早期识别可预防呼吸肌受累",
        priority: "high",
      },
      {
        action: "NfL 基线采集（如有条件）",
        detail: "血浆神经丝轻链（NfL）基线值；急性发作期 NfL 可升高至正常值 68 倍，是神经损伤严重程度的客观指标",
        rationale: "NfL 是 2024 年新兴的 AIP 神经损伤生物标志物，可指导 Givosiran 升级决策和长期随访",
        priority: "standard",
      },
    ],
    monitoring: [
      { label: "凝血功能（PT/APTT）", target: "Hemin 可致凝血因子减少", frequency: "每天", critical: true },
      { label: "肝功能（ALT/AST）", target: "Hemin 肝毒性监测", frequency: "每天", critical: true },
      { label: "四肢肌力（MRC）", target: "≥4 级为安全", frequency: "每 6h", critical: true },
      { label: "血浆 NfL", target: "基线值（参考 <10 pg/mL）", frequency: "基线 1 次", critical: false },
    ],
    keyMolecule: "Hemin → ALAS1 负反馈",
    keyMoleculeNote: "外源性血红素补充血红素池，直接激活 ALAS1 负反馈抑制，是最强效的急性期干预",
  },
  {
    id: "t24",
    time: "24 h",
    timeShort: "24h",
    phase: "治疗评估",
    phaseColor: "#2563eb",
    bgColor: "rgba(37,99,235,0.06)",
    borderColor: "rgba(37,99,235,0.25)",
    icon: <Activity size={16} />,
    summary: "评估 Hemin 疗效，复查尿 PBG 趋势，决策是否需要 Givosiran 升级",
    interventions: [
      {
        action: "Hemin 第 2 次输注",
        detail: "继续 3–4 mg/kg/d；共 4 天疗程。同步复查尿 PBG 定量，评估下降幅度（有效治疗后 24h 内 PBG 应下降 ≥50%）",
        rationale: "Hemin 4 天疗程是目前指南推荐的标准方案（EASL 2022）",
        priority: "high",
      },
      {
        action: "Givosiran 升级评估",
        detail: "适应证：① 年发作 ≥4 次；② 本次发作对 Hemin 反应不佳；③ 有慢性神经病变证据（NfL 持续升高）。剂量：2.5 mg/kg/月，皮下注射",
        rationale: "Givosiran（siRNA）靶向 ALAS1 mRNA，ENVISION 试验（2020）证实可减少发作频率 74%，2024 年终期结果证实长期安全性",
        priority: "standard",
      },
      {
        action: "营养支持升级",
        detail: "肠内营养（高碳水化合物，≥60% 总热量）；若不能进食 → 全肠外营养（TPN）；目标热量 ≥2000 kcal/d",
        rationale: "持续高碳水化合物摄入维持葡萄糖效应，防止 ALAS1 反弹",
        priority: "standard",
      },
    ],
    monitoring: [
      { label: "尿 PBG 定量", target: "较基线下降 ≥50%", frequency: "每天", critical: true },
      { label: "血钠", target: "目标 ≥132 mmol/L", frequency: "每 8h", critical: true },
      { label: "心率", target: "目标 <100 次/分", frequency: "每 4h", critical: false },
      { label: "血压", target: "目标 <140/90 mmHg", frequency: "每 4h", critical: false },
    ],
    keyMolecule: "Givosiran → ALAS1 mRNA",
    keyMoleculeNote: "siRNA 沉默 ALAS1 mRNA，从源头阻断 ALA/PBG 合成，适用于反复发作患者",
  },
  {
    id: "t72",
    time: "72 h",
    timeShort: "72h",
    phase: "稳定出院",
    phaseColor: "#059669",
    bgColor: "rgba(5,150,105,0.06)",
    borderColor: "rgba(5,150,105,0.25)",
    icon: <ShieldCheck size={16} />,
    summary: "完成 Hemin 疗程，评估出院指征，制定诱因规避方案和家系筛查计划",
    interventions: [
      {
        action: "出院指征评估",
        detail: "① 腹痛 VAS <3 分；② 血钠 ≥132 mmol/L；③ 心率 <100 次/分；④ 尿 PBG 较峰值下降 ≥70%；⑤ 无新发神经系统症状",
        rationale: "过早出院是 AIP 复发的重要危险因素，需严格评估",
        priority: "high",
      },
      {
        action: "诱因规避教育",
        detail: "① 禁止低碳饮食（<130 g/d 碳水化合物）；② 月经相关发作 → 考虑 GnRH 类似物预防；③ 提供 AIP 安全药物卡片；④ 避免吸烟、过度饮酒",
        rationale: "诱因规避是预防复发的最有效手段，三重诱因叠加（本例）是发作的核心机制",
        priority: "high",
      },
      {
        action: "家系筛查启动",
        detail: "一级亲属（父母、兄弟姐妹）进行 HMBS 基因检测；携带者（无症状）需接受诱因教育，避免致卟啉原性药物",
        rationale: "AIP 为常染色体显性遗传，外显率约 10–50%（取决于突变位点），家系筛查可预防亲属的首次发作",
        priority: "standard",
      },
    ],
    monitoring: [
      { label: "尿 PBG", target: "较峰值下降 ≥70%", frequency: "出院前", critical: true },
      { label: "血钠", target: "≥132 mmol/L", frequency: "出院前", critical: true },
      { label: "神经系统查体", target: "无新发缺损", frequency: "出院前", critical: false },
      { label: "凝血功能", target: "PT/APTT 恢复正常", frequency: "出院前", critical: false },
    ],
    keyMolecule: "HMBS 基因检测",
    keyMoleculeNote: "确认致病变异位点，指导外显率预测和家系筛查策略",
  },
  {
    id: "longterm",
    time: "长期",
    timeShort: "长期",
    phase: "长期管理",
    phaseColor: "#7c3aed",
    bgColor: "rgba(124,58,237,0.06)",
    borderColor: "rgba(124,58,237,0.25)",
    icon: <Calendar size={16} />,
    summary: "每 6 个月随访，监测 HCC、慢性肾病、神经病变等长期并发症，评估 Givosiran 维持治疗",
    interventions: [
      {
        action: "Givosiran 维持治疗（如适用）",
        detail: "年发作 ≥4 次者：Givosiran 2.5 mg/kg/月，皮下注射。监测肝肾功能（每 3 个月）；注意注射部位反应",
        rationale: "ENVISION 终期结果（2024）证实 Givosiran 长期使用（>3 年）安全有效，可持续降低 ALA/PBG 水平",
        priority: "standard",
      },
      {
        action: "HCC 筛查",
        detail: "每 6 个月腹部超声 + AFP；AIP 患者 HCC 风险较普通人群升高 70 倍，即使无肝硬化也需筛查",
        rationale: "ALA/PBG 长期积累导致肝细胞 DNA 氧化损伤，是 HCC 发生的分子基础",
        priority: "high",
      },
      {
        action: "慢性肾病监测",
        detail: "每年检测血肌酐、eGFR、尿微量白蛋白；AIP 患者慢性肾病发生率约 15–30%",
        rationale: "ALA 对肾小管细胞的直接毒性 + 反复发作期间的低灌注损伤",
        priority: "standard",
      },
      {
        action: "神经丝轻链（NfL）随访",
        detail: "每 6 个月检测血浆 NfL；NfL 持续升高提示慢性神经损伤进展，是升级 Givosiran 的重要依据",
        rationale: "NfL 是 2024 年 AIP 神经损伤的最灵敏生物标志物，可在症状出现前检测到亚临床神经损伤",
        priority: "standard",
      },
    ],
    monitoring: [
      { label: "尿 ALA/PBG", target: "维持在正常范围", frequency: "每 6 个月", critical: false },
      { label: "腹部超声 + AFP", target: "HCC 筛查（风险↑70×）", frequency: "每 6 个月", critical: true },
      { label: "血浆 NfL", target: "<10 pg/mL（正常参考）", frequency: "每 6 个月", critical: false },
      { label: "eGFR + 尿微量白蛋白", target: "eGFR >60 mL/min", frequency: "每年", critical: false },
    ],
    keyMolecule: "NfL 生物标志物",
    keyMoleculeNote: "神经丝轻链是慢性神经损伤的早期预警指标，急性期升高 68 倍，长期监测可指导治疗升级",
  },
];

const priorityConfig = {
  urgent: { label: "紧急", color: "#c0392b", bg: "rgba(192,57,43,0.08)", border: "rgba(192,57,43,0.2)" },
  high: { label: "重要", color: "#c17d11", bg: "rgba(193,125,17,0.08)", border: "rgba(193,125,17,0.2)" },
  standard: { label: "常规", color: "#2563eb", bg: "rgba(37,99,235,0.06)", border: "rgba(37,99,235,0.15)" },
};

export default function TreatmentTimeline() {
  const [activePoint, setActivePoint] = useState<string>("t0");
  const [activeTab, setActiveTab] = useState<"interventions" | "monitoring">("interventions");

  const active = timePoints.find((p) => p.id === activePoint)!;

  return (
    <div className="medical-card overflow-hidden mt-5 animate-fade-in-up">
      {/* 标题 */}
      <div
        className="px-4 py-3 border-b border-border"
        style={{ background: "linear-gradient(135deg, rgba(30,58,95,0.04), transparent)" }}
      >
        <div className="flex items-center gap-2">
          <Clock size={15} style={{ color: "oklch(0.28 0.08 255)" }} />
          <h4 className="text-sm font-semibold" style={{ fontFamily: "'Noto Serif SC', serif" }}>
            AIP 急性发作治疗时间轴
          </h4>
        </div>
        <p className="text-xs text-muted-foreground mt-0.5">
          点击时间节点查看具体干预措施与监测指标
        </p>
      </div>

      {/* 时间轴导航 */}
      <div className="px-3 py-3 border-b border-border overflow-x-auto">
        <div className="flex items-center gap-0 min-w-max">
          {timePoints.map((point, idx) => {
            const isActive = activePoint === point.id;
            const isLast = idx === timePoints.length - 1;
            return (
              <div key={point.id} className="flex items-center">
                {/* 节点按钮 */}
                <button
                  onClick={() => { setActivePoint(point.id); setActiveTab("interventions"); }}
                  className="flex flex-col items-center gap-1 px-2 py-1.5 rounded-lg transition-all duration-200"
                  style={{
                    background: isActive ? point.bgColor : "transparent",
                    border: isActive ? `1.5px solid ${point.borderColor}` : "1.5px solid transparent",
                    minWidth: 52,
                  }}
                >
                  {/* 圆形节点 */}
                  <div
                    className="flex items-center justify-center rounded-full transition-all duration-200"
                    style={{
                      width: 32,
                      height: 32,
                      background: isActive ? point.phaseColor : "var(--muted)",
                      color: isActive ? "white" : "var(--muted-foreground)",
                      boxShadow: isActive ? `0 0 0 3px ${point.borderColor}` : "none",
                      transform: isActive ? "scale(1.1)" : "scale(1)",
                    }}
                  >
                    {point.icon}
                  </div>
                  {/* 时间标签 */}
                  <span
                    className="text-xs font-mono font-bold"
                    style={{
                      color: isActive ? point.phaseColor : "var(--muted-foreground)",
                      fontFamily: "'JetBrains Mono', monospace",
                      fontSize: 11,
                    }}
                  >
                    {point.timeShort}
                  </span>
                  {/* 阶段名 */}
                  <span
                    className="text-center leading-tight"
                    style={{
                      fontSize: 9,
                      color: isActive ? point.phaseColor : "var(--muted-foreground)",
                      fontWeight: isActive ? 600 : 400,
                      maxWidth: 48,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {point.phase}
                  </span>
                </button>

                {/* 连接线 */}
                {!isLast && (
                  <div
                    className="flex-shrink-0"
                    style={{
                      width: 16,
                      height: 2,
                      background: `linear-gradient(90deg, ${timePoints[idx].phaseColor}60, ${timePoints[idx + 1].phaseColor}60)`,
                      borderRadius: 1,
                    }}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      {/* 内容区 */}
      <div className="p-4">
        {/* 当前节点摘要 */}
        <div
          className="rounded-lg p-3 mb-4"
          style={{
            background: active.bgColor,
            border: `1.5px solid ${active.borderColor}`,
          }}
        >
          <div className="flex items-center gap-2 mb-1">
            <span style={{ color: active.phaseColor }}>{active.icon}</span>
            <span
              className="text-sm font-bold"
              style={{ color: active.phaseColor, fontFamily: "'JetBrains Mono', monospace" }}
            >
              {active.time}
            </span>
            <span
              className="text-xs px-2 py-0.5 rounded-full font-medium"
              style={{ background: active.phaseColor, color: "white", fontSize: 10 }}
            >
              {active.phase}
            </span>
          </div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--foreground)" }}>
            {active.summary}
          </p>
          {/* 核心分子机制 */}
          {active.keyMolecule && (
            <div
              className="mt-2 flex items-start gap-1.5 text-xs"
              style={{ color: "var(--muted-foreground)" }}
            >
              <Microscope size={11} className="flex-shrink-0 mt-0.5" />
              <span>
                <span className="font-mono font-semibold" style={{ color: active.phaseColor }}>
                  {active.keyMolecule}
                </span>
                {" — "}
                {active.keyMoleculeNote}
              </span>
            </div>
          )}
        </div>

        {/* Tab 切换 */}
        <div className="flex gap-1 mb-3 p-1 rounded-lg" style={{ background: "var(--muted)" }}>
          <button
            onClick={() => setActiveTab("interventions")}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200"
            style={{
              background: activeTab === "interventions" ? "var(--card)" : "transparent",
              color: activeTab === "interventions" ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: activeTab === "interventions" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
            }}
          >
            <Syringe size={12} />
            干预措施 ({active.interventions.length})
          </button>
          <button
            onClick={() => setActiveTab("monitoring")}
            className="flex-1 flex items-center justify-center gap-1.5 py-1.5 rounded-md text-xs font-medium transition-all duration-200"
            style={{
              background: activeTab === "monitoring" ? "var(--card)" : "transparent",
              color: activeTab === "monitoring" ? "var(--foreground)" : "var(--muted-foreground)",
              boxShadow: activeTab === "monitoring" ? "0 1px 3px rgba(0,0,0,0.1)" : "none",
            }}
          >
            <Activity size={12} />
            监测指标 ({active.monitoring.length})
          </button>
        </div>

        {/* 干预措施列表 */}
        {activeTab === "interventions" && (
          <div className="space-y-2">
            {active.interventions.map((item, idx) => {
              const pCfg = priorityConfig[item.priority];
              return (
                <InterventionCard key={idx} item={item} pCfg={pCfg} />
              );
            })}
          </div>
        )}

        {/* 监测指标列表 */}
        {activeTab === "monitoring" && (
          <div className="space-y-2">
            {active.monitoring.map((item, idx) => (
              <div
                key={idx}
                className="rounded-lg p-3 flex items-start gap-3"
                style={{
                  background: item.critical ? "rgba(192,57,43,0.04)" : "var(--muted)",
                  border: `1px solid ${item.critical ? "rgba(192,57,43,0.2)" : "var(--border)"}`,
                }}
              >
                <div
                  className="flex-shrink-0 mt-0.5"
                  style={{ color: item.critical ? "#c0392b" : "#2563eb" }}
                >
                  {item.critical ? <TrendingDown size={14} /> : <Eye size={14} />}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-0.5">
                    <span
                      className="text-xs font-semibold"
                      style={{ color: item.critical ? "#c0392b" : "var(--foreground)" }}
                    >
                      {item.label}
                    </span>
                    {item.critical && (
                      <span
                        className="text-xs px-1.5 py-0.5 rounded"
                        style={{ background: "rgba(192,57,43,0.1)", color: "#c0392b", fontSize: 9 }}
                      >
                        关键
                      </span>
                    )}
                  </div>
                  <p className="text-xs" style={{ color: "var(--foreground)", opacity: 0.85 }}>
                    目标：{item.target}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    频率：{item.frequency}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function InterventionCard({
  item,
  pCfg,
}: {
  item: InterventionItem;
  pCfg: { label: string; color: string; bg: string; border: string };
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <div
      className="rounded-lg overflow-hidden"
      style={{ border: `1px solid ${pCfg.border}`, background: "var(--card)" }}
    >
      <button
        className="w-full flex items-start gap-2.5 p-3 text-left"
        onClick={() => setExpanded(!expanded)}
      >
        {/* 优先级标签 */}
        <div
          className="flex-shrink-0 mt-0.5 px-1.5 py-0.5 rounded text-xs font-bold"
          style={{ background: pCfg.bg, color: pCfg.color, fontSize: 9, whiteSpace: "nowrap" }}
        >
          {pCfg.label}
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xs font-semibold leading-snug" style={{ color: "var(--foreground)" }}>
            {item.action}
          </p>
        </div>
        <div className="flex-shrink-0 text-muted-foreground mt-0.5">
          {expanded ? <ChevronUp size={13} /> : <ChevronDown size={13} />}
        </div>
      </button>

      {expanded && (
        <div
          className="px-3 pb-3 space-y-2"
          style={{ borderTop: `1px solid ${pCfg.border}` }}
        >
          <div className="pt-2">
            <p className="text-xs font-medium mb-1" style={{ color: pCfg.color }}>操作细节</p>
            <p className="text-xs leading-relaxed text-muted-foreground">{item.detail}</p>
          </div>
          <div
            className="rounded p-2"
            style={{ background: "rgba(30,58,95,0.04)", borderLeft: "2px solid oklch(0.28 0.08 255)" }}
          >
            <p className="text-xs font-medium mb-0.5" style={{ color: "oklch(0.28 0.08 255)" }}>
              分子机制依据
            </p>
            <p className="text-xs leading-relaxed text-muted-foreground">{item.rationale}</p>
          </div>
        </div>
      )}
    </div>
  );
}
