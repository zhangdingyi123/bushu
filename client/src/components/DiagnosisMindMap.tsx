/*
 * DiagnosisMindMap — 诊断思维导图
 * 以「急腹症」为根节点，展示从外科排除到代谢捕捉的临床推理树
 * 实现：纯CSS/React布局树 + 点击展开/收起 + 颜色编码
 * 移动端：垂直树；桌面端：水平展开树
 */
import { useState } from "react";
import { ChevronDown, ChevronRight, CheckCircle2, XCircle, AlertTriangle, Microscope, Dna } from "lucide-react";

interface TreeNode {
  id: string;
  label: string;
  sublabel?: string;
  type: "root" | "branch" | "exclude" | "support" | "confirm" | "key";
  children?: TreeNode[];
  detail?: string;
}

const tree: TreeNode = {
  id: "root",
  label: "急腹症",
  sublabel: "23岁女性 · 反复剧烈腹痛 · 影像学阴性",
  type: "root",
  children: [
    {
      id: "surgical",
      label: "外科急腹症",
      sublabel: "首要排除",
      type: "exclude",
      detail: "腹部 CT 无穿孔/梗阻/炎症证据；腹膜刺激征阴性；外科会诊不支持手术干预。",
      children: [
        { id: "appendicitis", label: "急性阑尾炎", type: "exclude", detail: "CT 阑尾正常，McBurney 点无压痛，WBC 轻度升高但无感染征象。" },
        { id: "obstruction", label: "肠梗阻", type: "exclude", detail: "CT 无肠管扩张或气液平面，肠鸣音减弱但非消失。" },
        { id: "perforation", label: "消化道穿孔", type: "exclude", detail: "CT 无游离气体，腹膜刺激征阴性。" },
      ],
    },
    {
      id: "medical",
      label: "内科急腹症",
      sublabel: "系统性病因",
      type: "branch",
      children: [
        {
          id: "lead",
          label: "铅中毒",
          type: "exclude",
          detail: "血铅正常；ALA 升高但 PBG 不升高（铅抑制 ALAD 而非 HMBS）；无职业暴露史。",
        },
        {
          id: "ibs",
          label: "肠易激综合征",
          type: "exclude",
          detail: "IBS 不伴自主神经兴奋（心动过速、高血压）、低钠血症或尿色改变。",
        },
        {
          id: "adrenal",
          label: "肾上腺危象",
          type: "exclude",
          detail: "皮质醇正常；无色素沉着；无低血糖；ACTH 刺激试验正常。",
        },
        {
          id: "siadh-only",
          label: "单纯 SIADH",
          type: "exclude",
          detail: "SIADH 不能解释腹痛、心动过速和尿色改变的组合。低钠血症是 AIP 的伴随表现。",
        },
      ],
    },
    {
      id: "metabolic",
      label: "代谢性疾病",
      sublabel: "核心推理方向",
      type: "key",
      children: [
        {
          id: "porphyria-group",
          label: "肝性卟啉病",
          sublabel: "尿 PBG 升高 → 确认",
          type: "support",
          detail: "急性神经内脏症状 + 尿 PBG/ALA 显著升高 + 红棕色尿 → 急性肝性卟啉病发作。",
          children: [
            {
              id: "aip",
              label: "AIP（急性间歇性卟啉病）",
              sublabel: "✓ 最终诊断",
              type: "confirm",
              detail: "HMBS 基因杂合致病变异确认。三重诱因（低碳饮食+月经前期+药物）叠加，ALAS1 上调，HMBS 瓶颈显现。",
            },
            {
              id: "hcp",
              label: "遗传性粪卟啉病 (HCP)",
              type: "exclude",
              detail: "粪卟啉谱正常；CPOX 基因无变异。",
            },
            {
              id: "vp",
              label: "混合型卟啉病 (VP)",
              type: "exclude",
              detail: "无皮肤光敏表现；PPOX 基因无变异；粪卟啉谱正常。",
            },
          ],
        },
      ],
    },
  ],
};

const typeConfig = {
  root: { bg: "oklch(0.28 0.08 255)", text: "white", border: "oklch(0.28 0.08 255)", icon: null },
  branch: { bg: "rgba(37,99,235,0.08)", text: "oklch(0.28 0.08 255)", border: "rgba(37,99,235,0.25)", icon: null },
  exclude: { bg: "rgba(192,57,43,0.06)", text: "#c0392b", border: "rgba(192,57,43,0.2)", icon: <XCircle size={11} /> },
  support: { bg: "rgba(193,125,17,0.08)", text: "#c17d11", border: "rgba(193,125,17,0.25)", icon: <AlertTriangle size={11} /> },
  confirm: { bg: "rgba(39,174,96,0.1)", text: "#059669", border: "rgba(39,174,96,0.3)", icon: <CheckCircle2 size={11} /> },
  key: { bg: "rgba(124,58,237,0.08)", text: "#7c3aed", border: "rgba(124,58,237,0.25)", icon: <Microscope size={11} /> },
};

function TreeNodeCard({
  node,
  depth = 0,
  isLast = false,
}: {
  node: TreeNode;
  depth?: number;
  isLast?: boolean;
}) {
  const [expanded, setExpanded] = useState(depth < 2);
  const [showDetail, setShowDetail] = useState(false);
  const config = typeConfig[node.type];
  const hasChildren = node.children && node.children.length > 0;

  return (
    <div className="relative">
      {/* 连接线 */}
      {depth > 0 && (
        <div
          className="absolute left-0 top-0"
          style={{
            width: 16,
            height: "calc(50% + 1px)",
            borderLeft: "1.5px solid oklch(0.85 0.01 255)",
            borderBottom: "1.5px solid oklch(0.85 0.01 255)",
            borderBottomLeftRadius: 4,
          }}
        />
      )}

      <div style={{ paddingLeft: depth > 0 ? 20 : 0 }}>
        {/* 节点卡片 */}
        <div
          className="mb-2 rounded-lg overflow-hidden"
          style={{
            border: `1.5px solid ${config.border}`,
            background: node.type === "root" ? config.bg : "var(--card)",
          }}
        >
          <button
            className="w-full flex items-center gap-2 px-3 py-2 text-left"
            onClick={() => {
              if (hasChildren) setExpanded(!expanded);
              if (node.detail) setShowDetail(!showDetail);
            }}
          >
            {/* 类型图标 */}
            {config.icon && (
              <span className="flex-shrink-0" style={{ color: config.text }}>
                {config.icon}
              </span>
            )}
            {node.type === "confirm" && (
              <span className="flex-shrink-0" style={{ color: "#059669" }}>
                <Dna size={11} />
              </span>
            )}

            {/* 标签 */}
            <div className="flex-1 min-w-0">
              <span
                className="text-xs font-semibold block truncate"
                style={{
                  color: node.type === "root" ? "white" : config.text,
                  fontFamily: node.type === "root" ? "'Noto Serif SC', serif" : undefined,
                }}
              >
                {node.label}
              </span>
              {node.sublabel && (
                <span
                  className="text-xs block truncate"
                  style={{
                    color: node.type === "root" ? "rgba(255,255,255,0.75)" : "var(--muted-foreground)",
                    fontSize: 10,
                  }}
                >
                  {node.sublabel}
                </span>
              )}
            </div>

            {/* 展开/收起图标 */}
            {(hasChildren || node.detail) && (
              <span className="flex-shrink-0 text-muted-foreground">
                {hasChildren
                  ? (expanded ? <ChevronDown size={13} /> : <ChevronRight size={13} />)
                  : (showDetail ? <ChevronDown size={13} /> : <ChevronRight size={13} />)
                }
              </span>
            )}
          </button>

          {/* 详情展开 */}
          {showDetail && node.detail && (
            <div
              className="px-3 pb-2 text-xs leading-relaxed"
              style={{
                color: "var(--muted-foreground)",
                background: `${config.border}08`,
                borderTop: `1px solid ${config.border}`,
              }}
            >
              {node.detail}
            </div>
          )}
        </div>

        {/* 子节点 */}
        {hasChildren && expanded && (
          <div className="relative ml-4 pl-0">
            {/* 垂直连接线 */}
            <div
              className="absolute left-0 top-0"
              style={{
                width: 1.5,
                height: `calc(100% - 20px)`,
                background: "oklch(0.88 0.01 255)",
              }}
            />
            {node.children!.map((child, idx) => (
              <TreeNodeCard
                key={child.id}
                node={child}
                depth={depth + 1}
                isLast={idx === node.children!.length - 1}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default function DiagnosisMindMap() {
  return (
    <div className="medical-card p-4 mt-5 animate-fade-in-up">
      {/* 标题 */}
      <div className="flex items-center gap-2 mb-4">
        <Microscope size={15} style={{ color: "oklch(0.28 0.08 255)" }} />
        <h4 className="text-sm font-semibold" style={{ fontFamily: "'Noto Serif SC', serif" }}>
          临床推理树：从「急腹症」到「代谢指纹」
        </h4>
      </div>

      {/* 图例 */}
      <div className="flex flex-wrap gap-2 mb-4 pb-3 border-b border-border">
        {[
          { type: "exclude", label: "排除" },
          { type: "support", label: "支持" },
          { type: "confirm", label: "确认" },
          { type: "key", label: "核心方向" },
        ].map((item) => {
          const cfg = typeConfig[item.type as keyof typeof typeConfig];
          return (
            <div key={item.type} className="flex items-center gap-1">
              <div
                className="w-2.5 h-2.5 rounded-sm"
                style={{ background: cfg.bg, border: `1.5px solid ${cfg.border}` }}
              />
              <span className="text-xs text-muted-foreground">{item.label}</span>
            </div>
          );
        })}
        <span className="text-xs text-muted-foreground ml-1">· 点击节点展开详情</span>
      </div>

      {/* 思维导图树 */}
      <div className="overflow-x-auto">
        <div style={{ minWidth: 280 }}>
          <TreeNodeCard node={tree} depth={0} />
        </div>
      </div>
    </div>
  );
}
