/* =====================================================================
   Part 13: Assistant phase 2 — "Say it" (voice to record) and the
   promise keeper.
   • Say it: the owner speaks (or types) what happened in her own words.
     Paychase turns it into a draft sale or payment and opens the usual
     check screen. Nothing is saved until she taps Save.
   • Promise keeper: paste or share a customer's reply ("I'll pay Friday").
     Paychase finds the date and amount and sets the pay day after a tap,
     then flags broken promises in "Ready for you".
   Reading happens on the phone (free, offline). Signed-in Pro accounts
   also get "smart reading" in the cloud (Claude), which understands
   Pidgin, Hausa, Yoruba and Igbo better; drafts are still only drafts.
   ===================================================================== */
I.mic='<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21M8.5 21h7"/>';
SF.mic='<path d="M12 2.5a3.5 3.5 0 0 0-3.5 3.5v5.5a3.5 3.5 0 0 0 7 0V6A3.5 3.5 0 0 0 12 2.5Z"/><path d="M5.5 10.5a1 1 0 0 1 1 1 5.5 5.5 0 0 0 11 0 1 1 0 1 1 2 0 7.5 7.5 0 0 1-6.5 7.43V21h2.5a1 1 0 1 1 0 2h-7a1 1 0 1 1 0-2H11v-2.07a7.5 7.5 0 0 1-6.5-7.43 1 1 0 0 1 1-1Z"/>';
I.reply='<path d="M10 8 4 13l6 5"/><path d="M4 13h9a7 7 0 0 1 7 7"/>';
FEAT.ai='pro';

/* ---------- Numbers said in words or with k / m ---------- */
const NUMW={zero:0,one:1,a:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,thirteen:13,fourteen:14,fifteen:15,sixteen:16,seventeen:17,eighteen:18,nineteen:19,twenty:20,thirty:30,forty:40,fourty:40,fifty:50,sixty:60,seventy:70,eighty:80,ninety:90};
const MULT={hundred:100,thousand:1000,k:1000,grand:1000,million:1000000,m:1000000};
function wordsToDigits(s){
  /* "twenty five thousand" → "25000", "two and half million" → "2500000", "50k" → "50000" */
  s=String(s);
  s=s.replace(/(\d+(?:\.\d+)?)\s*(k|m)\b/gi,(_,n,u)=>String(Math.round(parseFloat(n)*(u.toLowerCase()==='k'?1e3:1e6))));
  s=s.replace(/(\d[\d,]*(?:\.\d+)?)\s*(thousand|million|grand)\b/gi,(_,n,u)=>String(Math.round(parseFloat(n.replace(/,/g,''))*MULT[u.toLowerCase()])));
  const W=Object.keys(NUMW).filter(w=>w!=='a').concat(['hundred','thousand','million','grand','and','half']).join('|');
  return s.replace(new RegExp(`\\b(?:(?:${W})\\b[\\s-]*)+`,'gi'), run=>{
    const words=run.trim().split(/[\s-]+/); const lead=[]; while(words.length && /^(and|half)$/i.test(words[0])) lead.push(words.shift());
    if(!words.some(w=>w.toLowerCase() in NUMW)) return run;
    let total=0, cur=0, half=false;
    for(const w0 of words){ const w=w0.toLowerCase(); if(w==='and') continue; if(w==='half'){ half=true; continue; }
      if(w in NUMW) cur+=NUMW[w];
      else if(w==='hundred') cur=(cur||1)*100;
      else { const m=MULT[w]; total+=((cur||1)+(half?0.5:0))*m; cur=0; half=false; } }
    total+=cur;
    return (lead.length?lead.join(' ')+' ':'')+String(Math.round(total))+(/\s$/.test(run)?' ':'');
  });
}
function amountsIn(s){ const out=[]; const re=/(₦|\bngn\s?|\bn(?=\d))?(\d{1,3}(?:,\d{3})+|\d+(?:\.\d+)?)(?![\d\/\-])/gi; let m;
  while((m=re.exec(s))){ const v=parseFloat(m[2].replace(/,/g,'')); const st=m.index+(m[1]||'').length; const before=s.slice(Math.max(0,st-1),st);
    if(/[a-z]/i.test(before) && !m[1]) continue; const unit=s.slice(st+m[2].length).match(/^\s*(yards?|bags?|crates?|pieces?|pcs|kg|litres?|cartons?|packs?|dozens?|tins?|units?|days?|weeks?|st|nd|rd|th)\b/i);
    if(unit) continue; if(v>=50 || m[1]) out.push({v:Math.round(v*100), at:m.index, end:st+m[2].length}); }
  return out; }

/* ---------- "When" in everyday words ---------- */
const WD=['sunday','monday','tuesday','wednesday','thursday','friday','saturday'];
const WDS={sun:0,mon:1,tue:2,tues:2,wed:3,thu:4,thur:4,thurs:4,fri:5,sat:6};
const MON=['jan','feb','mar','apr','may','jun','jul','aug','sep','oct','nov','dec'];
function dowOf(ds){ return new Date(ds+'T12:00:00Z').getUTCDay(); }
function parseWhen(raw){
  const s=' '+wordsToDigits(String(raw||'').toLowerCase())+' '; const td=today();
  if(/next\s*tomor+o?w|next tmrw|day after tomor+o?w/.test(s)) return addDays(td,2);
  if(/\b(tomor+o?w|tmrw|tmr|tomoro|tumoro|tomorow|tomorro)\b/.test(s)) return addDays(td,1);
  if(/\b(today|tonight|this evening|later today|now now)\b/.test(s)) return td;
  if(/\b(month[\s-]?end|end of (the )?month|salary|when (my )?salary)\b/.test(s)) return endOfMonth(td);
  if(/\b(weekend|saturday|sat)\b/.test(s) && /weekend/.test(s)) return addDays(td,(6-dowOf(td)+7)%7||7);
  let m=s.match(/\bin\s+(\d+)\s*(day|days|week|weeks)\b/); if(m) return addDays(td, (+m[1])*(m[2].startsWith('week')?7:1));
  m=s.match(/\b(\d+)\s*(day|days|week|weeks)\s*(time|from now)\b/); if(m) return addDays(td, (+m[1])*(m[2].startsWith('week')?7:1));
  if(/\b(two|2)\s*weeks?\b/.test(s)) return addDays(td,14);
  m=s.match(/\b(\d{1,2})(?:st|nd|rd|th)?\s*(?:of\s*)?(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\b/) || s.match(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s*(\d{1,2})(?:st|nd|rd|th)?\b/);
  if(m){ const day=+(isNaN(+m[1])?m[2]:m[1]), mon=MON.indexOf((isNaN(+m[1])?m[1]:m[2]).slice(0,3)); let y=+td.slice(0,4); let d=`${y}-${String(mon+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`; if(d<td) d=`${y+1}${d.slice(4)}`; return d; }
  m=s.match(/\b(\d{1,2})[\/\-](\d{1,2})(?:[\/\-](\d{2,4}))?\b/);
  if(m && +m[2]<=12 && +m[1]<=31){ let y=m[3]?(+m[3]<100?2000+(+m[3]):+m[3]):+td.slice(0,4); let d=`${y}-${String(+m[2]).padStart(2,'0')}-${String(+m[1]).padStart(2,'0')}`; if(!m[3] && d<td) d=`${y+1}${d.slice(4)}`; return d; }
  m=s.match(/\b(\d{1,2})(st|nd|rd|th)\b/); if(m){ const day=+m[1]; let d=td.slice(0,8)+String(day).padStart(2,'0'); if(d<td){ const n=new Date(td+'T12:00:00Z'); n.setUTCMonth(n.getUTCMonth()+1); n.setUTCDate(day); d=n.toISOString().slice(0,10); } return d; }
  const nw=/\bnext\s+week\b/.test(s);
  for(let i=0;i<7;i++){ const names=[WD[i], ...Object.keys(WDS).filter(k=>WDS[k]===i)]; if(names.some(n=>new RegExp('\\b'+n+'\\b').test(s))){
      if(nw) return addDays(addDays(startOfWeek(td),7), (i+6)%7);
      let diff=(i-dowOf(td)+7)%7; if(new RegExp('\\bnext\\s+('+names.join('|')+')\\b').test(s) && diff===0) diff=7; return addDays(td, diff); } }
  if(nw) return addDays(td,7);
  if(/\bnext month\b/.test(s)){ const n=new Date(td+'T12:00:00Z'); n.setUTCMonth(n.getUTCMonth()+1); return n.toISOString().slice(0,10); }
  return null;
}

/* ---------- On-phone reading (English and Pidgin) ---------- */
const SALE_V=/\b(took|take|taken|bought|buy|buys|collected|collect|carried|carry|picked|ordered|order|sold|sell|give him|gave him|give her|gave her|on credit|credit)\b/i;
const PAY_V=/\b(paid|pay|pays|sent|send|transferred|transfer|gave me|give me|deposited|brought|bring|settled|cleared)\b/i;
/* ---------- Names: speech engines often mishear Nigerian names ("Chioma" → "Kioma", "chi oma", "cheer ma").
   1) exact match, 2) names the owner taught it before ("heard as"), 3) sound-alike match
   (ch/sh/j/k sound the same here, gb/kp, ph/f…) over single and joined words, using every
   alternative the speech engine heard. ---------- */
function deacc(x){ return String(x||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase(); }
function soundKey(w){
  return deacc(w).replace(/[^a-z]/g,'').replace(/c(?=[eiy])/g,'s')
    .replace(/ph/g,'f').replace(/gb/g,'b').replace(/kp/g,'p').replace(/gh/g,'g').replace(/wh/g,'w')
    .replace(/(ch|sh|tch|j|zh|c|q|ck|x)/g,'k').replace(/v/g,'f').replace(/z/g,'s').replace(/y/g,'i').replace(/th/g,'t')
    .replace(/([a-z])\1+/g,'$1').replace(/[aeiou]+/g,m=>m[0]);
}
function skel(k){ return k.replace(/[aeiouhw]/g,''); }
function jw(a,b){ /* Jaro-Winkler similarity 0..1 */
  if(a===b) return 1; const la=a.length, lb=b.length; if(!la||!lb) return 0;
  const md=Math.max(0,Math.floor(Math.max(la,lb)/2)-1); const ma=new Array(la).fill(false), mb=new Array(lb).fill(false); let m=0;
  for(let i=0;i<la;i++){ for(let j=Math.max(0,i-md);j<Math.min(lb,i+md+1);j++){ if(!mb[j] && a[i]===b[j]){ ma[i]=mb[j]=true; m++; break; } } }
  if(!m) return 0; let tr=0,k=0; for(let i=0;i<la;i++) if(ma[i]){ while(!mb[k]) k++; if(a[i]!==b[k]) tr++; k++; }
  const j=(m/la+m/lb+(m-tr/2)/m)/3; let p=0; while(p<4 && a[p]===b[p]) p++; return j+p*0.1*(1-j);
}
const STOPW=new Set(['took','take','bought','buy','paid','pay','sent','send','gave','give','the','and','for','her','him','she','his','with','from','balance','cash','transfer','today','tomorrow','next','week','bags','bag','rice','oil','yards','naira','thousand','million','half','all','full','she','will','said','says','madam','oga','aunty','please','sorry','money','owe','owes','customer','carry','collect','collected']);
function nameCandidates(texts){
  const out=new Set();
  for(const tx of texts){ const ws=deacc(tx).replace(/[^a-z\s'-]/g,' ').split(/\s+/).filter(Boolean);
    for(let i=0;i<ws.length;i++){ const w=ws[i]; if(w.length>=3 && !STOPW.has(w)) out.add(w);
      if(i+1<ws.length && !STOPW.has(w) && !STOPW.has(ws[i+1])){ out.add(w+ws[i+1]); out.add(w+' '+ws[i+1]); }
      if(i+2<ws.length && [w,ws[i+1],ws[i+2]].every(x=>!STOPW.has(x)&&x.length<=4)) out.add(w+ws[i+1]+ws[i+2]); } }
  return [...out];
}
function nameKeys(p){
  const ks=new Set(); const add=x=>{ x=deacc(x).trim(); if(x.length>=3) ks.add(x); };
  add(p.name); add(p.biz); add((p.name||'').split(' ')[0]); ((p.name||'').split(' ').slice(1)).forEach(add);
  return [...ks];
}
function customerMatches(texts, limit=3){
  texts=(Array.isArray(texts)?texts:[texts]).filter(Boolean);
  const all=texts.map(deacc).join(' | ');
  const scored=[];
  const cands=nameCandidates(texts); const ck=cands.map(c=>[c, soundKey(c)]);
  for(const p of customers()){
    let best=0, heard='', how='';
    for(const nm of nameKeys(p)){ const re=new RegExp('(^|[^a-z])'+nm.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'($|[^a-z])'); if(re.test(all)){ const sc=1+nm.length/100; if(sc>best){ best=sc; heard=nm; how='exact'; } } }
    for(const h of ((p.info&&p.info.heard)||[])){ if(all.includes(deacc(h))){ const sc=1.2; if(sc>best){ best=sc; heard=h; how='taught'; } } }
    if(best<1){ for(const nm of nameKeys(p)){ const nk=soundKey(nm), nn=nm.replace(/\s/g,'');
        for(const [c,ckey] of ck){ if(Math.abs(c.length-nn.length)>4) continue;
          const sk1=skel(nk), sk2=skel(ckey);
          const sc=Math.max(jw(nn,c.replace(/\s/g,'')), jw(nk,ckey)*0.97, (sk1.length>=2&&sk1===sk2&&nk[0]===ckey[0])?0.86:0);
          if(sc>best){ best=sc; heard=c; how='sound'; } } } }
    if(best>=0.78) scored.push({p, score:best, heard, how});
  }
  return scored.sort((a,b)=>(b.score-a.score)||(b.p.lastAct-a.p.lastAct)).slice(0,limit);
}
function findCustomer(s, alts){ const m=customerMatches([s, ...(alts||[])],1)[0]; return m && m.score>=0.88 ? m.p : null; }
function ruleDraft(text, task){
  const raw=String(text||'').trim(); const s=wordsToDigits(raw); const low=s.toLowerCase();
  const d={kind:'unknown', customer_id:null, customer_name:null, description:null, items:[], total_naira:null, paid_naira:null, method:null, due_date:null, promise_amount_naira:null, confidence:.4, unclear:null, basic:true};
  const ms=customerMatches([s, ...((S.V&&S.V.alts)||[])],3); const top=ms[0];
  const p = top && top.score>=0.88 ? top.p : null; if(p){ d.customer_id=p.id; d.customer_name=personLabel(p); d.heard=top.how==='sound'?top.heard:''; }
  d.alts=ms.filter(m=>!p||m.p.id!==p.id).map(m=>m.p.id);
  const vm=s.search(SALE_V), pm=s.search(PAY_V);
  if(!p){ const cut=[vm,pm].filter(x=>x>0).sort((a,b)=>a-b)[0]; if(cut>0){ const nm=s.slice(0,cut).replace(/^(my customer|customer|madam|mama|oga|aunty|auntie|uncle|brother|sister|mr\.?|mrs\.?|miss)\s+/i,'').trim().split(/\s+/).slice(0,3).join(' '); if(nm && /^[A-Za-z]/.test(nm)){ d.customer_name=nm.replace(/\b\w/g,c=>c.toUpperCase()); d.heardNew=d.customer_name; } } }
  const amts=amountsIn(s).filter(a=>!/^\s*(st|nd|rd|th)\b/i.test(s.slice(a.end,a.end+3)));
  const after=(re)=>{ const m=low.match(re); if(!m) return null; const at=m.index+m[0].length; return amts.find(a=>a.at>=at && a.at-at<24)||null; };
  d.due_date=parseWhen(low.replace(/^.*?\b(balance|remaining|rest|pay(?:\s+the)?\s+(?:rest|balance)|promise[sd]?|by|on|pay)\b/,''))||null;
  if(task==='promise'){ d.kind='promise'; d.due_date=parseWhen(low); const a=amts[0]; if(a) d.promise_amount_naira=a.v/100; if(/\bhalf\b/.test(low) && p) d.promise_amount_naira=Math.round(p.balance/200); d.confidence=d.due_date?.7:.3; if(!d.due_date) d.unclear='date'; return d; }
  const isSale = vm>=0 && (pm<0 || vm<pm || /\b(for|worth|total|cost)\b/i.test(low));
  if(isSale){
    d.kind='sale';
    const tot=after(/\b(for|worth|total(?:\s+is)?|cost|price|at)\b/); const paid=after(/\b(paid|pay|gave me|deposit(?:ed)?|sent|brought|transferred)\b/);
    d.total_naira=tot?tot.v/100:(amts.filter(a=>a!==paid)[0]||{}).v/100||null;
    if(/\b(paid nothing|no money|nothing|never pay|not pay(?:ed)?|did not pay|didn'?t pay|no deposit)\b/i.test(low)) d.paid_naira=0;
    else if(/\b(paid (?:all|full|everything|complete)|full payment|paid in full|cash and carry)\b/i.test(low)) d.paid_naira=d.total_naira;
    else d.paid_naira=paid?paid.v/100:(amts.length>1&&!tot?amts[1].v/100:(d.due_date?0:null));
    const vEnd=vm>=0?vm+(s.slice(vm).match(SALE_V)||[''])[0].length:0;
    let desc=s.slice(vEnd).split(/\b(for|worth|at|total|cost|price|and paid|paid|,|\.|balance|pay)\b/i)[0].replace(/\b(my|the|some|of)\b/gi,' ').replace(/\s+/g,' ').trim();
    const q=desc.match(/^(\d+)\s+(\w+)\s+(?:of\s+)?(.+)$/); if(q) desc=`${q[3].replace(/\b\w/,c=>c.toUpperCase())}, ${q[1]} ${q[2]}`; else desc=desc.replace(/\b\w/,c=>c.toUpperCase());
    d.description=desc.slice(0,60)||null;
    d.confidence=(d.total_naira?.3:0)+(d.customer_name?.25:0)+(d.description?.15:0)+(d.paid_naira!=null?.15:0)+.1;
    d.unclear=!d.total_naira?'total':!d.customer_name?'customer':null;
  } else if(pm>=0 || amts.length){
    d.kind='payment'; d.paid_naira=amts[0]?amts[0].v/100:null;
    if(/\b(half)\b/.test(low) && p) d.paid_naira=Math.round(p.balance/200);
    if(/\b(full|all|everything|complete(ly)?|clear(ed)?|settle(d)?)\b/.test(low) && p && !d.paid_naira) d.paid_naira=p.balance/100;
    d.confidence=(d.paid_naira?.4:0)+(d.customer_id?.4:0)+.1; d.unclear=!d.paid_naira?'amount':!d.customer_id?'customer':null;
  }
  d.method = /\b(transfer|transferred|sent|bank|opay|moniepoint|palmpay|kuda|alert|pos)\b/i.test(low) ? 'Transfer' : (d.paid_naira? 'Cash' : null);
  return d;
}

/* ---------- Smart reading (cloud, signed-in Pro) ---------- */
const canSmart = () => typeof linked==='function' && linked() && can('ai') && !!acct().bid;
async function smartDraft(text, task){
  if(!canSmart() || !navigator.onLine) return null;
  try{
    const owing=new Set(L.owing.map(p=>p.id));
    const cs=customers().sort((a,b)=>b.lastAct-a.lastAct).slice(0,300).map(p=>({id:p.id, name:personLabel(p), owes:owing.has(p.id)?fmt(p.balance):''}));
    const r=await api('/functions/v1/assist',{method:'POST', body:{business_id:acct().bid, text, task, lang:S.meta.lang, today:today(), customers:cs}});
    if(r && r.ok && r.draft){ const d=r.draft; if(d.customer_id && !L.P[d.customer_id]) d.customer_id=null; return d; }
    if(r && r.why==='not_configured') S.smartOff=true;
  }catch(e){ console.warn('assist', e); }
  return null;
}
async function readText(text, task){
  const alts=(S.V&&task!=='promise'&&S.V.alts)||[];
  const smart=await smartDraft(alts.length?`${text}\n(The speech engine also heard: ${alts.slice(0,4).join(' / ')})`:text, task);
  const d=smart || ruleDraft(text, task);
  if(!d.customer_id){ const ms=customerMatches([d.customer_name||'', text, ...alts],3); d.alts=ms.map(m=>m.p.id); }
  else if(!d.alts) d.alts=customerMatches([text, ...alts],3).map(m=>m.p.id).filter(id=>id!==d.customer_id);
  if(!d.customer_id && d.customer_name) d.heardNew=d.customer_name;
  return d;
}

/* ---------- Turn a draft into the normal check screen (nothing saved yet) ---------- */
function applyDraft(d){
  const p=d.customer_id&&L.P[d.customer_id];
  if(d.kind==='payment'){
    if(!p || !p.balance){ startFlow('pay'); if(S.F){ S.F.q=d.customer_name||''; if(d.paid_naira) S.F.pendingAlert={amt:String(Math.round(d.paid_naira))}; render(); } return; }
    startFlow('pay', p.id); const F=S.F; if(!F) return;
    if(d.paid_naira){ F.amt=String(Math.round(d.paid_naira)); F.method=d.method||'Cash'; F.hist=['amount','method']; F.step = F.method==='Cash' ? 'check' : 'alert'; }
    render(); return;
  }
  startFlow('credit', p?p.id:null); const F=S.F; if(!F) return;
  if(!p){ if(d.customer_name){ F.np={phone:'',name:d.customer_name,biz:'',desc:'',photo:null}; F.newFromVoice=true; } else { F.q=''; render(); return; } }
  F.desc=d.description||'';
  const its=(d.items||[]).filter(i=>i.desc && i.price_naira);
  if(its.length){ F.items=its.map(i=>({desc:i.desc, qty:String(i.qty||1), price:String(Math.round(i.price_naira))})); }
  else if(d.total_naira) F.amt=String(Math.round(d.total_naira));
  if(!its.length && !d.total_naira){ F.hist=p?[]:['who']; F.step=d.description?'amount':'what'; render(); return; }
  const tot=saleTotal()/100; const paid=d.paid_naira==null?null:Math.round(d.paid_naira);
  if(paid==null){ F.hist=['who','what','amount']; F.step='deposit'; render(); return; }
  if(paid>=tot){ F.payMode='all'; F.dep=String(tot); F.due=null; F.method=d.method||'Cash'; }
  else if(paid>0){ F.payMode='part'; F.dep=String(paid); F.method=d.method||'Cash'; F.due=d.due_date||null; }
  else { F.payMode='none'; F.dep=''; F.due=d.due_date||null; }
  F.hist=['who','what','amount','deposit']; F.step = (F.method && F.method!=='Cash') ? 'alert' : 'check';
  render();
}

/* ---------- "Say it" screen ---------- */
const SR_LANG={en:'en-NG', pcm:'en-NG', ha:'ha-NG', yo:'yo-NG', ig:'ig-NG', fr:'fr-FR'};
function hasSR(){ return !!(window.SpeechRecognition||window.webkitSpeechRecognition); }
function draftRows(d){
  const p=d.customer_id&&L.P[d.customer_id];
  const row=(l,v,cls='')=>`<div class="srow2 static"><span class="sl2">${esc(l)}</span><span class="sv ${cls}">${v}</span></div>`;
  const who=p?`${esc(personLabel(p))} <small class="vtag">${esc(t('vSaved'))}</small>`:(d.customer_name?`${esc(d.customer_name)} <small class="vtag new">${esc(t('vNew'))}</small>`:`<span class="miss">${esc(t('vMissing'))}</span>`);
  const fix=(d.kind==='sale'||d.kind==='payment')?`<div class="srow2 static col vfix">${d.heard?`<small class="vheard">${esc(t('vHeardAs',d.heard))}</small>`:''}<span class="vfixq">${esc(p?t('vNotRight'):t('vIsIt'))}</span>
      <div class="vchips">${(d.alts||[]).filter(id=>L.P[id]).map(id=>`<button data-act="vPickCust" data-id="${id}">${esc(personLabel(L.P[id]))}</button>`).join('')}<button class="more" data-act="vChooseCust">${esc(t('vChoose'))}</button>${p&&d.heardNew?`<button data-act="vPickCust" data-id="">${esc(t('vNewNamed',d.heardNew))}</button>`:''}</div></div>`:'';
  const N=v=>v==null?`<span class="miss">${esc(t('vMissing'))}</span>`:esc(fmt(Math.round(v)*100));
  if(d.kind==='payment') return row(t('vType'),esc(t('payment')))+row(t('vWho'),who)+fix+row(t('arAmtL'),N(d.paid_naira),'num okc')+row(t('vHow'),esc(d.method==='Transfer'?t('transfer'):d.method==='Other'?t('other'):t('cash')));
  if(d.kind==='sale'){ const bal=d.total_naira!=null&&d.paid_naira!=null?Math.max(0,d.total_naira-d.paid_naira):null;
    return row(t('vType'),esc(t('newSale')))+row(t('vWho'),who)+fix+row(t('vWhat'),d.description?esc(d.description):`<span class="miss">${esc(t('vMissing'))}</span>`)
      +((d.items||[]).filter(i=>i.desc).map(i=>row('  · '+(i.qty>1?i.qty+' × ':'')+i.desc, i.price_naira?esc(fmt(Math.round(i.price_naira*(i.qty||1))*100)):'')).join(''))
      +row(t('fullPrice'),N(d.total_naira),'num')+row(t('vPaidNow'),N(d.paid_naira),'num')+(bal?row(t('cBalance'),esc(fmt(bal*100)),'num owe'):'')+(bal?row(t('payBy'),d.due_date?esc(fmtDate(d.due_date,true)):esc(t('noDate'))):''); }
  return row(t('vType'),`<span class="miss">${esc(t('vUnknown'))}</span>`);
}
function viewSay(){
  const V=S.V=S.V||{text:'', draft:null, listening:false};
  const d=V.draft;
  return `<section class="page nodock saypg ssec">
    ${navBar({back:'sayBack', backLabel:t('back'), title:t('vT'), hide:true})}${largeTitle(t('vT'))}
    <p class="csub">${esc(t('vSub'))}</p>
    <div class="vmicwrap"><button class="vmic ${V.listening?'on':''}" data-act="${V.listening?'micStop':'micStart'}" aria-label="${esc(V.listening?t('vStop'):t('vStart'))}">${sfIcon('mic')}</button>
      <p class="vhint">${esc(V.listening?t('vListening'):hasSR()?t('vTap'):t('vNoSR'))}</p></div>
    <div class="card vbox"><textarea id="vtext" class="inp" rows="3" placeholder="${esc(t('vPh'))}" data-in="vtext">${esc(V.text)}</textarea>
      <button class="btn block" data-act="vRead" ${V.text.trim()?'':'disabled'}>${sfIcon('spark')}${esc(V.busy?t('vReading'):t('vRead'))}</button></div>
    ${d?`<p class="ghead">${esc(t('vUnderstood'))} <span class="dmode">${esc(d.basic?t('vBasic'):t('vSmart'))}</span></p>
      <div class="sgroup">${draftRows(d)}</div>
      ${V.pick?`<p class="ghead">${esc(t('vChoose'))}</p><label class="osearch">${svg('search')}<input type="search" placeholder="${esc(t('custSearch'))}" value="${esc(V.pq||'')}" data-in="vpq" autocomplete="off" data-autofocus></label><div class="sgroup" id="vplist">${vPickRows()}</div>`:''}
      ${d.unclear?`<p class="gfoot warnc">${esc(t('vUnclear'))}</p>`:''}
      ${d.kind==='unknown'?'':`<div class="bcgo"><button class="btn block" data-act="vApply">${svg('check')}${esc(t('vApply'))}</button><p class="gfoot" style="margin:8px 4px 0">${esc(t('vApplyNote'))}</p></div>`}`
    :`<p class="ghead">${esc(t('vExamples'))}</p><div class="sgroup vex">${['vEx1','vEx2','vEx3'].map(k=>`<button class="srow2" data-act="vExample" data-k="${k}"><span class="sl2">“${esc(t(k))}”</span></button>`).join('')}</div>`}
    ${!canSmart()?`<p class="gfoot">${esc(t(typeof linked==='function'&&linked()?'vSmartPro':'vSmartSign'))}</p>`:S.smartOff?`<p class="gfoot">${esc(t('vSmartSoon'))}</p>`:''}
  </section>`;
}

function vPickRows(){ const q=(S.V.pq||'').trim(); const list=customers().filter(p=>!q||matches(p,q)).sort((a,b)=>b.lastAct-a.lastAct).slice(0,40);
  return list.map(p=>`<button class="crow3" data-act="vPickCust" data-id="${p.id}"><span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))}</b><small>${esc(p.phone||'')}</small></span>${svg('chev','dchev')}</button>`).join('')||`<p class="cempty">${esc(t('noMatch'))}</p>`; }
/* ---------- Promise keeper ---------- */
function promisesOf(p){ return [...S.recs.values()].filter(r=>r.t==='promise' && r.personId===p.id).sort((a,b)=>b.at-a.at); }
function brokenPromises(){
  const td=today(); const out=[];
  for(const p of L.owing){ const pr=promisesOf(p)[0]; if(!pr || !pr.due || pr.due>=td) continue;
    const paidSince=p.pays.filter(y=>!y.rev && y.state==='Confirmed' && y.at>=pr.at).reduce((a,y)=>a+y.amount,0);
    const need=pr.amt?Math.round(pr.amt*100):1; if(paidSince<need) out.push({p, pr}); }
  return out;
}
function viewReply(){
  const R=S.RP=S.RP||{text:'', pid:null, draft:null};
  const p=R.pid&&L.P[R.pid]; const d=R.draft;
  const sugg=R.text?findCustomer(R.text):null;
  const list=L.owing.filter(x=>!R.q||matches(x,R.q)).slice(0,30);
  return `<section class="page nodock replypg ssec">
    ${navBar({back:'goBack', backLabel:t('back'), title:t('pkT'), hide:true})}${largeTitle(t('pkT'))}
    <p class="csub">${esc(t('pkSub'))}</p>
    <div class="card vbox"><textarea class="inp" rows="3" placeholder="${esc(t('pkPh'))}" data-in="pktext">${esc(R.text)}</textarea>
      <div class="arbtns"><button class="btn ghost" data-act="pkPaste">${svg('doc')}${esc(t('arPasteB'))}</button><button class="btn" data-act="pkRead" ${R.text.trim()?'':'disabled'}>${sfIcon('spark')}${esc(t('vRead'))}</button></div></div>
    <p class="ghead">${esc(t('pkWho'))}</p>
    ${p?`<div class="sgroup"><button class="crow3" data-act="pkWho" data-id=""><span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))}</b><small>${esc(t('owesL'))} ${esc(fmt(p.balance))}</small></span><span class="sv tint">${esc(t('change'))}</span></button></div>`
      :`<label class="osearch">${svg('search')}<input type="search" placeholder="${esc(t('custSearch'))}" value="${esc(R.q||'')}" data-in="pkq" autocomplete="off"></label>
        <div class="sgroup" id="pklist">${(sugg&&sugg.balance?[sugg,...list.filter(x=>x.id!==sugg.id)]:list).map((x,i)=>`<button class="crow3" data-act="pkWho" data-id="${x.id}"><span class="avs">${avatar(x)}</span><span class="cl3"><b>${esc(personLabel(x))}${sugg&&x.id===sugg.id?` <i class="arbest">${esc(t('arBest'))}</i>`:''}</b><small>${esc(t('owesL'))} ${esc(fmt(x.balance))}</small></span>${svg('chev','dchev')}</button>`).join('')||`<p class="cempty">${esc(t('noMatch'))}</p>`}</div>`}
    ${d&&p?`<p class="ghead">${esc(t('vUnderstood'))} <span class="dmode">${esc(d.basic?t('vBasic'):t('vSmart'))}</span></p>
      <div class="sgroup">
        <div class="srow2 static"><span class="sl2">${esc(t('pkDate'))}</span>${d.due_date?`<span class="sv">${esc(fmtDate(d.due_date,true))}</span>`:`<input type="date" class="inp offdate" min="${today()}" data-in="pkdate" value="">`}</div>
        <div class="srow2 static"><span class="sl2">${esc(t('arAmtL'))}</span><span class="sv num">${esc(d.promise_amount_naira?fmt(Math.round(d.promise_amount_naira)*100):t('pkAll',fmt(p.balance)))}</span></div>
      </div>
      <div class="bcgo"><button class="btn block" data-act="pkSave" ${d.due_date?'':'disabled'}>${svg('calendar')}${esc(t('pkSave'))}</button><p class="gfoot" style="margin:8px 4px 0">${esc(t('pkNote'))}</p></div>`:''}
  </section>`;
}

/* ---------- Actions ---------- */
let REC=null;
Object.assign(A, {
  goSay:()=>{ buzz(6); if(document.querySelector('.drawer.open')) toggleDrawer(false); S.V={text:'', draft:null, listening:false}; go({v:'say'}); if(hasSR()) setTimeout(()=>A.micStart(),350); },
  sayBack:()=>{ A.micStop(); goBack(); },
  micStart:()=>{ const SRc=window.SpeechRecognition||window.webkitSpeechRecognition; if(!SRc){ const x=$('#vtext'); if(x) x.focus(); return; }
    try{ stopSpeak(); const r=new SRc(); REC=r; r.lang=SR_LANG[S.meta.lang]||'en-NG'; r.interimResults=true; r.continuous=true; r.maxAlternatives=5;
      /* Where the phone supports it, tell the speech engine the customers' names so it expects them */
      try{ if(window.SpeechRecognitionPhrase && 'phrases' in r){ r.phrases=customers().map(p=>p.name).filter(Boolean).slice(0,80).map(n=>new SpeechRecognitionPhrase(n, 5)); } }catch(e){}
      try{ const SGL=window.SpeechGrammarList||window.webkitSpeechGrammarList; if(SGL){ const g=new SGL(); const nm=customers().map(p=>(p.name||'').replace(/[;|<>*=]/g,'')).filter(Boolean).slice(0,80); if(nm.length){ g.addFromString('#JSGF V1.0; grammar names; public <name> = '+nm.join(' | ')+' ;', 1); r.grammars=g; } } }catch(e){}
      const base=S.V.text?S.V.text.trim()+' ':''; S.V.alts=[];
      r.onresult=e=>{ let fin='', inter=''; const alts=[]; for(let i=0;i<e.results.length;i++){ const x=e.results[i][0].transcript; if(e.results[i].isFinal){ fin+=x; for(let k=1;k<e.results[i].length;k++) alts.push(e.results[i][k].transcript); } else inter+=x; } S.V.alts=alts;
        S.V.text=(base+fin+inter).trim(); const el=$('#vtext'); if(el) el.value=S.V.text; const b=document.querySelector('[data-act="vRead"]'); if(b) b.disabled=!S.V.text; };
      r.onerror=e=>{ if(e.error==='not-allowed') toast(t('vMicBlocked')); else if(e.error==='language-not-supported'){ r.lang='en-NG'; } };
      r.onend=()=>{ REC=null; if(S.V){ S.V.listening=false; render(); if(S.V.text.trim() && !S.V.draft) A.vRead(); } };
      r.start(); S.V.listening=true; S.V.draft=null; render(); buzz(12);
    }catch(e){ console.warn(e); } },
  micStop:()=>{ if(REC){ try{ REC.stop(); }catch(e){} } if(S.V) S.V.listening=false; },
  vExample:(d)=>{ S.V.text=t(d.k); A.vRead(); },
  vRead:async()=>{ const V=S.V; if(!V.text.trim()) return; A.micStop(); V.busy=true; render(); V.draft=await readText(V.text,'any'); V.busy=false; render();
    if(V.draft && V.draft.kind!=='unknown') speak(V.draft.kind==='payment'?t('vHeardPay'):t('vHeardSale')); },
  vChooseCust:()=>{ S.V.pick=!S.V.pick; S.V.pq=''; render(); },
  vPickCust:async(d)=>{ const V=S.V, dr=V&&V.draft; if(!dr) return;
    if(!d.id){ dr.customer_id=null; dr.customer_name=dr.heardNew; dr.heard=''; V.pick=false; render(); return; }
    const p=L.P[d.id]; if(!p) return;
    /* Learn: next time the same misheard word points to this customer */
    const heard=(dr.heard||dr.heardNew||'').toLowerCase().trim();
    if(heard && heard.length>=3 && !nameKeys(p).includes(deacc(heard))){ const old=(p.info&&p.info.heard)||[]; if(!old.includes(heard)) await saveCinfo(p.id,{heard:[heard,...old].slice(0,6)}); }
    dr.customer_id=p.id; dr.customer_name=personLabel(p); dr.heard=''; dr.alts=(dr.alts||[]).filter(x=>x!==p.id); V.pick=false; render(); toast(t('vLearned',personLabel(p))); },
  vApply:()=>{ const d=S.V&&S.V.draft; if(!d) return; applyDraft(d); },
  goReply:(d)=>{ buzz(6); S.RP={text:(d&&d.text)||'', pid:(d&&d.pid)||null, draft:null, q:''}; if(S.RP.text && !S.RP.pid){ const s=findCustomer(S.RP.text); if(s&&s.balance) S.RP.pid=s.id; } go({v:'reply'}); if(S.RP.text && S.RP.pid) A.pkRead(); },
  pkPaste:async()=>{ try{ const x=await navigator.clipboard.readText(); if(x){ S.RP.text=x; if(!S.RP.pid){ const s=findCustomer(x); if(s&&s.balance) S.RP.pid=s.id; } render(); } }catch(e){ toast(t('arPasteNo')); } },
  pkWho:(d)=>{ S.RP.pid=d.id||null; S.RP.draft=null; render(); if(S.RP.pid && S.RP.text.trim()) A.pkRead(); },
  pkRead:async()=>{ const R=S.RP; if(!R.text.trim()) return; R.draft=await readText(R.text,'promise'); if(R.draft.kind!=='promise'){ R.draft.kind='promise'; R.draft.due_date=R.draft.due_date||parseWhen(R.text); } render(); },
  pkSave:async()=>{ const R=S.RP; const p=L.P[R.pid]; const d=R.draft; if(!p||!d||!d.due_date) return;
    const ids=p.debts.filter(x=>!x.rev&&x.bal>0).map(x=>x.id);
    await commit([{id:uid('prm'),t:'promise',personId:p.id,debtIds:ids,due:d.due_date,amt:d.promise_amount_naira||null,said:R.text.slice(0,300),at:Date.now(),day:today()}]);
    toast(t('promiseSaved',fmtDate(d.due_date,true))); S.RP=null; go({v:'brief'}); if(typeof maybeAskNotif==='function') maybeAskNotif(d.due_date); },
});
document.addEventListener('input', e=>{ const k=e.target.dataset.in;
  if(k==='vtext' && S.V){ S.V.text=e.target.value; const b=document.querySelector('[data-act="vRead"]'); if(b) b.disabled=!e.target.value.trim(); }
  else if(k==='pktext' && S.RP){ S.RP.text=e.target.value; const b=document.querySelector('[data-act="pkRead"]'); if(b) b.disabled=!e.target.value.trim(); }
  else if(k==='vpq' && S.V){ S.V.pq=e.target.value; const l=$('#vplist'); if(l) l.innerHTML=vPickRows(); }
  else if(k==='pkq' && S.RP){ S.RP.q=e.target.value; const l=$('#pklist'); if(l){ const list=L.owing.filter(x=>matches(x,S.RP.q)).slice(0,30); l.innerHTML=list.map(x=>`<button class="crow3" data-act="pkWho" data-id="${x.id}"><span class="avs">${avatar(x)}</span><span class="cl3"><b>${esc(personLabel(x))}</b><small>${esc(t('owesL'))} ${esc(fmt(x.balance))}</small></span>${svg('chev','dchev')}</button>`).join(''); } }
});
document.addEventListener('change', e=>{ if(e.target.dataset && e.target.dataset.in==='pkdate' && S.RP && S.RP.draft){ S.RP.draft.due_date=e.target.value||null; render(); } });

/* Shared text: a bank alert goes to the alert reader, anything else is treated as a customer's reply */
function looksLikeAlert(x){ return /\b(credit|debit|acct|a\/c|amt|avail|bal(ance)?|cr|dr)\b/i.test(x) && /\d[\d,]{2,}/.test(x); }
shareIn = function(){ try{ const q=new URLSearchParams(location.search); const x=[q.get('text'),q.get('title')].filter(Boolean).join('\n'); if(!x) return;
    history.replaceState(null,'',location.pathname); const go2=()=>{ if(S.meta&&S.meta.onboarded&&L){ looksLikeAlert(x)?A.goAlert({text:x}):A.goReply({text:x}); } else setTimeout(go2,400); }; setTimeout(go2,600); }catch(e){} };

/* ---------- Strings ---------- */
const VOICE_T = {
  en:{vHeardAs:w=>`Heard as “${w}”`, vNotRight:'Not the right customer?', vIsIt:'Is it one of your customers?', vChoose:'Choose…', vNewNamed:n=>`New: ${n}`, vLearned:n=>`Got it. Paychase will remember this is ${n}.`, vT:'Say it', vSub:'Tell Paychase what happened, in your own words. It fills in the sale or payment for you to check.', vTap:'Tap the microphone and speak', vListening:'Listening… tap again when you finish', vNoSR:'Type it below, or tap the microphone on your keyboard', vStart:'Start speaking', vStop:'Stop',
    vPh:'e.g. Chioma took two bags of rice for 50k, paid 20k, balance Friday', vRead:'Understand it', vReading:'Reading…', vUnderstood:'What Paychase understood', vBasic:'basic reading', vSmart:'smart reading', vSaved:'saved customer', vNew:'new customer', vMissing:'not heard',
    vType:'Type', vWho:'Customer', vWhat:'What', vHow:'Paid by', vPaidNow:'Paid now', vUnknown:'Not clear — try again', vUnclear:'Some parts were not clear. You can fix them on the next screen.',
    vApply:'Looks right — check and save', vApplyNote:'You will see the usual check screen. Nothing is saved until you tap Save.', vExamples:'Try saying', vEx1:'Chioma took two bags of rice for 50k, paid 20k, balance Friday', vEx2:'Musa paid 10k cash', vEx3:'Ada bought bridal makeup for 45000, paid nothing, she will pay next week',
    vHeardSale:'I heard a new sale. Please check it.', vHeardPay:'I heard a payment. Please check it.', vMicBlocked:'Allow the microphone for Paychase in your phone settings.',
    vSmartSign:'Sign in to a Paychase account on Pro to get smart reading in Pidgin, Hausa, Yoruba and Igbo.', vSmartPro:'Smart reading in Pidgin, Hausa, Yoruba and Igbo comes with Pro.', vSmartSoon:'Smart reading is being switched on. Basic reading is used for now.',
    pkT:'Customer replied', pkSub:'Paste or share what the customer said about paying. Paychase finds the date and sets their pay day.', pkPh:'e.g. Please I will pay on Friday', pkWho:'Who sent it?', pkDate:'Promised date', pkAll:a=>`All (${a})`, pkSave:'Set this pay day', pkNote:'Paychase reminds you that morning and tells you if the promise is broken.',
    bPromH:'Promises broken', bPromRow:(d,a)=>`promised ${d}${a?` · ${a}`:''}`, vSayRow:'Say a sale or payment', vSaySub:'Speak in your own words; Paychase fills it in.', pkRow:'A customer replied', pkRowSub:'Paste their “I will pay on…” message.'},
  pcm:{vHeardAs:w=>`I hear “${w}”`, vNotRight:'No be dis customer?', vIsIt:'Na one of your customers?', vChoose:'Choose…', vLearned:n=>`I don hear. Next time I go know say na ${n}.`, vT:'Talk am', vSub:'Tell Paychase wetin happen, as you dey talk am. E go fill di sale or payment make you check.', vTap:'Touch di mic make you talk', vListening:'I dey hear… touch am again when you finish', vNoSR:'Type am for down, or touch di mic for your keyboard', vPh:'e.g. Chioma carry two bag of rice for 50k, she pay 20k, balance na Friday', vRead:'Understand am', vUnderstood:'Wetin Paychase understand', vApply:'E correct — check and save', vApplyNote:'You go see di check page. Nothing go save until you press Save.', vExamples:'Try talk', vEx1:'Chioma carry two bag of rice for 50k, she pay 20k, balance na Friday', vEx2:'Musa pay 10k cash', vEx3:'Ada buy makeup for 45000, she never pay, she go pay next week', pkT:'Customer reply', pkSub:'Paste wetin customer talk about payment. Paychase go find di date.', pkPh:'e.g. I go pay you Friday', pkWho:'Who send am?', pkSave:'Set dis pay day', bPromH:'Dem break promise', vSayRow:'Talk sale or payment', pkRow:'Customer don reply'},
  fr:{vHeardAs:w=>`Entendu « ${w} »`, vNotRight:'Pas le bon client ?', vIsIt:'Est-ce un de vos clients ?', vChoose:'Choisir…', vLearned:n=>`Compris. Paychase s’en souviendra pour ${n}.`, vT:'Dites-le', vSub:'Dites à Paychase ce qui s’est passé, avec vos mots. La vente ou le paiement est rempli pour que vous vérifiiez.', vTap:'Touchez le micro et parlez', vListening:'J’écoute… touchez encore à la fin', vNoSR:'Écrivez ci-dessous, ou utilisez le micro du clavier', vPh:'ex. Chioma a pris deux sacs de riz pour 50000, payé 20000, le reste vendredi', vRead:'Comprendre', vUnderstood:'Ce que Paychase a compris', vApply:'C’est juste — vérifier et enregistrer', vApplyNote:'Rien n’est enregistré avant Enregistrer.', vExamples:'Essayez', vEx1:'Chioma a pris deux sacs de riz pour 50000, payé 20000, le reste vendredi', vEx2:'Musa a payé 10000 en espèces', vEx3:'Ada a acheté un maquillage pour 45000, rien payé, paiera la semaine prochaine', pkT:'Réponse du client', pkSub:'Collez ce que le client a dit sur le paiement.', pkPh:'ex. Je paierai vendredi', pkWho:'Qui l’a envoyé ?', pkSave:'Fixer ce jour de paiement', bPromH:'Promesses non tenues', vSayRow:'Dire une vente ou un paiement', pkRow:'Un client a répondu'},
  ha:{vT:'Faɗa', vRead:'Fahimta', vApply:'Daidai ne — duba ka ajiye', pkT:'Abokin ciniki ya amsa', bPromH:'An karya alkawari', vSayRow:'Faɗi siyarwa ko biya'},
  yo:{vT:'Sọ ọ́', vRead:'Ní òye rẹ̀', vApply:'Ó tọ̀nà — ṣàyẹ̀wò kí o fi pamọ́', pkT:'Oníbàárà fèsì', bPromH:'Wọ́n já ìlérí', vSayRow:'Sọ ọjà tàbí ìsanwó'},
  ig:{vT:'Kwuo ya', vRead:'Ghọta ya', vApply:'Ọ dị mma — lelee ma chekwaa', pkT:'Onye ahịa zara', bPromH:'Ha mebiri nkwa', vSayRow:'Kwuo ahịa ma ọ bụ ịkwụ ụgwọ'},
};
for(const k in VOICE_T) if(T[k]) Object.assign(T[k], VOICE_T[k]);
