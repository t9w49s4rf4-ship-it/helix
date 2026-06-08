import { useState, useRef, useEffect } from "react";

// ─── PEPTIDE DATA ─────────────────────────────────────────────────────────────
const PEPTIDES = [
  { id:"bpc157", name:"BPC-157", fullName:"Body Protection Compound 157", category:"Healing & Recovery", halfLife:"~4 hours", typicalDose:"250–500 mcg", frequency:"1–2x daily", storage:"Refrigerate after reconstitution", notes:"Gastric pentadecapeptide derived from a protective stomach protein. Widely used for tendon, ligament, muscle, and gut repair. One of the most researched healing peptides.", color:"#00d4aa", emoji:"🩹", benefits:["Tendon repair","Gut healing","Anti-inflammatory","Joint health"], stacksWith:["TB-500","Ipamorelin","GHK-Cu"] },
  { id:"tb500", name:"TB-500", fullName:"Thymosin Beta-4 Fragment", category:"Healing & Recovery", halfLife:"~10 days", typicalDose:"2–2.5 mg", frequency:"2x weekly (loading), 1x weekly (maintenance)", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"Synthetic fragment of Thymosin Beta-4. Promotes cell migration and differentiation. Highly synergistic with BPC-157 — often called the 'wolverine stack'.", color:"#0099ff", emoji:"💪", benefits:["Muscle repair","Flexibility","Blood vessel growth","Endurance"], stacksWith:["BPC-157","GHK-Cu"] },
  { id:"ghkcu", name:"GHK-Cu", fullName:"Copper Peptide GHK-Cu", category:"Healing & Recovery", halfLife:"~24 hours", typicalDose:"1–2 mg", frequency:"Daily", storage:"Refrigerate after reconstitution; light-sensitive", notes:"Naturally occurring copper complex. Stimulates collagen/elastin synthesis, promotes wound healing, and has potent anti-inflammatory and antioxidant effects.", color:"#b87333", emoji:"🥉", benefits:["Collagen synthesis","Wound healing","Skin rejuvenation","Hair growth","Anti-inflammatory"], stacksWith:["BPC-157","TB-500"] },
  { id:"bpctb", name:"BPC-157 / TB-500", fullName:"BPC-157 + TB-500 Blend (Wolverine Stack)", category:"Stacks & Blends", halfLife:"BPC ~4h / TB ~10 days", typicalDose:"~250 mcg BPC + 1 mg TB per injection", frequency:"2x weekly", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"Pre-mixed healing stack combining BPC-157 and TB-500. Nicknamed the 'Wolverine Stack' for its powerful combined tissue repair and anti-inflammatory effects.", color:"#00b894", emoji:"🦡", benefits:["Accelerated healing","Tendon & muscle repair","Angiogenesis","Anti-inflammatory"], stacksWith:["Ipamorelin","CJC-1295/Ipamorelin"] },
  { id:"ll37", name:"LL-37", fullName:"LL-37 Cathelicidin Peptide", category:"Healing & Recovery", halfLife:"~2–4 hours", typicalDose:"100–200 mcg", frequency:"Daily to 3x weekly", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"Human cathelicidin antimicrobial peptide with broad-spectrum antimicrobial activity, wound healing, and immune modulation properties.", color:"#a8edea", emoji:"🛡️", benefits:["Immune support","Antimicrobial","Wound healing","Anti-biofilm"], stacksWith:["BPC-157","Thymosin Alpha-1"] },
  { id:"glow", name:"GLOW Blend", fullName:"GLOW — BPC-157, GHK-Cu & More", category:"Stacks & Blends", halfLife:"Variable (blend)", typicalDose:"Per blend concentration", frequency:"Daily", storage:"Refrigerate after reconstitution", notes:"Proprietary blend targeting skin, hair, and healing. Combines BPC-157 and GHK-Cu for ultimate collagen support, hair regrowth, skin rejuvenation, and systemic healing.", color:"#f9ca24", emoji:"✨", benefits:["Skin rejuvenation","Hair growth","Ultimate healing","Collagen boost"], stacksWith:["TB-500"] },
  { id:"klow", name:"KLOW Blend", fullName:"KLOW — BPC-157 Healing Combination", category:"Stacks & Blends", halfLife:"Variable (blend)", typicalDose:"Per blend concentration", frequency:"Daily to 2x daily", storage:"Refrigerate after reconstitution", notes:"Healing peptide combination featuring BPC-157 alongside complementary peptides for comprehensive recovery, gut health, and musculoskeletal repair.", color:"#6ab04c", emoji:"🌿", benefits:["Comprehensive healing","Gut repair","Musculoskeletal recovery","Anti-inflammatory"], stacksWith:["TB-500","Ipamorelin"] },
  { id:"ipamorelin", name:"Ipamorelin", fullName:"Ipamorelin Pentapeptide", category:"GH Secretagogues", halfLife:"~2 hours", typicalDose:"200–300 mcg", frequency:"2–3x daily", storage:"Refrigerate after reconstitution", notes:"Highly selective GH secretagogue and ghrelin mimetic. Minimal cortisol and prolactin side effects. Ideal for clean GH pulses.", color:"#ff6b35", emoji:"⚡", benefits:["GH release","Fat loss","Muscle gain","Sleep quality"], stacksWith:["CJC-1295","Tesamorelin","BPC-157"] },
  { id:"cjc1295ipa", name:"CJC-1295 / Ipamorelin", fullName:"CJC-1295 + Ipamorelin Blend", category:"Stacks & Blends", halfLife:"CJC ~6–8 days / Ipa ~2h", typicalDose:"200–300 mcg", frequency:"Daily (typically before bed)", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"The most popular GH-boosting stack. CJC-1295 provides sustained GHRH stimulation while Ipamorelin triggers clean pulsatile GH release.", color:"#fd7272", emoji:"🚀", benefits:["Amplified GH release","Muscle growth","Fat loss","Recovery","Sleep improvement"], stacksWith:["BPC-157","IGF-1 LR3"] },
  { id:"tesamorelin", name:"Tesamorelin", fullName:"Tesamorelin GHRH Analogue", category:"GH Secretagogues", halfLife:"~26 minutes (sustained effect)", typicalDose:"1–2 mg", frequency:"Daily", storage:"Refrigerate after reconstitution", notes:"Stabilized GHRH analogue. FDA-approved for HIV-associated lipodystrophy. Potent visceral fat reduction and GH elevation with a favorable side effect profile.", color:"#e17055", emoji:"🔥", benefits:["Visceral fat reduction","GH elevation","Cognitive function","Body composition"], stacksWith:["Ipamorelin","CJC-1295/Ipamorelin"] },
  { id:"tesamipa", name:"Tesamorelin / Ipamorelin", fullName:"Tesamorelin + Ipamorelin Blend", category:"Stacks & Blends", halfLife:"Variable (blend)", typicalDose:"1 mg Tesam / 200 mcg Ipa", frequency:"Daily", storage:"Refrigerate after reconstitution", notes:"Powerful GH-releasing stack combining Tesamorelin's GHRH action with Ipamorelin's GHRP pulse. Maximizes GH output for fat loss, muscle gain, and anti-aging.", color:"#e55039", emoji:"💥", benefits:["Maximum GH output","Fat loss","Muscle gain","Anti-aging"], stacksWith:["BPC-157/TB-500","IGF-1 LR3"] },
  { id:"igf1lr3", name:"IGF-1 LR3", fullName:"Insulin-like Growth Factor-1 LR3", category:"GH Secretagogues", halfLife:"~20–30 hours", typicalDose:"20–50 mcg (beginners: 20 mcg)", frequency:"Daily for short cycles (4–6 weeks)", storage:"Freeze lyophilized, refrigerate; use acetic acid for reconstitution", notes:"Long-acting IGF-1 analogue with ~3x the potency of native IGF-1. Promotes lean muscle growth, satellite cell activation, and tissue repair. Start low; hypoglycemia risk.", color:"#f0932b", emoji:"🧬", benefits:["Lean muscle growth","Satellite cell activation","Recovery","Tissue repair","Fat metabolism"], stacksWith:["CJC-1295/Ipamorelin","BPC-157"] },
  { id:"aod9604", name:"AOD-9604", fullName:"Anti-Obesity Drug Fragment 9604", category:"Fat Loss", halfLife:"~30 minutes", typicalDose:"300–500 mcg", frequency:"1–2x daily (fasted)", storage:"Refrigerate after reconstitution", notes:"C-terminal fragment of hGH (177-191). Stimulates fat breakdown without the hyperglycemic or mitogenic effects of full hGH. Best taken fasted.", color:"#fdcb6e", emoji:"🏃", benefits:["Fat burning","Improved metabolism","No insulin resistance","Cartilage repair"], stacksWith:["Ipamorelin","CJC-1295/Ipamorelin","Semaglutide"] },
  { id:"semaglutide", name:"Semaglutide", fullName:"Semaglutide GLP-1 Agonist", category:"Fat Loss", halfLife:"~7 days", typicalDose:"0.25–2.4 mg (titrate up)", frequency:"1x weekly", storage:"Refrigerate", notes:"GLP-1 receptor agonist. Dramatically suppresses appetite and promotes fat loss. Titrate slowly to minimize GI side effects.", color:"#f59e0b", emoji:"⚖️", benefits:["Appetite suppression","Fat loss","Blood sugar regulation","Cardiovascular health"], stacksWith:["BPC-157","AOD-9604"] },
  { id:"epithalon", name:"Epithalon", fullName:"Epithalamin / Epitalon", category:"Longevity & Cellular", halfLife:"~1 hour", typicalDose:"5–10 mg", frequency:"Daily for 10–20 day cycles, 1–2x/year", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"Tetrapeptide derived from the pineal gland. Activates telomerase, lengthening telomeres. Considered one of the most promising anti-aging peptides.", color:"#a29bfe", emoji:"⏳", benefits:["Telomere lengthening","Anti-aging","Sleep normalization","Antioxidant","Cancer resistance"], stacksWith:["Thymosin Alpha-1","MOTS-C","NAD+"] },
  { id:"motsc", name:"MOTS-C", fullName:"Mitochondrial Open Reading Frame Peptide C", category:"Longevity & Cellular", halfLife:"~2–4 hours", typicalDose:"5–10 mg", frequency:"3–5x weekly", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"Mitochondria-derived peptide that regulates metabolic homeostasis. Activates AMPK, improves insulin sensitivity, and has remarkable exercise mimetic and longevity effects.", color:"#00cec9", emoji:"⚛️", benefits:["Metabolic boost","Fat burning","Insulin sensitivity","Exercise mimetic","Cellular energy"], stacksWith:["Epithalon","NAD+","SS-31"] },
  { id:"ss31", name:"SS-31", fullName:"Elamipretide / SS-31 Szeto-Schiller", category:"Longevity & Cellular", halfLife:"~2–3 hours", typicalDose:"1–5 mg", frequency:"Daily", storage:"Freeze lyophilized, refrigerate after reconstitution", notes:"Mitochondria-targeted antioxidant peptide. Protects the inner mitochondrial membrane, reduces oxidative stress, improves cellular energy production and heart health.", color:"#74b9ff", emoji:"🔋", benefits:["Mitochondrial repair","Cellular energy","Oxidative stress reduction","Cardioprotection","Anti-aging"], stacksWith:["MOTS-C","NAD+","Epithalon"] },
  { id:"nad", name:"NAD+", fullName:"Nicotinamide Adenine Dinucleotide", category:"Longevity & Cellular", halfLife:"~1–2 hours (IV/SubQ)", typicalDose:"100–500 mg", frequency:"Daily to 3x weekly", storage:"Refrigerate; light-sensitive", notes:"Essential coenzyme in cellular metabolism. Declines with age. Restores mitochondrial function, supports DNA repair, and activates sirtuins.", color:"#6c5ce7", emoji:"🧪", benefits:["Cellular longevity","DNA repair","Energy metabolism","Cognitive function","Sirtuin activation"], stacksWith:["Epithalon","MOTS-C","SS-31"] },
  { id:"thymosin", name:"Thymosin Alpha-1", fullName:"Thymosin Alpha-1 Immunomodulator", category:"Immune Support", halfLife:"~2 hours", typicalDose:"1–1.5 mg", frequency:"2x weekly", storage:"Refrigerate after reconstitution", notes:"Naturally occurring thymic peptide. Potent immunomodulator that enhances T-cell function, NK cell activity, and has anti-tumor properties.", color:"#55efc4", emoji:"🦠", benefits:["T-cell enhancement","NK cell boost","Anti-viral","Anti-tumor","Autoimmune modulation"], stacksWith:["LL-37","BPC-157","Epithalon"] },
  { id:"pt141", name:"PT-141", fullName:"Bremelanotide / PT-141", category:"Performance & Libido", halfLife:"~6–12 hours", typicalDose:"0.5–2 mg", frequency:"As needed (max 1–2x weekly)", storage:"Refrigerate after reconstitution", notes:"Melanocortin receptor agonist acting centrally on the brain. Approved as Vyleesi for HSDD. Used for libido enhancement in both men and women.", color:"#ec4899", emoji:"❤️", benefits:["Libido enhancement","Sexual function","Motivation","Confidence"], stacksWith:["BPC-157"] },
];

const CATEGORIES = ["All", ...Array.from(new Set(PEPTIDES.map(p => p.category)))];
const PEPTIDE_CONTEXT = PEPTIDES.map(p =>
  `${p.name} (${p.fullName}): Category=${p.category}, Dose=${p.typicalDose}, Frequency=${p.frequency}, Half-life=${p.halfLife}, Storage=${p.storage}, Benefits=${p.benefits.join(", ")}, Stacks with=${p.stacksWith.join(", ")}. ${p.notes}`
).join("\n");

const SUGGESTED_QUESTIONS = [
  "What's the best peptide for joint recovery?",
  "How do I stack BPC-157 and TB-500?",
  "Which peptides help with fat loss?",
  "What's the difference between CJC-1295 and Tesamorelin?",
  "How do I reconstitute peptides safely?",
  "Best anti-aging peptide stack?",
  "When should I inject Ipamorelin?",
  "What does IGF-1 LR3 do?",
];

// ─── ICONS ────────────────────────────────────────────────────────────────────
const Icon = ({ name, size = 20 }) => {
  const icons = {
    calc:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="10" x2="16" y2="14"/><line x1="8" y1="10" x2="12" y2="10"/><line x1="8" y1="14" x2="12" y2="14"/><line x1="8" y1="18" x2="16" y2="18"/></svg>,
    book:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/><path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2z"/></svg>,
    track: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></svg>,
    chat:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>,
    send:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>,
    plus:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></svg>,
    trash: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4h6v2"/></svg>,
    check: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><polyline points="20 6 9 17 4 12"/></svg>,
    info:  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="8" strokeLinecap="round" strokeWidth="3"/><line x1="12" y1="12" x2="12" y2="16"/></svg>,
    close: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>,
    bot:   <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><rect x="3" y="11" width="18" height="10" rx="2"/><circle cx="12" cy="5" r="2"/><line x1="12" y1="7" x2="12" y2="11"/><line x1="8" y1="15" x2="8" y2="15" strokeLinecap="round" strokeWidth="3"/><line x1="12" y1="15" x2="12" y2="15" strokeLinecap="round" strokeWidth="3"/><line x1="16" y1="15" x2="16" y2="15" strokeLinecap="round" strokeWidth="3"/></svg>,
    clear: <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14H6L5 6"/></svg>,
  };
  return icons[name] || null;
};

// ─── CALCULATOR ───────────────────────────────────────────────────────────────
function Calculator() {
  const [vialMg, setVialMg] = useState("");
  const [bacWaterMl, setBacWaterMl] = useState("");
  const [desiredMcg, setDesiredMcg] = useState("");
  const [result, setResult] = useState(null);
  const [selectedPeptide, setSelectedPeptide] = useState("");

  const calculate = () => {
    const mg = parseFloat(vialMg), water = parseFloat(bacWaterMl), dose = parseFloat(desiredMcg);
    if (!mg || !water || !dose) return;
    const conc = (mg * 1000) / water;
    const vol = dose / conc;
    setResult({ conc: conc.toFixed(1), vol: vol.toFixed(3), u100: (vol * 100).toFixed(1) });
  };

  const handlePeptideSelect = (id) => {
    const p = PEPTIDES.find(x => x.id === id);
    if (p) { setSelectedPeptide(id); const m = p.typicalDose.match(/(\d+)/); if (m) setDesiredMcg(m[1]); }
  };

  const reset = () => { setVialMg(""); setBacWaterMl(""); setDesiredMcg(""); setResult(null); setSelectedPeptide(""); };

  return (
    <div className="tab-content">
      <div className="section-header">
        <div><div className="section-title">Reconstitution<br/>Calculator</div><div className="section-sub">Dose & dilution precision</div></div>
      </div>
      <div className="quick-select-label">Quick-fill from library</div>
      <div className="quick-pills">
        {PEPTIDES.filter(p => !p.category.includes("Stack")).slice(0,6).map(p => (
          <button key={p.id} className={`quick-pill ${selectedPeptide===p.id?"active":""}`} style={{"--pill-color":p.color}} onClick={() => handlePeptideSelect(p.id)}>
            {p.emoji} {p.name}
          </button>
        ))}
      </div>
      <div className="calc-form">
        {[["Vial Amount","e.g. 5",vialMg,setVialMg,"mg"],["Bacteriostatic Water Added","e.g. 2",bacWaterMl,setBacWaterMl,"mL"],["Desired Dose","e.g. 250",desiredMcg,setDesiredMcg,"mcg"]].map(([label,ph,val,set,unit]) => (
          <div className="input-group" key={label}>
            <label>{label}</label>
            <div className="input-row">
              <input type="number" placeholder={ph} value={val} onChange={e => set(e.target.value)} />
              <span className="unit">{unit}</span>
            </div>
          </div>
        ))}
        <div className="calc-actions">
          <button className="btn-calc" onClick={calculate}>Calculate</button>
          <button className="btn-reset" onClick={reset}><Icon name="close" size={16}/></button>
        </div>
      </div>
      {result && (
        <div className="result-card">
          <div className="result-title">Results</div>
          <div className="result-row"><span>Concentration</span><strong>{result.conc} mcg/mL</strong></div>
          <div className="result-divider"/>
          <div className="result-row highlight"><span>Inject Volume</span><strong>{result.vol} mL</strong></div>
          <div className="result-row highlight"><span>On U100 Syringe</span><strong>{result.u100} IU</strong></div>
          <div className="result-note">⚠️ For research purposes only. Always verify with a medical professional.</div>
        </div>
      )}
      <div className="info-box">
        <div className="info-box-title"><Icon name="info" size={14}/> How it works</div>
        <p>Concentration (mcg/mL) = (Vial mg × 1000) ÷ BAC Water mL</p>
        <p>Inject Volume (mL) = Desired dose ÷ Concentration</p>
        <p>U100 units = Inject Volume × 100</p>
      </div>
    </div>
  );
}

// ─── LIBRARY ──────────────────────────────────────────────────────────────────
function Library() {
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const [selected, setSelected] = useState(null);

  const filtered = PEPTIDES.filter(p => {
    const matchCat = category === "All" || p.category === category;
    const matchSearch = p.name.toLowerCase().includes(search.toLowerCase()) || p.fullName.toLowerCase().includes(search.toLowerCase());
    return matchCat && matchSearch;
  });

  if (selected) {
    const p = selected;
    return (
      <div className="tab-content">
        <button className="back-btn" onClick={() => setSelected(null)}>← Back to Library</button>
        <div className="detail-card" style={{"--accent":p.color}}>
          <div className="detail-header">
            <span className="detail-emoji">{p.emoji}</span>
            <div>
              <div className="detail-name">{p.name}</div>
              <div className="detail-fullname">{p.fullName}</div>
              <span className="detail-cat">{p.category}</span>
            </div>
          </div>
          <div className="detail-notes">{p.notes}</div>
          <div className="detail-grid">
            {[["Half-Life",p.halfLife],["Typical Dose",p.typicalDose],["Frequency",p.frequency],["Storage",p.storage]].map(([k,v]) => (
              <div className="detail-stat" key={k}><span className="stat-label">{k}</span><span className="stat-val">{v}</span></div>
            ))}
          </div>
          <div className="benefit-section">
            <div className="benefit-title">Benefits</div>
            <div className="benefit-pills">{p.benefits.map(b => <span key={b} className="benefit-pill" style={{background:p.color+"22",color:p.color,borderColor:p.color+"44"}}>{b}</span>)}</div>
          </div>
          <div className="benefit-section">
            <div className="benefit-title">Stacks Well With</div>
            <div className="benefit-pills">{p.stacksWith.map(s => <span key={s} className="benefit-pill stack-pill">{s}</span>)}</div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="tab-content">
      <div className="section-header">
        <div><div className="section-title">Peptide<br/>Library</div><div className="section-sub">{PEPTIDES.length} compounds</div></div>
      </div>
      <input className="search-input" placeholder="Search peptides…" value={search} onChange={e => setSearch(e.target.value)} />
      <div className="cat-pills">
        {CATEGORIES.map(c => <button key={c} className={`cat-pill ${category===c?"active":""}`} onClick={() => setCategory(c)}>{c}</button>)}
      </div>
      <div className="peptide-list">
        {filtered.map(p => (
          <div key={p.id} className="peptide-card" onClick={() => setSelected(p)} style={{"--accent":p.color}}>
            <div className="peptide-card-left">
              <span className="peptide-emoji">{p.emoji}</span>
              <div><div className="peptide-name">{p.name}</div><div className="peptide-cat">{p.category}</div></div>
            </div>
            <div className="peptide-card-right">
              <div className="peptide-dose">{p.typicalDose.split("–")[0].trim().split(" ")[0]} {p.typicalDose.includes("mg")?"mg":"mcg"}</div>
              <div className="peptide-freq">{p.halfLife.split("(")[0].trim()}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── TRACKER ──────────────────────────────────────────────────────────────────
function Tracker() {
  const [logs, setLogs] = useState(() => { try { return JSON.parse(localStorage.getItem("pep_logs")||"[]"); } catch { return []; } });
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({ peptide:"", dose:"", unit:"mcg", site:"", note:"", date: new Date().toISOString().slice(0,10) });

  const save = nl => { setLogs(nl); try { localStorage.setItem("pep_logs", JSON.stringify(nl)); } catch {} };
  const addLog = () => {
    if (!form.peptide || !form.dose) return;
    save([{ ...form, id: Date.now() }, ...logs]);
    setForm({ peptide:"", dose:"", unit:"mcg", site:"", note:"", date: new Date().toISOString().slice(0,10) });
    setShowForm(false);
  };
  const deleteLog = id => save(logs.filter(l => l.id !== id));
  const grouped = logs.reduce((a,l) => { if (!a[l.date]) a[l.date]=[]; a[l.date].push(l); return a; }, {});

  return (
    <div className="tab-content">
      <div className="section-header">
        <div><div className="section-title">Dose<br/>Tracker</div></div>
        <button className="add-btn" onClick={() => setShowForm(!showForm)}><Icon name="plus" size={18}/></button>
      </div>
      {logs.length > 0 && (
        <div className="stats-row">
          <div className="stat-box"><div className="stat-num">{logs.length}</div><div className="stat-label">Total Doses</div></div>
          <div className="stat-box"><div className="stat-num">{[...new Set(logs.map(l=>l.peptide))].length}</div><div className="stat-label">Compounds</div></div>
          <div className="stat-box"><div className="stat-num">{Object.keys(grouped).length}</div><div className="stat-label">Active Days</div></div>
        </div>
      )}
      {showForm && (
        <div className="log-form">
          <div className="form-title">Log a Dose</div>
          <div className="form-row">
            <select value={form.peptide} onChange={e => setForm({...form,peptide:e.target.value})}>
              <option value="">Select peptide…</option>
              {PEPTIDES.map(p => <option key={p.id} value={p.name}>{p.emoji} {p.name}</option>)}
            </select>
          </div>
          <div className="form-row two-col">
            <input type="number" placeholder="Dose amount" value={form.dose} onChange={e => setForm({...form,dose:e.target.value})} />
            <select value={form.unit} onChange={e => setForm({...form,unit:e.target.value})}><option value="mcg">mcg</option><option value="mg">mg</option><option value="IU">IU</option></select>
          </div>
          <div className="form-row two-col">
            <input placeholder="Inject site (optional)" value={form.site} onChange={e => setForm({...form,site:e.target.value})} />
            <input type="date" value={form.date} onChange={e => setForm({...form,date:e.target.value})} />
          </div>
          <input placeholder="Notes (optional)" value={form.note} onChange={e => setForm({...form,note:e.target.value})} />
          <div className="form-actions">
            <button className="btn-save" onClick={addLog}><Icon name="check" size={16}/> Save Log</button>
            <button className="btn-cancel" onClick={() => setShowForm(false)}>Cancel</button>
          </div>
        </div>
      )}
      {logs.length === 0 && !showForm && (
        <div className="empty-state">
          <div className="empty-icon">💉</div>
          <div className="empty-title">No doses logged yet</div>
          <div className="empty-sub">Tap + to start tracking your protocol</div>
        </div>
      )}
      <div className="log-list">
        {Object.entries(grouped).sort(([a],[b])=>b.localeCompare(a)).map(([date,entries]) => (
          <div key={date} className="log-day">
            <div className="log-date">{new Date(date+"T12:00:00").toLocaleDateString("en-US",{weekday:"short",month:"short",day:"numeric"})}</div>
            {entries.map(entry => {
              const pep = PEPTIDES.find(p => p.name === entry.peptide);
              return (
                <div key={entry.id} className="log-entry" style={{"--accent":pep?.color||"#888"}}>
                  <div className="log-entry-left">
                    <span className="log-emoji">{pep?.emoji||"💉"}</span>
                    <div>
                      <div className="log-name">{entry.peptide}</div>
                      <div className="log-meta">{entry.dose} {entry.unit}{entry.site?` · ${entry.site}`:""}</div>
                      {entry.note && <div className="log-note">{entry.note}</div>}
                    </div>
                  </div>
                  <button className="log-delete" onClick={() => deleteLog(entry.id)}><Icon name="trash" size={14}/></button>
                </div>
              );
            })}
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── AI CHAT ──────────────────────────────────────────────────────────────────
function AiChat() {
  const [messages, setMessages] = useState([
    {
      role: "assistant",
      content: "Hey! I'm your peptide expert. Ask me anything about dosing, stacking, reconstitution, protocols, or which peptides are right for your goals. 💉",
      id: 0,
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(true);
  const bottomRef = useRef(null);
  const inputRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const sendMessage = async (text) => {
    const userText = (text || input).trim();
    if (!userText || loading) return;
    setInput("");
    setShowSuggestions(false);

    const userMsg = { role: "user", content: userText, id: Date.now() };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setLoading(true);

    try {
      const apiMessages = updatedMessages.map(m => ({ role: m.role, content: m.content }));

      const response = await fetch("https://api.anthropic.com/v1/messages", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          model: "claude-sonnet-4-20250514",
          max_tokens: 1000,
          system: `You are an expert peptide advisor for a fitness and bodybuilding community app called Peptide Pro Stack. You have deep knowledge of peptide therapy, dosing protocols, reconstitution, stacking strategies, and research.

Here is the full peptide database this app contains:
${PEPTIDE_CONTEXT}

Guidelines:
- Be knowledgeable, direct, and practical — like an experienced coach or researcher
- Give specific, actionable advice on dosing, timing, stacking, and protocols
- Always remind users that peptides are for research purposes and to consult a medical professional for personal use
- Keep responses concise and mobile-friendly (2–4 short paragraphs max)
- Use emojis sparingly for readability
- When discussing stacks, reference the actual peptides in the app
- If asked about a peptide not in the database, still answer from your knowledge`,
          messages: apiMessages,
        }),
      });

      const data = await response.json();
      const replyText = data.content?.map(b => b.text || "").join("") || "Sorry, I couldn't generate a response. Please try again.";
      setMessages(prev => [...prev, { role: "assistant", content: replyText, id: Date.now() + 1 }]);
    } catch (err) {
      setMessages(prev => [...prev, { role: "assistant", content: "⚠️ Connection error. Please check your internet and try again.", id: Date.now() + 1 }]);
    } finally {
      setLoading(false);
    }
  };

  const clearChat = () => {
    setMessages([{ role: "assistant", content: "Hey! I'm your peptide expert. Ask me anything about dosing, stacking, reconstitution, protocols, or which peptides are right for your goals. 💉", id: 0 }]);
    setShowSuggestions(true);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div className="chat-wrapper">
      {/* Header */}
      <div className="chat-header">
        <div className="chat-header-left">
          <div className="chat-avatar"><Icon name="bot" size={18}/></div>
          <div>
            <div className="chat-title">Peptide AI</div>
            <div className="chat-status"><span className="status-dot"/>Expert Advisor</div>
          </div>
        </div>
        <button className="chat-clear-btn" onClick={clearChat} title="Clear chat"><Icon name="clear" size={16}/></button>
      </div>

      {/* Messages */}
      <div className="chat-messages">
        {messages.map((msg) => (
          <div key={msg.id} className={`msg-row ${msg.role}`}>
            {msg.role === "assistant" && (
              <div className="msg-avatar"><Icon name="bot" size={14}/></div>
            )}
            <div className={`msg-bubble ${msg.role}`}>
              {msg.content.split("\n").filter(l => l.trim()).map((line, i) => (
                <p key={i}>{line}</p>
              ))}
            </div>
          </div>
        ))}

        {loading && (
          <div className="msg-row assistant">
            <div className="msg-avatar"><Icon name="bot" size={14}/></div>
            <div className="msg-bubble assistant typing">
              <span/><span/><span/>
            </div>
          </div>
        )}

        {/* Suggested questions */}
        {showSuggestions && !loading && (
          <div className="suggestions">
            <div className="suggestions-label">Try asking…</div>
            <div className="suggestions-grid">
              {SUGGESTED_QUESTIONS.map((q, i) => (
                <button key={i} className="suggestion-chip" onClick={() => sendMessage(q)}>{q}</button>
              ))}
            </div>
          </div>
        )}

        <div ref={bottomRef}/>
      </div>

      {/* Input */}
      <div className="chat-input-bar">
        <textarea
          ref={inputRef}
          className="chat-input"
          placeholder="Ask about peptides, dosing, stacks…"
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={handleKeyDown}
          rows={1}
          disabled={loading}
        />
        <button className={`chat-send-btn ${(!input.trim() || loading) ? "disabled" : ""}`} onClick={() => sendMessage()} disabled={!input.trim() || loading}>
          <Icon name="send" size={17}/>
        </button>
      </div>
    </div>
  );
}

// ─── APP ──────────────────────────────────────────────────────────────────────
export default function App() {
  const [tab, setTab] = useState("calc");

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bebas+Neue&family=DM+Sans:ital,wght@0,300;0,400;0,500;0,600;1,400&display=swap');
        *,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
        :root{--bg:#0a0a0f;--surface:#12121a;--surface2:#1a1a26;--border:#ffffff10;--text:#f0f0f8;--text2:#8888aa;--accent:#00d4aa;--danger:#ff4444;--radius:16px}
        body{background:var(--bg);color:var(--text);font-family:'DM Sans',sans-serif}
        .app{max-width:430px;min-height:100vh;margin:0 auto;background:var(--bg);display:flex;flex-direction:column;position:relative}
        .app::before{content:'';position:fixed;top:-200px;left:50%;transform:translateX(-50%);width:500px;height:500px;background:radial-gradient(circle,#00d4aa18 0%,transparent 70%);pointer-events:none;z-index:0}
        .topbar{padding:52px 24px 20px;position:relative;z-index:2;flex-shrink:0}
        .app-wordmark{font-family:'Bebas Neue',sans-serif;font-size:13px;letter-spacing:4px;color:var(--accent);opacity:.8;text-transform:uppercase}
        .app-title{font-family:'Bebas Neue',sans-serif;font-size:38px;letter-spacing:2px;line-height:1;background:linear-gradient(135deg,#fff 0%,#888 100%);-webkit-background-clip:text;-webkit-text-fill-color:transparent}

        /* non-chat tabs scroll normally */
        .content{flex:1;overflow-y:auto;padding-bottom:100px;position:relative;z-index:1;scrollbar-width:none}
        .content::-webkit-scrollbar{display:none}
        .tab-content{padding:8px 20px 0;animation:fadeUp .25s ease}
        @keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}

        /* ── CHAT LAYOUT ── */
        .chat-outer{flex:1;display:flex;flex-direction:column;overflow:hidden;position:relative;z-index:1;animation:fadeUp .25s ease}
        .chat-wrapper{display:flex;flex-direction:column;height:100%;overflow:hidden}
        .chat-header{display:flex;align-items:center;justify-content:space-between;padding:0 20px 14px;flex-shrink:0}
        .chat-header-left{display:flex;align-items:center;gap:12px}
        .chat-avatar{width:40px;height:40px;border-radius:50%;background:linear-gradient(135deg,var(--accent)44,var(--accent)22);border:1px solid var(--accent)44;display:flex;align-items:center;justify-content:center;color:var(--accent);flex-shrink:0}
        .chat-title{font-family:'Bebas Neue',sans-serif;font-size:20px;letter-spacing:1px}
        .chat-status{display:flex;align-items:center;gap:5px;font-size:11px;color:var(--text2);margin-top:1px}
        .status-dot{width:6px;height:6px;border-radius:50%;background:#00d4aa;box-shadow:0 0 6px #00d4aa;animation:pulse 2s infinite}
        @keyframes pulse{0%,100%{opacity:1}50%{opacity:.5}}
        .chat-clear-btn{background:none;border:1px solid var(--border);border-radius:8px;color:var(--text2);padding:7px;cursor:pointer;display:flex;align-items:center;transition:color .2s,border-color .2s}
        .chat-clear-btn:hover{color:var(--danger);border-color:var(--danger)44}

        .chat-messages{flex:1;overflow-y:auto;padding:0 16px 8px;display:flex;flex-direction:column;gap:12px;scrollbar-width:none}
        .chat-messages::-webkit-scrollbar{display:none}

        .msg-row{display:flex;align-items:flex-end;gap:8px}
        .msg-row.user{flex-direction:row-reverse}
        .msg-avatar{width:28px;height:28px;border-radius:50%;background:var(--surface2);border:1px solid var(--border);display:flex;align-items:center;justify-content:center;color:var(--accent);flex-shrink:0}
        .msg-bubble{max-width:78%;padding:12px 14px;border-radius:18px;font-size:14px;line-height:1.55}
        .msg-bubble p{margin:0}
        .msg-bubble p+p{margin-top:6px}
        .msg-bubble.assistant{background:var(--surface2);border:1px solid var(--border);border-bottom-left-radius:4px;color:var(--text)}
        .msg-bubble.user{background:var(--accent);color:#000;font-weight:500;border-bottom-right-radius:4px}
        .msg-bubble.typing{display:flex;align-items:center;gap:5px;padding:14px 18px}
        .msg-bubble.typing span{width:7px;height:7px;border-radius:50%;background:var(--text2);animation:bounce .9s infinite}
        .msg-bubble.typing span:nth-child(2){animation-delay:.15s}
        .msg-bubble.typing span:nth-child(3){animation-delay:.3s}
        @keyframes bounce{0%,60%,100%{transform:translateY(0)}30%{transform:translateY(-5px)}}

        .suggestions{padding:4px 0 8px}
        .suggestions-label{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:var(--text2);margin-bottom:10px;padding-left:36px}
        .suggestions-grid{display:flex;flex-direction:column;gap:6px}
        .suggestion-chip{background:var(--surface);border:1px solid var(--border);border-radius:12px;color:var(--text2);font-family:'DM Sans',sans-serif;font-size:13px;padding:10px 14px;cursor:pointer;text-align:left;transition:all .15s;line-height:1.3}
        .suggestion-chip:hover{background:var(--surface2);border-color:var(--accent)44;color:var(--text)}

        .chat-input-bar{display:flex;align-items:flex-end;gap:10px;padding:12px 16px 32px;background:var(--surface);border-top:1px solid var(--border);flex-shrink:0}
        .chat-input{flex:1;background:var(--surface2);border:1px solid var(--border);border-radius:20px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;padding:11px 16px;outline:none;resize:none;max-height:100px;transition:border-color .2s;scrollbar-width:none}
        .chat-input:focus{border-color:var(--accent)66}
        .chat-input::placeholder{color:var(--text2)}
        .chat-input::-webkit-scrollbar{display:none}
        .chat-send-btn{width:42px;height:42px;border-radius:50%;background:var(--accent);border:none;color:#000;display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;transition:transform .1s,opacity .2s}
        .chat-send-btn:active{transform:scale(.9)}
        .chat-send-btn.disabled{opacity:.35;cursor:default}

        /* ── SHARED ── */
        .section-header{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:24px;padding-top:8px}
        .section-title{font-family:'Bebas Neue',sans-serif;font-size:42px;letter-spacing:1px;line-height:1.05}
        .section-sub{font-size:12px;color:var(--text2);letter-spacing:1px;text-transform:uppercase;padding-bottom:6px}
        .quick-select-label{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:var(--text2);margin-bottom:10px}
        .quick-pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:16px;scrollbar-width:none}
        .quick-pills::-webkit-scrollbar{display:none}
        .quick-pill{flex-shrink:0;padding:6px 12px;border-radius:30px;border:1px solid var(--pill-color,#fff)44;background:var(--pill-color,#fff)11;color:var(--pill-color,#fff);font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;cursor:pointer;transition:all .15s}
        .quick-pill.active,.quick-pill:hover{background:var(--pill-color,#fff)33;border-color:var(--pill-color,#fff)88}
        .calc-form{display:flex;flex-direction:column;gap:14px}
        .input-group label{display:block;font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:var(--text2);margin-bottom:6px}
        .input-row{display:flex;align-items:center;background:var(--surface2);border:1px solid var(--border);border-radius:12px;overflow:hidden;transition:border-color .2s}
        .input-row:focus-within{border-color:var(--accent)66}
        .input-row input{flex:1;background:none;border:none;outline:none;color:var(--text);font-family:'DM Sans',sans-serif;font-size:16px;padding:14px 16px}
        .unit{padding:0 16px;font-size:13px;color:var(--accent);font-weight:600;letter-spacing:1px;border-left:1px solid var(--border)}
        .calc-actions{display:flex;gap:10px;margin-top:4px}
        .btn-calc{flex:1;padding:15px;background:var(--accent);color:#000;font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;border:none;border-radius:12px;cursor:pointer;transition:transform .1s}
        .btn-calc:active{transform:scale(.97)}
        .btn-reset{width:52px;background:var(--surface2);border:1px solid var(--border);border-radius:12px;color:var(--text2);cursor:pointer;display:flex;align-items:center;justify-content:center}
        .result-card{margin-top:20px;background:var(--surface2);border:1px solid var(--accent)44;border-radius:var(--radius);padding:20px;animation:fadeUp .2s ease}
        .result-title{font-family:'Bebas Neue',sans-serif;font-size:13px;letter-spacing:3px;color:var(--accent);margin-bottom:16px}
        .result-row{display:flex;justify-content:space-between;align-items:center;padding:8px 0;font-size:14px;color:var(--text2)}
        .result-row strong{color:var(--text);font-size:16px}
        .result-row.highlight strong{color:var(--accent);font-size:20px;font-weight:600}
        .result-divider{height:1px;background:var(--border);margin:4px 0}
        .result-note{margin-top:14px;font-size:11px;color:var(--text2);opacity:.7;line-height:1.5}
        .info-box{margin-top:20px;background:var(--surface);border-left:3px solid var(--accent);border-radius:0 12px 12px 0;padding:14px 16px}
        .info-box-title{display:flex;align-items:center;gap:6px;font-size:12px;font-weight:600;color:var(--accent);margin-bottom:10px;text-transform:uppercase;letter-spacing:1px}
        .info-box p{font-size:12px;color:var(--text2);line-height:1.7}
        .search-input{width:100%;background:var(--surface2);border:1px solid var(--border);border-radius:12px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:15px;padding:13px 16px;outline:none;margin-bottom:14px;transition:border-color .2s}
        .search-input:focus{border-color:var(--accent)66}
        .search-input::placeholder{color:var(--text2)}
        .cat-pills{display:flex;gap:8px;overflow-x:auto;padding-bottom:16px;scrollbar-width:none}
        .cat-pills::-webkit-scrollbar{display:none}
        .cat-pill{flex-shrink:0;padding:6px 14px;border-radius:30px;border:1px solid var(--border);background:var(--surface);color:var(--text2);font-family:'DM Sans',sans-serif;font-size:12px;font-weight:500;cursor:pointer;transition:all .15s;white-space:nowrap}
        .cat-pill.active,.cat-pill:hover{background:var(--accent)22;border-color:var(--accent)66;color:var(--accent)}
        .peptide-list{display:flex;flex-direction:column;gap:10px}
        .peptide-card{background:var(--surface2);border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:var(--radius);padding:16px;display:flex;align-items:center;justify-content:space-between;cursor:pointer;transition:background .15s,transform .1s}
        .peptide-card:hover{background:var(--surface);transform:translateX(2px)}
        .peptide-card-left{display:flex;align-items:center;gap:12px}
        .peptide-emoji{font-size:24px}
        .peptide-name{font-weight:600;font-size:15px}
        .peptide-cat{font-size:11px;color:var(--text2);margin-top:2px;text-transform:uppercase;letter-spacing:.5px}
        .peptide-card-right{text-align:right;flex-shrink:0;padding-left:8px}
        .peptide-dose{font-size:13px;font-weight:600;color:var(--accent)}
        .peptide-freq{font-size:11px;color:var(--text2);margin-top:2px}
        .back-btn{background:none;border:none;color:var(--accent);font-family:'DM Sans',sans-serif;font-size:14px;cursor:pointer;padding:4px 0 16px;display:block}
        .detail-card{background:var(--surface2);border:1px solid var(--accent,#fff)33;border-radius:var(--radius);padding:20px}
        .detail-header{display:flex;gap:14px;margin-bottom:16px;align-items:center}
        .detail-emoji{font-size:40px}
        .detail-name{font-family:'Bebas Neue',sans-serif;font-size:30px;letter-spacing:1px}
        .detail-fullname{font-size:12px;color:var(--text2);margin-top:2px}
        .detail-cat{display:inline-block;margin-top:6px;font-size:10px;text-transform:uppercase;letter-spacing:1.5px;background:var(--accent)22;color:var(--accent);padding:3px 8px;border-radius:20px}
        .detail-notes{font-size:14px;color:var(--text2);line-height:1.6;margin-bottom:20px;padding:14px;background:var(--bg);border-radius:10px;font-style:italic}
        .detail-grid{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:20px}
        .detail-stat{background:var(--bg);border-radius:10px;padding:12px}
        .stat-label{display:block;font-size:10px;text-transform:uppercase;letter-spacing:1px;color:var(--text2);margin-bottom:4px}
        .stat-val{font-size:13px;font-weight:500;line-height:1.4}
        .benefit-section{margin-bottom:16px}
        .benefit-title{font-size:11px;text-transform:uppercase;letter-spacing:1.5px;color:var(--text2);margin-bottom:10px}
        .benefit-pills{display:flex;flex-wrap:wrap;gap:6px}
        .benefit-pill{font-size:12px;padding:5px 10px;border-radius:20px;border:1px solid var(--border);color:var(--text2);font-weight:500}
        .stack-pill{background:var(--surface)}
        .add-btn{width:44px;height:44px;background:var(--accent);border:none;border-radius:50%;color:#000;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .1s;margin-bottom:8px}
        .add-btn:active{transform:scale(.92)}
        .stats-row{display:flex;gap:10px;margin-bottom:20px}
        .stat-box{flex:1;background:var(--surface2);border:1px solid var(--border);border-radius:12px;padding:14px 12px;text-align:center}
        .stat-num{font-family:'Bebas Neue',sans-serif;font-size:32px;color:var(--accent);line-height:1}
        .stat-box .stat-label{font-size:10px;text-transform:uppercase;letter-spacing:1px;color:var(--text2);margin-top:4px;display:block}
        .log-form{background:var(--surface2);border:1px solid var(--border);border-radius:var(--radius);padding:20px;margin-bottom:20px;display:flex;flex-direction:column;gap:10px;animation:fadeUp .2s ease}
        .form-title{font-family:'Bebas Neue',sans-serif;font-size:18px;letter-spacing:2px;color:var(--accent);margin-bottom:4px}
        .form-row{display:flex;gap:8px}
        .form-row.two-col>*{flex:1}
        .log-form select,.log-form input{width:100%;background:var(--bg);border:1px solid var(--border);border-radius:10px;color:var(--text);font-family:'DM Sans',sans-serif;font-size:14px;padding:11px 12px;outline:none;transition:border-color .2s}
        .log-form select:focus,.log-form input:focus{border-color:var(--accent)66}
        .log-form select option{background:#1a1a26}
        .form-actions{display:flex;gap:8px;margin-top:4px}
        .btn-save{flex:1;padding:12px;background:var(--accent);color:#000;font-family:'Bebas Neue',sans-serif;font-size:16px;letter-spacing:2px;border:none;border-radius:10px;cursor:pointer;display:flex;align-items:center;justify-content:center;gap:6px}
        .btn-cancel{padding:12px 16px;background:none;border:1px solid var(--border);border-radius:10px;color:var(--text2);font-family:'DM Sans',sans-serif;font-size:14px;cursor:pointer}
        .empty-state{text-align:center;padding:60px 20px;color:var(--text2)}
        .empty-icon{font-size:50px;margin-bottom:16px;opacity:.3}
        .empty-title{font-size:18px;font-weight:600;color:var(--text);margin-bottom:8px}
        .empty-sub{font-size:14px;line-height:1.5}
        .log-list{display:flex;flex-direction:column;gap:16px}
        .log-date{font-size:11px;text-transform:uppercase;letter-spacing:2px;color:var(--text2);margin-bottom:8px;padding-left:2px}
        .log-entry{background:var(--surface2);border:1px solid var(--border);border-left:3px solid var(--accent);border-radius:12px;padding:14px;display:flex;align-items:center;justify-content:space-between;margin-bottom:6px}
        .log-entry-left{display:flex;gap:12px;align-items:flex-start}
        .log-emoji{font-size:20px;margin-top:1px}
        .log-name{font-weight:600;font-size:14px}
        .log-meta{font-size:12px;color:var(--accent);margin-top:2px}
        .log-note{font-size:11px;color:var(--text2);margin-top:4px;font-style:italic}
        .log-delete{background:none;border:none;color:var(--text2);cursor:pointer;padding:4px;border-radius:6px;transition:color .2s}
        .log-delete:hover{color:var(--danger)}

        /* ── BOTTOM NAV ── */
        .bottom-nav{position:fixed;bottom:0;left:50%;transform:translateX(-50%);width:100%;max-width:430px;background:var(--surface);border-top:1px solid var(--border);display:flex;padding:10px 0 26px;z-index:100;backdrop-filter:blur(20px)}
        .nav-item{flex:1;background:none;border:none;color:var(--text2);cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:4px;padding:4px 0;transition:color .2s;font-family:'DM Sans',sans-serif;position:relative}
        .nav-item span{font-size:10px;text-transform:uppercase;letter-spacing:1px;font-weight:500}
        .nav-item.active{color:var(--accent)}
        .nav-badge{position:absolute;top:0;right:calc(50% - 18px);width:7px;height:7px;border-radius:50%;background:var(--accent);box-shadow:0 0 6px var(--accent)}
      `}</style>

      <div className="app">
        {tab !== "chat" && (
          <div className="topbar">
            <div className="app-wordmark">PEPTIDE</div>
            <div className="app-title">PRO STACK</div>
          </div>
        )}

        {tab === "chat" ? (
          <div className="chat-outer">
            <div style={{padding:"52px 20px 14px", flexShrink:0}}>
              <div className="app-wordmark" style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"13px",letterSpacing:"4px",color:"var(--accent)",opacity:.8,textTransform:"uppercase"}}>PEPTIDE</div>
              <div style={{fontFamily:"'Bebas Neue',sans-serif",fontSize:"38px",letterSpacing:"2px",lineHeight:1,background:"linear-gradient(135deg,#fff 0%,#888 100%)",WebkitBackgroundClip:"text",WebkitTextFillColor:"transparent"}}>PRO STACK</div>
            </div>
            <AiChat />
          </div>
        ) : (
          <div className="content">
            {tab === "calc"    && <Calculator />}
            {tab === "library" && <Library />}
            {tab === "track"   && <Tracker />}
          </div>
        )}

        <nav className="bottom-nav">
          {[
            {id:"calc",    label:"Calc",    icon:"calc"},
            {id:"library", label:"Library", icon:"book"},
            {id:"track",   label:"Track",   icon:"track"},
            {id:"chat",    label:"AI Chat", icon:"chat", badge:true},
          ].map(n => (
            <button key={n.id} className={`nav-item ${tab===n.id?"active":""}`} onClick={() => setTab(n.id)}>
              {n.badge && tab !== n.id && <span className="nav-badge"/>}
              <Icon name={n.icon} size={22}/>
              <span>{n.label}</span>
            </button>
          ))}
        </nav>
      </div>
    </>
  );
}
