import { useState, useRef, useEffect, useCallback } from "react";

// ═══════════════════════════════════════════════════════════════════
// HELIX v3 — "The Strava of Longevity"
// Outcomes-first. You don't buy peptides. You buy a better life.
// ═══════════════════════════════════════════════════════════════════

// ─── OUTCOME CATEGORIES ──────────────────────────────────────────
const OUTCOME_CATEGORIES = [
  {
    id: "energy",
    label: "Energy & Vitality",
    icon: "⚡",
    color: "#FFD166",
    unit: "/10",
    type: "score",
    description: "Daily energy levels, fatigue, afternoon crashes",
    metrics: [
      { id: "energy_score", label: "Daily Energy", unit: "/10", type: "score", min: 1, max: 10 },
      { id: "fatigue", label: "Fatigue Level", unit: "/10", type: "score", min: 1, max: 10, invert: true },
      { id: "afternoon_crash", label: "Afternoon Crash", unit: "days/wk", type: "number", min: 0, max: 7, invert: true },
    ],
  },
  {
    id: "sleep",
    label: "Sleep Quality",
    icon: "🌙",
    color: "#7B6FFF",
    unit: "/10",
    type: "score",
    description: "Hours slept, sleep quality score, morning readiness",
    metrics: [
      { id: "sleep_quality", label: "Sleep Quality", unit: "/10", type: "score", min: 1, max: 10 },
      { id: "sleep_hours", label: "Hours Slept", unit: "hrs", type: "number", min: 0, max: 12 },
      { id: "morning_readiness", label: "Morning Readiness", unit: "/10", type: "score", min: 1, max: 10 },
    ],
  },
  {
    id: "body",
    label: "Body Composition",
    icon: "💪",
    color: "#00FFD1",
    unit: "lbs",
    type: "number",
    description: "Weight, body fat %, lean mass, waist",
    metrics: [
      { id: "weight", label: "Body Weight", unit: "lbs", type: "number", min: 80, max: 400 },
      { id: "body_fat", label: "Body Fat %", unit: "%", type: "number", min: 3, max: 50, invert: true },
      { id: "waist", label: "Waist Circumference", unit: "in", type: "number", min: 24, max: 60, invert: true },
    ],
  },
  {
    id: "hormones",
    label: "Hormonal Markers",
    icon: "🧬",
    color: "#FF4D6D",
    unit: "ng/dL",
    type: "number",
    description: "Testosterone, IGF-1, cortisol from bloodwork",
    metrics: [
      { id: "testosterone", label: "Total Testosterone", unit: "ng/dL", type: "number", min: 100, max: 2000 },
      { id: "igf1", label: "IGF-1", unit: "ng/mL", type: "number", min: 50, max: 500 },
      { id: "cortisol", label: "Cortisol (AM)", unit: "mcg/dL", type: "number", min: 5, max: 30, invert: true },
    ],
  },
  {
    id: "recovery",
    label: "Recovery",
    icon: "🩹",
    color: "#00C4FF",
    unit: "/10",
    type: "score",
    description: "Training readiness, soreness, injury status",
    metrics: [
      { id: "training_readiness", label: "Training Readiness", unit: "/10", type: "score", min: 1, max: 10 },
      { id: "doms", label: "Soreness (DOMS)", unit: "/10", type: "score", min: 1, max: 10, invert: true },
      { id: "injury_pain", label: "Injury/Pain Level", unit: "/10", type: "score", min: 0, max: 10, invert: true },
    ],
  },
  {
    id: "cognitive",
    label: "Mind & Mood",
    icon: "🧠",
    color: "#4DFFB4",
    unit: "/10",
    type: "score",
    description: "Mental clarity, focus, mood, libido",
    metrics: [
      { id: "mental_clarity", label: "Mental Clarity", unit: "/10", type: "score", min: 1, max: 10 },
      { id: "mood", label: "Mood", unit: "/10", type: "score", min: 1, max: 10 },
      { id: "libido", label: "Libido", unit: "/10", type: "score", min: 1, max: 10 },
    ],
  },
];

const ALL_METRICS = OUTCOME_CATEGORIES.flatMap(c => c.metrics.map(m => ({ ...m, categoryId: c.id, categoryLabel: c.label, categoryColor: c.color, categoryIcon: c.icon })));

// ─── PEPTIDE DATA (condensed) ─────────────────────────────────────
const PEPTIDES = [
  { id:"bpc157", name:"BPC-157", fullName:"Body Protection Compound 157", category:"Healing & Recovery", halfLife:"~4h", typicalDose:"250–500 mcg", typicalDoseMcg:300, frequency:"1–2x daily", storage:"Refrigerate after reconstitution", notes:"Gold standard for tendon, ligament, muscle, and gut repair.", color:"#00FFD1", emoji:"🩹", benefits:["Tendon repair","Gut healing","Anti-inflammatory","Joint health"], stacksWith:["TB-500","GHK-Cu"], goalTags:["healing","recovery"] },
  { id:"tb500", name:"TB-500", fullName:"Thymosin Beta-4 Fragment", category:"Healing & Recovery", halfLife:"~10d", typicalDose:"2–2.5 mg", typicalDoseMcg:2000, frequency:"2x weekly → 1x weekly", storage:"Freeze-dry, refrigerate after reconstitution", notes:"Promotes cell migration. Synergistic with BPC-157 — the Wolverine Stack.", color:"#00C4FF", emoji:"💪", benefits:["Muscle repair","Flexibility","Angiogenesis","Endurance"], stacksWith:["BPC-157","GHK-Cu"], goalTags:["healing","performance"] },
  { id:"ghkcu", name:"GHK-Cu", fullName:"Copper Peptide GHK-Cu", category:"Healing & Recovery", halfLife:"~24h", typicalDose:"1–2 mg", typicalDoseMcg:1000, frequency:"Daily", storage:"Refrigerate; light-sensitive", notes:"Stimulates collagen/elastin. Anti-inflammatory, antioxidant, skin & hair.", color:"#FFB347", emoji:"🥉", benefits:["Collagen synthesis","Wound healing","Skin","Hair growth"], stacksWith:["BPC-157","TB-500"], goalTags:["healing","aesthetics"] },
  { id:"ipamorelin", name:"Ipamorelin", fullName:"Ipamorelin Pentapeptide", category:"GH Secretagogues", halfLife:"~2h", typicalDose:"200–300 mcg", typicalDoseMcg:250, frequency:"2–3x daily", storage:"Refrigerate after reconstitution", notes:"Cleanest GH secretagogue. Minimal cortisol/prolactin side effects.", color:"#FF6B6B", emoji:"⚡", benefits:["GH release","Fat loss","Muscle gain","Sleep quality"], stacksWith:["CJC-1295"], goalTags:["muscle","fat-loss","sleep"] },
  { id:"cjc1295ipa", name:"CJC-1295 / Ipamorelin", fullName:"CJC-1295 + Ipamorelin Blend", category:"Stacks & Blends", halfLife:"CJC ~7d / Ipa ~2h", typicalDose:"200–300 mcg", typicalDoseMcg:250, frequency:"Daily before bed", storage:"Freeze-dry, refrigerate after reconstitution", notes:"Most popular GH stack. Sustained GHRH + clean pulsatile GH release.", color:"#FF4D6D", emoji:"🚀", benefits:["Amplified GH","Muscle growth","Fat loss","Recovery","Sleep"], stacksWith:["BPC-157","IGF-1 LR3"], goalTags:["muscle","fat-loss","anti-aging"] },
  { id:"tesamorelin", name:"Tesamorelin", fullName:"Tesamorelin GHRH Analogue", category:"GH Secretagogues", halfLife:"~26min (sustained)", typicalDose:"1–2 mg", typicalDoseMcg:1000, frequency:"Daily", storage:"Refrigerate after reconstitution", notes:"FDA-approved GHRH analogue. Best-in-class visceral fat reduction.", color:"#FF9F45", emoji:"🔥", benefits:["Visceral fat reduction","GH elevation","Cognitive function"], stacksWith:["Ipamorelin"], goalTags:["fat-loss","anti-aging"] },
  { id:"igf1lr3", name:"IGF-1 LR3", fullName:"Insulin-like Growth Factor-1 LR3", category:"GH Secretagogues", halfLife:"~20–30h", typicalDose:"20–50 mcg", typicalDoseMcg:20, frequency:"Daily, 4–6 wk cycles", storage:"Freeze-dry; acetic acid reconstitution", notes:"~3x potency of native IGF-1. Satellite cell activation. Start low.", color:"#F4845F", emoji:"🧬", benefits:["Lean muscle","Satellite cell activation","Tissue repair"], stacksWith:["CJC-1295/Ipamorelin"], goalTags:["muscle","performance"] },
  { id:"aod9604", name:"AOD-9604", fullName:"Anti-Obesity Drug Fragment 9604", category:"Fat Loss", halfLife:"~30min", typicalDose:"300–500 mcg", typicalDoseMcg:300, frequency:"1–2x daily fasted", storage:"Refrigerate after reconstitution", notes:"hGH fragment. Stimulates lipolysis without hyperglycemia.", color:"#FFD166", emoji:"🏃", benefits:["Fat burning","Metabolism","No insulin resistance"], stacksWith:["Ipamorelin","Semaglutide"], goalTags:["fat-loss"] },
  { id:"semaglutide", name:"Semaglutide", fullName:"Semaglutide GLP-1 Agonist", category:"Fat Loss", halfLife:"~7d", typicalDose:"0.25–2.4 mg", typicalDoseMcg:250, frequency:"1x weekly", storage:"Refrigerate", notes:"Powerful appetite suppression. Titrate slowly to minimize GI effects.", color:"#F3A712", emoji:"⚖️", benefits:["Appetite suppression","Fat loss","Blood sugar control"], stacksWith:["BPC-157","AOD-9604"], goalTags:["fat-loss"] },
  { id:"epithalon", name:"Epithalon", fullName:"Epithalamin / Epitalon", category:"Longevity & Cellular", halfLife:"~1h", typicalDose:"5–10 mg", typicalDoseMcg:5000, frequency:"Daily · 20-day cycles × 2/yr", storage:"Freeze-dry, refrigerate after reconstitution", notes:"Activates telomerase, lengthens telomeres. Most-studied anti-aging peptide.", color:"#C77DFF", emoji:"⏳", benefits:["Telomere lengthening","Anti-aging","Sleep","Antioxidant"], stacksWith:["MOTS-C","NAD+"], goalTags:["anti-aging","longevity","sleep"] },
  { id:"motsc", name:"MOTS-C", fullName:"Mitochondrial ORF Peptide C", category:"Longevity & Cellular", halfLife:"~2–4h", typicalDose:"5–10 mg", typicalDoseMcg:5000, frequency:"3–5x weekly", storage:"Freeze-dry, refrigerate after reconstitution", notes:"AMPK activator. Exercise mimetic. Metabolic homeostasis regulator.", color:"#00FFD1", emoji:"⚛️", benefits:["Metabolic boost","Fat burning","Insulin sensitivity","Cellular energy"], stacksWith:["Epithalon","NAD+"], goalTags:["longevity","fat-loss","energy"] },
  { id:"nad", name:"NAD+", fullName:"Nicotinamide Adenine Dinucleotide", category:"Longevity & Cellular", halfLife:"~1–2h", typicalDose:"100–500 mg", typicalDoseMcg:100000, frequency:"Daily to 3x weekly", storage:"Refrigerate; light-sensitive", notes:"Coenzyme of life. Restores mitochondria, activates sirtuins, DNA repair.", color:"#A78BFA", emoji:"🧪", benefits:["Cellular longevity","DNA repair","Energy","Cognitive function"], stacksWith:["Epithalon","MOTS-C"], goalTags:["longevity","anti-aging","energy"] },
  { id:"thymosin", name:"Thymosin Alpha-1", fullName:"Thymosin Alpha-1 Immunomodulator", category:"Immune Support", halfLife:"~2h", typicalDose:"1–1.5 mg", typicalDoseMcg:1000, frequency:"2x weekly", storage:"Refrigerate after reconstitution", notes:"Enhances T-cell function, NK cell activity. Anti-viral, anti-tumor.", color:"#4DFFB4", emoji:"🦠", benefits:["T-cell enhancement","NK cell boost","Anti-viral","Anti-tumor"], stacksWith:["LL-37","BPC-157"], goalTags:["immune"] },
  { id:"pt141", name:"PT-141", fullName:"Bremelanotide / PT-141", category:"Performance & Libido", halfLife:"~6–12h", typicalDose:"0.5–2 mg", typicalDoseMcg:1000, frequency:"As needed, max 2x/wk", storage:"Refrigerate after reconstitution", notes:"Central melanocortin agonist. FDA-approved (Vyleesi). Men and women.", color:"#FF6B9D", emoji:"❤️", benefits:["Libido","Sexual function","Motivation","Confidence"], stacksWith:["BPC-157"], goalTags:["libido","performance"] },
  { id:"ss31", name:"SS-31", fullName:"Elamipretide / SS-31", category:"Longevity & Cellular", halfLife:"~2–3h", typicalDose:"1–5 mg", typicalDoseMcg:2000, frequency:"Daily", storage:"Freeze-dry, refrigerate after reconstitution", notes:"Mitochondria-targeted antioxidant. Cardioprotection, oxidative stress reduction.", color:"#74C7FF", emoji:"🔋", benefits:["Mitochondrial repair","Cardioprotection","Anti-aging"], stacksWith:["MOTS-C","NAD+"], goalTags:["longevity","energy"] },
];

const PEPTIDE_CONTEXT = PEPTIDES.map(p =>
  `${p.name}: Category=${p.category}, Dose=${p.typicalDose}, Frequency=${p.frequency}, Half-life=${p.halfLife}, Benefits=${p.benefits.join(", ")}, Stacks with=${p.stacksWith.join(", ")}. ${p.notes}`
).join("\n");

// ─── STORAGE HELPERS ─────────────────────────────────────────────
const store = {
  get: (k, d = null) => { try { const v = localStorage.getItem(k); return v ? JSON.parse(v) : d; } catch { return d; } },
  set: (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} },
};

// ─── ICONS ───────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const d = {
    home:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9 22 9 12 15 12 15 22"/></svg>,
    book:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    chart:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/></svg>,
    track:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    bot:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="11"/><line x1="8" y1="15" x2="8" y2="15" strokeLinecap="round" strokeWidth="3"/><line x1="12" y1="15" x2="12" y2="15" strokeLinecap="round" strokeWidth="3"/><line x1="16" y1="15" x2="16" y2="15" strokeLinecap="round" strokeWidth="3"/></svg>,
    plus:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    send:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    check:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    close:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    chevron: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="9 18 15 12 9 6"/></svg>,
    back:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="15 18 9 12 15 6"/></svg>,
    edit:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></svg>,
    trash:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>,
    info:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>,
    trend_up:<svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></svg>,
    star:    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/></svg>,
    clear:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>,
    clock:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="10"/><polyline points="12 6 12 12 16 14"/></svg>,
    dna:     <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 15c6.667-6 13.333 0 20-6"/><path d="M9 22c1.798-1.998 2.518-3.995 2.807-5.993"/><path d="M15 2c-1.798 1.998-2.518 3.995-2.807 5.993"/></svg>,
  };
  return d[name] || null;
};

// ─── HELIX LOGO ──────────────────────────────────────────────────
const HelixLogo = ({ size = 36 }) => (
  <svg width={size} height={size} viewBox="0 0 36 36" fill="none">
    <path d="M8 6 C8 6 14 10 18 18 C22 26 28 30 28 30" stroke="#00FFD1" strokeWidth="2.5" strokeLinecap="round"/>
    <path d="M28 6 C28 6 22 10 18 18 C14 26 8 30 8 30" stroke="#FFD166" strokeWidth="2.5" strokeLinecap="round"/>
    <circle cx="18" cy="10" r="1.8" fill="#00FFD1"/>
    <circle cx="18" cy="18" r="1.8" fill="#ffffff" fillOpacity="0.5"/>
    <circle cx="18" cy="26" r="1.8" fill="#FFD166"/>
    <line x1="11.5" y1="12.5" x2="24.5" y2="12.5" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.2"/>
    <line x1="9" y1="18" x2="27" y2="18" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.2"/>
    <line x1="11.5" y1="23.5" x2="24.5" y2="23.5" stroke="#ffffff" strokeWidth="1" strokeOpacity="0.2"/>
  </svg>
);

// ─── SPARKLINE ───────────────────────────────────────────────────
function Sparkline({ data, color, width = 80, height = 32, invert = false }) {
  if (!data || data.length < 2) return <div style={{width, height, opacity:.2, background:`${color}22`, borderRadius:4}}></div>;
  const vals = data.map(d => d.value);
  const min = Math.min(...vals), max = Math.max(...vals);
  const range = max - min || 1;
  const pts = vals.map((v, i) => {
    const x = (i / (vals.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 4) - 2;
    return `${x},${y}`;
  }).join(" ");
  const trend = vals[vals.length - 1] - vals[0];
  const good = invert ? trend < 0 : trend > 0;
  const lineColor = vals.length > 1 ? (good ? color : "#FF4D6D") : color;
  return (
    <svg width={width} height={height} style={{overflow:"visible"}}>
      <defs>
        <linearGradient id={`sg-${color.replace("#","")}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={lineColor} stopOpacity="0.3"/>
          <stop offset="100%" stopColor={lineColor} stopOpacity="0"/>
        </linearGradient>
      </defs>
      <polyline points={pts} fill="none" stroke={lineColor} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
    </svg>
  );
}

// ─── SIMPLE BAR CHART ────────────────────────────────────────────
function BarChart({ data, color, height = 100 }) {
  if (!data || data.length === 0) return null;
  const max = Math.max(...data.map(d => d.value), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height, paddingBottom: 20, position: "relative" }}>
      {data.slice(-14).map((d, i) => {
        const pct = (d.value / max) * (height - 24);
        return (
          <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "flex-end", gap: 2, height: "100%" }}>
            <div style={{ width: "100%", height: Math.max(pct, 3), background: `${color}88`, borderRadius: "3px 3px 0 0", transition: "height .3s" }}/>
            <div style={{ fontSize: 8, color: "var(--text3)", whiteSpace: "nowrap", transform: "rotate(-45deg)", transformOrigin: "top center", marginTop: 2 }}>
              {new Date(d.date).toLocaleDateString("en-US", { month: "numeric", day: "numeric" })}
            </div>
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// ONBOARDING
// ═══════════════════════════════════════════════════════════════════
function Onboarding({ onComplete }) {
  const [step, setStep] = useState(0);
  const [name, setName] = useState("");
  const [goals, setGoals] = useState([]);
  const [baseline, setBaseline] = useState({});

  const goalOptions = [
    { id: "energy",    label: "More Energy",         icon: "⚡", color: "#FFD166" },
    { id: "sleep",     label: "Better Sleep",         icon: "🌙", color: "#7B6FFF" },
    { id: "fat-loss",  label: "Lose Body Fat",        icon: "🔥", color: "#FF9F45" },
    { id: "muscle",    label: "Build Muscle",         icon: "💪", color: "#00FFD1" },
    { id: "anti-aging",label: "Longevity",            icon: "⏳", color: "#C77DFF" },
    { id: "recovery",  label: "Faster Recovery",      icon: "🩹", color: "#00C4FF" },
    { id: "cognitive", label: "Mental Clarity",       icon: "🧠", color: "#4DFFB4" },
    { id: "hormones",  label: "Hormonal Optimization",icon: "🧬", color: "#FF4D6D" },
  ];

  const baselineMetrics = [
    { id: "energy_score", label: "Energy Level", icon: "⚡", unit: "/10", min: 1, max: 10, color: "#FFD166" },
    { id: "sleep_quality", label: "Sleep Quality", icon: "🌙", unit: "/10", min: 1, max: 10, color: "#7B6FFF" },
    { id: "body_fat", label: "Body Fat %", icon: "📊", unit: "%", min: 5, max: 50, color: "#00FFD1" },
    { id: "mental_clarity", label: "Mental Clarity", icon: "🧠", unit: "/10", min: 1, max: 10, color: "#4DFFB4" },
    { id: "training_readiness", label: "Recovery Score", icon: "🩹", unit: "/10", min: 1, max: 10, color: "#00C4FF" },
    { id: "mood", label: "Overall Mood", icon: "😊", unit: "/10", min: 1, max: 10, color: "#FF6B9D" },
  ];

  const toggleGoal = (id) => setGoals(prev => prev.includes(id) ? prev.filter(g => g !== id) : [...prev, id]);

  const finish = () => {
    const profile = { name, goals, baseline, onboardedAt: new Date().toISOString() };
    store.set("helix_profile", profile);
    // Save baseline as first entries
    const today = new Date().toISOString().slice(0, 10);
    const logs = {};
    Object.entries(baseline).forEach(([metricId, value]) => {
      if (!logs[metricId]) logs[metricId] = [];
      logs[metricId].push({ date: today, value: parseFloat(value) });
    });
    store.set("helix_metric_logs", logs);
    onComplete(profile);
  };

  const steps = [
    // Step 0 — Welcome
    <div className="ob-step" key="welcome">
      <div className="ob-logo"><HelixLogo size={56}/></div>
      <div className="ob-wordmark">HELIX</div>
      <div className="ob-tagline">Engineer Your Evolution</div>
      <p className="ob-body">The first platform that measures what peptides actually do for <em>your</em> body — not what they're supposed to do on paper.</p>
      <p className="ob-body" style={{marginTop:8}}>Track outcomes. See what's working. Own your data.</p>
      <button className="ob-btn" onClick={() => setStep(1)}>Get Started →</button>
    </div>,

    // Step 1 — Name
    <div className="ob-step" key="name">
      <div className="ob-step-num">1 of 3</div>
      <div className="ob-step-title">What should we call you?</div>
      <p className="ob-body">HELIX personalizes your dashboard and protocol recommendations around your name and goals.</p>
      <input className="ob-input" placeholder="Your first name" value={name} onChange={e => setName(e.target.value)} autoFocus/>
      <button className="ob-btn" disabled={!name.trim()} onClick={() => setStep(2)}>Continue →</button>
    </div>,

    // Step 2 — Goals
    <div className="ob-step" key="goals">
      <div className="ob-step-num">2 of 3</div>
      <div className="ob-step-title">What are you optimizing for?</div>
      <p className="ob-body">Select all that apply. HELIX will surface the most relevant outcomes and protocols.</p>
      <div className="ob-goals">
        {goalOptions.map(g => (
          <div key={g.id} className={`ob-goal ${goals.includes(g.id) ? "selected" : ""}`} style={{"--gc": g.color}} onClick={() => toggleGoal(g.id)}>
            <span className="ob-goal-icon">{g.icon}</span>
            <span className="ob-goal-label">{g.label}</span>
            {goals.includes(g.id) && <span className="ob-goal-check">✓</span>}
          </div>
        ))}
      </div>
      <button className="ob-btn" disabled={goals.length === 0} onClick={() => setStep(3)}>Continue →</button>
    </div>,

    // Step 3 — Baseline
    <div className="ob-step" key="baseline">
      <div className="ob-step-num">3 of 3</div>
      <div className="ob-step-title">Set your baseline</div>
      <p className="ob-body">Rate yourself honestly. This is your <strong>starting point</strong> — your "before." Every improvement HELIX measures will be relative to today.</p>
      <div className="ob-metrics">
        {baselineMetrics.map(m => (
          <div key={m.id} className="ob-metric">
            <div className="ob-metric-label"><span>{m.icon}</span> {m.label} <span style={{color:"var(--text3)",fontSize:11}}>{m.unit}</span></div>
            <div className="ob-metric-input">
              <input
                type="number"
                placeholder={m.min + "–" + m.max}
                min={m.min}
                max={m.max}
                value={baseline[m.id] || ""}
                onChange={e => setBaseline(prev => ({...prev, [m.id]: e.target.value}))}
                style={{borderColor: baseline[m.id] ? m.color + "66" : ""}}
              />
            </div>
          </div>
        ))}
      </div>
      <button className="ob-btn" onClick={finish}>Enter HELIX →</button>
      <button className="ob-skip" onClick={finish}>Skip for now</button>
    </div>,
  ];

  return (
    <div className="onboarding">
      <div className="ob-progress">
        {[0,1,2,3].map(i => <div key={i} className={`ob-pip ${step >= i ? "active" : ""}`}/>)}
      </div>
      {steps[step]}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HOME DASHBOARD
// ═══════════════════════════════════════════════════════════════════
function Home({ profile, metricLogs, doseLogs, setTab }) {
  const today = new Date().toISOString().slice(0, 10);

  // Build outcome score cards
  const outcomeCards = OUTCOME_CATEGORIES.map(cat => {
    const catMetrics = cat.metrics;
    const scores = catMetrics.map(m => {
      const log = metricLogs[m.id] || [];
      if (log.length === 0) return null;
      const latest = log[log.length - 1].value;
      const first = log[0].value;
      const change = latest - first;
      return { latest, change, invert: m.invert, sparkData: log.slice(-7) };
    }).filter(Boolean);
    if (scores.length === 0) return { ...cat, hasData: false };

    const primaryMetric = cat.metrics[0];
    const primaryLog = metricLogs[primaryMetric.id] || [];
    const latest = primaryLog.length > 0 ? primaryLog[primaryLog.length - 1].value : null;
    const first = primaryLog.length > 0 ? primaryLog[0].value : null;
    const change = latest !== null && first !== null ? latest - first : null;
    const good = change !== null ? (primaryMetric.invert ? change < 0 : change > 0) : null;

    return { ...cat, hasData: true, latest, change, good, sparkData: primaryLog.slice(-10), primaryMetric };
  });

  const todayDoses = doseLogs.filter(l => l.date === today);
  const totalDoses = doseLogs.length;
  const dayStreak = (() => {
    let streak = 0;
    const d = new Date();
    while (true) {
      const key = d.toISOString().slice(0, 10);
      if (doseLogs.some(l => l.date === key)) { streak++; d.setDate(d.getDate() - 1); }
      else break;
    }
    return streak;
  })();

  const greeting = (() => {
    const h = new Date().getHours();
    if (h < 12) return "Good morning";
    if (h < 17) return "Good afternoon";
    return "Good evening";
  })();

  const hasAnyData = Object.keys(metricLogs).length > 0;

  return (
    <div className="tab-content home-tab">
      {/* Header */}
      <div className="home-header">
        <div>
          <div className="home-greeting">{greeting}, {profile.name || "Athlete"}</div>
          <div className="home-date">{new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" })}</div>
        </div>
        <button className="icon-pill" onClick={() => setTab("log")}>
          <Icon name="plus" size={16}/> Log
        </button>
      </div>

      {/* Streak / Stats strip */}
      <div className="home-strip">
        {[
          { label: "Day Streak", value: dayStreak, icon: "🔥", color: "#FFD166" },
          { label: "Today's Doses", value: todayDoses.length, icon: "💉", color: "#00FFD1" },
          { label: "Total Logged", value: totalDoses, icon: "📊", color: "#C77DFF" },
        ].map(s => (
          <div key={s.label} className="strip-card" style={{"--c": s.color}}>
            <div className="strip-icon">{s.icon}</div>
            <div className="strip-val">{s.value}</div>
            <div className="strip-label">{s.label}</div>
          </div>
        ))}
      </div>

      {/* Outcome cards */}
      <div className="section-label">Your Outcomes</div>

      {!hasAnyData && (
        <div className="no-data-prompt" onClick={() => setTab("log")}>
          <div className="ndp-icon">📈</div>
          <div className="ndp-title">Log your first metrics</div>
          <div className="ndp-sub">Tap to start tracking outcomes — your progress needs a baseline to compare against.</div>
          <div className="ndp-cta">Start Tracking →</div>
        </div>
      )}

      <div className="outcome-grid">
        {outcomeCards.map(cat => (
          <div key={cat.id} className={`outcome-card ${!cat.hasData ? "empty" : ""}`} style={{"--c": cat.color}} onClick={() => setTab("progress")}>
            <div className="oc-top">
              <div className="oc-icon">{cat.icon}</div>
              {cat.hasData && cat.change !== null && (
                <div className={`oc-change ${cat.good ? "good" : "bad"}`}>
                  {cat.good ? "↑" : "↓"} {Math.abs(cat.change).toFixed(1)}{cat.primaryMetric.unit}
                </div>
              )}
            </div>
            <div className="oc-label">{cat.label}</div>
            {cat.hasData && cat.latest !== null ? (
              <>
                <div className="oc-value">{cat.latest}<span className="oc-unit">{cat.primaryMetric.unit}</span></div>
                <Sparkline data={cat.sparkData} color={cat.color} width={100} height={28} invert={cat.primaryMetric?.invert}/>
              </>
            ) : (
              <div className="oc-empty">Tap to add →</div>
            )}
          </div>
        ))}
      </div>

      {/* Active protocol */}
      <div className="section-label" style={{marginTop:20}}>Today's Protocol</div>
      {todayDoses.length > 0 ? (
        <div className="today-doses">
          {todayDoses.map(d => {
            const pep = PEPTIDES.find(p => p.name === d.peptide);
            return (
              <div key={d.id} className="today-dose" style={{"--c": pep?.color || "#888"}}>
                <span>{pep?.emoji || "💉"}</span>
                <div>
                  <div style={{fontWeight:600, fontSize:14}}>{d.peptide}</div>
                  <div style={{fontSize:12, color:"var(--text2)"}}>{d.dose} {d.unit}{d.time ? ` · ${d.time}` : ""}</div>
                </div>
                <div className="today-check"><Icon name="check" size={14}/></div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="no-doses" onClick={() => setTab("log")}>
          <span>No doses logged today</span>
          <span style={{color:"var(--teal)", fontSize:13}}>Log now →</span>
        </div>
      )}

      <div className="section-label" style={{marginTop:20}}>Quick Access</div>
      <div className="home-quick">
        {[
          { tab:"progress", icon:"chart",  label:"Progress",  color:"#FFD166", sub:"View your trends" },
          { tab:"library",  icon:"book",   label:"Library",   color:"#00FFD1", sub:"20 compounds" },
          { tab:"ai",       icon:"bot",    label:"HELIX AI",  color:"#4DFFB4", sub:"Ask the expert" },
        ].map(a => (
          <div key={a.tab} className="hq-card" style={{"--c":a.color}} onClick={() => setTab(a.tab)}>
            <div style={{color:a.color}}><Icon name={a.icon} size={20}/></div>
            <div className="hq-label">{a.label}</div>
            <div className="hq-sub">{a.sub}</div>
          </div>
        ))}
      </div>

      <div className="disclaimer">⚠️ HELIX is a research & outcome tracking tool. All peptides are for research purposes only. Consult a licensed medical professional before use.</div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// LOG OUTCOMES + DOSES (unified)
// ═══════════════════════════════════════════════════════════════════
function Log({ metricLogs, setMetricLogs, doseLogs, setDoseLogs }) {
  const [mode, setMode] = useState("metrics"); // "metrics" | "dose"
  const [metricValues, setMetricValues] = useState({});
  const [doseForm, setDoseForm] = useState({ peptide: "", dose: "", unit: "mcg", time: "", note: "", date: new Date().toISOString().slice(0,10) });
  const [saved, setSaved] = useState(false);

  const saveMetrics = () => {
    const today = new Date().toISOString().slice(0, 10);
    const updated = { ...metricLogs };
    Object.entries(metricValues).forEach(([id, val]) => {
      if (!val) return;
      if (!updated[id]) updated[id] = [];
      // Remove any existing entry for today
      const filtered = updated[id].filter(e => e.date !== today);
      updated[id] = [...filtered, { date: today, value: parseFloat(val) }].sort((a, b) => a.date.localeCompare(b.date));
    });
    setMetricLogs(updated);
    store.set("helix_metric_logs", updated);
    setMetricValues({});
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const saveDose = () => {
    if (!doseForm.peptide || !doseForm.dose) return;
    const entry = { ...doseForm, id: Date.now() };
    const updated = [entry, ...doseLogs];
    setDoseLogs(updated);
    store.set("helix_logs", updated);
    setDoseForm({ peptide:"", dose:"", unit:"mcg", time:"", note:"", date: new Date().toISOString().slice(0,10) });
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="tab-content">
      <div className="page-header">
        <div className="page-title">Log</div>
        <div className="page-sub">Track your outcomes & doses</div>
      </div>

      {/* Mode toggle */}
      <div className="log-toggle">
        <button className={mode==="metrics"?"active":""} onClick={() => setMode("metrics")}>📊 Outcomes</button>
        <button className={mode==="dose"?"active":""} onClick={() => setMode("dose")}>💉 Dose</button>
      </div>

      {saved && <div className="save-toast">✓ Saved successfully</div>}

      {mode === "metrics" && (
        <div>
          {OUTCOME_CATEGORIES.map(cat => (
            <div key={cat.id} className="log-category">
              <div className="log-cat-header" style={{"--c": cat.color}}>
                <span>{cat.icon}</span> {cat.label}
              </div>
              {cat.metrics.map(m => {
                const existing = metricLogs[m.id];
                const lastVal = existing && existing.length > 0 ? existing[existing.length - 1].value : null;
                return (
                  <div key={m.id} className="log-metric-row">
                    <div className="lmr-info">
                      <div className="lmr-label">{m.label}</div>
                      {lastVal !== null && <div className="lmr-last">Last: {lastVal} {m.unit}</div>}
                    </div>
                    <input
                      type="number"
                      className="lmr-input"
                      placeholder={`${m.min}–${m.max}`}
                      min={m.min}
                      max={m.max}
                      value={metricValues[m.id] || ""}
                      onChange={e => setMetricValues(prev => ({...prev, [m.id]: e.target.value}))}
                      style={{borderColor: metricValues[m.id] ? cat.color + "77" : ""}}
                    />
                    <span className="lmr-unit">{m.unit}</span>
                  </div>
                );
              })}
            </div>
          ))}
          <button className="btn-primary" onClick={saveMetrics} style={{width:"100%", marginTop:8}}>
            <Icon name="check" size={16}/> Save Outcomes
          </button>
        </div>
      )}

      {mode === "dose" && (
        <div className="dose-form">
          <div className="form-field">
            <label>Peptide</label>
            <select value={doseForm.peptide} onChange={e=>setDoseForm({...doseForm,peptide:e.target.value})}>
              <option value="">Select peptide…</option>
              {PEPTIDES.map(p=><option key={p.id} value={p.name}>{p.emoji} {p.name}</option>)}
            </select>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Amount</label>
              <input type="number" placeholder="e.g. 250" value={doseForm.dose} onChange={e=>setDoseForm({...doseForm,dose:e.target.value})} />
            </div>
            <div className="form-field" style={{maxWidth:90}}>
              <label>Unit</label>
              <select value={doseForm.unit} onChange={e=>setDoseForm({...doseForm,unit:e.target.value})}>
                <option value="mcg">mcg</option><option value="mg">mg</option><option value="IU">IU</option>
              </select>
            </div>
          </div>
          <div className="form-row">
            <div className="form-field">
              <label>Time of day</label>
              <select value={doseForm.time} onChange={e=>setDoseForm({...doseForm,time:e.target.value})}>
                <option value="">Select…</option>
                <option value="Morning fasted">Morning fasted</option>
                <option value="Morning with food">Morning with food</option>
                <option value="Pre-workout">Pre-workout</option>
                <option value="Post-workout">Post-workout</option>
                <option value="Afternoon">Afternoon</option>
                <option value="Before bed">Before bed</option>
              </select>
            </div>
            <div className="form-field">
              <label>Date</label>
              <input type="date" value={doseForm.date} onChange={e=>setDoseForm({...doseForm,date:e.target.value})} />
            </div>
          </div>
          <div className="form-field">
            <label>Notes (optional)</label>
            <input placeholder="Inject site, observations…" value={doseForm.note} onChange={e=>setDoseForm({...doseForm,note:e.target.value})} />
          </div>
          <button className="btn-primary" onClick={saveDose} style={{width:"100%"}}>
            <Icon name="check" size={16}/> Log Dose
          </button>
        </div>
      )}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// PROGRESS / OUTCOMES ANALYSIS
// ═══════════════════════════════════════════════════════════════════
function Progress({ metricLogs, doseLogs }) {
  const [selected, setSelected] = useState(null);

  const getStats = (metricId, invert = false) => {
    const log = metricLogs[metricId] || [];
    if (log.length === 0) return null;
    const vals = log.map(l => l.value);
    const latest = vals[vals.length - 1];
    const first = vals[0];
    const change = latest - first;
    const pct = first !== 0 ? ((change / first) * 100) : 0;
    const good = invert ? change < 0 : change > 0;
    return { latest, first, change, pct, good, count: log.length, log };
  };

  // Attribution: find which peptides were active during periods of improvement
  const getAttributions = (metricId, invert = false) => {
    const log = metricLogs[metricId] || [];
    if (log.length < 2 || doseLogs.length === 0) return [];
    const peptideCounts = {};
    for (let i = 1; i < log.length; i++) {
      const improvement = invert ? log[i].value < log[i-1].value : log[i].value > log[i-1].value;
      if (improvement) {
        const date = log[i].date;
        const activePeptides = [...new Set(doseLogs.filter(d => d.date <= date).map(d => d.peptide))];
        activePeptides.forEach(p => { peptideCounts[p] = (peptideCounts[p] || 0) + 1; });
      }
    }
    return Object.entries(peptideCounts).sort((a,b) => b[1]-a[1]).slice(0, 3);
  };

  if (selected) {
    const metric = ALL_METRICS.find(m => m.id === selected);
    if (!metric) return null;
    const stats = getStats(metric.id, metric.invert);
    const attributions = getAttributions(metric.id, metric.invert);
    const log = metricLogs[metric.id] || [];
    const cat = OUTCOME_CATEGORIES.find(c => c.id === metric.categoryId);

    return (
      <div className="tab-content">
        <button className="back-btn" onClick={() => setSelected(null)}><Icon name="back" size={16}/> Progress</button>
        <div className="metric-detail-hero" style={{"--c": cat.color}}>
          <div className="mdh-icon">{cat.icon}</div>
          <div>
            <div className="mdh-name">{metric.label}</div>
            <div className="mdh-cat">{cat.label}</div>
          </div>
          {stats && (
            <div className={`mdh-change ${stats.good ? "good" : "bad"}`}>
              {stats.good ? "↑" : "↓"}{Math.abs(stats.pct).toFixed(0)}%
            </div>
          )}
        </div>

        {stats ? (
          <>
            <div className="stat-row-3">
              <div className="s3-box"><div className="s3-val">{stats.first}{metric.unit}</div><div className="s3-label">Baseline</div></div>
              <div className="s3-box"><div className="s3-val" style={{color: cat.color}}>{stats.latest}{metric.unit}</div><div className="s3-label">Current</div></div>
              <div className="s3-box"><div className={`s3-val ${stats.good?"good":"bad"}`}>{stats.good?"+":""}{stats.change.toFixed(1)}</div><div className="s3-label">Change</div></div>
            </div>

            <div className="section-label">Trend ({log.length} entries)</div>
            <div className="chart-box">
              <BarChart data={log} color={cat.color} height={110}/>
            </div>

            {attributions.length > 0 && (
              <>
                <div className="section-label">Correlated with improvement</div>
                <div className="attribution-list">
                  {attributions.map(([peptideName, count]) => {
                    const pep = PEPTIDES.find(p => p.name === peptideName);
                    return (
                      <div key={peptideName} className="attribution-item" style={{"--c": pep?.color || "#888"}}>
                        <span className="attr-emoji">{pep?.emoji || "💉"}</span>
                        <div className="attr-info">
                          <div className="attr-name">{peptideName}</div>
                          <div className="attr-note">Active during {count} improvement period{count > 1 ? "s" : ""}</div>
                        </div>
                        <div className="attr-badge" style={{background: (pep?.color || "#888") + "22", color: pep?.color || "#888"}}>{count}×</div>
                      </div>
                    );
                  })}
                </div>
                <div className="attribution-note"><Icon name="info" size={12}/> Correlation, not causation. Attribution is based on which peptides were active during periods when this metric improved.</div>
              </>
            )}

            <div className="section-label">History</div>
            <div className="history-list">
              {[...log].reverse().map((entry, i) => (
                <div key={i} className="history-row">
                  <div className="hr-date">{new Date(entry.date + "T12:00:00").toLocaleDateString("en-US", {month:"short",day:"numeric",year:"numeric"})}</div>
                  <div className="hr-val" style={{color: cat.color}}>{entry.value} {metric.unit}</div>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="empty" style={{paddingTop:40}}>
            <div className="empty-icon" style={{fontSize:36, opacity:.3}}>📊</div>
            <div className="empty-title">No data yet</div>
            <div className="empty-sub">Start logging this metric to see your trends.</div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="tab-content">
      <div className="page-header">
        <div className="page-title">Progress</div>
        <div className="page-sub">Your outcome trends</div>
      </div>

      {Object.keys(metricLogs).length === 0 && (
        <div className="no-data-prompt">
          <div className="ndp-icon">📈</div>
          <div className="ndp-title">No data logged yet</div>
          <div className="ndp-sub">Go to Log → Outcomes to start tracking your metrics. Your progress charts will appear here.</div>
        </div>
      )}

      {OUTCOME_CATEGORIES.map(cat => {
        const catMetrics = cat.metrics.filter(m => metricLogs[m.id] && metricLogs[m.id].length > 0);
        if (catMetrics.length === 0) return null;
        return (
          <div key={cat.id} className="progress-category">
            <div className="prog-cat-header">
              <span>{cat.icon}</span> <span style={{color: cat.color}}>{cat.label}</span>
            </div>
            {catMetrics.map(m => {
              const stats = getStats(m.id, m.invert);
              const log = metricLogs[m.id] || [];
              return (
                <div key={m.id} className="progress-metric-card" style={{"--c": cat.color}} onClick={() => setSelected(m.id)}>
                  <div className="pmc-left">
                    <div className="pmc-name">{m.label}</div>
                    {stats && (
                      <div className={`pmc-change ${stats.good ? "good" : "bad"}`}>
                        {stats.good ? "↑" : "↓"} {Math.abs(stats.pct).toFixed(0)}% from baseline
                      </div>
                    )}
                  </div>
                  <div className="pmc-right">
                    {stats && <div className="pmc-val">{stats.latest}<span style={{fontSize:10,opacity:.6}}>{m.unit}</span></div>}
                    <Sparkline data={log.slice(-8)} color={cat.color} width={64} height={26} invert={m.invert}/>
                  </div>
                  <Icon name="chevron" size={14}/>
                </div>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// LIBRARY (compact)
// ═══════════════════════════════════════════════════════════════════
function Library() {
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState(null);

  const filtered = PEPTIDES.filter(p =>
    p.name.toLowerCase().includes(search.toLowerCase()) ||
    p.benefits.some(b => b.toLowerCase().includes(search.toLowerCase()))
  );

  if (selected) {
    const p = selected;
    return (
      <div className="tab-content">
        <button className="back-btn" onClick={() => setSelected(null)}><Icon name="back" size={16}/> Library</button>
        <div className="lib-detail-hero" style={{"--c": p.color}}>
          <span style={{fontSize:40}}>{p.emoji}</span>
          <div>
            <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:20,fontWeight:700}}>{p.name}</div>
            <div style={{fontSize:12,color:"var(--text2)",margin:"3px 0 6px"}}>{p.fullName}</div>
            <span className="tag" style={{background:p.color+"22",color:p.color,borderColor:p.color+"44",border:"1px solid"}}>{p.category}</span>
          </div>
        </div>
        <p className="detail-notes">{p.notes}</p>
        <div className="detail-grid">
          {[["Half-Life",p.halfLife],["Typical Dose",p.typicalDose],["Frequency",p.frequency],["Storage",p.storage]].map(([k,v])=>(
            <div key={k} className="detail-stat"><span className="stat-label">{k}</span><span className="stat-val">{v}</span></div>
          ))}
        </div>
        <div className="benefit-section"><div className="benefit-title">Benefits</div>
          <div className="benefit-pills">{p.benefits.map(b=><span key={b} className="tag" style={{background:p.color+"18",color:p.color,border:`1px solid ${p.color}33`}}>{b}</span>)}</div>
        </div>
        <div className="benefit-section"><div className="benefit-title">Stacks With</div>
          <div className="benefit-pills">{p.stacksWith.map(s=><span key={s} className="tag stack-tag">{s}</span>)}</div>
        </div>
      </div>
    );
  }

  return (
    <div className="tab-content">
      <div className="page-header"><div className="page-title">Library</div><div className="page-sub">{PEPTIDES.length} compounds</div></div>
      <div className="search-bar">
        <Icon name="dna" size={16}/>
        <input placeholder="Search by name or benefit…" value={search} onChange={e=>setSearch(e.target.value)} />
        {search && <button onClick={() => setSearch("")}><Icon name="close" size={14}/></button>}
      </div>
      <div className="peptide-list">
        {filtered.map(p => (
          <div key={p.id} className="peptide-card" onClick={()=>setSelected(p)} style={{"--c":p.color}}>
            <span className="p-emoji">{p.emoji}</span>
            <div className="p-info"><div className="p-name">{p.name}</div><div className="p-cat">{p.category}</div></div>
            <div className="p-right">
              <div className="p-dose" style={{color:p.color}}>{p.typicalDose.split("–")[0].trim()}<span style={{fontSize:10,opacity:.6}}> {p.typicalDose.includes("mg")?"mg":"mcg"}</span></div>
              <div className="p-half">{p.halfLife} t½</div>
            </div>
            <Icon name="chevron" size={14}/>
          </div>
        ))}
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// HELIX AI — Outcome-aware
// ═══════════════════════════════════════════════════════════════════
function AiChat({ profile, metricLogs, doseLogs }) {
  const [messages, setMessages] = useState([
    { role:"assistant", content:`Welcome back${profile.name ? ", " + profile.name : ""}. I'm HELIX AI — your personal peptide and longevity expert. I have access to your logged outcomes and protocol history. Ask me anything. 🧬`, id:0 }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);

  useEffect(() => { bottomRef.current?.scrollIntoView({behavior:"smooth"}); }, [messages, loading]);

  const buildUserContext = () => {
    const lines = [];
    if (profile.name) lines.push(`User name: ${profile.name}`);
    if (profile.goals?.length) lines.push(`Goals: ${profile.goals.join(", ")}`);

    const latestMetrics = ALL_METRICS.map(m => {
      const log = metricLogs[m.id] || [];
      if (log.length === 0) return null;
      const latest = log[log.length - 1];
      const first = log[0];
      const change = latest.value - first.value;
      return `${m.label}: ${latest.value}${m.unit} (${change >= 0 ? "+" : ""}${change.toFixed(1)} from baseline)`;
    }).filter(Boolean);
    if (latestMetrics.length) lines.push("Current metrics:\n" + latestMetrics.join("\n"));

    const recentDoses = [...new Set(doseLogs.slice(0,20).map(d => d.peptide))];
    if (recentDoses.length) lines.push(`Active peptides (recent): ${recentDoses.join(", ")}`);

    return lines.join("\n");
  };

  const systemPrompt = `You are HELIX AI — an expert peptide, longevity, and biohacking advisor built into the HELIX outcomes-tracking platform. You combine deep knowledge of peptide therapy with an outcomes-first philosophy: you care about energy, sleep, body composition, hormones, recovery, and cognitive performance — not just protocols.

PEPTIDE DATABASE:
${PEPTIDE_CONTEXT}

USER'S CURRENT DATA:
${buildUserContext()}

Guidelines:
- You have access to the user's actual logged outcomes and active peptides above — reference them specifically when relevant
- Be direct, insightful, and practical. Speak like an experienced biohacker and researcher
- Connect peptide recommendations to their actual tracked outcomes when possible
- Remind users peptides are for research purposes; professional medical consultation recommended
- Keep responses concise and mobile-friendly (2–4 paragraphs)
- If their metrics show improvement or decline, acknowledge it and advise accordingly`;

  const send = async (text) => {
    const txt = (text || input).trim();
    if (!txt || loading) return;
    setInput(""); setShowSuggestions(false);
    const userMsg = { role:"user", content:txt, id:Date.now() };
    const updated = [...messages, userMsg];
    setMessages(updated); setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method:"POST", headers:{"Content-Type":"application/json"},
        body: JSON.stringify({ system: systemPrompt, messages: updated.map(m=>({role:m.role,content:m.content})) })
      });
      if (!res.ok) throw new Error((await res.json()).error || "API error");
      const data = await res.json();
      const reply = data.content?.map(b=>b.text||"").join("") || "No response generated.";
      setMessages(prev => [...prev, {role:"assistant",content:reply,id:Date.now()+1}]);
    } catch(err) {
      setMessages(prev => [...prev, {role:"assistant",content:`⚠️ ${err.message}`,id:Date.now()+1}]);
    } finally { setLoading(false); }
  };

  const suggestions = [
    "What do my current metrics tell you?",
    "Which peptides should I add given my goals?",
    "My energy score hasn't improved — why?",
    "Best peptide for sleep quality?",
    "How do I know if my protocol is working?",
    "Explain the CJC-1295/Ipamorelin stack",
    "What bloodwork should I track?",
    "How long before I see results?",
  ];

  return (
    <div className="chat-wrapper">
      <div className="chat-header">
        <div className="chat-ident">
          <div className="chat-avatar"><HelixLogo size={22}/></div>
          <div><div className="chat-name">HELIX AI</div><div className="chat-online"><span className="online-dot"/>Outcome-aware advisor</div></div>
        </div>
        <button className="icon-btn" onClick={() => { setMessages([{role:"assistant",content:`Welcome back${profile.name ? ", " + profile.name : ""}. I'm HELIX AI — your personal peptide and longevity expert. I have access to your logged outcomes and protocol history. Ask me anything. 🧬`,id:0}]); setShowSuggestions(true); }}>
          <Icon name="clear" size={16}/>
        </button>
      </div>

      <div className="chat-messages">
        {messages.map(msg => (
          <div key={msg.id} className={`msg-row ${msg.role}`}>
            {msg.role==="assistant" && <div className="msg-av"><HelixLogo size={16}/></div>}
            <div className={`bubble ${msg.role}`}>
              {msg.content.split("\n").filter(l=>l.trim()).map((line,i)=><p key={i}>{line}</p>)}
            </div>
          </div>
        ))}
        {loading && <div className="msg-row assistant"><div className="msg-av"><HelixLogo size={16}/></div><div className="bubble assistant typing"><span/><span/><span/></div></div>}
        {showSuggestions && !loading && (
          <div className="suggestions">
            <div className="suggestions-label">Try asking…</div>
            {suggestions.map((q,i) => <button key={i} className="suggestion-btn" onClick={() => send(q)}>{q}</button>)}
          </div>
        )}
        <div ref={bottomRef}/>
      </div>

      <div className="chat-input-bar">
        <textarea className="chat-input" placeholder="Ask HELIX AI…" value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();send();}}} rows={1} disabled={loading}/>
        <button className={`send-btn ${(!input.trim()||loading)?"off":""}`} onClick={()=>send()} disabled={!input.trim()||loading}><Icon name="send" size={16}/></button>
      </div>
    </div>
  );
}

// ═══════════════════════════════════════════════════════════════════
// APP ROOT
// ═══════════════════════════════════════════════════════════════════
export default function App() {
  const [profile, setProfile] = useState(() => store.get("helix_profile"));
  const [metricLogs, setMetricLogs] = useState(() => store.get("helix_metric_logs", {}));
  const [doseLogs, setDoseLogs] = useState(() => store.get("helix_logs", []));
  const [tab, setTab] = useState("home");

  const isChat = tab === "ai";

  if (!profile) {
    return (
      <>
        <style>{CSS}</style>
        <div className="app"><Onboarding onComplete={p => setProfile(p)} /></div>
      </>
    );
  }

  return (
    <>
      <style>{CSS}</style>
      <div className="app">
        {!isChat && (
          <div className="topbar">
            <HelixLogo size={32}/>
            <div className="topbar-brand">
              <div className="topbar-eyebrow">Engineer your evolution</div>
              <div className="topbar-name">HELIX</div>
            </div>
          </div>
        )}

        {isChat ? (
          <div className="chat-outer">
            <div className="chat-topbar">
              <HelixLogo size={26}/>
              <div>
                <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:9,letterSpacing:4,color:"var(--teal)",opacity:.7,textTransform:"uppercase"}}>Engineer your evolution</div>
                <div style={{fontFamily:"'Orbitron',sans-serif",fontSize:18,fontWeight:700,letterSpacing:2,background:"linear-gradient(135deg,#fff,var(--teal))",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>HELIX</div>
              </div>
            </div>
            <AiChat profile={profile} metricLogs={metricLogs} doseLogs={doseLogs}/>
          </div>
        ) : (
          <div className="content">
            {tab==="home"     && <Home profile={profile} metricLogs={metricLogs} doseLogs={doseLogs} setTab={setTab}/>}
            {tab==="progress" && <Progress metricLogs={metricLogs} doseLogs={doseLogs}/>}
            {tab==="log"      && <Log metricLogs={metricLogs} setMetricLogs={setMetricLogs} doseLogs={doseLogs} setDoseLogs={setDoseLogs}/>}
            {tab==="library"  && <Library/>}
          </div>
        )}

        <nav className="bottom-nav">
          {[
            {id:"home",     label:"Home",    icon:"home"},
            {id:"progress", label:"Progress",icon:"chart"},
            {id:"log",      label:"Log",     icon:"plus", accent:true},
            {id:"library",  label:"Library", icon:"book"},
            {id:"ai",       label:"AI",      icon:"bot"},
          ].map(n => (
            <button key={n.id} className={`nav-btn ${tab===n.id?"active":""} ${n.accent?"nav-accent":""}`} onClick={()=>setTab(n.id)}>
              {n.accent ? (
                <div className="nav-log-btn"><Icon name={n.icon} size={20}/></div>
              ) : (
                <><Icon name={n.icon} size={20}/><span className="nav-label">{n.label}</span></>
              )}
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}

// ═══════════════════════════════════════════════════════════════════
// CSS
// ═══════════════════════════════════════════════════════════════════
const CSS = `
@import url('https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;700;900&family=Outfit:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --bg:#060810;--bg2:#0b0e1a;--surface:#101422;--surface2:#171b2b;--surface3:#1e2235;
  --border:#ffffff0c;--border2:#ffffff16;--border3:#ffffff22;
  --text:#e8eaf6;--text2:#7b82a8;--text3:#4a5070;
  --teal:#00FFD1;--gold:#FFD166;--red:#FF4D6D;--purple:#C77DFF;--blue:#74C7FF;--green:#4DFFB4;
  --r:14px;
}
body{background:var(--bg);color:var(--text);font-family:'Outfit',sans-serif;-webkit-font-smoothing:antialiased}
input,select,textarea{font-family:'Outfit',sans-serif;color:var(--text)}

.app{max-width:430px;min-height:100vh;margin:0 auto;background:var(--bg);display:flex;flex-direction:column;overflow:hidden;position:relative}
.app::before{content:'';position:fixed;top:-200px;right:-80px;width:400px;height:400px;background:radial-gradient(circle,#00FFD10a 0%,transparent 65%);pointer-events:none;z-index:0}
.app::after{content:'';position:fixed;bottom:-150px;left:-80px;width:380px;height:380px;background:radial-gradient(circle,#7B6FFF0a 0%,transparent 65%);pointer-events:none;z-index:0}

/* TOPBAR */
.topbar{padding:52px 20px 14px;display:flex;align-items:center;gap:12px;position:relative;z-index:2;flex-shrink:0;border-bottom:1px solid var(--border)}
.topbar-brand{}
.topbar-eyebrow{font-family:'Orbitron',sans-serif;font-size:8px;letter-spacing:4px;color:var(--teal);opacity:.7;text-transform:uppercase;margin-bottom:2px}
.topbar-name{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;letter-spacing:2px;background:linear-gradient(135deg,#fff 0%,var(--teal) 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent}

/* CONTENT */
.content{flex:1;overflow-y:auto;padding-bottom:86px;position:relative;z-index:1;scrollbar-width:none}
.content::-webkit-scrollbar{display:none}
.tab-content{padding:18px 16px 0;animation:fadeUp .2s ease}
@keyframes fadeUp{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)}}

/* SHARED */
.page-header{margin-bottom:18px}
.page-title{font-family:'Orbitron',sans-serif;font-size:24px;font-weight:700;line-height:1.15;background:linear-gradient(135deg,#fff,var(--text2));-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.page-sub{font-size:11px;color:var(--text2);letter-spacing:1px;text-transform:uppercase;margin-top:4px}
.section-label{font-size:10px;text-transform:uppercase;letter-spacing:2px;color:var(--text3);margin-bottom:10px}
.back-btn{display:flex;align-items:center;gap:6px;background:none;border:none;color:var(--teal);font-family:'Outfit',sans-serif;font-size:14px;cursor:pointer;padding:0 0 14px;opacity:.8;transition:opacity .2s}
.back-btn:hover{opacity:1}
.tag{display:inline-flex;align-items:center;font-size:11px;padding:4px 10px;border-radius:20px;font-weight:500;border:1px solid var(--border2)}
.stack-tag{background:var(--surface2);color:var(--text2);border-color:var(--border2)}
.btn-primary{display:flex;align-items:center;justify-content:center;gap:8px;padding:14px;background:var(--teal);color:#000;font-family:'Orbitron',sans-serif;font-size:13px;letter-spacing:2px;font-weight:700;border:none;border-radius:12px;cursor:pointer;transition:transform .1s,opacity .1s}
.btn-primary:active{transform:scale(.97)}
.good{color:#00FFD1}.bad{color:#FF4D6D}
.empty{text-align:center;padding:48px 20px;color:var(--text2)}
.empty-icon{font-size:40px;margin-bottom:12px;opacity:.25}
.empty-title{font-size:16px;font-weight:600;color:var(--text);margin-bottom:6px}
.empty-sub{font-size:13px;line-height:1.6}
.disclaimer{font-size:11px;color:var(--text3);line-height:1.6;margin-top:20px;padding:12px;background:var(--surface);border-radius:10px;border-left:2px solid var(--border3)}
.icon-btn{background:none;border:1px solid var(--border2);border-radius:8px;padding:7px;color:var(--text2);cursor:pointer;display:flex;align-items:center;transition:color .2s}
.icon-pill{display:flex;align-items:center;gap:6px;background:var(--teal);color:#000;border:none;border-radius:20px;padding:8px 14px;font-family:'Outfit',sans-serif;font-size:13px;font-weight:600;cursor:pointer;transition:transform .1s}
.icon-pill:active{transform:scale(.95)}
.search-bar{display:flex;align-items:center;gap:10px;background:var(--surface2);border:1px solid var(--border2);border-radius:12px;padding:11px 14px;margin-bottom:14px;transition:border-color .2s}
.search-bar:focus-within{border-color:var(--teal)44}
.search-bar input{flex:1;background:none;border:none;outline:none;color:var(--text);font-size:15px}
.search-bar input::placeholder{color:var(--text3)}
.search-bar button{background:none;border:none;color:var(--text3);cursor:pointer;display:flex;padding:0}

/* ONBOARDING */
.onboarding{min-height:100vh;display:flex;flex-direction:column;padding:52px 24px 40px;position:relative;z-index:1}
.ob-progress{display:flex;gap:6px;margin-bottom:32px;justify-content:center}
.ob-pip{width:32px;height:3px;border-radius:2px;background:var(--border3);transition:background .3s}
.ob-pip.active{background:var(--teal)}
.ob-step{flex:1;display:flex;flex-direction:column;animation:fadeUp .25s ease}
.ob-logo{display:flex;justify-content:center;margin-bottom:16px;margin-top:20px}
.ob-wordmark{font-family:'Orbitron',sans-serif;font-size:36px;font-weight:900;letter-spacing:6px;background:linear-gradient(135deg,#fff,var(--teal));-webkit-background-clip:text;-webkit-text-fill-color:transparent;text-align:center;margin-bottom:8px}
.ob-tagline{font-family:'Orbitron',sans-serif;font-size:12px;letter-spacing:4px;color:var(--teal);opacity:.7;text-align:center;margin-bottom:28px;text-transform:uppercase}
.ob-body{font-size:15px;color:var(--text2);line-height:1.65;text-align:center}
.ob-body em{color:var(--text);font-style:normal;font-weight:500}
.ob-body strong{color:var(--teal)}
.ob-step-num{font-size:11px;color:var(--text3);text-transform:uppercase;letter-spacing:2px;margin-bottom:12px}
.ob-step-title{font-family:'Orbitron',sans-serif;font-size:20px;font-weight:700;margin-bottom:12px;line-height:1.3}
.ob-input{width:100%;background:var(--surface2);border:1px solid var(--border2);border-radius:12px;color:var(--text);font-size:18px;padding:16px;outline:none;margin:16px 0;transition:border-color .2s}
.ob-input:focus{border-color:var(--teal)66}
.ob-btn{margin-top:24px;width:100%;padding:16px;background:var(--teal);color:#000;font-family:'Orbitron',sans-serif;font-size:14px;letter-spacing:2px;font-weight:700;border:none;border-radius:12px;cursor:pointer;transition:transform .1s,opacity .2s}
.ob-btn:disabled{opacity:.3;cursor:default}
.ob-btn:not(:disabled):active{transform:scale(.97)}
.ob-skip{background:none;border:none;color:var(--text3);font-family:'Outfit',sans-serif;font-size:13px;cursor:pointer;width:100%;padding:12px 0;margin-top:8px}
.ob-goals{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:16px 0}
.ob-goal{display:flex;align-items:center;gap:8px;background:var(--surface);border:1px solid var(--border2);border-radius:12px;padding:12px;cursor:pointer;transition:all .15s;position:relative}
.ob-goal.selected{background:var(--gc,var(--teal))18;border-color:var(--gc,var(--teal))66}
.ob-goal-icon{font-size:18px;flex-shrink:0}
.ob-goal-label{font-size:13px;font-weight:500;line-height:1.3}
.ob-goal-check{position:absolute;top:6px;right:8px;width:16px;height:16px;background:var(--gc,var(--teal));border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:9px;color:#000;font-weight:700}
.ob-metrics{display:flex;flex-direction:column;gap:10px;margin:16px 0}
.ob-metric{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--border2);border-radius:12px;padding:12px 14px}
.ob-metric-label{flex:1;display:flex;align-items:center;gap:6px;font-size:14px}
.ob-metric-input input{width:80px;background:var(--bg2);border:1px solid var(--border2);border-radius:8px;color:var(--text);font-size:15px;padding:8px 10px;outline:none;text-align:center;transition:border-color .2s}
.ob-metric-input input:focus{border-color:var(--teal)55}

/* HOME */
.home-tab{}
.home-header{display:flex;align-items:flex-start;justify-content:space-between;margin-bottom:18px}
.home-greeting{font-family:'Orbitron',sans-serif;font-size:16px;font-weight:600}
.home-date{font-size:12px;color:var(--text2);margin-top:4px}
.home-strip{display:flex;gap:8px;margin-bottom:22px}
.strip-card{flex:1;background:var(--surface);border:1px solid var(--c,#fff)18;border-radius:12px;padding:12px 8px;text-align:center}
.strip-icon{font-size:18px;margin-bottom:4px}
.strip-val{font-family:'Orbitron',sans-serif;font-size:22px;color:var(--c,#fff);line-height:1}
.strip-label{font-size:9px;text-transform:uppercase;letter-spacing:.5px;color:var(--text2);margin-top:3px}
.outcome-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:4px}
.outcome-card{background:var(--surface);border:1px solid var(--border2);border-radius:var(--r);padding:14px;cursor:pointer;transition:background .15s;min-height:110px}
.outcome-card:hover{background:var(--surface2)}
.outcome-card.empty{opacity:.55}
.oc-top{display:flex;justify-content:space-between;align-items:flex-start;margin-bottom:6px}
.oc-icon{font-size:20px}
.oc-change{font-size:11px;font-weight:600;padding:2px 6px;border-radius:20px}
.oc-change.good{background:#00FFD118;color:var(--teal)}
.oc-change.bad{background:#FF4D6D18;color:var(--red)}
.oc-label{font-size:11px;color:var(--text2);text-transform:uppercase;letter-spacing:.5px;margin-bottom:4px}
.oc-value{font-family:'Orbitron',sans-serif;font-size:22px;font-weight:700;color:var(--c,var(--teal));line-height:1;margin-bottom:6px}
.oc-unit{font-size:11px;opacity:.6;margin-left:1px}
.oc-empty{font-size:11px;color:var(--text3);margin-top:8px}
.no-data-prompt{background:var(--surface);border:1px dashed var(--border3);border-radius:var(--r);padding:24px;text-align:center;margin-bottom:16px;cursor:pointer}
.ndp-icon{font-size:32px;margin-bottom:10px;opacity:.4}
.ndp-title{font-size:15px;font-weight:600;margin-bottom:6px}
.ndp-sub{font-size:13px;color:var(--text2);line-height:1.5;margin-bottom:12px}
.ndp-cta{font-size:13px;color:var(--teal)}
.today-doses{display:flex;flex-direction:column;gap:7px}
.today-dose{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--c,#888)22;border-left:3px solid var(--c,#888);border-radius:10px;padding:10px 12px}
.today-dose span{font-size:20px;flex-shrink:0}
.today-check{margin-left:auto;width:22px;height:22px;border-radius:50%;background:var(--teal)22;display:flex;align-items:center;justify-content:center;color:var(--teal);flex-shrink:0}
.no-doses{display:flex;justify-content:space-between;align-items:center;background:var(--surface);border:1px dashed var(--border3);border-radius:10px;padding:14px;font-size:13px;color:var(--text2);cursor:pointer}
.home-quick{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:4px}
.hq-card{background:var(--surface);border:1px solid var(--c,#fff)18;border-radius:12px;padding:14px 10px;text-align:center;cursor:pointer;transition:all .15s}
.hq-card:hover{background:var(--surface2)}
.hq-label{font-size:13px;font-weight:600;margin:6px 0 2px}
.hq-sub{font-size:10px;color:var(--text2)}

/* LOG */
.log-toggle{display:flex;background:var(--surface);border-radius:12px;padding:4px;margin-bottom:18px;gap:4px}
.log-toggle button{flex:1;padding:10px;border:none;border-radius:8px;background:none;color:var(--text2);font-family:'Outfit',sans-serif;font-size:14px;font-weight:500;cursor:pointer;transition:all .15s}
.log-toggle button.active{background:var(--teal);color:#000;font-weight:600}
.save-toast{background:var(--teal)22;border:1px solid var(--teal)44;color:var(--teal);border-radius:10px;padding:10px 14px;font-size:13px;font-weight:500;margin-bottom:14px;text-align:center;animation:fadeUp .2s ease}
.log-category{margin-bottom:18px}
.log-cat-header{display:flex;align-items:center;gap:8px;font-family:'Orbitron',sans-serif;font-size:11px;letter-spacing:2px;color:var(--c,var(--teal));text-transform:uppercase;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--border)}
.log-metric-row{display:flex;align-items:center;gap:8px;padding:8px 0;border-bottom:1px solid var(--border)}
.lmr-info{flex:1}
.lmr-label{font-size:14px;font-weight:500}
.lmr-last{font-size:11px;color:var(--text3);margin-top:1px}
.lmr-input{width:72px;background:var(--surface2);border:1px solid var(--border2);border-radius:8px;color:var(--text);font-size:15px;padding:8px 10px;outline:none;text-align:center;transition:border-color .2s;flex-shrink:0}
.lmr-unit{font-size:11px;color:var(--text2);flex-shrink:0;width:32px}
.dose-form{display:flex;flex-direction:column;gap:12px}
.form-field{display:flex;flex-direction:column;gap:5px}
.form-field label{font-size:10px;text-transform:uppercase;letter-spacing:1.5px;color:var(--text2)}
.form-field input,.form-field select{background:var(--surface2);border:1px solid var(--border2);border-radius:10px;color:var(--text);font-size:14px;padding:11px 12px;outline:none;transition:border-color .2s;width:100%}
.form-field input:focus,.form-field select:focus{border-color:var(--teal)55}
.form-field select option{background:var(--surface2)}
.form-row{display:flex;gap:10px}
.form-row .form-field{flex:1}

/* PROGRESS */
.progress-category{margin-bottom:20px}
.prog-cat-header{display:flex;align-items:center;gap:8px;font-size:13px;font-weight:600;margin-bottom:10px;padding-bottom:6px;border-bottom:1px solid var(--border)}
.progress-metric-card{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--border2);border-left:3px solid var(--c,var(--teal));border-radius:12px;padding:12px;margin-bottom:7px;cursor:pointer;transition:background .15s}
.progress-metric-card:hover{background:var(--surface2)}
.pmc-left{flex:1}
.pmc-name{font-weight:600;font-size:14px}
.pmc-change{font-size:11px;margin-top:3px;font-weight:500}
.pmc-right{display:flex;flex-direction:column;align-items:flex-end;gap:4px}
.pmc-val{font-family:'Orbitron',sans-serif;font-size:18px;font-weight:700;color:var(--c,var(--teal));line-height:1}
.metric-detail-hero{display:flex;align-items:center;gap:14px;background:var(--surface);border:1px solid var(--c,var(--teal))22;border-radius:var(--r);padding:16px;margin-bottom:16px}
.mdh-icon{font-size:38px;flex-shrink:0}
.mdh-name{font-family:'Orbitron',sans-serif;font-size:18px;font-weight:700}
.mdh-cat{font-size:11px;color:var(--text2);margin-top:3px}
.mdh-change{margin-left:auto;font-family:'Orbitron',sans-serif;font-size:18px;font-weight:700;flex-shrink:0}
.stat-row-3{display:grid;grid-template-columns:repeat(3,1fr);gap:8px;margin-bottom:18px}
.s3-box{background:var(--surface);border-radius:10px;padding:12px;text-align:center}
.s3-val{font-family:'Orbitron',sans-serif;font-size:18px;font-weight:700;line-height:1}
.s3-label{font-size:9px;text-transform:uppercase;letter-spacing:1px;color:var(--text2);margin-top:4px}
.chart-box{background:var(--surface);border-radius:12px;padding:14px 14px 4px;margin-bottom:18px}
.attribution-list{display:flex;flex-direction:column;gap:8px;margin-bottom:10px}
.attribution-item{display:flex;align-items:center;gap:10px;background:var(--surface);border:1px solid var(--c,#888)22;border-left:3px solid var(--c,#888);border-radius:10px;padding:12px}
.attr-emoji{font-size:20px;flex-shrink:0}
.attr-info{flex:1}
.attr-name{font-weight:600;font-size:14px}
.attr-note{font-size:11px;color:var(--text2);margin-top:2px}
.attr-badge{font-family:'Orbitron',sans-serif;font-size:13px;font-weight:700;padding:4px 10px;border-radius:20px;flex-shrink:0}
.attribution-note{display:flex;align-items:flex-start;gap:6px;font-size:11px;color:var(--text3);line-height:1.6;margin-bottom:18px}
.history-list{display:flex;flex-direction:column;gap:0;background:var(--surface);border-radius:var(--r);overflow:hidden;border:1px solid var(--border2)}
.history-row{display:flex;justify-content:space-between;align-items:center;padding:12px 14px;border-bottom:1px solid var(--border)}
.history-row:last-child{border-bottom:none}
.hr-date{font-size:13px;color:var(--text2)}
.hr-val{font-size:15px;font-weight:600}

/* LIBRARY */
.lib-detail-hero{display:flex;gap:14px;align-items:center;margin-bottom:16px;padding:16px;background:var(--surface);border:1px solid var(--c,var(--teal))22;border-radius:var(--r)}
.detail-notes{font-size:14px;color:var(--text2);line-height:1.65;margin-bottom:16px;padding:14px;background:var(--surface);border-radius:10px;font-style:italic;border-left:2px solid var(--border3)}
.detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:16px}
.detail-stat{background:var(--surface);border-radius:10px;padding:12px}
.stat-label{display:block;font-size:9px;text-transform:uppercase;letter-spacing:1.5px;color:var(--text3);margin-bottom:3px}
.stat-val{font-size:13px;font-weight:500;line-height:1.4}
.benefit-section{margin-bottom:14px}
.benefit-title{font-size:10px;text-transform:uppercase;letter-spacing:2px;color:var(--text3);margin-bottom:8px}
.benefit-pills{display:flex;flex-wrap:wrap;gap:6px}
.peptide-list{display:flex;flex-direction:column;gap:7px}
.peptide-card{background:var(--surface);border:1px solid var(--border2);border-left:3px solid var(--c,var(--teal));border-radius:var(--r);padding:12px;display:flex;align-items:center;gap:10px;cursor:pointer;transition:background .15s}
.peptide-card:hover{background:var(--surface2)}
.p-emoji{font-size:22px;flex-shrink:0}
.p-info{flex:1;min-width:0}
.p-name{font-weight:600;font-size:14px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.p-cat{font-size:10px;color:var(--text2);margin-top:2px;text-transform:uppercase;letter-spacing:.4px}
.p-right{text-align:right;flex-shrink:0;margin-right:2px}
.p-dose{font-size:13px;font-weight:600}
.p-half{font-size:10px;color:var(--text3);margin-top:2px}

/* CHAT */
.chat-outer{flex:1;display:flex;flex-direction:column;overflow:hidden;position:relative;z-index:1;animation:fadeUp .2s ease}
.chat-topbar{padding:52px 18px 12px;display:flex;align-items:center;gap:12px;border-bottom:1px solid var(--border);flex-shrink:0}
.chat-wrapper{display:flex;flex-direction:column;height:100%;overflow:hidden}
.chat-header{display:flex;align-items:center;justify-content:space-between;padding:12px 18px 10px;border-bottom:1px solid var(--border);flex-shrink:0}
.chat-ident{display:flex;align-items:center;gap:10px}
.chat-avatar{width:38px;height:38px;border-radius:50%;background:linear-gradient(135deg,#00FFD122,#7B6FFF22);border:1px solid #00FFD133;display:flex;align-items:center;justify-content:center;flex-shrink:0}
.chat-name{font-family:'Orbitron',sans-serif;font-size:13px;font-weight:600;letter-spacing:1px;color:var(--teal)}
.chat-online{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--text2);margin-top:2px}
.online-dot{width:6px;height:6px;border-radius:50%;background:var(--teal);box-shadow:0 0 5px var(--teal);animation:pulse 2s infinite}
@keyframes pulse{0%,100%{opacity:1}50%{opacity:.4}}
.chat-messages{flex:1;overflow-y:auto;padding:12px 16px 6px;display:flex;flex-direction:column;gap:10px;scrollbar-width:none}
.chat-messages::-webkit-scrollbar{display:none}
.msg-row{display:flex;align-items:flex-end;gap:8px}
.msg-row.user{flex-direction:row-reverse}
.msg-av{width:26px;height:26px;border-radius:50%;background:var(--surface2);border:1px solid var(--border2);display:flex;align-items:center;justify-content:center;flex-shrink:0}
.bubble{max-width:80%;padding:11px 14px;border-radius:16px;font-size:14px;line-height:1.6}
.bubble p{margin:0}.bubble p+p{margin-top:5px}
.bubble.assistant{background:var(--surface2);border:1px solid var(--border2);border-bottom-left-radius:3px}
.bubble.user{background:var(--teal);color:#000;font-weight:500;border-bottom-right-radius:3px}
.bubble.typing{display:flex;align-items:center;gap:5px;padding:14px 18px}
.bubble.typing span{width:6px;height:6px;border-radius:50%;background:var(--text2);animation:bounce .9s infinite}
.bubble.typing span:nth-child(2){animation-delay:.15s}
.bubble.typing span:nth-child(3){animation-delay:.3s}
@keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}
.suggestions{padding:4px 0}
.suggestions-label{font-size:10px;text-transform:uppercase;letter-spacing:2px;color:var(--text3);margin-bottom:10px;padding-left:34px}
.suggestion-btn{display:block;width:100%;text-align:left;background:var(--surface);border:1px solid var(--border2);border-radius:10px;color:var(--text2);font-family:'Outfit',sans-serif;font-size:13px;padding:10px 14px;cursor:pointer;margin-bottom:6px;transition:all .15s}
.suggestion-btn:hover{border-color:var(--teal)44;color:var(--text)}
.chat-input-bar{display:flex;align-items:flex-end;gap:10px;padding:10px 16px 28px;background:var(--surface);border-top:1px solid var(--border);flex-shrink:0}
.chat-input{flex:1;background:var(--surface2);border:1px solid var(--border2);border-radius:18px;color:var(--text);font-family:'Outfit',sans-serif;font-size:15px;padding:11px 16px;outline:none;resize:none;max-height:100px;transition:border-color .2s;scrollbar-width:none}
.chat-input:focus{border-color:var(--teal)55}
.chat-input::placeholder{color:var(--text3)}
.send-btn{width:40px;height:40px;border-radius:50%;background:var(--teal);border:none;color:#000;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:transform .1s,opacity .2s}
.send-btn:active{transform:scale(.9)}
.send-btn.off{opacity:.3;cursor:default}

/* NAV */
.bottom-nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:var(--bg2);border-top:1px solid var(--border2);display:flex;align-items:center;padding:8px 0 22px;z-index:100;backdrop-filter:blur(24px)}
.nav-btn{flex:1;background:none;border:none;color:var(--text3);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:4px 0;transition:color .2s;font-family:'Outfit',sans-serif}
.nav-btn.active{color:var(--teal)}
.nav-label{font-size:9px;text-transform:uppercase;letter-spacing:.8px;font-weight:500}
.nav-accent{flex:0 0 64px}
.nav-log-btn{width:48px;height:48px;border-radius:50%;background:var(--teal);display:flex;align-items:center;justify-content:center;color:#000;margin-top:-18px;box-shadow:0 0 20px #00FFD144}
`;
