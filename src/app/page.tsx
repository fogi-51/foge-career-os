"use client";
import { useState } from "react";
import { Activity, ArrowDownRight, ArrowRight, Bell, BriefcaseBusiness, Check, ChevronDown, CircleHelp, FileCheck2, FileText, Gauge, LayoutDashboard, Linkedin, Menu, Plus, Search, Settings2, Sparkles, Target, TrendingUp, UploadCloud, X } from "lucide-react";

const nav = [
  { label: "Overview", icon: LayoutDashboard },
  { label: "Resume Builder", icon: FileText },
  { label: "ATS Checker", icon: Gauge },
  { label: "Job Tracker", icon: BriefcaseBusiness },
  { label: "Cover Letters", icon: FileCheck2 },
  { label: "Interview Prep", icon: Target },
  { label: "LinkedIn Optimizer", icon: Linkedin }
];
const tasks = [
  { title: "Add your latest resume", detail: "Give Career OS a starting point", done: false },
  { title: "Save a target job description", detail: "Unlock tailored ATS insights", done: false },
  { title: "Set your career goal", detail: "Define the role you want next", done: true }
];
const applications = [
  { company: "Northstar Labs", role: "IT Systems Administrator", stage: "Interview", color: "bg-amber-50 text-amber-700", date: "Dec 16" },
  { company: "Vertex Digital", role: "Senior IT Executive", stage: "Applied", color: "bg-blue-50 text-blue-700", date: "Dec 14" },
  { company: "Cloudline Tech", role: "Infrastructure Engineer", stage: "Shortlisted", color: "bg-emerald-50 text-emerald-700", date: "Dec 11" }
];
export default function Home() {
  const [active, setActive] = useState("Overview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [completed, setCompleted] = useState([false, false, true]);
  const [notice, setNotice] = useState("");
  const doneCount = completed.filter(Boolean).length;
  const choose = (label: string) => { setActive(label); setMenuOpen(false); if(label !== "Overview") setNotice(label + " workspace is being prepared. Your dashboard is ready to explore."); };
  return <div className="min-h-screen lg:flex">
    <aside className={`fixed inset-y-0 left-0 z-40 flex w-[258px] flex-col border-r border-[#e9eeea] bg-white px-5 py-6 transition-transform lg:static lg:translate-x-0 ${menuOpen ? "translate-x-0" : "-translate-x-full"}`}>
      <div className="mb-9 flex items-center justify-between px-1">
        <div className="flex items-center gap-3"><div className="grid h-10 w-10 place-items-center rounded-2xl bg-[#1f6b50] text-white"><Sparkles size={20}/></div><div><div className="text-[17px] font-black tracking-tight">FOGE <span className="text-[#1f6b50]">Career OS</span></div><div className="text-[10px] font-bold uppercase tracking-[.19em] text-[#91a097]">Career command center</div></div></div>
        <button className="lg:hidden" onClick={()=>setMenuOpen(false)} aria-label="Close menu"><X size={19}/></button>
      </div>
      <div className="mb-3 px-3 text-[10px] font-bold uppercase tracking-[.18em] text-[#9aa69f]">Workspace</div>
      <nav className="space-y-1">{nav.map(item => { const Icon=item.icon; return <button key={item.label} onClick={()=>choose(item.label)} className={`sidebar-link w-full text-left ${active===item.label?"active":""}`}><Icon size={17}/><span>{item.label}</span>{item.label==="ATS Checker" && <span className="ml-auto rounded-full bg-[#f0f3f0] px-2 py-0.5 text-[9px]">AI</span>}</button>})}</nav>
      <div className="mt-auto">
        <div className="mb-4 rounded-2xl bg-[#f2f7f3] p-4"><div className="mb-2 flex items-center gap-2 text-xs font-bold text-[#285e46]"><Sparkles size={14}/> Career momentum</div><p className="text-[11px] leading-5 text-[#718078]">Small, consistent steps make the next opportunity easier to reach.</p><div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#dce9df]"><div className="h-full w-[38%] rounded-full bg-[#39845f]"/></div><div className="mt-2 text-[10px] font-semibold text-[#64806e]">Getting started · 38%</div></div>
        <button className="sidebar-link w-full"><Settings2 size={17}/> Settings</button><button className="sidebar-link w-full"><CircleHelp size={17}/> Help center</button>
        <div className="mt-4 flex items-center gap-3 border-t border-[#edf0ed] pt-4"><div className="grid h-9 w-9 place-items-center rounded-full bg-[#e9f1eb] text-xs font-black text-[#286448]">MA</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">Your workspace</div><div className="text-[10px] text-[#929d96]">Free preview</div></div><ChevronDown size={15} className="text-[#9aa69f]"/></div>
      </div>
    </aside>
    {menuOpen && <button className="fixed inset-0 z-30 bg-black/20 lg:hidden" onClick={()=>setMenuOpen(false)} aria-label="Close navigation"/>}
    <main className="min-w-0 flex-1">
      <header className="sticky top-0 z-20 flex h-[76px] items-center justify-between border-b border-[#e9eeea] bg-[#f7f8f6]/90 px-5 backdrop-blur-xl md:px-9">
        <div className="flex items-center gap-3"><button className="lg:hidden" onClick={()=>setMenuOpen(true)} aria-label="Open menu"><Menu size={20}/></button><div><div className="text-[11px] font-semibold text-[#8b9890]">Monday, December 18, 2026</div><div className="text-sm font-bold">{active}</div></div></div>
        <div className="flex items-center gap-3"><button className="hidden h-9 items-center gap-2 rounded-xl border border-[#e5eae6] bg-white px-3 text-[11px] font-semibold text-[#738078] sm:flex"><Search size={14}/> Search workspace <kbd className="rounded bg-[#f2f4f2] px-1.5 py-0.5 text-[9px]">⌘ K</kbd></button><button className="relative grid h-9 w-9 place-items-center rounded-xl border border-[#e5eae6] bg-white text-[#68766e]" aria-label="Notifications"><Bell size={16}/><span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#e99a53]"/></button><div className="grid h-9 w-9 place-items-center rounded-full bg-[#dcebe0] text-[11px] font-black text-[#286448]">MA</div></div>
      </header>
      <div className="mx-auto max-w-[1450px] px-5 py-8 md:px-9 md:py-10">
        <section className="relative overflow-hidden rounded-[24px] bg-[#173d2d] p-7 text-white shadow-soft md:p-9">
          <div className="absolute -right-12 -top-24 h-72 w-72 rounded-full border border-white/10"/><div className="absolute right-20 top-10 h-44 w-44 rounded-full border border-white/10"/>
          <div className="relative max-w-2xl"><div className="mb-4 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1.5 text-[10px] font-bold tracking-wide text-[#d4e8da]"><Sparkles size={12}/> YOUR NEXT CHAPTER STARTS HERE</div><h1 className="max-w-xl text-3xl font-semibold leading-[1.15] tracking-[-.045em] md:text-[42px]">Build a career that<br/><span className="text-[#a9d8b7]">moves you forward.</span></h1><p className="mt-4 max-w-lg text-sm leading-6 text-[#c5d8cb]">Your resume, job search, and interview prep. All in one focused workspace, built to turn career goals into real progress.</p><div className="mt-7 flex flex-wrap gap-3"><button onClick={()=>choose("Resume Builder")} className="inline-flex items-center gap-2 rounded-xl bg-white px-4 py-3 text-xs font-bold text-[#194631] transition hover:bg-[#e9f3ec]"><Plus size={15}/> Build my resume</button><button onClick={()=>choose("ATS Checker")} className="inline-flex items-center gap-2 rounded-xl border border-white/25 px-4 py-3 text-xs font-bold text-white transition hover:bg-white/10">Check ATS score <ArrowRight size={14}/></button></div></div>
          <div className="absolute bottom-7 right-8 hidden h-36 w-36 items-center justify-center rounded-full border border-white/10 bg-white/[.04] lg:flex"><div className="text-center"><div className="text-4xl font-light tracking-tight">01</div><div className="mt-1 text-[9px] font-bold uppercase tracking-[.2em] text-[#a9d8b7]">One step at a time</div></div></div>
        </section>
        <div className="mt-8 flex flex-wrap items-end justify-between gap-3"><div><h2 className="text-lg font-bold tracking-tight">Your career at a glance</h2><p className="mt-1 text-xs text-[#8b9890]">A clear view of the work that moves you forward.</p></div><button onClick={()=>setNotice("Your career insights will appear here as you add activity.")} className="text-xs font-bold text-[#26704f]">View insights <ArrowRight size={13} className="ml-1 inline"/></button></div>
        <section className="mt-4 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {[{label:"Applications",value:"08",change:"+2 this week",icon:BriefcaseBusiness},{label:"Resume strength",value:"--",change:"Run your first ATS scan",icon:FileCheck2},{label:"Interviews",value:"02",change:"1 upcoming",icon:Target},{label:"Profile views",value:"--",change:"Connect LinkedIn",icon:TrendingUp}].map((m,i)=>{const Icon=m.icon;return <div className="panel p-5" key={m.label}><div className="flex items-center justify-between"><span className="text-xs font-semibold text-[#7f8c84]">{m.label}</span><div className="grid h-8 w-8 place-items-center rounded-xl bg-[#f0f5f1] text-[#347653]"><Icon size={16}/></div></div><div className="metric mt-4 text-[32px] font-semibold">{m.value}</div><div className="mt-1 text-[10px] font-semibold text-[#7e9a88]">{m.change}</div></div>})}
        </section>
        {notice && <div className="mt-5 flex items-center justify-between rounded-xl border border-[#dcebe0] bg-[#f0f7f2] px-4 py-3 text-xs text-[#32664a]"><span>{notice}</span><button onClick={()=>setNotice("")} aria-label="Dismiss"><X size={14}/></button></div>}
        <section className="mt-8 grid gap-5 xl:grid-cols-[1.2fr_.8fr]">
          <div className="panel p-5 md:p-6"><div className="flex items-start justify-between"><div><h3 className="text-sm font-bold">Application pipeline</h3><p className="mt-1 text-[11px] text-[#929d96]">Keep every opportunity moving.</p></div><button onClick={()=>choose("Job Tracker")} className="text-[11px] font-bold text-[#26704f]">Open tracker <ArrowRight size={12} className="ml-1 inline"/></button></div><div className="mt-5 space-y-3">{applications.map((a)=><div key={a.company} className="flex items-center gap-3 rounded-xl border border-[#edf0ed] p-3"><div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-[#f0f4f1] text-xs font-black text-[#47715a]">{a.company.slice(0,1)}</div><div className="min-w-0 flex-1"><div className="truncate text-xs font-bold">{a.company}</div><div className="mt-1 truncate text-[10px] text-[#929d96]">{a.role}</div></div><span className={`rounded-full px-2.5 py-1 text-[9px] font-bold ${a.color}`}>{a.stage}</span><span className="hidden text-[10px] text-[#a0aaa3] sm:block">{a.date}</span></div>)}</div><button onClick={()=>choose("Job Tracker")} className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-[#cddbd1] py-3 text-[11px] font-bold text-[#4b7b5d] hover:bg-[#f6faf7]"><Plus size={14}/> Add an application</button></div>
          <div className="panel p-5 md:p-6"><div className="flex items-start justify-between"><div><h3 className="text-sm font-bold">Your getting-started list</h3><p className="mt-1 text-[11px] text-[#929d96]">A few basics to unlock your workspace.</p></div><span className="rounded-full bg-[#edf5ef] px-2.5 py-1 text-[10px] font-bold text-[#347653]">{doneCount}/3 done</span></div><div className="mt-5 h-1.5 overflow-hidden rounded-full bg-[#edf1ed]"><div className="h-full rounded-full bg-[#39845f] transition-all" style={{width:`${doneCount/3*100}%`}}/></div><div className="mt-4 space-y-4">{tasks.map((task,i)=><button key={task.title} onClick={()=>setCompleted(old=>old.map((v,j)=>j===i?!v:v))} className="flex w-full items-start gap-3 text-left"><span className={`mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full border ${completed[i]?"border-[#39845f] bg-[#39845f] text-white":"border-[#d7dfd9] text-transparent"}`}><Check size={12}/></span><span className="flex-1"><span className={`block text-xs font-bold ${completed[i]?"text-[#8c9991] line-through":"text-[#34443a]"}`}>{task.title}</span><span className="mt-1 block text-[10px] text-[#9aa59e]">{task.detail}</span></span><ArrowRight size={13} className="mt-1 text-[#b0bbb3]"/></button>)}</div></div>
        </section>
        <section className="mt-5 grid gap-5 lg:grid-cols-2">
          <div className="panel flex items-center gap-4 p-5"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#f0f5f1] text-[#347653]"><UploadCloud size={20}/></div><div className="min-w-0 flex-1"><h3 className="text-xs font-bold">Bring your resume</h3><p className="mt-1 text-[10px] leading-5 text-[#929d96]">Upload a PDF or DOCX to start building your career profile.</p></div><button onClick={()=>choose("Resume Builder")} className="rounded-xl bg-[#1f6b50] px-3 py-2 text-[10px] font-bold text-white hover:bg-[#18583f]">Get started</button></div>
          <div className="panel flex items-center gap-4 p-5"><div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-[#fff5e9] text-[#b97835]"><Activity size={20}/></div><div className="min-w-0 flex-1"><h3 className="text-xs font-bold">Turn job posts into a plan</h3><p className="mt-1 text-[10px] leading-5 text-[#929d96]">Compare your experience with a role and find the gaps that matter.</p></div><button onClick={()=>choose("ATS Checker")} className="rounded-xl border border-[#e7ece8] px-3 py-2 text-[10px] font-bold text-[#496253] hover:bg-[#f6faf7]">Explore ATS</button></div>
        </section>
        <footer className="mt-10 flex flex-wrap items-center justify-between gap-3 border-t border-[#e7ece8] py-5 text-[10px] text-[#9aa59e]"><span>© 2026 FOGE IO. Built for your next move.</span><span className="flex items-center gap-4"><a href="#" className="hover:text-[#347653]">Privacy</a><a href="#" className="hover:text-[#347653]">Feedback</a><span className="flex items-center gap-1"><ArrowDownRight size={12}/> Made to move you forward</span></span></footer>
      </div>
    </main>
  </div>;
}