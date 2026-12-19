"use client";

type Template = {
  id: string;
  name: string;
  tag: string;
  desc: string;
  accent: string;
  variant: "classic" | "modern" | "executive" | "technical" | "minimal" | "sidebar" | "elegant" | "bold";
};

const templates: Template[] = [
  { id: "professional", name: "ATS Classic", tag: "ATS FRIENDLY", desc: "Timeless single-column layout for broad compatibility.", accent: "#245b45", variant: "classic" },
  { id: "modern", name: "Modern Pro", tag: "CONTEMPORARY", desc: "Confident header with crisp visual hierarchy.", accent: "#183b35", variant: "modern" },
  { id: "executive", name: "Executive Elite", tag: "LEADERSHIP", desc: "Refined typography for senior professionals.", accent: "#8b6b3f", variant: "executive" },
  { id: "technical", name: "Tech Specialist", tag: "TECH & IT", desc: "Skills-forward layout for technical careers.", accent: "#245b78", variant: "technical" },
  { id: "minimal", name: "Minimal ATS", tag: "CLEAN & SIMPLE", desc: "Compact, distraction-free and easy to scan.", accent: "#343a40", variant: "minimal" },
  { id: "sidebar", name: "Sidebar Pro", tag: "TWO COLUMN", desc: "Split layout for skills, contact and experience.", accent: "#285b50", variant: "sidebar" },
  { id: "elegant", name: "Elegant Editorial", tag: "PREMIUM", desc: "Serif-inspired styling with subtle details.", accent: "#76516b", variant: "elegant" },
  { id: "bold", name: "Bold Impact", tag: "CREATIVE PRO", desc: "High-contrast profile for modern roles.", accent: "#a64f32", variant: "bold" }
];

function Lines({ x, y, color = "#d7ded9", widths = [150, 136, 112] }: { x: number; y: number; color?: string; widths?: number[] }) {
  return <g>{widths.map((w, i) => <rect key={i} x={x} y={y + i * 9} width={w} height="3.5" rx="1.75" fill={color} />)}</g>;
}

function Section({ x, y, accent, width = 160, title = true }: { x: number; y: number; accent: string; width?: number; title?: boolean }) {
  return <g>
    {title && <><rect x={x} y={y} width={Math.min(78, width * .48)} height="4" rx="2" fill={accent} /><rect x={x} y={y + 8} width={width} height="1.5" fill="#e7ece8" /></>}
    <Lines x={x} y={y + (title ? 17 : 0)} widths={[width, width * .91, width * .73]} />
  </g>;
}

function ResumePreview({ template }: { template: Template }) {
  const a = template.accent;
  const side = template.variant === "sidebar";
  const modern = template.variant === "modern";
  const bold = template.variant === "bold";
  const minimal = template.variant === "minimal";
  const elegant = template.variant === "elegant";
  return (
    <svg viewBox="0 0 210 297" role="img" aria-label={template.name + " resume page preview"} width="100%" height="100%" preserveAspectRatio="xMidYMid meet" style={{ display: "block", background: "#fff" }}>
      <rect x="0" y="0" width="210" height="297" fill="#fff" />
      {side ? <>
        <rect x="0" y="0" width="70" height="297" fill="#edf3ef" />
        <rect x="13" y="18" width="43" height="7" rx="2" fill={a} />
        <rect x="13" y="31" width="34" height="3" rx="1.5" fill="#9aa9a0" />
        <Section x={13} y={57} accent={a} width={43} />
        <Section x={13} y={111} accent={a} width={43} />
        <rect x="88" y="20" width="102" height="10" rx="2" fill={a} />
        <rect x="88" y="37" width="74" height="4" rx="2" fill="#aab6ae" />
        <Section x={88} y={66} accent={a} width={102} />
        <Section x={88} y={127} accent={a} width={102} />
        <Section x={88} y={188} accent={a} width={102} />
      </> : <>
        {modern && <rect x="0" y="0" width="210" height="76" fill={a} />}
        {bold && <rect x="0" y="0" width="7" height="297" fill={a} />}
        {elegant && <rect x="22" y="16" width="166" height="1.5" fill={a} />}
        <rect x={minimal ? 62 : 25} y={modern ? 19 : elegant ? 31 : 24} width={minimal ? 86 : 132} height="10" rx="2" fill={modern ? "#fff" : a} />
        <rect x={minimal ? 75 : 25} y={modern ? 37 : elegant ? 47 : 40} width={minimal ? 60 : 87} height="4" rx="2" fill={modern ? "#b8cbc1" : "#9eaaa2"} />
        <rect x={25} y={modern ? 57 : elegant ? 61 : 55} width="160" height="1.5" fill={modern ? "#78958a" : "#e4eae5"} />
        <Section x={25} y={modern ? 88 : elegant ? 82 : 78} accent={a} width={160} />
        <Section x={25} y={modern ? 145 : elegant ? 139 : 139} accent={a} width={160} />
        {template.variant === "technical" && <g>{[0,1,2,3,4,5].map(i => <rect key={i} x={25 + (i % 3) * 56} y={202 + Math.floor(i / 3) * 14} width="49" height="7" rx="2" fill={a} opacity=".16" />)}</g>}
        <Section x={25} y={template.variant === "technical" ? 245 : 211} accent={a} width={160} />
        {elegant && <rect x="25" y="275" width="160" height="1.5" fill={a} />}
      </>}
    </svg>
  );
}

export default function ResumeTemplateGallery({ selected, onSelect }: { selected: string; onSelect: (id: string) => void }) {
  return (
    <section className="space-y-4">
      <div className="flex flex-wrap items-end justify-between gap-2">
        <div>
          <p className="text-[10px] font-bold tracking-[.2em] text-[#7d8d82]">THE FOGE RESUME COLLECTION</p>
          <h2 className="mt-1 text-lg font-bold text-slate-900">Premium resume templates</h2>
          <p className="mt-1 text-xs text-slate-500">Choose a design to open it in Resume Studio. Your content stays yours.</p>
        </div>
        <span className="rounded-full border border-[#dfe8e1] bg-white px-3 py-1.5 text-[10px] font-semibold text-[#52705c]">8 professional layouts</span>
      </div>
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {templates.map(template => (
          <button
            type="button"
            key={template.id}
            onClick={() => onSelect(template.id)}
            aria-pressed={selected === template.id}
            className={"group min-w-0 rounded-2xl border bg-white p-3 text-left transition-all hover:-translate-y-1 hover:shadow-lg " + (selected === template.id ? "border-[#2c7652] ring-2 ring-[#dceee2] shadow-md" : "border-[#e4ebe5] hover:border-[#9ab9a3]")}
          >
            <div className="flex h-[250px] items-center justify-center overflow-hidden rounded-xl bg-[#edf2ee] p-3">
              <div className="h-full w-auto max-w-full overflow-hidden border border-[#d9e0da] bg-white shadow-[0_4px_14px_rgba(15,23,42,.16)]" style={{ aspectRatio: "210 / 297", width: "auto", minWidth: 0 }}>
                <ResumePreview template={template} />
              </div>
            </div>
            <div className="flex items-center justify-between gap-2 pt-3">
              <span className="text-[9px] font-bold tracking-[.13em]" style={{ color: template.accent }}>{template.tag}</span>
              <span className="text-[9px] font-semibold text-slate-400">A4 PREVIEW</span>
            </div>
            <h3 className="mt-1 text-sm font-bold text-slate-900">{template.name}</h3>
            <p className="mt-1 min-h-[32px] text-[10px] leading-4 text-slate-500">{template.desc}</p>
            <span className="mt-3 inline-flex items-center gap-1 text-[10px] font-bold text-[#246b4a] group-hover:gap-2">Use this template <span aria-hidden="true">→</span></span>
            {selected === template.id && <span className="mt-2 block text-[9px] font-bold text-[#246b4a]">SELECTED</span>}
          </button>
        ))}
      </div>
    </section>
  );
}
