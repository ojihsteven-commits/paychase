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
const STOPW=new Set(['me','you','us','them','it','this','that','there','here','market','shop','store','pay','buy','sell','day','time','now','later','one','some','goods','request','order','deposit','record','morning','evening','afternoon','good','hello','just','want','make','request','bags','pieces','cartons','crates','yards','tomorrow','sorry','took','take','bought','buy','paid','pay','sent','send','gave','give','the','and','for','her','him','she','his','with','from','balance','cash','transfer','today','tomorrow','next','week','bags','bag','rice','oil','yards','naira','thousand','million','half','all','full','she','will','said','says','madam','oga','aunty','please','sorry','money','owe','owes','customer','carry','collect','collected']);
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
          const sc=Math.min(0.99, Math.max(jw(nn,c.replace(/\s/g,'')), jw(nk,ckey)*0.97) + ((sk1.length>=2&&sk1===sk2&&nk[0]===ckey[0])?0.03:0));
          if(sc>best){ best=sc; heard=c; how='sound'; } } } }
    if(best>=0.78) scored.push({p, score:best, heard, how});
  }
  return scored.sort((a,b)=>(b.score-a.score)||(b.p.lastAct-a.p.lastAct)).slice(0,limit);
}
function findCustomer(s, alts){ const m=customerMatches([s, ...(alts||[])],1)[0]; return m && m.score>=0.88 ? m.p : null; }
/* Real speech is messy: greetings, "um", changes of mind ("sorry, I mean…"). Clean it before reading. */
const FILLER=/\b(hello|hi|good (morning|afternoon|evening|day)|please|okay|ok|alright|um+|uh+|erm+|eh+|ehn|ehm|ah+|so+|like|you know|i just want(ed)? to|i want to|let me|make a record|record (this|that)|write (this|that)|this one|actually|basically)\b[,.]?/gi;
const CORR=/^\s*(sorry|i mean|no(,)? wait|wait|correction|not that|scratch that|rather)\b[,:]?\s*/i;
function cleanSpeech(raw){
  let s=String(raw||'').replace(/\s+/g,' ').trim();
  /* split into clauses; a clause that starts with "sorry / I mean" replaces the clause before it */
  const parts=s.split(/(?<=[.;!?])\s+|,\s+(?!\d{3}\b)|\s+(?=\band\b)/i).map(x=>x.trim().replace(/[.;!?]+$/,'')).filter(Boolean);
  const out=[];
  for(let p of parts){ p=p.replace(/^and\s+/i,'');
    if(CORR.test(p)){ p=p.replace(CORR,'').trim();
      /* "paid 20k, sorry 25k": a bare amount corrects the last amount said; otherwise the whole clause is replaced */
      const prev=out[out.length-1]||''; const bare=/^(?:₦|n)?\s*[\d,.]+\s*(k|m|thousand|million|naira)?\s*(naira)?$/i.test(wordsToDigits(p));
      if(bare && /\d/.test(prev)){ out[out.length-1]=prev.replace(/(?:₦|n)?\s*\d[\d,.]*\s*(k|m|thousand|million)?(?!.*\d)/i, ' '+p); continue; }
      out.pop(); }
    p=p.replace(/\b(\w+)(\s+\1\b)+/gi,'$1').replace(/\b(she|he|they)\s+(has|have|had)\s+(um+\s+)?\1\s+(has|have|had)\b/gi,'$1 $2');
    if(p) out.push(p); }
  return out.join(', ').replace(FILLER,' ').replace(/\s+,/g,',').replace(/,\s*,+/g,',').replace(/\s+/g,' ').replace(/^[,.\s]+/,'').trim();
}
const NAME_CUE=/\b(?:called|named|name is|by name|customer(?: name)?|madam|mama|mummy|oga|aunty|auntie|uncle|brother|bros|sister|sis|mr\.?|mrs\.?|miss|for|to)\s+([a-z][a-z'\-]+(?:\s+[a-z][a-z'\-]+)?)/i;
function ruleDraft(text, task){
  const raw=String(text||'').trim(); const cleaned=cleanSpeech(raw); const s=wordsToDigits(cleaned); const low=s.toLowerCase();
  const d={kind:'unknown', customer_id:null, customer_name:null, description:null, items:[], total_naira:null, paid_naira:null, method:null, due_date:null, promise_amount_naira:null, confidence:.4, unclear:null, basic:true, cleaned};
  /* Who: a word after "called / customer / madam…" is the strongest clue, then any sound-alike name anywhere */
  const cue=(cleaned.match(NAME_CUE)||[])[1]||'';
  const cueWord=cue.split(/\s+/).filter(w=>!STOPW.has(w.toLowerCase()) && !/^\d/.test(w))[0]||'';
  const alts=(S.V&&S.V.alts)||[];
  const ms=customerMatches([s, ...alts],3); let top=ms[0];
  if(cueWord){ const mc=customerMatches([cueWord],1)[0]; if(mc && (!top || mc.score>=top.score-0.05)) top=mc; }
  const auto = top && (top.score>=0.88 || (cueWord && top.score>=0.78 && deacc(top.heard).replace(/\s/g,'').startsWith(deacc(cueWord).slice(0,1))));
  const p = auto ? top.p : null; if(p){ d.customer_id=p.id; d.customer_name=personLabel(p); d.heard=top.how!=='exact'?top.heard:''; }
  d.alts=ms.filter(m=>!p||m.p.id!==p.id).map(m=>m.p.id);
  const vm=s.search(SALE_V), pm=s.search(PAY_V);
  if(!p){
    if(cueWord){ d.customer_name=cueWord.replace(/\b\w/g,c=>c.toUpperCase()); d.heardNew=d.customer_name; }
    else { const cut=[vm,pm].filter(x=>x>0).sort((a,b)=>a-b)[0]; if(cut>0){ const nm=s.slice(0,cut).split(/[,.]/).pop().replace(/\b(she|he|they|i|my|customer|madam|mama|oga|aunty|auntie|uncle|brother|sister|mr\.?|mrs\.?|miss|this|that|one|woman|man|lady)\b/gi,' ').trim().split(/\s+/).filter(w=>/^[a-z]/i.test(w) && !STOPW.has(w.toLowerCase())).slice(-2).join(' ');
      if(nm){ d.customer_name=nm.replace(/\b\w/g,c=>c.toUpperCase()); d.heardNew=d.customer_name; } } }
  }
  const amts=amountsIn(s).filter(a=>!/^\s*(st|nd|rd|th)\b/i.test(s.slice(a.end,a.end+3)));
  const near=(re, win=28)=>{ const m=low.match(re); if(!m) return null; const at=m.index+m[0].length; return amts.find(a=>a.at>=at && a.at-at<win)||null; };
  const dueM=low.match(/\b(balance|remaining|the rest|rest|pay(?:\s+the)?\s+(?:rest|balance)|promise[sd]?|will pay|go pay|by|on)\b(.*)$/);
  d.due_date=parseWhen(dueM?dueM[2]:low)||null;
  if(task==='promise'){ d.kind='promise'; d.due_date=parseWhen(low); const a=amts[0]; if(a) d.promise_amount_naira=a.v/100; if(/\bhalf\b/.test(low) && p) d.promise_amount_naira=Math.round(p.balance/200); d.confidence=d.due_date?.7:.3; if(!d.due_date) d.unclear='date'; return d; }
  const saleV = vm>=0 || /\b(request(ed)?|order(ed)?|bought|supply|supplied|delivered|deliver)\b/i.test(low);
  const isSale = saleV && (pm<0 || vm<pm || /\b(for|worth|total|cost|balance|bags?|pieces?|cartons?|yards?|crates?)\b/i.test(low));
  if(isSale){
    d.kind='sale';
    const tot=near(/\b(for|worth|total(?:\s+(?:is|of))?|cost|price(?:\s+of)?|at|value of)\b/);
    const paid=near(/\b(paid|pay|gave me|deposit(?:ed)?(?:\s+of)?|sent|brought|transferred|advance(?:\s+of)?)\b/);
    const bal=near(/\b(balance|remaining|owing|still owes?|left)(?:\s+(?:of|is))?\b/);
    if(/\b(paid nothing|no money|nothing|never pay|not pay(?:ed)?|did not pay|didn'?t pay|no deposit)\b/i.test(low)) d.paid_naira=0;
    else if(paid) d.paid_naira=paid.v/100;
    d.total_naira=tot?tot.v/100:null;
    if(d.total_naira==null && bal && d.paid_naira!=null) d.total_naira=(bal.v/100)+d.paid_naira;
    if(d.total_naira==null && bal && d.paid_naira==null){ d.total_naira=bal.v/100; d.paid_naira=0; }
    if(d.total_naira==null){ const rest=amts.filter(a=>a!==paid && a!==bal); if(rest[0]) d.total_naira=rest[0].v/100; }
    if(/\b(paid (?:all|full|everything|complete)|full payment|paid in full|cash and carry)\b/i.test(low)) d.paid_naira=d.total_naira;
    if(d.paid_naira==null) d.paid_naira = bal ? Math.max(0,(d.total_naira||0)-(bal.v/100)) : (d.due_date?0:null);
    /* what: after the verb, before price/paid words */
    const vRe=/\b(took|take|bought|buy|collected|collect|carried|carry|picked|ordered|order|requested|request(?:ed)? (?:of|for)?|made a request (?:of|for)|supplied|delivered|sold|give him|gave him|give her|gave her)\b/i;
    const vm2=low.search(vRe); const vEnd=vm2>=0?vm2+low.slice(vm2).match(vRe)[0].length:-1;
    let desc=vEnd>=0?s.slice(vEnd).split(/\b(for|worth|at|total|cost|price|and paid|paid|she|he|they|balance|pay|deposit)\b|[,.]/i)[0]:'';
    desc=desc.replace(/\b(?:to|for)\s+[A-Za-z]+\s*$/i,'').replace(/\b(my|the|some|of|a|an)\b/gi,' ').replace(/\s+/g,' ').trim();
    const q=desc.match(/^(\d+)\s+(\w+)(?:\s+(?:of\s+)?(.+))?$/); if(q) desc=q[3]?`${q[3].replace(/\b\w/,c=>c.toUpperCase())}, ${q[1]} ${q[2]}`:`${q[1]} ${q[2]}`; else desc=desc.replace(/\b\w/,c=>c.toUpperCase());
    d.description=desc.slice(0,60)||null;
    d.confidence=(d.total_naira?.3:0)+(d.customer_name?.25:0)+(d.description?.15:0)+(d.paid_naira!=null?.15:0)+.1;
    d.unclear=!d.total_naira?'total':!d.customer_name?'customer':null;
  } else if(pm>=0 || amts.length){
    d.kind='payment'; const pa=near(/\b(paid|pay|sent|transferred|gave me|brought)\b/)||amts[0]; d.paid_naira=pa?pa.v/100:null;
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
    <div class="vmicwrap"><button class="vmic ${V.listening?'on':''}" data-act="${V.listening||V.wantListen?'micStop':'micStart'}" aria-label="${esc(V.listening?t('vStop'):t('vStart'))}">${V.listening?'<span class="vstop"></span>':sfIcon('mic')}</button>
      <p class="vhint ${V.err?'err':''}">${esc(V.err?t('vErr_'+(['not-allowed','service-not-allowed','network','no-speech','nostart','audio-capture'].includes(V.err)?V.err.replace(/-/g,''):'other')):V.busy?t('vReading'):V.listening?t('vListening'):(hasSR()||cloudListen())?t('vTap'):t('vNoSR'))}</p>
      ${cloudListen()?`<span class="vcloud">${esc(t('vCloudOn'))}</span>`:''}</div>
    <div class="card vbox"><textarea id="vtext" class="inp" rows="3" placeholder="${esc(t('vPh'))}" data-in="vtext">${esc(V.text)}</textarea>
      <button class="btn block" data-act="vRead" ${V.text.trim()?'':'disabled'}>${sfIcon('spark')}${esc(V.busy?t('vReading'):t('vRead'))}</button></div>
    ${d?`<p class="ghead">${esc(t('vUnderstood'))} <span class="dmode">${esc(d.basic?t('vBasic'):t('vSmart'))}</span></p>${d.cleaned&&d.cleaned!==V.text.trim()?`<p class="vclean">“${esc(d.cleaned)}”</p>`:''}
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

/* ---------- Listening ----------
   Browsers stop listening after each pause and some phones never fire again after the first
   session. So: one short session at a time, restarted automatically until the owner taps Stop
   (or two silent sessions in a row), the old session always aborted first, the animation only
   on when the phone really started, and a clear message if the microphone did not start.
   When cloud listening is switched on (Pro + keys), the audio itself is recorded and sent for
   transcription that knows Nigerian accents and the customers' names. */
let REC=null, MREC=null;
/* v62 engine. What went wrong before on Android: each tap (and each restart) made a new recogniser
   while the phone's speech service was still closing the last one, 120 ms later. The service
   then hears less and less, and in the end never starts. Now:
   • one engine at a time: a new session never starts until the last one has fully ended
     (onend), with a 450 ms gap so the phone can release the microphone;
   • the spoken reply ("I heard a new sale") is silenced and finished before listening starts;
   • a stuck engine is reset once on its own before any error is shown;
   • every tap starts a fresh recording (the old text no longer piles up);
   • leaving the page or the app always releases the microphone. */
function micUI(){ const b=document.querySelector('.vmic'); const h=document.querySelector('.vhint'); const V=S.V; if(!V) return;
  if(b){ b.classList.toggle('on', !!V.listening); b.dataset.act=V.listening||V.wantListen?'micStop':'micStart'; }
  if(h) h.textContent = V.err ? t('vErr_'+(['not-allowed','service-not-allowed','network','no-speech','nostart','audio-capture'].includes(V.err)?V.err.replace(/-/g,''):'other')) : V.busy ? t('vReading') : V.listening ? t('vListening') : V.wantListen ? t('vStarting') : (hasSR()||cloudListen()?t('vTap'):t('vNoSR'));
  const el=$('#vtext'); if(el && (V.listening||V.wantListen)) el.value=V.text; const r=document.querySelector('[data-act="vRead"]'); if(r) r.disabled=!V.text.trim(); }
const ENG={busy:false, endedAt:0, next:null, noPhrases:false, guard:null};
function engFree(fn){ /* run fn once the previous session has fully ended */
  const go=()=>{ const wait=Math.max(0, 450-(Date.now()-ENG.endedAt)); setTimeout(fn, wait); };
  if(!ENG.busy) return go();
  ENG.next=go; clearTimeout(ENG.guard);
  ENG.guard=setTimeout(()=>{ if(ENG.busy){ ENG.busy=false; ENG.endedAt=Date.now(); REC=null; const n=ENG.next; ENG.next=null; n&&n(); } }, 2500);
}
function engEnded(){ ENG.busy=false; ENG.endedAt=Date.now(); clearTimeout(ENG.guard); const n=ENG.next; ENG.next=null; if(n) n(); }
function ttsQuiet(fn){ stopSpeak(); let k=0; const tick=()=>{ const busy='speechSynthesis' in window && (speechSynthesis.speaking||speechSynthesis.pending); if(busy && k++<10){ try{ speechSynthesis.cancel(); }catch(e){} return setTimeout(tick,100); } setTimeout(fn, busy||k?250:0); }; tick(); }
function micStart(auto){
  const V=S.V; if(!V) return; V.err=''; V.draft=null; V.alts=[]; V.text=''; V.auto=!!auto;
  if(cloudListen()) return recStart();
  const SRc=window.SpeechRecognition||window.webkitSpeechRecognition;
  if(!SRc){ const x=$('#vtext'); if(x) x.focus(); return; }
  V.wantListen=true; V.silent=0; V.finals=[]; V.started=Date.now(); V.retried=false; V.run=(V.run||0)+1; buzz(12); micUI();
  if(REC){ const old=REC; old.__dead=true; try{ old.abort(); }catch(e){} }
  const run=V.run; ttsQuiet(()=>engFree(()=>{ if(S.V===V && V.wantListen && V.run===run) srSession(SRc); }));
}
function srSession(SRc){
  const V=S.V; if(!V||!V.wantListen) return; const run=V.run;
  let r; try{ r=new SRc(); }catch(e){ V.err='nostart'; V.wantListen=false; render(); return; }
  REC=r; let got=false, sess='', inter='', started=false;
  r.lang=SR_LANG[S.meta.lang]||'en-NG'; r.interimResults=true; r.continuous=false; r.maxAlternatives=5;
  if(!ENG.noPhrases){ try{ if(window.SpeechRecognitionPhrase && 'phrases' in r) r.phrases=customers().map(p=>p.name).filter(Boolean).slice(0,80).map(n=>new SpeechRecognitionPhrase(n,5)); }catch(e){ ENG.noPhrases=true; } }
  const live=()=>REC===r && !r.__dead && S.V===V && V.run===run;
  r.onstart=()=>{ started=true; if(!live()) return; V.listening=true; micUI(); };
  r.onresult=e=>{ if(!live()) return; sess=''; inter=''; for(let i=0;i<e.results.length;i++){ const x=e.results[i][0].transcript; if(e.results[i].isFinal){ sess+=x+' '; for(let k=1;k<e.results[i].length;k++) V.alts.push(e.results[i][k].transcript); } else inter+=x; }
    got=true; V.text=[...V.finals, sess.trim(), inter.trim()].filter(Boolean).join(' '); micUI(); };
  r.onerror=e=>{ const er=e&&e.error; if(er==='phrases-not-supported'){ ENG.noPhrases=true; r.__retry=true; return; } if(!live()) return;
    if(['not-allowed','service-not-allowed','audio-capture'].includes(er)){ V.wantListen=false; V.err=er; }
    else if(er==='network'){ V.err='network'; } /* no-speech and aborted are normal between sentences */ };
  r.onend=()=>{ clearTimeout(r.__wd); const was=live(); if(REC===r) REC=null; if(!r.__ended){ r.__ended=true; engEnded(); }
    if(!was) return; V.listening=false;
    if(r.__retry){ return engFree(()=>{ if(S.V===V && V.wantListen && V.run===run) srSession(SRc); }); }
    const add=(sess||inter).trim(); if(add) V.finals.push(add); V.text=V.finals.join(' ');
    if(got) V.silent=0; else if(started) V.silent++;
    const keep=V.wantListen && V.silent<(V.finals.length?1:2) && Date.now()-V.started<90000 && V.err!=='network' && !V.err;
    if(keep){ micUI(); engFree(()=>{ if(S.V===V && V.wantListen && V.run===run) srSession(SRc); }); return; }
    V.wantListen=false; if(!V.text.trim() && !V.err && !V.auto) V.err='no-speech'; render(); if(V.text.trim() && !V.draft) A.vRead(); };
  ENG.busy=true;
  try{ r.start(); }catch(e){ ENG.busy=false; REC=null; return stuck(SRc, V, run); }
  /* Watchdog: the phone never said it started → reset once by itself, then say so */
  r.__wd=setTimeout(()=>{ if(REC===r && !started){ r.__dead=true; try{ r.abort(); }catch(e){} REC=null; r.__ended=true; engEnded(); stuck(SRc, V, run); } }, 5000);
}
function stuck(SRc, V, run){
  if(S.V!==V || V.run!==run || !V.wantListen) return;
  if(!V.retried && !V.text){ V.retried=true; ENG.endedAt=Date.now()+400; return engFree(()=>{ if(S.V===V && V.wantListen && V.run===run) srSession(SRc); }); }
  V.wantListen=false; V.listening=false; if(!V.text.trim()) V.err=V.auto?'':'nostart'; render(); if(V.text.trim()) A.vRead();
}
function micStop(){ const V=S.V; const was=!!(V&&(V.wantListen||V.listening)); if(V) V.wantListen=false; if(!was && !MREC && !REC) return; if(MREC){ try{ MREC.stop(); }catch(e){} return; }
  if(REC && V && V.listening){ try{ REC.stop(); }catch(e){} return; }
  /* tapped Stop before the phone started listening: cancel the start and free the button */
  if(V){ V.run=(V.run||0)+1; V.listening=false; } if(REC){ const r=REC; r.__dead=true; try{ r.abort(); }catch(e){} }
  if(V && V.text.trim() && !V.draft && !V.busy) A.vRead(); else micUI(); }
function micRelease(){ const V=S.V; if(V){ V.wantListen=false; V.listening=false; V.run=(V.run||0)+1; } if(MREC){ try{ MREC.stop(); }catch(e){} } if(REC){ const r=REC; r.__dead=true; try{ r.abort(); }catch(e){} } }
document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='hidden') micRelease(); });

/* Cloud listening: record the audio, transcribe with names as hints, then understand it */
function cloudListen(){ return canSmart() && navigator.onLine && S.cloudSTT===true && !!(navigator.mediaDevices&&window.MediaRecorder); }
async function cloudProbe(){ if(!canSmart() || S.cloudSTT!=null) return; try{ const r=await api('/functions/v1/listen',{method:'POST', body:{business_id:acct().bid, ping:true}}); S.cloudSTT=!!(r&&r.ok&&r.stt); S.cloudAI=!!(r&&r.ai); }catch(e){ S.cloudSTT=false; } }
async function recStart(){
  const V=S.V; let stream;
  try{ stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, channelCount:1}}); }catch(e){ V.err='not-allowed'; render(); return; }
  const mime=['audio/webm;codecs=opus','audio/ogg;codecs=opus','audio/mp4','audio/webm'].find(m=>MediaRecorder.isTypeSupported(m))||'';
  const chunks=[]; const mr=new MediaRecorder(stream, mime?{mimeType:mime, audioBitsPerSecond:32000}:{}); MREC=mr;
  mr.ondataavailable=e=>{ if(e.data&&e.data.size) chunks.push(e.data); };
  mr.onstart=()=>{ V.listening=true; V.wantListen=true; micUI(); };
  mr.onstop=async()=>{ MREC=null; stream.getTracks().forEach(t2=>t2.stop()); V.listening=false; V.wantListen=false; V.busy=true; render();
    try{ const blob=new Blob(chunks,{type:mr.mimeType||mime||'audio/webm'}); if(blob.size<1500){ V.busy=false; V.err='no-speech'; render(); return; }
      const b64=await new Promise((res,rej)=>{ const fr=new FileReader(); fr.onload=()=>res(String(fr.result).split(',')[1]); fr.onerror=rej; fr.readAsDataURL(blob); });
      const owing=new Set(L.owing.map(p=>p.id));
      const cs=customers().sort((a,b)=>b.lastAct-a.lastAct).slice(0,300).map(p=>({id:p.id, name:personLabel(p), owes:owing.has(p.id)?fmt(p.balance):''}));
      const r=await api('/functions/v1/listen',{method:'POST', body:{business_id:acct().bid, audio:b64, mime:blob.type, lang:S.meta.lang, today:today(), customers:cs}});
      if(r && r.ok){ V.text=(r.transcript||'').trim(); let d=r.draft; if(d){ if(d.customer_id && !L.P[d.customer_id]) d.customer_id=null; if(!d.customer_id){ const ms=customerMatches([d.customer_name||'', V.text],3); d.alts=ms.map(m=>m.p.id); if(d.customer_name) d.heardNew=d.customer_name; } else d.alts=customerMatches([V.text],3).map(m=>m.p.id).filter(id=>id!==d.customer_id); }
        V.draft = d || ruleDraft(V.text,'any'); }
      else { V.err='network'; }
    }catch(e){ console.warn(e); V.err='network'; }
    V.busy=false; render(); if(V.draft && V.draft.kind!=='unknown') speak(V.draft.kind==='payment'?t('vHeardPay'):t('vHeardSale')); };
  mr.start(250); setTimeout(()=>{ if(MREC===mr) micStop(); }, 90000);
}

/* ---------- Actions ---------- */
Object.assign(A, {
  goSay:()=>{ buzz(6); if(document.querySelector('.drawer.open')) toggleDrawer(false); S.V={text:'', draft:null, listening:false, alts:[]}; go({v:'say'}); cloudProbe(); },
  sayBack:()=>{ micRelease(); goBack(); },
  micStart:()=>micStart(false),
  micStop:()=>micStop(),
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
  en:{vStarting:'Starting the microphone…', vErr_notallowed:'Microphone blocked. Allow the microphone for Paychase in your phone settings, then tap again.', vErr_servicenotallowed:'Speech is not allowed on this phone. Type it below instead.', vErr_audiocapture:'No microphone found.', vErr_network:'Speech needs internet. Check your data and tap again, or type it below.', vErr_nospeech:'I did not hear anything. Tap and speak a little closer to the phone.', vErr_nostart:'The microphone did not start. Tap it again, or tap the box below and use the mic on your keyboard.', vErr_other:'Something went wrong. Tap again, or type it below.', vCloudOn:'Cloud listening on — tuned for Nigerian voices and your customers’ names', vHeardAs:w=>`Heard as “${w}”`, vNotRight:'Not the right customer?', vIsIt:'Is it one of your customers?', vChoose:'Choose…', vNewNamed:n=>`New: ${n}`, vLearned:n=>`Got it. Paychase will remember this is ${n}.`, vT:'Say it', vSub:'Tell Paychase what happened, in your own words. It fills in the sale or payment for you to check.', vTap:'Tap the microphone and speak', vListening:'Listening… tap again when you finish', vNoSR:'Type it below, or tap the microphone on your keyboard', vStart:'Start speaking', vStop:'Stop',
    vPh:'e.g. Chioma took two bags of rice for 50k, paid 20k, balance Friday', vRead:'Understand it', vReading:'Reading…', vUnderstood:'What Paychase understood', vBasic:'basic reading', vSmart:'smart reading', vSaved:'saved customer', vNew:'new customer', vMissing:'not heard',
    vType:'Type', vWho:'Customer', vWhat:'What', vHow:'Paid by', vPaidNow:'Paid now', vUnknown:'Not clear — try again', vUnclear:'Some parts were not clear. You can fix them on the next screen.',
    vApply:'Looks right — check and save', vApplyNote:'You will see the usual check screen. Nothing is saved until you tap Save.', vExamples:'Try saying', vEx1:'Chioma took two bags of rice for 50k, paid 20k, balance Friday', vEx2:'Musa paid 10k cash', vEx3:'Ada bought bridal makeup for 45000, paid nothing, she will pay next week',
    vHeardSale:'I heard a new sale. Please check it.', vHeardPay:'I heard a payment. Please check it.', vMicBlocked:'Allow the microphone for Paychase in your phone settings.',
    vSmartSign:'Sign in to a Paychase account on Pro to get smart reading in Pidgin, Hausa, Yoruba and Igbo.', vSmartPro:'Smart reading in Pidgin, Hausa, Yoruba and Igbo comes with Pro.', vSmartSoon:'Smart reading is being switched on. Basic reading is used for now.',
    pkT:'Customer replied', pkSub:'Paste or share what the customer said about paying. Paychase finds the date and sets their pay day.', pkPh:'e.g. Please I will pay on Friday', pkWho:'Who sent it?', pkDate:'Promised date', pkAll:a=>`All (${a})`, pkSave:'Set this pay day', pkNote:'Paychase reminds you that morning and tells you if the promise is broken.',
    bPromH:'Promises broken', bPromRow:(d,a)=>`promised ${d}${a?` · ${a}`:''}`, vSayRow:'Say a sale or payment', vSaySub:'Speak in your own words; Paychase fills it in.', pkRow:'A customer replied', pkRowSub:'Paste their “I will pay on…” message.'},
  pcm:{vStarting:'Mic dey start…', vErr_notallowed:'Mic don block. Allow mic for Paychase for your phone settings.', vErr_network:'Talk need data. Check your data, or type am for down.', vErr_nospeech:'I no hear anything. Touch am and talk near di phone.', vErr_nostart:'Mic no start. Touch am again, or touch di box for down and use di mic for your keyboard.', vHeardAs:w=>`I hear “${w}”`, vNotRight:'No be dis customer?', vIsIt:'Na one of your customers?', vChoose:'Choose…', vLearned:n=>`I don hear. Next time I go know say na ${n}.`, vT:'Talk am', vSub:'Tell Paychase wetin happen, as you dey talk am. E go fill di sale or payment make you check.', vTap:'Touch di mic make you talk', vListening:'I dey hear… touch am again when you finish', vNoSR:'Type am for down, or touch di mic for your keyboard', vPh:'e.g. Chioma carry two bag of rice for 50k, she pay 20k, balance na Friday', vRead:'Understand am', vUnderstood:'Wetin Paychase understand', vApply:'E correct — check and save', vApplyNote:'You go see di check page. Nothing go save until you press Save.', vExamples:'Try talk', vEx1:'Chioma carry two bag of rice for 50k, she pay 20k, balance na Friday', vEx2:'Musa pay 10k cash', vEx3:'Ada buy makeup for 45000, she never pay, she go pay next week', pkT:'Customer reply', pkSub:'Paste wetin customer talk about payment. Paychase go find di date.', pkPh:'e.g. I go pay you Friday', pkWho:'Who send am?', pkSave:'Set dis pay day', bPromH:'Dem break promise', vSayRow:'Talk sale or payment', pkRow:'Customer don reply'},
  fr:{vStarting:'Démarrage du micro…', vErr_notallowed:'Micro bloqué. Autorisez-le dans les réglages du téléphone.', vErr_network:'Il faut Internet. Vérifiez vos données, ou écrivez ci-dessous.', vErr_nospeech:'Je n’ai rien entendu. Parlez plus près du téléphone.', vErr_nostart:'Le micro n’a pas démarré. Touchez encore, ou touchez la case ci-dessous et utilisez le micro du clavier.', vHeardAs:w=>`Entendu « ${w} »`, vNotRight:'Pas le bon client ?', vIsIt:'Est-ce un de vos clients ?', vChoose:'Choisir…', vLearned:n=>`Compris. Paychase s’en souviendra pour ${n}.`, vT:'Dites-le', vSub:'Dites à Paychase ce qui s’est passé, avec vos mots. La vente ou le paiement est rempli pour que vous vérifiiez.', vTap:'Touchez le micro et parlez', vListening:'J’écoute… touchez encore à la fin', vNoSR:'Écrivez ci-dessous, ou utilisez le micro du clavier', vPh:'ex. Chioma a pris deux sacs de riz pour 50000, payé 20000, le reste vendredi', vRead:'Comprendre', vUnderstood:'Ce que Paychase a compris', vApply:'C’est juste — vérifier et enregistrer', vApplyNote:'Rien n’est enregistré avant Enregistrer.', vExamples:'Essayez', vEx1:'Chioma a pris deux sacs de riz pour 50000, payé 20000, le reste vendredi', vEx2:'Musa a payé 10000 en espèces', vEx3:'Ada a acheté un maquillage pour 45000, rien payé, paiera la semaine prochaine', pkT:'Réponse du client', pkSub:'Collez ce que le client a dit sur le paiement.', pkPh:'ex. Je paierai vendredi', pkWho:'Qui l’a envoyé ?', pkSave:'Fixer ce jour de paiement', bPromH:'Promesses non tenues', vSayRow:'Dire une vente ou un paiement', pkRow:'Un client a répondu'},
  ha:{vT:'Faɗa', vRead:'Fahimta', vApply:'Daidai ne — duba ka ajiye', pkT:'Abokin ciniki ya amsa', bPromH:'An karya alkawari', vSayRow:'Faɗi siyarwa ko biya'},
  yo:{vT:'Sọ ọ́', vRead:'Ní òye rẹ̀', vApply:'Ó tọ̀nà — ṣàyẹ̀wò kí o fi pamọ́', pkT:'Oníbàárà fèsì', bPromH:'Wọ́n já ìlérí', vSayRow:'Sọ ọjà tàbí ìsanwó'},
  ig:{vT:'Kwuo ya', vRead:'Ghọta ya', vApply:'Ọ dị mma — lelee ma chekwaa', pkT:'Onye ahịa zara', bPromH:'Ha mebiri nkwa', vSayRow:'Kwuo ahịa ma ọ bụ ịkwụ ụgwọ'},
};
for(const k in VOICE_T) if(T[k]) Object.assign(T[k], VOICE_T[k]);
