/* =====================================================================
   Part 12: The assistant — "Ready for you".
   Paychase prepares the day's work; the owner approves it.
   • Daily brief: who to chase today, messages written, one tap to send each.
   • Alert reader: paste or share a bank alert → amount, sender, warning
     signs, the customer it most likely belongs to → one tap to record it.
   • End-of-day cash count: expected cash vs counted cash.
   Rules that never change: nothing is sent by itself, and no money is
   recorded as received until the owner confirms it.
   Everything here runs on the phone, offline, at no cost.
   ===================================================================== */
I.spark='<path d="M12 3v4M12 17v4M3 12h4M17 12h4M5.6 5.6l2.8 2.8M15.6 15.6l2.8 2.8M5.6 18.4l2.8-2.8M15.6 8.4l2.8-2.8"/>';
SF.spark='<path d="M12 2.5c.4 0 .7.3.8.7l1.2 4.3a3 3 0 0 0 2 2l4.3 1.3a.8.8 0 0 1 0 1.5L16 13.6a3 3 0 0 0-2 2l-1.3 4.3a.8.8 0 0 1-1.5 0L10 15.6a3 3 0 0 0-2-2L3.7 12.3a.8.8 0 0 1 0-1.5L8 9.5a3 3 0 0 0 2-2l1.2-4.3c.1-.4.4-.7.8-.7Z"/><path d="M19 2.5c.2 0 .4.1.4.3l.4 1.2c.1.3.3.5.6.6l1.2.4c.4.1.4.6 0 .8l-1.2.4a1 1 0 0 0-.6.6l-.4 1.2c-.1.4-.6.4-.8 0l-.4-1.2a1 1 0 0 0-.6-.6l-1.2-.4c-.4-.2-.4-.7 0-.8l1.2-.4c.3-.1.5-.3.6-.6l.4-1.2c.1-.2.2-.3.4-.3Z"/>';

/* ---------- What needs the owner today ---------- */
function cashToday(){
  const td=today(); let inC=0, outC=0;
  for(const y of Object.values(L.pays)) if(!y.rev && y.state==='Confirmed' && y.method==='Cash' && y.day===td) inC+=y.amount;
  for(const e of Object.values(L.exps||{})) if(!e.rev && e.method==='Cash' && e.day===td) outC+=e.amount;
  return {inC, outC, expected:inC-outC};
}
function countedToday(){ return [...S.recs.values()].filter(r=>r.t==='ccount' && r.day===today()).sort((a,b)=>b.at-a.at)[0]||null; }
function evening(){ return nowHM()>=(S.meta.closeTime||'17:00'); }
function briefData(){
  const rem=L.due.filter(p=>waNum(p)||digits(p.phone||''));
  const waiting=allowed('money')?L.waiting:[];
  const cash=allowed('money') && evening() && !countedToday() && (cashToday().inC||cashToday().outC) ? cashToday() : null;
  const remIds=new Set(rem.map(p=>p.id));
  const broken=(typeof brokenPromises==='function'?brokenPromises():[]).filter(x=>!remIds.has(x.p.id)&&!(x.p.lastRem&&x.p.lastRem.day===today()));
  const amt=rem.reduce((a,p)=>a+p.balance,0);
  return {rem, waiting, cash, broken, amt, n:rem.length+waiting.length+broken.length+(cash?1:0)};
}

/* Home: one quiet card at the top of the timeline */
function briefCard(){
  if(!S.meta.onboarded) return '';
  const b=briefData(); if(!b.n) return '';
  const bits=[b.rem.length?t('bRemN',b.rem.length):'', b.broken.length?t('bBrokeN',b.broken.length):'', b.waiting.length?t('bWaitN',b.waiting.length):'', b.cash?t('bCash'):''].filter(Boolean).join(' · ');
  return `<button class="bcard" data-act="goBrief"><span class="bic">${sfIcon('spark')}</span><span class="bct"><b>${esc(t('readyT'))}</b><small>${esc(bits)}</small></span>${b.amt?`<span class="bamt num">${esc(fmt(b.amt))}</span>`:''}${svg('chev','dchev')}</button>`;
}

/* ---------- "Ready for you" page ---------- */
function viewBrief(){
  const Q=S.RQ; if(Q && Q.ids && Q.ids.length) return viewRemQueue(Q);
  const b=briefData(); const td=today();
  const tone=p=>remTone(p); const f=p=>remFacts(p);
  const remRow=p=>{ const x=f(p); const late=x.lateDays>0;
    return `<div class="brow"><span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))}</b><small>${esc(fmt(p.balance))} · ${esc(late?t('daysLate',x.lateDays):t('dueTodayL'))} · ${esc(t(tone(p)==='firm'?'toneFirm':'toneGentle'))}</small></span>
      <button class="bmini" data-act="composeFor" data-pid="${p.id}">${esc(t('edit_'))}</button><button class="bmini grey" data-act="briefSkip" data-pid="${p.id}">${esc(t('skip'))}</button></div>`; };
  const cash=cashToday(); const cc=countedToday();
  return `<section class="page nodock brief ssec">
    ${navBar({back:'goBack', backLabel:t('home'), title:t('readyT'), hide:true})}${largeTitle(t('readyT'))}
    <p class="csub">${esc(dateLine())} · ${esc(t('readySub'))}</p>
    ${b.rem.length?`<div class="bhero"><small>${esc(t('bHeroL'))}</small><b class="num">${esc(fmt(b.amt))}</b><span>${esc(t('bHeroSub',b.rem.length))}</span>
        <button class="btn block bgo" data-act="briefApprove">${svg('check')}${esc(t('bApprove',b.rem.length))}</button>
        <p class="gfoot" style="margin:8px 0 0">${esc(t('bApproveNote'))}</p></div>
      <p class="ghead">${esc(t('bRemH'))}</p><div class="sgroup">${b.rem.map(remRow).join('')}</div>`
      : `<div class="bdone">${svg('check')}<b>${esc(t('bNoRem'))}</b><small>${esc(t('bNoRemSub'))}</small></div>`}
    ${b.waiting.length?`<p class="ghead">${esc(t('bWaitH'))}</p><div class="sgroup">${b.waiting.map(y=>{ const p=L.P[y.personId]; return `<div class="brow wrap"><span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))} · ${esc(fmt(y.amount))}</b><small>${esc(y.method==='Transfer'?t('transfer'):t('other'))} · ${esc(fmtDate(y.day))}</small></span>
        <span class="bacts"><button class="bmini in" data-act="arrived" data-id="${y.id}">${esc(t('itArrived'))}</button><button class="bmini grey" data-act="notcome" data-id="${y.id}">${esc(t('itDidNot'))}</button></span></div>`; }).join('')}</div><p class="gfoot">${esc(t('bWaitNote'))}</p>`:''}
    ${b.broken.length?`<p class="ghead">${esc(t('bPromH'))}</p><div class="sgroup">${b.broken.map(({p,pr})=>`<div class="brow"><span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))}</b><small>${esc(fmt(p.balance))} · ${esc(t('bPromRow',fmtDate(pr.due),pr.amt?fmt(Math.round(pr.amt)*100):''))}</small></span>
        <button class="bmini" data-act="composeFirm" data-pid="${p.id}">${esc(t('remind'))}</button></div>`).join('')}</div>`:''}
    <p class="ghead">${esc(t('bToolsH'))}</p>
    <div class="sgroup">
      ${allowed('sale')||allowed('pay')?setRow({act:'goSay', icon:'mic', sf:1, c:'#FF3B30', label:t('vSayRow'), sub:t('vSaySub')}):''}
      ${setRow({act:'goReply', icon:'reply', c:'#5856D6', label:t('pkRow'), sub:t('pkRowSub')})}
      ${allowed('pay')?setRow({act:'goAlert', icon:'bank', c:'#007AFF', label:t('arT'), sub:t('arSub')}):''}
      ${allowed('money')?setRow({act:'cashOpen', icon:'cash', c:'#34C759', label:t('ccT'), sub:cc?t('ccDone',fmt(cc.counted)):t('ccSub'), value:cc?'':fmt(cash.expected)}):''}
    </div>
    ${S.cashOpen&&allowed('money')?cashCard(cash, cc):''}
    <p class="sfoot">${esc(t('bRule'))}</p>
  </section>`;
}
function cashCard(cash, cc){
  const v=S.cashV==null?'':S.cashV;
  if(S.cashRecount) cc=null;
  const diff = cc ? cc.counted-cc.expected : null;
  return `<p class="ghead">${esc(t('ccT'))}</p><div class="card ccard2">
    <div class="ccrow"><span>${esc(t('ccIn'))}</span><b class="num">${esc(fmt(cash.inC))}</b></div>
    <div class="ccrow"><span>${esc(t('ccOut'))}</span><b class="num">−${esc(fmt(cash.outC))}</b></div>
    <div class="ccrow tot"><span>${esc(t('ccExp'))}</span><b class="num">${esc(fmt(cash.expected))}</b></div>
    ${cc?`<div class="ccres ${diff===0?'ok':diff<0?'short':'over'}">${svg(diff===0?'check':'warn')}<span>${esc(diff===0?t('ccMatch'):diff<0?t('ccShort',fmt(-diff)):t('ccOver',fmt(diff)))}</span></div>
        ${diff<0&&allowed('out')?`<button class="btn ghost block" data-act="startOut">${svg('wallOut')}${esc(t('ccRecOut'))}</button>`:''}
        <button class="linkbtn" data-act="cashAgain">${esc(t('ccAgain'))}</button>`
      :`<label class="ccin"><span>${esc(t('ccCountQ'))}</span><input class="inp num" inputmode="numeric" placeholder="0" value="${esc(v)}" data-in="cashv" data-autofocus></label>
        <button class="btn block" data-act="cashSave">${esc(t('ccSave'))}</button>`}
  </div>`;
}

/* ---------- Approve-all queue: one tap per customer, from the owner's own WhatsApp/SMS ---------- */
function viewRemQueue(Q){
  const ids=Q.ids.filter(id=>L.P[id]); const done=ids.filter(id=>Q.sent.includes(id)||Q.skip.includes(id)).length;
  const next=ids.find(id=>!Q.sent.includes(id)&&!Q.skip.includes(id)); const np=next&&L.P[next];
  return `<section class="page nodock bcast">
    ${navBar({back:'rqClose', backLabel:t('back'), title:t('bSending'), hide:false})}
    <div class="bcprog"><b class="num">${done} / ${ids.length}</b><span>${esc(t('bcSentOf'))}</span><div class="bar3 blue"><i style="width:${ids.length?Math.round(done/ids.length*100):0}%"></i></div>
      ${np?`<div class="rqmsg"><small>${esc(t('toL'))} ${esc(personLabel(np))} · ${esc(t(remTone(np)==='firm'?'toneFirm':'toneGentle'))}</small><p>${esc(reminderText(np,S.meta.remLang,remTone(np)))}</p></div>
        <button class="btn block bcnext" data-act="rqSend" data-id="${next}">${svg(waNum(np)?'chat':'sms')}${esc(t('bcSendTo',personLabel(np)))}</button>
        <button class="linkbtn" data-act="rqSkip" data-id="${next}">${esc(t('skipToday'))}</button>`
      :`<p class="bcdone">${svg('check')}${esc(t('bAllSent'))}</p><button class="btn ghost block" data-act="rqClose">${esc(t('done_'))}</button>`}
    </div>
    <p class="ghead">${esc(t('bcList'))}</p>
    <div class="sgroup">${ids.map(id=>{ const p=L.P[id]; const ok=Q.sent.includes(id), sk=Q.skip.includes(id); return `<div class="srow2 static"><span class="avs">${avatar(p)}</span><span class="sl2">${esc(personLabel(p))}<small>${esc(fmt(p.balance))}</small></span><span class="sv ${ok?'okc':''}">${ok?esc(t('bcSent')):sk?esc(t('skip')):''}</span></div>`; }).join('')}</div>
  </section>`;
}

/* ---------- Alert reader ---------- */
const BANKS=['GTBank','GTCO','Guaranty Trust','Access','Zenith','First Bank','FirstBank','UBA','Fidelity','OPay','Moniepoint','Kuda','PalmPay','Wema','ALAT','Sterling','FCMB','Union Bank','Stanbic','Ecobank','Polaris','Keystone','Providus','Jaiz','Heritage','Unity','Globus','Titan','Lotus','Taj','VFD','Carbon','Paga','Paystack'];
function moneyNum(x){ return Math.round(parseFloat(String(x).replace(/,/g,''))*100); }
function parseAlert(raw){
  const s=String(raw||'').replace(/\r/g,'').replace(/[ \t]+/g,' ').trim(); const one=s.replace(/\n+/g,' ');
  const credit=/\b(credit(ed)?|cr\b|received|inflow|deposit(ed)?)\b/i.test(one);
  const debit=/\b(debit(ed)?|dr\b|withdrawal|purchase|pos\b|transfer to)\b/i.test(one) && !credit;
  /* amounts: numbers with a currency marker or after Amt/Amount/Credit, never the balance */
  const amts=[]; const re=/(bal(?:ance)?|avail(?:able)?(?:\s*bal(?:ance)?)?|ledger)?[^\dA-Za-z₦]{0,4}(?:(?:amt|amount|credit|cr|ngn|n|₦)\s*[:=]?\s*(?:ngn|n|₦)?\s*)([\d]{1,3}(?:,\d{3})+(?:\.\d{1,2})?|\d+(?:\.\d{1,2})?)/gi;
  let m; while((m=re.exec(one))){ const isBal=!!m[1] || /bal|avail/i.test(one.slice(Math.max(0,m.index-14), m.index+2)); const v=moneyNum(m[2]); if(v>0) amts.push({v,isBal}); }
  const amount=(amts.find(a=>!a.isBal)||{}).v||0;
  const bal=(amts.find(a=>a.isBal)||{}).v||0;
  let sender=''; const sm=one.match(/(?:from|frm|by|sender|trf\s*fr(?:om)?)\s*[:\-]?\s*([A-Za-z][A-Za-z .'\-]{2,40}?)(?=\s*(?:\/|\||-\s|ref|desc|narr|on\s|at\s|date|amt|acct|bal|$|\d))/i);
  if(sm) sender=sm[1].trim();
  if(!sender){ const tm=one.match(/(?:TRF|TRANSFER|NIP|FT)[\/\s:-]+(?:FRM\s|FROM\s)?([A-Z][A-Z .'\-]{3,40}?)(?=[\/|]|\s+TO\b|\s*$)/i); if(tm) sender=tm[1].trim(); }
  const dm=one.match(/(?:desc|description|narration|narr|remark|details?)\s*[:\-]\s*(.+?)(?=\s*(?:date|time|bal|avail|ref|acct|$))/i); const desc=dm?dm[1].trim():'';
  const bank=BANKS.find(b=>new RegExp('\\b'+b.replace(/ /g,'\\s*')+'\\b','i').test(one))||'';
  const refm=one.match(/(?:ref(?:erence)?|session\s*id)\s*[:#]?\s*([A-Za-z0-9\/\-]{6,})/i);
  const link=/(https?:\/\/|www\.|bit\.ly|click\s+(here|the link))/i.test(one);
  const checks=[];
  if(debit) checks.push(['bad','arDebit']); else if(credit) checks.push(['ok','arCredit']); else checks.push(['warn','arNoType']);
  checks.push(amount?['ok','arAmt']:['bad','arNoAmt']);
  checks.push(bank?['ok','arBank']:['warn','arNoBank']);
  checks.push(bal?['ok','arBal']:['warn','arNoBal']);
  if(link) checks.push(['bad','arLink']);
  return {raw:s, amount, bal, sender, desc, bank, ref:refm?refm[1]:'', credit, debit, link, checks};
}
function matchAlert(a){
  const hay=(a.sender+' '+a.desc+' '+a.raw).toLowerCase(); const out=[];
  for(const p of customers()){
    let sc=0; const why=[];
    const toks=[p.name,p.biz].filter(Boolean).join(' ').toLowerCase().split(/[^a-z\u00C0-\u024F]+/).filter(w=>w.length>=3);
    const hit=[...new Set(toks.filter(w=>hay.includes(w)))]; if(hit.length){ sc+=Math.min(80,hit.length*40); why.push(t('mName')); }
    if(a.amount && p.balance){ if(a.amount===p.balance){ sc+=30; why.push(t('mBal')); }
      else if(p.debts.some(d=>!d.rev && d.bal===a.amount)){ sc+=25; why.push(t('mItem')); }
      else if(a.amount<p.balance) sc+=3; }
    const ph=digits(p.phone||''); if(ph.length>=7 && hay.replace(/\D/g,'').includes(ph.slice(-7))){ sc+=30; why.push(t('mPhone')); }
    if(sc>=10) out.push({p, sc, why});
  }
  return out.sort((x,y)=>(y.sc-x.sc)||(y.p.balance-x.p.balance)).slice(0,3);
}
function viewAlert(){
  const AR=S.AR=S.AR||{text:'', res:null};
  const r=AR.res; const ms=r?matchAlert(r):[];
  const icon={ok:'check',warn:'warn',bad:'x'};
  return `<section class="page nodock alertr ssec">
    ${navBar({back:'goBack', backLabel:t('readyT'), title:t('arT'), hide:true})}${largeTitle(t('arT'))}
    <p class="csub">${esc(t('arIntro'))}</p>
    <div class="card"><textarea class="inp artext" rows="6" placeholder="${esc(t('arPh'))}" data-in="artext">${esc(AR.text)}</textarea>
      <div class="arbtns"><button class="btn ghost" data-act="arPaste">${svg('doc')}${esc(t('arPasteB'))}</button><button class="btn" data-act="arRead" ${AR.text.trim()?'':'disabled'}>${sfIcon('spark')}${esc(t('arRead'))}</button></div></div>
    ${r?`<p class="ghead">${esc(t('arWhat'))}</p>
      <div class="sgroup">
        <div class="srow2 static"><span class="sl2">${esc(t('arAmtL'))}</span><span class="sv num ${r.debit?'':'okc'}" style="font-weight:600">${r.amount?(r.debit?'−':'+')+esc(fmt(r.amount)):'—'}</span></div>
        <div class="srow2 static"><span class="sl2">${esc(t('arFromL'))}</span><span class="sv">${esc(r.sender||'—')}</span></div>
        ${r.desc?`<div class="srow2 static"><span class="sl2">${esc(t('arDescL'))}</span><span class="sv">${esc(r.desc)}</span></div>`:''}
        <div class="srow2 static"><span class="sl2">${esc(t('arBankL'))}</span><span class="sv">${esc(r.bank||'—')}</span></div>
        ${r.ref?`<div class="srow2 static"><span class="sl2">${esc(t('arRefL'))}</span><span class="sv">${esc(r.ref)}</span></div>`:''}
      </div>
      <p class="ghead">${esc(t('arChecks'))}</p>
      <div class="sgroup">${r.checks.map(([lv,k])=>`<div class="srow2 static archk ${lv}"><span class="arci">${svg(icon[lv])}</span><span class="sl2">${esc(t(k))}</span></div>`).join('')}</div>
      <p class="gfoot">${esc(t('arProof'))}</p>
      ${r.debit?'':`<p class="ghead">${esc(t('arWho'))}</p>
      <div class="sgroup">${ms.map((x,i)=>`<button class="crow3" data-act="arApply" data-id="${x.p.id}"><span class="avs">${avatar(x.p)}</span><span class="cl3"><b>${esc(personLabel(x.p))}${i===0?` <i class="arbest">${esc(t('arBest'))}</i>`:''}</b><small>${esc(t('owesL'))} ${esc(fmt(x.p.balance))}${x.why.length?' · '+esc(x.why.join(', ')):''}</small></span><span class="sv tint">${esc(t('arRecord'))}</span></button>`).join('')||`<p class="cempty">${esc(t('arNoMatch'))}</p>`}
        <button class="srow2" data-act="arOther"><span class="sl2 tint">${esc(t('arSomeoneElse'))}</span>${svg('chev','dchev')}</button></div>`}`:''}
  </section>`;
}

/* ---------- Actions ---------- */
Object.assign(A, {
  composeFirm:(d)=>{ A.composeFor({pid:d.pid}); if(S.compose){ S.compose.tone='firm'; S.compose.msg=reminderText(L.P[d.pid],S.compose.lang,'firm'); render(); } },
  goBrief:()=>{ buzz(6); S.RQ=null; go({v:'brief'}); },
  briefSkip:async(d)=>{ await A.fupSkip({pid:d.pid}); },
  briefApprove:()=>{ const ids=briefData().rem.map(p=>p.id); if(!ids.length) return; S.RQ={ids, sent:[], skip:[]}; render(); window.scrollTo(0,0); },
  rqSend:async(d)=>{ const p=L.P[d.id]; if(!p) return; const wa=waNum(p); const ch=wa?'WhatsApp':'SMS';
    const msg=ch==='SMS'?reminderText(p,S.meta.remLang,remTone(p),true):reminderText(p,S.meta.remLang,remTone(p));
    openUrl(ch==='WhatsApp'?`https://wa.me/${wa}?text=${encodeURIComponent(msg)}`:`sms:${p.phone.replace(/[^\d+]/g,'')}?&body=${encodeURIComponent(msg)}`);
    await commit([{id:uid('rem'),t:'rem',personId:p.id,debts:p.debts.filter(x=>!x.rev&&x.bal>0).map(x=>x.id),channel:ch,sent:true,total:p.balance,to:p.phone,batch:true,at:Date.now(),day:today()}]);
    S.RQ.sent.push(p.id); render(); },
  rqSkip:async(d)=>{ S.RQ.skip.push(d.id); await commit([{id:uid('fup'),t:'fup',personId:d.id,action:'skip',at:Date.now(),day:today()}]); render(); },
  rqClose:()=>{ S.RQ=null; render(); window.scrollTo(0,0); },
  goAlert:(d)=>{ buzz(6); S.AR={text:(d&&d.text)||'', res:null}; if(S.AR.text) S.AR.res=parseAlert(S.AR.text); go({v:'alertr'}); },
  arPaste:async()=>{ try{ const x=await navigator.clipboard.readText(); if(x){ S.AR.text=x; S.AR.res=parseAlert(x); render(); } }catch(e){ toast(t('arPasteNo')); } },
  arRead:()=>{ S.AR.res=parseAlert(S.AR.text); render(); },
  arApply:(d)=>{ const r=S.AR&&S.AR.res; const p=L.P[d.id]; if(!r||!p) return;
    startFlow('pay', p.id); const F=S.F; if(!F) return;
    F.personId=p.id; F.amt=String(r.amount/100); F.method='Transfer'; F.alert='yes'; F.alertNote=[r.bank,r.sender,r.ref].filter(Boolean).join(' · ');
    F.hist=['amount','method']; F.step='check'; render(); },
  arOther:()=>{ const r=S.AR&&S.AR.res; startFlow('pay'); const F=S.F; if(!F||!r) return; F.pendingAlert={amt:String(r.amount/100)}; },
  cashOpen:()=>{ S.cashOpen=!S.cashOpen; S.cashV=''; render(); },
  cashSave:async()=>{ const v=Math.round(parseFloat(String(S.cashV||'').replace(/[^\d.]/g,''))*100); if(isNaN(v)) return;
    const c=cashToday(); await commit([{id:uid('cc'),t:'ccount',expected:c.expected,counted:v,inC:c.inC,outC:c.outC,at:Date.now(),day:today()}]); S.cashV=''; render(); },
  cashAgain:()=>{ S.cashV=''; S.cashRecount=true; render(); },
});
/* When the owner picks a different customer after reading an alert, fill in the amount for them */
const _pickP=A.pickP; A.pickP=(d)=>{ const F=S.F; const pa=F&&F.pendingAlert; _pickP(d); if(pa && S.F && S.F.kind==='pay'){ S.F.amt=pa.amt; S.F.pendingAlert=null; } };
document.addEventListener('input', e=>{ const k=e.target.dataset.in;
  if(k==='artext' && S.AR){ S.AR.text=e.target.value; const b=document.querySelector('[data-act="arRead"]'); if(b) b.disabled=!e.target.value.trim(); }
  else if(k==='cashv'){ S.cashV=e.target.value; }
});
/* Shared from the SMS app or WhatsApp (Android share sheet → Paychase) */
function shareIn(){ try{ const q=new URLSearchParams(location.search); const x=[q.get('text'),q.get('title')].filter(Boolean).join('\n'); if(!x) return;
    history.replaceState(null,'',location.pathname); const go2=()=>{ if(S.meta&&S.meta.onboarded&&L){ A.goAlert({text:x}); } else setTimeout(go2,400); }; setTimeout(go2,600); }catch(e){} }
setTimeout(()=>shareIn(),0);
/* Home-screen shortcuts (long-press the Paychase icon): Say it / New sale open straight there */
function launchShortcut(){ try{ const q=new URLSearchParams(location.search); const k=q.has('say')?'say':q.has('sale')?'sale':''; if(!k) return;
    history.replaceState(null,'',location.pathname); const go2=(n)=>{ if(S.meta&&S.meta.onboarded&&L&&!S.locked){ if(k==='say'){ A.goSay(); setTimeout(()=>{ if(S.view.v==='say') micStart(true); },500); } else if(allowed('sale')) A.startCredit({}); } else if(n<150) setTimeout(()=>go2(n+1),400); }; setTimeout(()=>go2(0),600); }catch(e){} }
setTimeout(()=>launchShortcut(),0);

/* ---------- Strings ---------- */
const AGENT_T = {
  en:{bBrokeN:n=>n===1?'1 broken promise':`${n} broken promises`, readyT:'Ready for you', readySub:'Paychase prepared today’s work. You approve it.', bRemN:n=>n===1?'1 reminder':`${n} reminders`, bWaitN:n=>n===1?'1 payment to check':`${n} payments to check`, bCash:'count your cash',
    bHeroL:'To recover today', bHeroSub:n=>n===1?'1 customer to remind. The message is written for you.':`${n} customers to remind. Each message is written for you.`, bApprove:n=>n===1?'Approve and send 1 reminder':`Approve and send ${n} reminders`, bApproveNote:'You send each one with a tap from your own WhatsApp or SMS. Nothing goes out by itself.',
    bRemH:'Reminders ready', dueTodayL:'pay day today', toneFirm:'firm', toneGentle:'gentle', bNoRem:'No reminders today', bNoRemSub:'Nobody is due or late right now.',
    bWaitH:'Payments to check', bWaitNote:'Open your bank app before you say a transfer arrived.', bToolsH:'Tools', bRule:'Paychase prepares. You decide. Nothing is sent or recorded without you.',
    bSending:'Sending reminders', toL:'To', bAllSent:'All done. Every reminder is sent.',
    arT:'Read a bank alert', arSub:'Paste or share an alert; Paychase finds who paid.', arIntro:'Copy the credit alert from your SMS or bank app and paste it here, or share it to Paychase. Paychase reads it, checks for warning signs and suggests the customer.', arPh:'Paste the alert here', arPasteB:'Paste', arRead:'Read alert', arPasteNo:'Long-press the box and choose Paste.',
    arWhat:'What the alert says', arAmtL:'Amount', arFromL:'From', arDescL:'Description', arBankL:'Bank', arRefL:'Reference', arChecks:'Checks',
    arCredit:'It is a credit alert (money in).', arDebit:'This is a DEBIT alert — money left an account. Do not record it as a payment.', arNoType:'It does not say credit or debit. Be careful.', arAmt:'The amount is clear.', arNoAmt:'No amount found. Check the alert.', arBank:'It names a bank.', arNoBank:'No bank name found.', arBal:'It shows an account balance, like real alerts do.', arNoBal:'No balance shown. Real bank alerts usually show it.', arLink:'It contains a link. Real bank alerts never ask you to click a link.',
    arProof:'Only your bank app or statement proves money arrived. Check it before you record this payment.', arWho:'Who paid?', arBest:'Best match', arRecord:'Record', owesL:'Owes', arNoMatch:'No customer matched this alert.', arSomeoneElse:'Someone else',
    mName:'name in alert', mBal:'amount = what they owe', mItem:'amount = one item', mPhone:'phone in alert',
    ccT:'Count your cash', ccSub:'Compare today’s cash with what Paychase expects.', ccDone:a=>`Counted today: ${a}`, ccIn:'Cash received today', ccOut:'Cash spent today', ccExp:'You should have', ccCountQ:'How much cash do you have from today’s sales?', ccSave:'Check', ccMatch:'It matches. Well done.', ccShort:a=>`${a} is missing. Did you spend money you did not record?`, ccOver:a=>`You have ${a} more. Was a payment not recorded?`, ccRecOut:'Record money out', ccAgain:'Count again'},
  pcm:{readyT:'Ready for you', readySub:'Paychase don prepare today work. You go approve am.', bRemN:n=>`${n} reminder`, bWaitN:n=>`${n} payment to check`, bCash:'count your cash', bHeroL:'Money to collect today', bHeroSub:n=>`${n} customers to remind. We don write di message.`, bApprove:n=>`Approve and send ${n} reminder`, bApproveNote:'You go send each one with one touch from your own WhatsApp or SMS. Nothing go send by itself.', bRemH:'Reminders wey ready', dueTodayL:'pay day na today', toneFirm:'strong', toneGentle:'soft', bNoRem:'No reminder today', bNoRemSub:'Nobody due or late now.', bWaitH:'Payments to check', bToolsH:'Tools', bRule:'Paychase dey prepare. You dey decide.', arT:'Read bank alert', arSub:'Paste or share alert; Paychase go find who pay.', arPh:'Paste di alert here', arPasteB:'Paste', arRead:'Read alert', arWho:'Who pay?', arBest:'E fit be', arRecord:'Write am', owesL:'Dey owe', arDebit:'Dis na DEBIT alert — money comot. No write am as payment.', arLink:'E get link. Real bank alert no dey ask you to click link.', arProof:'Na only your bank app fit prove say money enter. Check am first.', ccT:'Count your cash', ccSub:'Compare today cash with wetin Paychase expect.', ccExp:'You suppose get', ccCountQ:'How much cash you get from today sales?', ccSave:'Check', ccMatch:'E correct. Well done.', ccShort:a=>`${a} no dey. You spend money wey you no write?`, ccOver:a=>`You get ${a} extra. Payment no enter book?`},
  fr:{readyT:'Prêt pour vous', readySub:'Paychase a préparé le travail du jour. Vous validez.', bRemN:n=>`${n} relance${n>1?'s':''}`, bWaitN:n=>`${n} paiement${n>1?'s':''} à vérifier`, bCash:'compter la caisse', bHeroL:'À récupérer aujourd’hui', bHeroSub:n=>`${n} client${n>1?'s':''} à relancer. Les messages sont prêts.`, bApprove:n=>`Valider et envoyer ${n} relance${n>1?'s':''}`, bApproveNote:'Vous envoyez chacune d’un geste depuis votre WhatsApp ou vos SMS. Rien ne part seul.', bRemH:'Relances prêtes', dueTodayL:'échéance aujourd’hui', toneFirm:'ferme', toneGentle:'douce', bNoRem:'Aucune relance aujourd’hui', bWaitH:'Paiements à vérifier', bToolsH:'Outils', bRule:'Paychase prépare. Vous décidez.', arT:'Lire une alerte bancaire', arSub:'Collez ou partagez une alerte ; Paychase trouve qui a payé.', arPh:'Collez l’alerte ici', arPasteB:'Coller', arRead:'Lire l’alerte', arWho:'Qui a payé ?', arBest:'Meilleur choix', arRecord:'Noter', owesL:'Doit', arDebit:'C’est une alerte de DÉBIT. Ne la notez pas comme paiement.', arLink:'Elle contient un lien. Les vraies alertes ne demandent jamais de cliquer.', arProof:'Seule votre appli bancaire prouve que l’argent est arrivé.', ccT:'Compter la caisse', ccExp:'Vous devriez avoir', ccCountQ:'Combien d’espèces avez-vous des ventes du jour ?', ccSave:'Vérifier', ccMatch:'C’est juste. Bravo.', ccShort:a=>`Il manque ${a}.`, ccOver:a=>`Vous avez ${a} de plus.`},
  ha:{readyT:'An shirya maka', arT:'Karanta sanarwar banki', ccT:'Ƙidaya kuɗinka', bRemH:'Tunatarwa a shirye', arWho:'Wa ya biya?'},
  yo:{readyT:'Ó ti ṣetán fún ọ', arT:'Ka ìkìlọ̀ báńkì', ccT:'Ka owó rẹ', bRemH:'Ìránnilétí tó ti ṣetán', arWho:'Ta ló sanwó?'},
  ig:{readyT:'Ọ dị njikere maka gị', arT:'Gụọ ọkwa ụlọ akụ', ccT:'Gụọ ego gị', bRemH:'Ncheta dị njikere', arWho:'Onye kwụrụ ụgwọ?'},
};
for(const k in AGENT_T) if(T[k]) Object.assign(T[k], AGENT_T[k]);
