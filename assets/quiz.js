/* JSV Clinic Gut Symptom Check: questions, scoring and results. Screening aid only, not a diagnosis. */
/* ---------- QUESTIONS ---------- */
const STEPS = [
  { name:"Warning signs", qs:[
    {id:"red", type:"multi", title:"Do any of these apply to you?", hint:"Select all that apply.",
     none:"none",
     opts:[["blood","Blood in stool, or black, tarry stools"],["weight","Unexplained weight loss"],["age50","Gut symptoms started after age 50"],["night","Diarrhoea or pain that wakes you at night"],["swallow","Difficulty swallowing or persistent vomiting"],["anaemia","Diagnosed anaemia (low haemoglobin or iron)"],["fever","Fever along with gut symptoms"],["family","Family history of bowel cancer, IBD or celiac disease"],["none","None of these"]]}
  ]},
  { name:"Pain & bowel habits", qs:[
    {id:"pain", type:"single", title:"In the last 3 months, how often have you had abdominal pain?",
     opts:[["0","Never"],["1","Less than once a month"],["2","1 to 3 days a month"],["3","At least 1 day a week"],["4","Most days"]]},
    {id:"painBM", type:"single", showIf:a=>+a.pain>0, title:"Is the pain linked to passing stool?", hint:"It gets better or worse around a bowel movement.",
     opts:[["yes","Yes"],["no","No"],["ns","Not sure"]]},
    {id:"freqChange", type:"single", showIf:a=>+a.pain>0, title:"When the pain comes, do you go to the toilet more or less often than usual?",
     opts:[["yes","Yes"],["no","No"]]},
    {id:"formChange", type:"single", showIf:a=>+a.pain>0, title:"When the pain comes, do your stools become harder or looser?",
     opts:[["yes","Yes"],["no","No"]]},
    {id:"duration", type:"single", title:"How long have you had gut symptoms?",
     opts:[["lt3","Less than 3 months"],["3to6","3 to 6 months"],["gt6","More than 6 months"]]},
    {id:"stool", type:"single", title:"Most of the time, your stools are…",
     opts:[["hard","Hard, lumpy or pellet-like"],["loose","Loose, mushy or watery"],["mixed","Alternating between hard and loose"],["normal","Mostly normal and formed"]]}
  ]},
  { name:"Bloating & gas", qs:[
    {id:"bloat", type:"single", title:"How often do you feel bloated?",
     opts:[["0","Rarely or never"],["1","A few times a month"],["2","A few times a week"],["3","Daily"]]},
    {id:"bloatTime", type:"single", showIf:a=>+a.bloat>0, title:"When does the bloating usually start?",
     opts:[["fast","Within 30 to 90 minutes of eating"],["build","It builds through the day and is worst by evening"],["random","No clear pattern"]]},
    {id:"triggers", type:"multi", title:"Which of these make your symptoms worse?", hint:"Select all that apply.", none:"none",
     opts:[["onion","Onion or garlic"],["beans","Dal, rajma, chana or beans"],["fibre","Fibre supplements (isabgol, bran)"],["probio","Probiotics, curd or fermented foods"],["milk","Milk, chai or milk sweets"],["wheat","Wheat (roti, bread)"],["fruit","Fruits or fruit juice"],["none","None of these / not sure"]]},
    {id:"gas", type:"single", title:"How often do you have excess burping or passing of gas?",
     opts:[["0","Rarely"],["1","Sometimes"],["2","Often"]]},
    {id:"infection", type:"single", title:"Did your symptoms begin after food poisoning, a stomach infection, or travel?",
     opts:[["yes","Yes"],["no","No"],["ns","Not sure"]]},
    {id:"ppi", type:"single", title:"Have you taken antacids or acid-reducing tablets (like pantoprazole, omeprazole) regularly for more than 3 months?",
     opts:[["yes","Yes"],["no","No"]]}
  ]},
  { name:"Stomach & acidity", qs:[
    {id:"burn", type:"single", title:"Do you get burning in the stomach or chest, or sour burps?",
     opts:[["0","Never"],["1","Sometimes"],["2","Often"]]},
    {id:"emptyPain", type:"single", title:"Do you get stomach pain on an empty stomach that eases after eating?",
     opts:[["yes","Yes"],["no","No"]]},
    {id:"heavy", type:"single", title:"Do you feel heavy, overly full, or like food sits in your stomach after meals?",
     opts:[["0","Never"],["1","Sometimes"],["2","Often"]]},
    {id:"undigested", type:"single", title:"Do you see undigested food in your stool?",
     opts:[["yes","Yes, often"],["no","No / rarely"]]},
    {id:"hp", type:"single", title:"Have you ever tested positive for H. pylori?",
     opts:[["untreated","Yes, and not yet treated"],["treated","Yes, and I've been treated"],["no","No, tested negative"],["never","Never tested"]]}
  ]},
  { name:"Constipation detail", qs:[
    {id:"strain", type:"single", title:"Do you strain, or feel you haven't fully emptied after passing stool?",
     opts:[["0","Never"],["1","Sometimes"],["2","Often"]]},
    {id:"fibreFail", type:"single", title:"Has extra fibre (isabgol, salads, bran) failed to help, or made things worse?",
     opts:[["yes","Yes"],["no","No, it helps"],["na","Haven't tried / not constipated"]]}
  ]},
  { name:"Impact on your life", qs:[
    {id:"impact", type:"range", title:"Overall, how much do your gut symptoms affect your daily life?",
     hint:"Work, food choices, social plans, sleep, mood.", min:0, max:10, def:5,
     scale:["Not at all","Severely"]}
  ]}
];

/* ---------- STATE ---------- */
const A = {}; let stepIdx = 0;
const $ = s => document.querySelector(s);

function visibleQs(step){ return step.qs.filter(q => !q.showIf || q.showIf(A)); }

function render(){
  const step = STEPS[stepIdx];
  $("#stepName").textContent = step.name;
  $("#stepCount").textContent = `Step ${stepIdx+1} of ${STEPS.length}`;
  $("#bar").style.width = `${(stepIdx)/STEPS.length*100}%`;
  $("#backBtn").style.visibility = stepIdx===0 ? "hidden" : "visible";
  $("#nextBtn").textContent = stepIdx===STEPS.length-1 ? "See my results →" : "Next →";
  $("#err").textContent = "";
  const body = $("#stepBody"); body.innerHTML = "";
  visibleQs(step).forEach(q => body.appendChild(renderQ(q)));
}

function renderQ(q){
  const d = document.createElement("div"); d.className = "q";
  d.innerHTML = `<p class="q-title">${q.title}</p>${q.hint?`<p class="q-hint">${q.hint}</p>`:""}`;
  if(q.type==="range"){
    if(A[q.id]===undefined) A[q.id]=q.def;
    d.insertAdjacentHTML("beforeend",`<div class="range-val" id="rv">${A[q.id]}/10</div>
      <input class="range" type="range" min="${q.min}" max="${q.max}" value="${A[q.id]}">
      <div class="range-scale"><span>${q.scale[0]}</span><span>${q.scale[1]}</span></div>`);
    d.querySelector("input").addEventListener("input",e=>{A[q.id]=+e.target.value; d.querySelector("#rv").textContent=A[q.id]+"/10";});
    return d;
  }
  const box = document.createElement("div"); box.className="opts";
  q.opts.forEach(([v,label])=>{
    const l = document.createElement("label"); l.className="opt";
    const inp = document.createElement("input");
    inp.type = q.type==="multi" ? "checkbox" : "radio"; inp.name = q.id; inp.value = v;
    if(q.type==="multi"){ inp.checked = (A[q.id]||[]).includes(v); }
    else inp.checked = A[q.id]===v;
    if(inp.checked) l.classList.add("sel");
    inp.addEventListener("change",()=>{
      if(q.type==="multi"){
        let cur = A[q.id]||[];
        if(inp.checked){
          if(v===q.none) cur=[v]; else cur = cur.filter(x=>x!==q.none).concat(v);
        } else cur = cur.filter(x=>x!==v);
        A[q.id]=cur;
      } else {
        A[q.id]=v;
      }
      // re-render step so conditional questions show/hide and selection styles update
      const y = window.scrollY; render(); window.scrollTo(0,y);
    });
    l.appendChild(inp); l.appendChild(document.createTextNode(label)); box.appendChild(l);
  });
  d.appendChild(box); return d;
}

function validate(){
  for(const q of visibleQs(STEPS[stepIdx])){
    if(q.type==="range") continue;
    const v = A[q.id];
    if(v===undefined || (Array.isArray(v) && v.length===0)) return false;
  }
  return true;
}

$("#startBtn").onclick = ()=>{ $("#intro").classList.add("hidden"); $("#quiz").classList.remove("hidden"); render(); window.scrollTo(0,0); };
$("#backBtn").onclick = ()=>{ if(stepIdx>0){ stepIdx--; render(); window.scrollTo(0,0);} };
$("#nextBtn").onclick = ()=>{
  if(!validate()){ $("#err").textContent = "Please answer each question to continue."; return; }
  if(stepIdx < STEPS.length-1){ stepIdx++; render(); window.scrollTo(0,0); }
  else showResults();
};
$("#restartBtn").onclick = ()=>{ for(const k in A) delete A[k]; stepIdx=0; $("#results").classList.add("hidden"); $("#intro").classList.remove("hidden"); window.scrollTo(0,0); };

/* ---------- SCORING ---------- */
function level(score, mod, high){ return score>=high ? "high" : score>=mod ? "mod" : "low"; }
const LV = {high:["Strong match","b-high"], mod:["Possible match","b-mod"], low:["Low match","b-low"]};
const has = (id,v) => (A[id]||[]).includes(v);

function score(){
  const out = {};
  // Red flags
  out.flags = (A.red||[]).filter(x=>x!=="none");

  // IBS (Rome IV-style pattern)
  const pain = +A.pain||0;
  const feats = [A.painBM==="yes", A.freqChange==="yes", A.formChange==="yes"].filter(Boolean).length;
  let ibs = "low";
  if(pain>=3 && feats>=2 && A.duration==="gt6") ibs="high";
  else if(pain>=2 && feats>=1) ibs="mod";
  const sub = {hard:"IBS-C (constipation-predominant)", loose:"IBS-D (diarrhoea-predominant)", mixed:"IBS-M (mixed)", normal:"IBS-U (unclassified)"}[A.stool];
  out.ibs = {lv:ibs, pct: ibs==="high"?90:ibs==="mod"?55:Math.min(30, pain*8+feats*5), sub};

  // SIBO / IMO
  let s = +A.bloat||0;
  if(A.bloatTime==="fast") s+=3; else if(A.bloatTime==="build") s+=2;
  ["onion","beans","fibre","fruit"].forEach(t=>{ if(has("triggers",t)) s+=1; });
  if(has("triggers","probio")) s+=2;
  s += +A.gas||0;
  if(A.infection==="yes") s+=2; else if(A.infection==="ns") s+=1;
  if(A.ppi==="yes") s+=1;
  if(ibs==="high") s+=1;
  const sibo = level(s,5,10);
  const methane = (A.stool==="hard" || A.stool==="mixed") && (+A.bloat>=2) ;
  out.sibo = {lv:sibo, pct:Math.min(100, Math.round(s/16*100)), methane};

  // Stomach lining
  let g = 0;
  g += (+A.burn||0)===2?3:(+A.burn||0);
  if(A.emptyPain==="yes") g+=2;
  g += (+A.heavy||0)===2?3:(+A.heavy||0);
  if(A.undigested==="yes") g+=1;
  if(A.ppi==="yes") g+=1;
  if(A.hp==="untreated") g+=3; else if(A.hp==="treated") g+=1;
  const gastric = level(g,3,7);
  let gType = null;
  const hyper = (+A.burn>=1) && A.emptyPain==="yes";
  const hypo = (+A.heavy>=1) && (A.undigested==="yes" || A.ppi==="yes");
  if(hyper && hypo) gType="mixed"; else if(hyper) gType="hyper"; else if(hypo) gType="hypo";
  out.gastric = {lv:gastric, pct:Math.min(100,Math.round(g/14*100)), gType};

  // Constipation / evacuation
  let c = 0;
  if(A.stool==="hard") c+=3; else if(A.stool==="mixed") c+=2;
  c += (+A.strain||0)===2?3:(+A.strain||0);
  if(A.fibreFail==="yes") c+=2;
  out.const = {lv:level(c,3,6), pct:Math.min(100,Math.round(c/8*100)), evac: (+A.strain===2), fibreFail: A.fibreFail==="yes"};

  // Food triggers
  out.foods = [];
  if(has("triggers","milk")) out.foods.push("Milk and dairy (possible lactose intolerance)");
  if(has("triggers","wheat")) out.foods.push("Wheat (FODMAP sensitivity; celiac should be ruled out)");
  if(has("triggers","onion")||has("triggers","beans")||has("triggers","fruit")) out.foods.push("High-FODMAP foods (onion, garlic, legumes, fruit)");
  if(has("triggers","probio")) out.foods.push("Probiotics / fermented foods (often a sign of overgrowth or histamine sensitivity)");

  out.impact = A.impact ?? 5;
  return out;
}

const FLAG_TEXT = {blood:"Blood in stool or black stools", weight:"Unexplained weight loss", age50:"Symptoms starting after 50", night:"Night-time diarrhoea or pain", swallow:"Difficulty swallowing or persistent vomiting", anaemia:"Anaemia", fever:"Fever with gut symptoms", family:"Family history of bowel cancer, IBD or celiac disease"};
const COLORS = {high:"#b23a2e", mod:"#c98a1c", low:"#2d6e5a"};

function card(title, lv, pct, body, next, tags){
  return `<div class="res"><div class="res-head"><h3>${title}</h3><span class="badge ${LV[lv][1]}">${LV[lv][0]}</span></div>
  <div class="meter"><span style="width:${Math.max(6,pct)}%;background:${COLORS[lv]}"></span></div>
  <p>${body}</p>${next?`<p class="next">→ ${next}</p>`:""}${tags&&tags.length?`<div class="tags">${tags.map(t=>`<span class="tag">${t}</span>`).join("")}</div>`:""}</div>`;
}

let summaryText = "";
function showResults(){
  const r = score();
  $("#bar").style.width="100%";
  let h = "";
  if(r.flags.length){
    h += `<div class="flag"><h3>Please see a doctor first</h3>You reported warning signs that need a medical check-up before any gut programme:
      <ul>${r.flags.map(f=>`<li>${FLAG_TEXT[f]}</li>`).join("")}</ul>
      <p style="margin:8px 0 0">These don't necessarily mean something serious, but they should be checked by a doctor or gastroenterologist promptly.</p></div>`;
  }

  // order cards by strength
  const cards = [];
  const ibsBody = {
    high:`Your symptoms fit the recognised pattern for IBS: regular pain linked to your bowel habits, lasting more than 6 months. Pattern: <b>${r.ibs.sub}</b>.`,
    mod:`You have some features of IBS, such as pain linked to bowel changes. Pattern if confirmed: <b>${r.ibs.sub}</b>.`,
    low:`Your answers don't strongly match the IBS pattern.`}[r.ibs.lv];
  cards.push({rank:r.ibs.pct, html:card("IBS pattern", r.ibs.lv, r.ibs.pct, ibsBody,
    r.ibs.lv!=="low" ? "IBS is a label, not a root cause. SIBO, food triggers, post-infection changes and stress are worth checking underneath." : null)});

  const siboBody = {
    high:`Your bloating timing, food reactions and history strongly suggest bacterial overgrowth in the small intestine.`,
    mod:`Several of your symptoms are typical of SIBO, such as bloating after meals and reacting to fibre-rich foods.`,
    low:`Your answers don't strongly suggest bacterial overgrowth.`}[r.sibo.lv];
  cards.push({rank:r.sibo.pct, html:card("SIBO / IMO pattern", r.sibo.lv, r.sibo.pct, siboBody,
    r.sibo.lv!=="low" ? "A lactulose breath test, measuring both hydrogen and methane, can confirm this." : null,
    r.sibo.lv!=="low" && r.sibo.methane ? ["Constipation + bloating: methane type (IMO) possible"] : [])});

  const gTag = {hyper:"Pattern leans towards hyperacidity (early lining irritation)", hypo:"Pattern leans towards low stomach acid (long-term lining damage)", mixed:"Features of both high and low acid"}[r.gastric.gType];
  const gBody = {
    high:`Your answers point to significant stress on the stomach lining: acidity, heaviness after meals, or H. pylori.`,
    mod:`You have some signs of stomach lining irritation or weak digestion.`,
    low:`Your stomach symptoms appear mild.`}[r.gastric.lv];
  cards.push({rank:r.gastric.pct, html:card("Stomach lining & acidity", r.gastric.lv, r.gastric.pct, gBody,
    r.gastric.lv!=="low" ? "Healing the stomach lining matters more than suppressing acid. H. pylori testing may be worth doing." : null,
    gTag ? [gTag] : [])});

  const cTags = [];
  if(r.const.evac) cTags.push("Frequent straining: pelvic floor function worth checking");
  if(r.const.fibreFail) cTags.push("Not helped by fibre: methane or slow transit possible");
  const cBody = {
    high:`You have stubborn constipation features that usually need more than fibre and water.`,
    mod:`You have some constipation features worth addressing.`,
    low:`Constipation doesn't appear to be a major issue for you.`}[r.const.lv];
  cards.push({rank:r.const.pct, html:card("Constipation pattern", r.const.lv, r.const.pct, cBody, null, cTags)});

  cards.sort((a,b)=>b.rank-a.rank).forEach(c=>h+=c.html);

  if(r.foods.length){
    h += `<div class="res"><div class="res-head"><h3>Your likely food triggers</h3></div>
      <div class="tags" style="margin-top:12px">${r.foods.map(f=>`<span class="tag">${f}</span>`).join("")}</div>
      <p class="next">→ Food triggers usually point to an underlying gut issue. Cutting foods without finding the cause rarely lasts.</p></div>`;
  }
  h += `<div class="impact">Impact on daily life: <b>${r.impact}/10</b></div>`;

  $("#resBody").innerHTML = h;

  // summary for sharing
  const name = {high:"Strong", mod:"Possible", low:"Low"};
  summaryText = `My Gut Symptom Check (JSV Clinic)\n`
    + (r.flags.length ? `Warning signs: ${r.flags.map(f=>FLAG_TEXT[f]).join(", ")}\n` : "")
    + `IBS pattern: ${name[r.ibs.lv]}${r.ibs.lv!=="low"?` (${r.ibs.sub})`:""}\n`
    + `SIBO/IMO pattern: ${name[r.sibo.lv]}${r.sibo.methane&&r.sibo.lv!=="low"?" (methane type possible)":""}\n`
    + `Stomach lining & acidity: ${name[r.gastric.lv]}\n`
    + `Constipation pattern: ${name[r.const.lv]}\n`
    + (r.foods.length ? `Food triggers: ${r.foods.join("; ")}\n` : "")
    + `Impact on daily life: ${r.impact}/10`;
  const WA_NUMBER = "919979779744"; 
  $("#waBtn").href = `https://wa.me/${WA_NUMBER}?text=${encodeURIComponent(summaryText)}`;
  $("#bookBtn").href = "contact.html";

  $("#quiz").classList.add("hidden"); $("#results").classList.remove("hidden"); window.scrollTo(0,0);
}

$("#copyBtn").onclick = async ()=>{
  try{ await navigator.clipboard.writeText(summaryText); $("#copyBtn").textContent="Copied ✓"; }
  catch(e){ $("#copyBtn").textContent="Couldn't copy — please screenshot this page"; }
  setTimeout(()=>$("#copyBtn").textContent="Copy my results",2500);
};
