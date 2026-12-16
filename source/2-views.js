/* =====================================================================
   Part 2: views. Every screen is at most one tap from Home (§6).
   ===================================================================== */
const app = () => $('#app');
function avatar(p, lg){
  const ph = p.photoId && S.media.get(p.photoId);
  const s = personLabel(p); const init = s.replace(/[^A-Za-z0-9À-ɏ]/g,' ').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase() || '#';
  let h=0; for(const c of String(p.id)) h=(h+c.charCodeAt(0))%5;
  return `<span class="av t${h} ${lg?'lg':''}">${ph?`<img src="${ph}" alt="">`:esc(init)}</span>`;
}
function sayId(text,key){ return key ? 'k:'+key : 't:'+String(text).replace(/<[^>]+>/g,'').slice(0,48); }
function sayBtn(text, key, cls='say', sid){
  const clean=String(text).replace(/<[^>]+>/g,''); const id=sid||sayId(clean,key); const on=S.speaking===id;
  return `<button class="${cls} ${on?'on':''}" data-act="say" data-sid="${esc(id)}" data-k="${esc(key||'')}" data-text="${esc(clean)}" aria-pressed="${on}" aria-label="${esc(on?t('stop'):t('hear'))}">${svg('speaker')}</button>`;
}

function render(){
  try{ if(S.view && S.view.v!=='say' && (REC||MREC||(S.V&&(S.V.wantListen||S.V.listening)))) micRelease(); }catch(e){}
  let h='';
  if(S.locked) h=viewLock();
  else if(!S.meta.onboarded) h=viewOnb();
  else switch(S.view.v){
    case 'flow': h=viewFlow(); break;
    case 'person': h=L.P[S.view.id]?viewPerson():viewHome(); break;
    case 'money': h=viewMoney(); break;
    case 'remind': h=viewRemind(); break;
    case 'compose': h=viewCompose(); break;
    case 'shop': h=allowed('bizEdit')?viewShop():viewShop().replace(/<!--biz-->[\s\S]*<!--\/biz-->/,''); break;
    case 'inbox': h=viewInbox(); break;
    case 'owing': h=viewOwing(); break;
    case 'guide': h=viewGuide(); break;
    case 'plans': h=viewPlans(); break; case 'hub': h=viewHub(); break; case 'catalogue': h=viewCatalogue(); break; case 'item': h=viewItem(); break;
    case 'quotes': h=viewQuotes(); break; case 'quoteNew': h=viewQuoteNew(); break; case 'quote': h=viewQuote(); break; case 'sales': h=viewSales(); break; case 'stock': h=viewStock(); break;
    case 'say': h=viewSay(); break; case 'reply': h=viewReply(); break;
    case 'brief': h=viewBrief(); break; case 'alertr': h=viewAlert(); break;
    case 'legal': h=viewLegal(); break; case 'customers': h=viewCustomers(); break; case 'cust': h=L.P[S.view.id]?viewCust():viewCustomers(); break; case 'bcast': h=viewBcast(); break;
    case 'account': h=viewAccount(); break; case 'team': h=viewTeam(); break; case 'staff': h=viewStaff(); break; case 'studio': h=viewStudio(); break;
    default: h=`<div class="hgrid">${viewHome()}${homePanel()}</div>`;
  }
  app().innerHTML = h + (S.locked?'':viewUndo()) + (S.locked?'':quickDock()) + (S.locked?'':viewTabBar()) + viewSide() + viewModal();
  app().classList.toggle('wide', WIDE.has(S.view.v)); app().classList.toggle('homewide', !S.locked && S.meta.onboarded && !WIDE.has(S.view.v) && !['flow','person','money','remind','compose','shop','inbox','owing','guide'].includes(S.view.v)); document.body.classList.toggle('hasside', !!(S.meta.onboarded && !S.locked));
  const af=app().querySelector('[data-autofocus]'); if(af){ try{ af.focus({preventScroll:true}); }catch(e){} }
  postRender();
}
let stickObs=null;
function navScroll(){ const y=window.scrollY||0; document.querySelectorAll('.navbar').forEach(n=>n.classList.toggle('scrolled', y>30)); }
window.addEventListener('scroll', navScroll, {passive:true});
function postRender(){
  S.enterList=false;
  navScroll();
  // Opening Notifications marks everything listed as seen; the app icon shows what still needs action
  if(S.view.v==='inbox' && !S.locked){ const ks=notes().items.map(n=>n.key); const prev=S.meta.seenNotes||[]; if(ks.some(k=>!prev.includes(k))) saveMeta({seenNotes:ks}); }
  try{ if(S.meta.onboarded && !S.locked){ const n=notes().items.length; if(navigator.setAppBadge){ n?navigator.setAppBadge(n):navigator.clearAppBadge(); } } }catch(e){}
  // Sticky action row: compact once the total scrolls away
  if(stickObs){ stickObs.disconnect(); stickObs=null; }
  const sen=$('#sentinel'), row=$('.actions');
  if(sen && row && 'IntersectionObserver' in window){
    stickObs=new IntersectionObserver(([e])=>row.classList.toggle('stuck', !e.isIntersecting && e.boundingClientRect.top<0),{threshold:0});
    stickObs.observe(sen);
  }
  // Count the total up to its new value
  const el=$('#totn');
  if(el){
    const to=L.totals.owed, from=S.shownTotal==null?0:S.shownTotal;
    const reduce=window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    if(from!==to && !reduce){
      const t0=performance.now(), dur=750;
      const step=now=>{ const k=Math.min(1,(now-t0)/dur), e=1-Math.pow(1-k,3); const v=Math.round((from+(to-from)*e)/100)*100;
        if(!document.body.contains(el)) return; el.textContent=fmtParts(v).n; if(k<1) requestAnimationFrame(step); };
      requestAnimationFrame(step);
    }
    S.shownTotal=to;
  }
  /* Show the floating New sale / Say it dock only when the Home buttons are off screen */
  if(window.qaObs){ qaObs.disconnect(); window.qaObs=null; }
  const qa=$('#hqa'), qd=$('#qdock');
  if(qa && qd && 'IntersectionObserver' in window){ window.qaObs=new IntersectionObserver(([e])=>{ qd.classList.toggle('show', !e.isIntersecting && e.boundingClientRect.top<0); qd.setAttribute('aria-hidden', e.isIntersecting?'true':'false'); },{threshold:0}); qaObs.observe(qa); }
  const hc=$('#h4cards'); if(hc){ const dots=document.querySelectorAll('.h4dotsnav i'); hc.addEventListener('scroll',()=>{ const i=Math.round(hc.scrollLeft/Math.max(1,hc.scrollWidth-hc.clientWidth)); dots.forEach((d,k)=>d.classList.toggle('on',k===i)); },{passive:true}); }
  tourAuto(); legalAuto();
}
function backdrop(img){ if(S.meta.plainBg && S.meta.onboarded) return `<div class="backdrop plain" aria-hidden="true"></div>`; return `<div class="backdrop" aria-hidden="true">${img?`<img src="${img}" alt="">`:''}</div>`; }
function curName(){ return `${S.meta.currency} ${curLabel(S.meta.currency)}`.trim(); }
/* Language rows: each language in its own name (so anyone can find theirs) plus its name in the current language */
function langRows(act, cur){
  return `<div class="lrows">${LANGS.map(([k,native])=>{ const tr=t(LANG_KEY[k]); return `<button class="lrow ${cur===k?'on':''}" data-act="${act}" data-val="${k}" aria-pressed="${cur===k}"><span><b>${esc(native)}</b>${tr!==native?`<small>${esc(tr)}</small>`:''}</span>${cur===k?svg('check'):''}</button>`; }).join('')}</div>`;
}
function railTop(av, kobo, act, extra){
  const n=fmtParts(kobo).n; const fs = n.length<=6?32: n.length<=7?29: n.length<=9?23:19;
  const shown = act==='go' ? fmtParts(S.shownTotal==null?0:S.shownTotal).n : n;
  const attn = act==='go' && kobo>0 ? (S.meta.owingSeenDay===today()?'calm':'attn')+(L.owing.some(p=>p.late)?' urgent':'') : '';
  return `<button class="rail-top ${act==='go'?'link':''} ${attn}" data-tip="${esc(act==='go'?t('tipOwing'):t('tipPerson'))}" ${act==='go'?'data-act="go" data-v="owing"':'data-act="noop"'}>${backdrop(S.meta.shopPhoto)}${av}
    <small class="rt-lbl">${esc(act==='go'?t('moneyToRecover'):t('owesYou'))}</small><b style="font-size:${fs}px" ${act==='go'?'id="totn"':''}>${esc(shown)}</b><span class="cur">${esc(curName())}</span>${extra||''}${act==='go'?`<span class="seewho">${esc(t('seeWho'))}${svg('chev')}</span>${attn?'<span class="shine" aria-hidden="true"></span>':''}`:''}</button>`;
}
function rail(top, blocks){
  return `<aside class="rail" aria-label="${esc(t('ariaActions'))}">${top}${blocks.map(b=>`<button class="blk ${b.cls}" data-act="${b.act}" ${b.data||''} data-tip="${esc(b.tip||'')}"><span class="sfi">${sfIcon(b.icon)}</span><span>${esc(b.label)}</span>${b.badge?`<i class="badge">${b.badge}</i>`:''}</button>`).join('')}</aside>`;
}
function greeting(){ const h=parseInt(nowHM().slice(0,2),10); return t(h<12?'goodMorning':h<17?'goodAfternoon':'goodEvening'); }
/* ---------- Notifications: derived from the ledger, so they clear themselves when dealt with ---------- */
function notes(){
  const td=today(), items=[], done=[];
  for(const y of L.waiting){ const p=L.P[y.personId]; items.push({key:'wait:'+y.id, kind:'alert', at:y.at, p, y}); }
  for(const p of L.due){
    const ds=p.debts.filter(d=>!d.rev&&d.bal>0&&d.due&&d.due<=td).map(d=>d.due).sort(); const first=ds[0]||td;
    items.push({key:`due:${p.id}:${td}`, kind:'due', at:new Date(first+'T08:00:00').getTime(), p, first});
  }
  if(L && L.debts){ const s12=sales12();
    if(!S.meta.vatOn && s12>=VAT_LIMIT) items.push({key:'vatover:'+td.slice(0,7), kind:'vat', at:1, title:t('noteVatOver'), sub:t('noteVatOverSub',fmt(s12))});
    else if(!S.meta.vatOn && s12>=VAT_LIMIT*0.8) items.push({key:'vatclose:'+td.slice(0,7), kind:'vat', at:1, title:t('noteVatClose'), sub:t('noteVatCloseSub',fmt(s12),vatLimitTxt())});
    const dom=+td.slice(8,10);
    if(S.meta.vatOn && dom>=14 && dom<=21){ const lm=vatMonth(-1), lv=vatFor(lm); if(lv>0) items.push({key:'vatfile:'+lm, kind:'vat', at:2, title:t('noteVatFile',monthName(lm),fmt(lv),fmtDate(fileBy(lm),true)), sub:t('vatOnlySales'), tab:'money'}); }
  }
  if(L && L.exps && S.meta.onboarded && recordCount()>0 && nowHM()>=S.meta.dailyTime && S.meta.noSpend!==td && !Object.values(L.exps).some(e=>!e.rev && e.day===td))
    items.push({key:'spend:'+td, kind:'spend', at:3});
  if(L && L.items && can('stock')){ const low=Object.values(L.items).filter(i=>i.low); if(low.length) items.push({key:'low:'+td+':'+low.length, kind:'vat', at:2, title:t('noteLow',low.length), sub:low.slice(0,4).map(i=>`${i.name} (${i.onHand})`).join(', ')+' · '+t('noteLowSub'), tab:'stock'}); }
  if(recordCount()>=10 && (!S.meta.lastBackup || S.meta.lastBackup<addDays(td,-7))) items.push({key:'backup:'+(S.meta.lastBackup||'never'), kind:'backup', at:0});
  for(const p of L.all){
    for(const r of p.rems) if(r.day===td) done.push({at:r.at, icon:'chat', cls:'rem', txt:t('doneRem',personLabel(p),r.channel)});
    for(const y of p.pays) if(!y.rev && y.state==='Confirmed' && (y.stateAt ? dayOf(y.stateAt)===td : y.day===td)) done.push({at:y.stateAt||y.at, icon:'cashIn', cls:'in', txt:t('donePaid',personLabel(p),fmt(y.amount))});
    if(p.fup && p.fup.day===td) done.push({at:p.fup.at, icon:p.fup.action==='skip'?'skip':'clock', cls:'grey', txt:p.fup.action==='skip'?t('doneSkip',personLabel(p)):t('doneLater',personLabel(p))});
  }
  const seen=new Set(S.meta.seenNotes||[]);
  items.forEach(n=>n.isNew=!seen.has(n.key));
  items.sort((a,b)=>(b.isNew-a.isNew)||(a.kind==='backup')-(b.kind==='backup')||(b.at-a.at));
  done.sort((a,b)=>b.at-a.at);
  return {items, done, unseen:items.filter(n=>n.isNew).length};
}
function payKindLbl(y){ const d=L.debts[y.forDebt]; return d&&d.amount===y.amount?t('paidFull'):t('deposit'); }
function dayOf(ms){ try{ return new Intl.DateTimeFormat('en-CA',{timeZone:S.meta.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date(ms)); }catch(e){ return new Date(ms).toISOString().slice(0,10); } }
function bellBtn(){
  const n=notes().items.length;
  return `<button class="round bell ${n?'has':''}" data-act="go" data-v="inbox" data-tip="${esc(t('notesTip'))}" aria-label="${esc(t('notes'))}${n?` (${n})`:''}">${svg('bell')}${n?`<i class="nbadge">${n>9?'9+':n}</i>`:''}</button>`;
}
/* ---------- Still owing: its own module — who owes, how much, how late ---------- */
function owingInfo(p){
  const td=today(); const open=p.debts.filter(d=>!d.rev&&d.bal>0).sort((a,b)=>a.day<b.day?-1:1);
  const dues=open.map(d=>d.due).filter(Boolean).sort();
  const firstDue=dues[0]||null;
  const late=firstDue && firstDue<td; const days=late?Math.round((new Date(td+'T12:00:00Z')-new Date(firstDue+'T12:00:00Z'))/864e5):0;
  const total=open.reduce((a,d)=>a+d.amount,0), paid=open.reduce((a,d)=>a+d.paidAmt,0);
  const group = late?'late' : !firstDue?'nodate' : firstDue<=addDays(td,7)?'soon':'later';
  return {open, firstDue, late, days, total, paid, group, oldest:open[0]?open[0].day:td};
}
/* ---------- To recover: one list of customers; tap a name to open their history in place ---------- */
function custTx(p){
  /* Money events only (sales and payments), newest first, grouped by day */
  const ev=[];
  for(const d of p.debts) if(!d.rev) ev.push({at:d.at, day:d.day, k:'sale', d});
  for(const y of p.pays) if(!y.rev && y.state!=='Rejected') ev.push({at:y.at, day:y.day, k:'pay', y});
  return ev.sort((a,b)=>b.at-a.at);
}
function custPanel(p, i){
  /* Apple grouped style. Each item bought is one inset group; the money paid towards it sits inside it as
     "Transaction 1, 2…" (a transaction is only ever an amount of money that was paid). */
  const sales=p.debts.filter(d=>!d.rev).sort((a,b)=>b.at-a.at);
  const pays=p.pays.filter(y=>!y.rev && y.state!=='Rejected');
  const lim=S.custAll===p.id?sales.length:10;
  const bought=sales.reduce((a,d)=>a+d.amount,0);
  const paidAll=pays.filter(y=>y.state==='Confirmed').reduce((a,y)=>a+y.amount,0);
  const mName=y=>({Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')}[y.method]||y.method);
  const when=(at,day,ref)=>{ const dd=day!==ref?fmtDate(day)+', ':''; return dd+fmtTime(at); };
  const act=(act,icon,label,attr)=>`<button class="cact" data-act="${act}" ${attr}>${sfIcon(icon)}<span>${esc(label)}</span></button>`;
  const txRow=(n,y,amt,refDay,ref)=>`<div class="cline tx"><div><b>${ref?`<span class="cref2">${esc(ref)}</span> · `:''}${esc(t('cTxN',n))}</b><small>${esc(mName(y))} · ${esc(when(y.at,y.day,refDay))}${y.rc&&y.state==='Confirmed'?' · '+esc(y.rc):''}${amt<y.amount?' · '+esc(t('cOfPay',fmt(y.amount))):''}</small></div>
      <div class="cr"><b class="num ${y.state==='Confirmed'?'in':''}">+${esc(fmt(amt))}</b>${y.state==='Waiting'?`<span class="cst part">${esc(t('waiting'))}</span>`:''}</div>
      ${y.state==='Confirmed'?`<button class="cshare" data-act="shareDoc" data-id="${y.id}" aria-label="${esc(t('shareReceipt'))}">${svg('share')}</button>`:'<span class="cshare"></span>'}</div>`;
  const saleBlock=d=>{
    const st=d.bal===0?`<span class="cst ok">${esc(t('stPaid'))}</span>`:d.paidAmt?`<span class="cst part">${esc(fmt(d.bal))} ${esc(t('cLeft'))}</span>`:`<span class="cst">${esc(t('stOwing'))}</span>`;
    const items=(d.items&&d.items.length)?d.items.map(it=>`<div class="cline sub"><span>${it.qty>1?`${it.qty} × `:''}${esc(it.desc)}</span><span class="num">${esc(fmt(it.price*it.qty))}</span></div>`).join(''):'';
    const txs=d.apps.map(a=>({a, y:L.pays[a.payId]})).filter(x=>x.y).sort((x,z)=>x.y.at-z.y.at);
    const waits=pays.filter(y=>y.state==='Waiting' && y.forDebt===d.id);
    let n=0;
    const txHtml=txs.map(x=>txRow(++n,x.y,x.a.amount,d.day,d.ref)).join('')+waits.map(y=>txRow(++n,y,y.amount,d.day,d.ref)).join('');
    return `<section class="ctx">
      <div class="cline main"><div><b>${esc(d.desc||t('newSale'))}</b><small><span class="cref2">${esc(d.ref)}</span> · ${esc(t('cItemBought'))} · <span class="nw">${esc(fmtTime(d.at))}</span></small></div><div class="cr"><b class="num">${esc(fmt(d.amount))}</b>${st}</div></div>
      ${items}${d.bal>0&&d.due?`<div class="cline sub"><span>${esc(t('payBy'))}</span><span>${esc(fmtDate(d.due,true))}</span></div>`:''}
      <div class="chead">${esc(t('cPaymentsMade'))}</div>
      ${txHtml||`<div class="cline sub none"><span>${esc(t('cNoPayYet'))}</span></div>`}
      <button class="cline cbtn" data-act="shareDoc" data-id="${d.id}">${svg('share')}${esc(t('shareInvoice'))}</button></section>`;
  };
  /* Money not tied to an item: extra paid (credit) or a payment waiting without an item */
  const loose=[];
  for(const y of pays){ const used=y.apps.reduce((a,x)=>a+x.amount,0);
    if(y.state==='Confirmed' && y.amount-used>0) loose.push({y, amt:y.amount-used});
    if(y.state==='Waiting' && !(y.forDebt && L.debts[y.forDebt])) loose.push({y, amt:y.amount}); }
  const days=[];
  for(const d of sales.slice(0,lim)){ let g=days.find(x=>x.day===d.day); if(!g){ g={day:d.day, sales:[], loose:[]}; days.push(g); } g.sales.push(d); }
  for(const l of loose){ let g=days.find(x=>x.day===l.y.day); if(!g){ g={day:l.y.day, sales:[], loose:[]}; days.push(g); } g.loose.push(l); }
  days.sort((a,b)=>a.day<b.day?1:-1);
  let rows='';
  for(const g of days){
    const nAll=sales.filter(d=>d.day===g.day).length;
    rows+=`<div class="cday"><span>${esc(fmtDate(g.day,true))}</span><span>${nAll?esc(t('cItemsCount',nAll)):''}</span></div>`;
    rows+=g.sales.sort((a,b)=>a.at-b.at).map(saleBlock).join('');
    if(g.loose.length){ let n=0; rows+=`<section class="ctx"><div class="cline main"><div><b>${esc(t('cExtraPaid'))}</b><small>${esc(t('cExtraSub'))}</small></div></div><div class="chead">${esc(t('cPaymentsMade'))}</div>${g.loose.map(l=>txRow(++n,l.y,l.amt,g.day)).join('')}</section>`; }
  }
  return `<div class="cpanel" id="cp-${p.id}">
    <div class="cstats"><div><small>${esc(t('cBought'))}</small><b class="num">${esc(fmt(bought))}</b></div><div><small>${esc(t('paid'))}</small><b class="num">${esc(fmt(paidAll))}</b></div><div><small>${esc(t('cBalance'))}</small><b class="num ${p.balance?'owe':''}">${esc(fmt(p.balance))}</b></div></div>
    <div class="cacts">${allowed('pay')?act('startPay','cashIn',t('payment'),`data-pid="${p.id}"`):''}${allowed('sale')?act('startCredit','goods',t('newSale'),`data-pid="${p.id}"`):''}${p.phone&&p.balance>0?act('composeFor','remind',t('remind'),`data-pid="${p.id}"`):''}<button class="cact" data-act="person" data-id="${p.id}">${svg('other')}<span>${esc(t('cMore'))}</span></button></div>
    ${days.length?rows+(sales.length>lim?`<button class="cshowall" data-act="custAll" data-pid="${p.id}">${esc(t('cShowAllItems',sales.length))}</button>`:''):`<p class="cnone">${esc(t('cNoTx'))}</p>`}
  </div>`;
}
function custRow(p, k){
  const i=owingInfo(p), open=S.openCust===p.id;
  const pct=i.total?Math.round(i.paid/i.total*100):0;
  const ld=lastDebt(p)||p.debts.filter(d=>!d.rev).sort((a,b)=>b.at-a.at)[0];
  const sub=[ld?(ld.desc||t('newSale')):personSub(p), fmtDate(new Date(p.lastAct).toISOString().slice(0,10))].filter(Boolean).join(' · ');
  const status = p.balance===0?`<span class="ostat ok">${esc(t('stPaid'))}</span>` : i.late?`<span class="tag-late">${esc(t('daysLate',i.days))}</span>` : i.firstDue?`<span class="ostat">${esc(t('dueOn',fmtDate(i.firstDue)))}</span>`:`<span class="ostat">${esc(t('noDate'))}</span>`;
  return `<li class="orow2 ${open?'open':''}" style="--i:${Math.min(k,12)}" id="cr-${p.id}">
    <button class="obody2" data-act="custToggle" data-pid="${p.id}" aria-expanded="${open}" aria-controls="cp-${p.id}">
      <span class="avw">${avatar(p)}${i.late?'<i class="ldot" aria-hidden="true"></i>':''}</span>
      <span class="onm"><b>${esc(personLabel(p))}</b><small>${esc(sub)}</small>
        ${p.balance>0?`<span class="opb" role="img" aria-label="${esc(t('paidOf',fmt(i.paid),fmt(i.total)))}"><i style="width:${pct}%"></i></span>`:''}</span>
      <span class="oamt"><b class="num ${p.balance===0?'zero':''}">${esc(fmt(p.balance))}</b>${status}</span>
      ${svg('chev','ochev')}</button>
    ${open?custPanel(p,i):''}</li>`;
}
function custList(){
  const f=S.owingFilter||'all', sort=S.owingSort||'recent', q=(S.oq||'').trim();
  const people=Object.values(L.P).filter(p=>!p.walkin || p.debts.length);
  let list;
  if(q) list=people.filter(p=>matches(p,q) && (p.debts.length||p.pays.length));
  else if(f==='paid') list=people.filter(p=>p.balance===0 && p.debts.some(d=>!d.rev));
  else { list=L.owing.slice(); if(f!=='all') list=list.filter(p=>owingInfo(p).group===f); }
  const pf=periodFrom(S.owingPer||'all'); if(pf && !q) list=list.filter(p=>p.debts.some(d=>!d.rev && d.day>=pf && (f==='paid' || d.bal>0)));
  const inf=new Map(list.map(p=>[p.id,owingInfo(p)]));
  list.sort(sort==='big'?(a,b)=>b.balance-a.balance : sort==='late'?(a,b)=>(inf.get(b.id).days-inf.get(a.id).days)||(b.balance-a.balance) : sort==='old'?(a,b)=>inf.get(a.id).oldest<inf.get(b.id).oldest?-1:1 : sort==='az'?(a,b)=>personLabel(a).localeCompare(personLabel(b)) : (a,b)=>b.lastAct-a.lastAct);
  return list;
}
function custListHtml(){
  const list=custList();
  return list.length?list.map(custRow).join(''):`<li class="cempty">${esc(S.oq?t('noMatch'):(S.owingFilter==='paid'?t('cNoPaid'):(L.owing.length?t('nobodyHere'):t('allPaidUp'))))}</li>`;
}
function viewOwing(){
  const all=L.owing.map(p=>({p, i:owingInfo(p)}));
  const f=S.owingFilter||'all', sort=S.owingSort||'recent';
  const cnt=g=>{ const xs=g==='all'?all:all.filter(x=>x.i.group===g); return {n:xs.length, amt:xs.reduce((a,x)=>a+x.p.balance,0)}; };
  const paidN=Object.values(L.P).filter(p=>p.balance===0 && p.debts.some(d=>!d.rev)).length;
  const tot=cnt('all'), lateN=cnt('late');
  const label={all:'fAll',late:'fLate',soon:'fSoon',later:'fLater',nodate:'fNoDate',paid:'fPaidUp'};
  const fp=fmtParts(tot.amt);
  return `<section class="page owing2">
    ${navBar({title:t('toRecover'), large:true, hide:true})}${largeTitle(t('toRecover'), sayBtn(`${t('moneyToRecover')}: ${sayAmount(tot.amt)}. ${t('owingSum',tot.n,lateN.n)}.`,'owing'))}
    <div class="osum2">
      <small>${esc(t('totalOwed'))}</small>
      <div class="onum2 num">${esc(fp.cur)}${esc(fp.n)}</div>
      <div class="ometa">${esc(t('owingSum',tot.n,lateN.n))}</div>
      ${tot.amt?`<div class="ostack2" role="img" aria-label="${esc(t('fLate'))} ${esc(fmt(lateN.amt))}">${['late','soon','later','nodate'].map(g=>{ const c=cnt(g); return c.amt?`<i class="g-${g}" style="flex:${c.amt}"></i>`:''; }).join('')}</div>
      <div class="olegend">${['late','soon','later','nodate'].map(g=>{ const c=cnt(g); return c.n?`<span class="g-${g}"><i></i>${esc(t(label[g]))} <b class="num">${esc(fmt(c.amt))}</b></span>`:''; }).join('')}</div>`:''}
    </div>
    <label class="osearch">${svg('search')}<span class="sr">${esc(t('cSearch'))}</span><input id="oq" type="search" autocomplete="off" placeholder="${esc(t('cSearch'))}" value="${esc(S.oq||'')}" data-in="oq">${S.oq?`<button class="oqx" data-act="oqClear" aria-label="${esc(t('removeL'))}">${svg('x')}</button>`:''}</label>
    <div class="pfilter ofbtns">
      ${filterBtn('owingFilterV', S.oq?'all':f, ['all','late','soon','later','nodate','paid'].map(g=>{ const n=g==='paid'?paidN:cnt(g).n; return [g, `${t(label[g])} (${n})`, `${t(label[g])} · ${n}`]; }), 'filter', t('filterL'))}
      ${filterBtn('owingPerV', S.owingPer||'all', PERIODS.map(([k,l])=>[k, t(l), k==='all'?t('allTime'):t(l)]), 'calendar', t('periodSold'))}
      ${filterBtn('owingSortV', sort, [['recent','sRecent'],['big','sBig'],['late','sLate'],['old','sOld'],['az','sAZ']].map(([k,l])=>[k,t(l)]), 'sort', t('sortL'))}
    </div>
    <div class="ghead2"><span id="ocount">${esc(S.oq?t('cResults'):t(label[f]))}${S.owingPer&&S.owingPer!=='all'?' · '+esc(t((PERIODS.find(x=>x[0]===S.owingPer)||[])[1]||'allTime')):''}</span></div>
    <ul class="olist2 ${S.enterList?'enter':''}" id="olist">${custListHtml()}</ul>
  </section>`;
}
function viewInbox(){
  const {items, done}=notes(); const td=today();
  const card=n=>{
    const nw=n.isNew?`<span class="newtag">${esc(t('noteNew'))}</span>`:'';
    if(n.kind==='alert'){ const m=n.y.method==='Transfer'?t('transfer'):n.y.method==='Paystack'?t('waitingPaystack'):t('other');
      return `<div class="note ${n.isNew?'unread':''}"><span class="nic" style="background:var(--band3);color:var(--ink)">${svg('bank')}</span><div class="nb">
        <div class="nt"><b>${esc(t('noteAlert',personLabel(n.p)))}</b>${nw}</div><small>${esc(n.y.forDebt?payKindLbl(n.y)+' · ':'')}${esc(m)} · ${esc(fmt(n.y.amount))} · ${esc(fmtDate(n.y.day))}</small>
        <div class="acts2"><button class="btn in sm" data-act="arrived" data-id="${n.y.id}">${svg('check')}${esc(t('itArrived'))}</button><button class="btn grey sm" data-act="notcome" data-id="${n.y.id}">${svg('x')}${esc(t('itDidNot'))}</button></div></div></div>`; }
    if(n.kind==='due'){ const p=n.p;
      return `<div class="note ${n.isNew?'unread':''}"><span class="nic" style="background:var(--rem);color:#0D2036">${svg('calendar')}</span><div class="nb">
        <div class="nt"><b>${esc(t('notePayDay',personLabel(p)))}</b>${nw}</div><small>${esc(n.first===td?t('promisedToday'):t('promisedLate',fmtDate(n.first)))} · <span style="color:var(--owe-ink)">${esc(fmt(p.balance))}</span></small>
        ${p.phone?`<div class="acts3"><button class="btn rem sm" data-act="dueSend" data-pid="${p.id}">${svg('remind')}${esc(t('reviewSend'))}</button><button class="btn ghost sm" data-act="fupLater" data-pid="${p.id}">${esc(t('later'))}</button><button class="btn ghost sm" data-act="fupSkip" data-pid="${p.id}">${esc(t('skipToday'))}</button></div>`
          :`<button class="mini" style="margin-top:8px" data-act="changeNumber" data-id="${p.id}">${svg('phone')}${esc(t('addNumber'))}</button>`}</div></div>`; }
    if(n.kind==='spend') return `<div class="note ${n.isNew?'unread':''}"><span class="nic" style="background:#E5484D;color:#fff">${svg('wallOut')}</span><div class="nb">
      <div class="nt"><b>${esc(t('noteSpend'))}</b>${nw}</div><small>${esc(t('noteSpendSub'))}</small>
      <div class="acts2"><button class="btn sm outbtn" data-act="startOut">${svg('wallOut')}${esc(t('moneyOut'))}</button><button class="btn ghost sm" data-act="noSpend">${esc(t('noSpendToday'))}</button></div></div></div>`;
    if(n.kind==='vat') return `<div class="note ${n.isNew?'unread':''}"><span class="nic" style="background:#2F78BF;color:#fff">${svg('bank')}</span><div class="nb">
      <div class="nt"><b>${esc(n.title)}</b>${nw}</div><small>${esc(n.sub)}</small>
      <div class="acts2" style="grid-template-columns:1fr"><button class="btn ghost sm" data-act="${n.tab?'tab':'tab'}" data-v="${n.tab||'shop'}">${esc(t('open_'))}</button></div></div></div>`;
    return `<div class="note ${n.isNew?'unread':''}"><span class="nic" style="background:var(--owe);color:var(--on-warm)">${svg('download')}</span><div class="nb">
      <div class="nt"><b>${esc(t('noteBackup'))}</b>${nw}</div><small>${esc(t('noteBackupSub',S.meta.lastBackup?fmtDate(S.meta.lastBackup,true):''))}</small>
      <div class="acts2" style="grid-template-columns:1fr"><button class="btn owe sm" data-act="exportBackup">${svg('download')}${esc(t('saveBackup'))}</button></div></div></div>`;
  };
  return `<section class="page">
    ${navBar({title:t('notes'), large:true, hide:true})}${largeTitle(t('notes'), sayBtn(items.length?`${t('needsAction')}: ${items.length}.`:t('upToDate'),'notes'))}
    ${items.length?`<div class="sect"><span>${esc(t('needsAction'))} · ${items.length}</span></div>${items.map(card).join('')}`
      :`<div class="empty"><div class="eic" style="background:var(--in)">${svg('check')}</div><h2>${esc(t('upToDate'))}</h2><p>${esc(t('upToDateSub'))}</p></div>`}
    ${done.length?`<div class="sect"><span>${esc(t('doneToday'))}</span></div>${done.map(d=>`<div class="note done"><span class="nic ${d.cls}">${svg(d.icon)}</span><div class="nb"><div class="nt"><b>${esc(d.txt)}</b></div></div>${svg('check','dchk')}</div>`).join('')}`:''}
  </section>`;
}
function tools(sayHtml){
  const m=S.meta; const dark=document.documentElement.dataset.theme==='dark';
  return `<div class="tools">${sayHtml||''}
      <button class="round" data-act="toggleTheme" aria-label="${esc(dark?t('light'):t('dark'))}">${svg(dark?'sun':'moon')}</button></div>`;
}

/* ---------- Home: colour-block rail + list ---------- */
function viewHome(){
  const owing=L.owing, late=owing.filter(p=>p.late).length;
  const hide=!!S.meta.hideBal, cur=S.meta.currency||'₦', cfa=cur==='CFA';
  const money=(n, id)=> hide ? `<span class="h4dots">••••••</span>` : `${cfa?'':`<i>${esc(cur)}</i>`}<span ${id?`id="${id}"`:''}>${esc(fmtParts(n).n)}</span>${cfa?' <i>CFA</i>':''}`;
  const nm=(S.meta.signName||'').trim().split(/\s+/)[0];
  const shopInit=(S.meta.shopName||'P').replace(/[^A-Za-z0-9 ]/g,' ').trim().split(/\s+/).slice(0,2).map(w=>w[0]).join('').toUpperCase()||'P';
  const nN=notes().items.length;
  const tdy=homeToday();
  const eye=`<button class="h4eye" data-act="hideBal" aria-label="${esc(hide?t('hShow'):t('hHide'))}">${hide?I4.eye:I4.eyeOff}</button>`;
  return `<section class="home2 h4">
    <header class="hhero h4top">
      <button class="h4av" data-act="drawer" aria-label="${esc(t('menu'))}" aria-expanded="false">${S.meta.shopPhoto?`<img src="${S.meta.shopPhoto}" alt="">`:esc(shopInit)}</button>
      <div class="h4hi"><b>${esc(greet())}${nm?`, ${esc(nm)}`:''}</b><small><span id="hdate">${esc(dateLine())}</span> · <span id="hclock">${esc(nowHM())}</span></small></div>
      <button class="h4bell" data-act="tab" data-v="inbox" aria-label="${esc(t('notes'))}">${sfIcon('bell')}${nN?'<i></i>':''}</button>
    </header>
    <div class="h4cards" data-noswipe id="h4cards">
      <div class="h4card c1">
        <span class="h4pill">${sfIcon('cashIn')}${esc(t('moneyToRecover'))}</span>
        <button class="h4amt" data-act="go" data-v="owing"><b class="num">${money(S.shownTotal==null?0:S.shownTotal,'totn')}</b></button>${eye}
        <p class="h4sub">${owing.length?`${esc(t('hCust',owing.length))}${late?` · ${esc(t('lateN',late))}`:''}`:esc(t('hNone'))}</p>
        ${homeActions()}
      </div>
      ${allowed('money')?`<button class="h4card c2" data-act="tab" data-v="money">
        <span class="h4pill">${sfIcon('chart')}${esc(t('hInToday'))}</span>
        <span class="h4amt"><b class="num">${money(tdy.inn)}</b></span>
        <p class="h4sub">${esc(t('hSalesOut',hide?'••••':fmt(tdy.sales),hide?'••••':fmt(tdy.out)))}</p>
        <span class="h4more">${esc(t('myMoney'))} ›</span>
      </button>`:''}
    </div>
    ${allowed('money')?`<div class="h4dotsnav" aria-hidden="true"><i class="on"></i><i></i></div>`:''}
    ${homeBanner()}
    ${owing.length?`<section class="h4list">
      <div class="h4lh"><h2>${esc(t('hWhoOwes'))}</h2><button data-act="go" data-v="owing">${esc(t('seeAll'))} ›</button></div>
      <ul id="plist">${homeRows()}</ul></section>`:introCard()}
  </section>
  ${viewDrawer()}`;
}
const I4={eye:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12Z"/><circle cx="12" cy="12" r="3"/></svg>',
  eyeOff:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="M10.6 5.1A10.8 10.8 0 0 1 12 5c6.4 0 10 7 10 7a17 17 0 0 1-3 3.8M6.6 6.6C3.7 8.5 2 12 2 12s3.6 7 10 7c1.9 0 3.6-.6 5-1.5M9.9 9.9a3 3 0 0 0 4.2 4.2M3 3l18 18"/></svg>'};
function homeToday(){ const td=today(); let sales=0, inn=0, out=0;
  for(const d of Object.values(L.debts)) if(!d.rev && d.day===td) sales+=d.amount;
  for(const y of Object.values(L.pays)) if(!y.rev && y.state==='Confirmed' && (y.stateAt?dayOf(y.stateAt):y.day)===td) inn+=y.amount;
  for(const e of Object.values(L.exps||{})) if(!e.rev && e.day===td) out+=e.amount;
  return {sales, inn, out}; }
/* One banner at a time, most urgent first: payments to confirm → reminders ready → keep records safe */
function homeBanner(){
  const b=(typeof briefData==='function')?briefData():{n:0}; const w=(b.waiting||[]).length, r=(b.rem||[]).length+(b.broken||[]).length;
  let k=null;
  if(w) k={cls:'bw', t:t('hBwT',w), s:t('hBwS'), go:t('hCheck'), act:'goBrief', art:'cashIn'};
  else if(r) k={cls:'br', t:t('hBrT',r), s:t('hBrS',hideAmt(b.amt)), go:t('hReview'), act:'goBrief', art:'remind'};
  else if(b.cash) k={cls:'bc', t:t('bCash'), s:t('hBcS'), go:t('hCheck'), act:'goBrief', art:'cashIn'};
  else if(S.recs.size>5 && (!S.meta.lastBackup || String(S.meta.lastBackup).slice(0,10)<addDays(today(),-14))) k={cls:'bb', t:t('hBbT'), s:t('hBbS'), go:t('hBbGo'), act:'shopSec', data:'data-v="bak"', art:'doc'};
  if(!k) return '';
  return `<button class="h4ban ${k.cls}" data-act="${k.act}" ${k.data||''}><span class="h4bt"><b>${esc(k.t)}</b><small>${esc(k.s)}</small><span class="h4go">${esc(k.go)}</span></span><span class="h4art" aria-hidden="true"><span>${sfIcon(k.art)}</span></span></button>`;
}
function shortDay(ds){ try{ return new Date(ds+'T12:00:00Z').toLocaleDateString(dateLoc(),{day:'numeric',month:'short',timeZone:'UTC'}); }catch(e){ return ds; } }
function hideAmt(n){ return S.meta.hideBal?'••••':fmt(n); }
const HOME_T = {
  en:{hShow:'Show amounts', hHide:'Hide amounts', hInToday:'Money in today', hSalesOut:(a,b)=>`Sales ${a} · Money out ${b}`, hWhoOwes:'Who owes you', hBwT:n=>n===1?'1 payment to confirm':`${n} payments to confirm`, hBwS:'A customer says they sent money. Check your bank alert before you count it.', hCheck:'Check now', hBrT:n=>n===1?'1 reminder is ready':`${n} reminders are ready`, hBrS:a=>`Paychase wrote them for you. ${a} to recover. You approve before anything is sent.`, hReview:'Review and send', hBcS:'Count the cash in your drawer and compare it with your records.', hBbT:'Keep your records safe', hBbS:'Save a backup file so you never lose who owes you.', hBbGo:'Back up now', hSearchPh:'Search customers', hCust:n=>n===1?'1 customer':`${n} customers`, hNone:'Nobody owes you right now', hNeeds:'Needs you', hSaysSent:'Says they sent', hRecent:'Recent', hResults:'Results'},
  pcm:{hShow:'Show money', hHide:'Hide money', hInToday:'Money wey enter today', hSalesOut:(a,b)=>`Sales ${a} · Money wey comot ${b}`, hWhoOwes:'Who dey owe you', hBwT:n=>`${n} payment to check`, hBwS:'Customer talk say dem don send money. Check your bank alert first.', hCheck:'Check am now', hBrT:n=>`${n} reminder don ready`, hBrS:a=>`Paychase don write dem. ${a} to collect. Nothing go send unless you agree.`, hReview:'Check am, send am', hBbT:'Keep your records safe', hBbS:'Save backup so you no go lose who dey owe you.', hBbGo:'Backup now', hSearchPh:'Find customer', hCust:n=>n===1?'1 customer':`${n} customers`, hNone:'Nobody dey owe you now', hNeeds:'E need you', hSaysSent:'Talk say dem don send', hRecent:'Latest', hResults:'Wetin we see'},
  fr:{hShow:'Afficher les montants', hHide:'Masquer les montants', hInToday:'Encaissé aujourd’hui', hSalesOut:(a,b)=>`Ventes ${a} · Dépenses ${b}`, hWhoOwes:'Qui vous doit', hBwT:n=>n===1?'1 paiement à confirmer':`${n} paiements à confirmer`, hBwS:'Un client dit avoir envoyé de l’argent. Vérifiez l’alerte bancaire.', hCheck:'Vérifier', hBrT:n=>n===1?'1 rappel est prêt':`${n} rappels sont prêts`, hBrS:a=>`Paychase les a rédigés. ${a} à récupérer. Rien n’est envoyé sans vous.`, hReview:'Voir et envoyer', hBbT:'Protégez vos données', hBbS:'Faites une sauvegarde pour ne jamais perdre vos créances.', hBbGo:'Sauvegarder', hSearchPh:'Chercher un client', hCust:n=>n===1?'1 client':`${n} clients`, hNone:'Personne ne vous doit pour l’instant', hNeeds:'À faire', hSaysSent:'Dit avoir envoyé', hRecent:'Récents', hResults:'Résultats'},
  ha:{hNeeds:'Yana bukatar ka', hRecent:'Na baya-bayan nan'},
  yo:{hNeeds:'Ó nílò rẹ', hRecent:'Àìpẹ́'},
  ig:{hNeeds:'Ọ chọrọ gị', hRecent:'Nke ọhụrụ'},
};
for(const k in HOME_T) if(T[k]) Object.assign(T[k], HOME_T[k]);
/* Quick actions on Home (Apple Wallet style): the everyday jobs without opening the menu.
   A compact copy floats above the tab bar once they scroll out of view. */
function qaList(){ return [
  allowed('sale')?{act:'startCredit', cls:'qsale', icon:'<path d="M12 5v14M5 12h14"/>', label:t('newSale')}:null,
  allowed('pay')&&L.owing.length?{act:'startPay', cls:'qpay', icon:'<path d="M12 19V5M6 13l6 6 6-6"/>', label:t('payment')}:null,
  allowed('sale')?{act:'goSay', cls:'qsay', icon:'<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11a6.5 6.5 0 0 0 13 0M12 17.5V21"/>', label:t('vT')}:null,
].filter(Boolean); }
function homeActions(){ const q=qaList(); if(!q.length) return '';
  return `<div class="h4acts n${q.length}" id="hqa">${q.map(b=>`<button class="h4btn ${b.cls}" data-act="${b.act}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b.icon}</svg><span>${esc(b.label)}</span></button>`).join('')}</div>`; }
function quickDock(){ if(!allowed('sale') || !S.meta.onboarded || S.locked || S.view.v!=='home') return '';
  return `<div class="qdock" id="qdock" aria-hidden="true"><button class="qd-sale" data-act="startCredit">${sfIcon('goods')}<span>${esc(t('newSale'))}</span></button><button class="qd-say" data-act="goSay" aria-label="${esc(t('vT'))}">${sfIcon('mic')}</button></div>`; }
/* Greeting + live clock under the shop name; intro card that explains the app to a new user */
function fmtTime(at){ try{ return new Date(at).toLocaleTimeString(numLoc()==='fr-FR'?'fr-FR':'en-GB',{hour:'2-digit',minute:'2-digit',timeZone:S.meta.tz||undefined}); }catch(e){ return new Date(at).toTimeString().slice(0,5); } }
function greet(){ const h=+nowHM().slice(0,2); return t(h<12?'gMorning':h<17?'gAfternoon':'gEvening'); }
function dateLine(){ const td=today(); try{ return new Date(td+'T12:00:00Z').toLocaleDateString(dateLoc(),{weekday:'short',day:'numeric',month:'short',timeZone:'UTC'}); }catch(e){ return td; } }
setInterval(()=>{ const c=document.getElementById('hclock'); if(c) c.textContent=nowHM(); const d=document.getElementById('hdate'); if(d) d.textContent=dateLine(); }, 20000);
function introCard(){
  const steps=[['goods','sale','i1t','i1b'],['cashIn','pay','i2t','i2b'],['remind','rem','i3t','i3b']];
  return `<div class="h3headrow"><h2 class="h3head">${esc(t('introT'))}</h2>${sayBtn(`${t('introT')}. ${t('introB')} ${steps.map(s=>t(s[2])+'. '+t(s[3])).join(' ')}`,'intro')}</div>
  <div class="h3grp h3intro">${steps.map(([ic,c,a,b])=>`<div class="h3row"><span class="h3ic ${c}">${sfIcon(ic)}</span><span class="h3t wrap"><b>${esc(t(a))}</b><small>${esc(t(b))}</small></span></div>`).join('')}
    <button class="h3row h3go" data-act="tourStart"><span class="h3t"><b>${esc(t('tourRow'))}</b></span>${svg('chev','dchev')}</button>
    ${S.recs.size===0?`<button class="h3row h3go" data-act="demo"><span class="h3t"><b>${esc(t('demo'))}</b></span>${svg('chev','dchev')}</button>`:''}</div>`;
}
/* ---------- Quick guide: Apple "Tips" style — a short intro, then grouped lists of steps ---------- */
function guideSections(){
  const linksOk=linked()&&can('links');
  return [
    {h:'gSecBasics', rows:[
      {n:1, c:'#FF9500', t:'g1t', b:'g1b', act:allowed('sale')?'startCredit':''},
      {n:2, c:'#5856D6', t:'g2t', b:'g2b'},
      {n:3, c:'#007AFF', t:'g3t', b:'g3b', act:'tab', data:'data-v="inbox"'},
      {n:4, c:'#34AADC', t:'g4t', b:'g4b', act:'openRemind'},
      {n:5, c:'#34C759', t:'g5t', b:'g5b', act:allowed('pay')?'startPay':''},
      {n:6, c:'#30B0C7', t:'g6t', b:'g6b'},
    ]},
    {h:'gSecFind', rows:[
      {ic:'ledger', c:'#FF9500', t:'f1t', b:'f1b', act:'tab', data:'data-v="owing"'},
      {ic:'share', c:'#007AFF', t:'f4t', b:'f4b', act:'tab', data:'data-v="owing"'},
      {ic:'bell', c:'#FF3B30', t:'f2t', b:'f2b', act:'tab', data:'data-v="inbox"'},
      ...(allowed('money')?[{ic:'chart', c:'#34C759', t:'f3t', b:'f3b', act:'tab', data:'data-v="money"'}]:[]),
    ]},
    {h:'gSecMore', rows:[
      ...(linksOk?[{ic:'transfer', c:'#0BA4DB', t:'m1t', b:'m1b', act:allowed('pay')?'startPay':''}]:[]),
      ...(allowed('out')?[{ic:'wallOut', c:'#FF3B30', t:'m2t', b:'m2b', act:'startOut'}]:[]),
      ...(allowed('sales')?[{ic:'chart', c:'#30B0C7', t:'m3t', b:'m3b', act:'go', data:'data-v="sales"'}]:[]),
    ]},
    {h:'gSecSafe', rows:[
      {ic:'download', c:'#30B0C7', t:'s1t', b:'s1b', act:'shopSec', data:'data-v="bak"'},
      {ic:'lock', c:'#8E8E93', t:'s2t', b:'s2b', act:'shopSec', data:'data-v="pin"'},
      {ic:'check', c:'#34C759', t:'s3t', b:'s3b'},
    ]},
  ].filter(s=>s.rows.length);
}
function viewGuide(){
  const row=r=>`<div class="gtip">
      <span class="gtic" style="background:${r.c}">${r.n?`<b>${r.n}</b>`:svg(r.ic)}</span>
      <div class="gtb"><b>${esc(t(r.t))}</b><p>${esc(t(r.b))}</p>${r.act?`<button class="gshow" data-act="${r.act}" ${r.data||''}>${esc(t('gShow'))}${svg('chev')}</button>`:''}</div>
      ${sayBtn(`${t(r.t)}. ${t(r.b)}`,'',`gsay`, 'gd_'+r.t)}</div>`;
  return `<section class="page nodock guide2">
    ${navBar({back:'goBack', backLabel:t('home'), title:t('guide'), hide:true})}${largeTitle(t('guide'))}
    <div class="ghero">${logoSvg(52)}<b>${esc(t('gHero'))}</b><p>${esc(t('gHeroB'))}</p>
      <button class="btn block gtour" data-act="tourStart">${esc(t('tourRow'))}</button></div>
    ${guideSections().map(sec=>`<p class="ghead">${esc(t(sec.h))}</p><div class="sgroup gtips">${sec.rows.map(row).join('')}</div>`).join('')}
    <p class="sfoot">${esc(t('gFoot'))}</p>
  </section>`;
}
/* Side panel: slides out from the menu button, blocks drop in one after another */
function viewDrawer(){
  /* Apple-style menu: the two everyday actions as big cards, everything else as a grouped list */
  const hero=allowed('sale')?[
    {cls:'owe',act:'startCredit',icon:'goods',label:t('newSale'),tip:t('tipCredit')},
    {cls:'in',act:'startPay',icon:'cashIn',label:t('payment'),tip:t('tipPay')}]:[];
  const groups=[
    [ ...(allowed('sales')?[{cls:'c-sales',act:'go',data:'data-v="sales"',icon:'chart',label:t('salesT'),tip:t('salesSub')}]:[]),
      ...(allowed('out')?[{cls:'c-out',act:'startOut',icon:'wallOut',label:t('moneyOut'),tip:t('tipOut')}]:[]),
      {cls:'c-rem',act:'openRemind',icon:'remind',label:t('remind'),tip:t('tipRemind'),badge:L.due.length||''},
      ...(allowed('sale')?[{cls:'c-say',act:'goSay',icon:'mic',label:t('vT'),tip:t('vSub')}]:[]),
      {cls:'c-brief',act:'goBrief',icon:'spark',label:t('readyT'),tip:t('readySub'),badge:(typeof briefData==='function'&&S.meta.onboarded&&L)?(briefData().n||''):''},
      {cls:'c-cust',act:'go',data:'data-v="customers"',icon:'contacts',label:t('customersT'),tip:t('customersSub')},
      ...(allowed('bcast')?[{cls:'c-bcast',act:'goBcast',icon:'bcast',label:t('bcastT'),tip:t('bcastSub')}]:[]) ],
    [ ...(proOn()?[{cls:'c-ws',act:'go',data:'data-v="hub"',icon:'doc',label:t('workspace'),tip:t('workspaceSub')}]:[]),
      {cls:'c-guide',act:'go',data:'data-v="guide"',icon:'map',label:t('guide'),tip:t('tipGuide')},
      {cls:'c-set',act:'tab',data:'data-v="shop"',icon:'gear',label:t('myShop'),tip:t('tipShop')} ],
  ].filter(g=>g.length);
  let k=0;
  const row=b=>`<button class="drow" style="--k:${k++}" data-act="${b.act}" ${b.data||''} data-tip="${esc(b.tip)}"><span class="dic ${b.cls}">${sfIcon(b.icon)}</span><span class="dl">${esc(b.label)}</span>${b.badge?`<i class="dbadge">${b.badge}</i>`:''}${svg('chev','dchev')}</button>`;
  return `<div class="dscrim" data-act="drawerClose" aria-hidden="true"></div>
  <aside class="drawer v2" aria-label="${esc(t('menu'))}">
    <div class="dhead"><button class="dclose2" data-act="drawerClose" aria-label="${esc(t('closeMenu'))}" data-tip="${esc(t('closeMenu'))}">${svg('x')}</button></div>
    ${hero.length?`<div class="dhero">${hero.map(b=>`<button class="dcard ${b.cls}" style="--k:${k++}" data-act="${b.act}" data-tip="${esc(b.tip)}"><span class="dcic">${sfIcon(b.icon)}</span><span>${esc(b.label)}</span></button>`).join('')}</div>`:''}
    ${groups.map(g=>`<div class="dgroup">${g.map(row).join('')}</div>`).join('')}
  </aside>`;
}
function matches(p, q){
  if(!q) return true; q=q.toLowerCase(); const qd=digits(q);
  if([p.name,p.biz,p.desc].some(s=>s&&s.toLowerCase().includes(q))) return true;
  if(qd.length>=3 && p.phones.some(ph=>digits(ph.number).includes(qd))) return true;
  return p.debts.some(d=>!d.rev && d.desc && d.desc.toLowerCase().includes(q));
}
function dueText(p){
  const td=today(); const ds=p.debts.filter(d=>!d.rev&&d.bal>0&&d.due).map(d=>d.due).sort();
  if(!ds.length) return ''; return fmtDate(ds[0]);
}
/* The one person who most needs attention now: the most late person due a reminder today, otherwise the newest debt */
function spotlight(){
  if(L.due.length){ const p=[...L.due].sort((a,b)=>owingInfo(b).days-owingInfo(a).days || b.balance-a.balance)[0]; return {id:p.id, why:'due', urgent:p.late}; }
  if(!L.owing.length) return null;
  const p=[...L.owing].sort((a,b)=>b.lastAct-a.lastAct)[0]; return {id:p.id, why:'new', urgent:false};
}
function lastDebt(p){ return p.debts.filter(d=>!d.rev&&d.bal>0).sort((a,b)=>b.at-a.at)[0]; }
function homeRows(){
  const td=today(), yd=addDays(td,-1);
  let rows=L.owing.filter(p=>matches(p,S.q)).map(p=>({p, d:lastDebt(p)})).sort((a,b)=>(b.d?b.d.at:0)-(a.d?a.d.at:0));
  if(!rows.length) return `<li class="h4empty">${esc(t('noMatch'))}</li>`;
  if(!S.q) rows=rows.slice(0,6);
  return rows.map(({p,d},i)=>{
    const n=p.debts.filter(x=>!x.rev&&x.bal>0).length;
    const what = d ? (d.desc||t('newSale'))+(n>1?` · ${t('moreItems',n-1)}`:'') : personSub(p);
    const when = !d ? '' : d.day===td ? t('today_')+' · '+fmtTime(d.at) : d.day===yd ? t('yesterday')+' · '+fmtTime(d.at) : shortDay(d.day)+' · '+fmtTime(d.at);
    const lateD = p.late ? remFacts(p).lateDays : 0;
    return `<li style="--i:${Math.min(i,8)}"><button class="h4row" data-act="custOpen" data-pid="${p.id}">
      <span class="tav">${avatar(p)}</span>
      <span class="h4t"><b>${esc(personLabel(p))}</b><small>${esc(what)}</small></span>
      <span class="h4r"><b class="num">${esc(S.meta.hideBal?'••••':fmt(p.balance))}</b><small class="${p.late?'lt':''}">${esc(p.late?(lateD?t('daysLate',lateD):t('late')):when.replace(/ · .*/,''))}</small></span></button></li>`;
  }).join('');
}
function viewWaiting(){
  if(!L.waiting.length) return '';
  return `<section class="strip" aria-live="polite"><span class="tlnode bank">${svg('bank')}</span><h2>${esc(t('alertQ'))}</h2>
  ${L.waiting.map(y=>{ const p=L.P[y.personId]; return `<div class="wrow">
    <div class="who"><b>${esc(personLabel(p))} · ${esc(y.forDebt?payKindLbl(y)+' · ':'')}${esc(y.method==='Transfer'?t('transfer'):t('other'))}</b><span class="num">${esc(fmt(y.amount))}</span></div>
    <div class="acts"><button class="btn in sm" data-act="arrived" data-id="${y.id}">${svg('check')}${esc(t('itArrived'))}</button>
    <button class="btn grey sm" data-act="notcome" data-id="${y.id}">${svg('x')}${esc(t('itDidNot'))}</button></div></div>`; }).join('')}
  </section>`;
}

/* ---------- Undo bar ---------- */
/* Big floating Back button in the thumb zone on every page that is not Home or a step-by-step flow */
/* ---------- Apple-style navigation ----------
   Tab bar at the bottom (Home always one tap away), navigation bar at the top with "‹ Back" on the left,
   large titles on tab pages, edge swipe to go back. */
const TAB_OF = {say:'home', reply:'home', brief:'home', alertr:'home', legal:'shop', customers:'home', cust:'home', bcast:'home', guide:'home', home:'home', person:'home', remind:'home', owing:'owing', inbox:'inbox', money:'money', shop:'shop', hub:'home', catalogue:'home', item:'home', quotes:'home', quoteNew:'home', quote:'home', sales:'home', stock:'home', plans:'shop', account:'shop', team:'home', staff:'home', studio:'shop'};
function viewTabBar(){
  if(!S.meta.onboarded || !(S.view.v in TAB_OF)) return '';
  const cur=TAB_OF[S.view.v]; const n=notes().items.length;
  const tab=(k,icon,label,badge)=>`<button class="tab ${cur===k?'on':''}" data-act="tab" data-v="${k}" aria-current="${cur===k?'page':'false'}">${svg(icon)}<span>${esc(label)}</span>${badge?`<i class="nbadge">${badge>9?'9+':badge}</i>`:''}</button>`;
  return `<nav class="tabbar" aria-label="${esc(t('ariaActions'))}">${tab('home','home',t('home'))}${tab('owing','ledger',t('toRecover'),L.owing.length)}${tab('inbox','bell',t('notes'),n)}${allowed('money')?tab('money','chart',t('myMoney')):''}${tab('shop','gear',t('myShop'))}</nav>`;
}
/* Navigation bar: back (chevron + where it goes), centred title, right-hand buttons */
function navBar({back, backLabel, title, sub, right, large, hide}){
  return `<nav class="navbar ${large?'lnav':''} ${hide?'reveal':''}">
    <div class="nb-l">${back?`<button class="nb-back" data-act="${back}">${svg('chevL')}<span>${esc(backLabel||t('back'))}</span></button>`:''}</div>
    <div class="nb-title">${title?`<b>${esc(title)}</b>`:''}${sub?`<small>${esc(sub)}</small>`:''}</div>
    <div class="nb-r">${right||''}</div></nav>`;
}
function homeBtn(){ return `<button class="nb-icon" data-act="goHome" aria-label="${esc(t('home'))}" data-tip="${esc(t('home'))}">${svg('home')}</button>`; }
function largeTitle(title, sayHtml){ return `<div class="ltitle"><h1>${esc(title)}</h1>${sayHtml||''}</div>`; }
function viewUndo(){
  const u=S.undo; if(!u) return '';
  if(S.view.v==='flow'||S.view.v==='compose') return '';
  if(S.modal && S.modal.kind==='docs') return '';
  return undoBar(u);
}
/* The Cancel bar also lives inside the receipt sheet, so saving never hides it */
function undoBar(u, inSheet){
  return `<div class="undo ${inSheet?'insheet':''}" role="status"><span class="bar"></span><p>${svg('check')}${esc(u.label)}</p><button data-act="undo">${esc(t('cancel'))}</button></div>`;
}

/* ---------- Person page: same rail, timeline beside it ---------- */
function viewPerson(){
  const p=L.P[S.view.id];
  const top = railTop(avatar(p,true), p.balance, 'none', p.late?`<span class="lt">${esc(t('late'))}</span>`:'');
  const blocks=[
    {cls:'owe',act:'startCredit',data:`data-pid="${p.id}"`,icon:'goods',label:t('newSale'),tip:t('tipCredit')},
    {cls:'in',act:'startPay',data:`data-pid="${p.id}"`,icon:'cashIn',label:t('payment'),tip:t('tipPay')},
    {cls:'rem',act:'composeFor',data:`data-pid="${p.id}"`,icon:'remind',label:t('remind'),tip:t('tipRemind')},
    {cls:'b2',act:'changeNumber',data:`data-id="${p.id}"`,icon:'phone',label:p.phone?t('changeNumber'):t('addNumber'),tip:t('tipNumber')},
  ];
  return `<div class="shell">${rail(top,blocks)}
  <main class="main">
    ${navBar({back:'goBack', backLabel:t('home'), title:personLabel(p), hide:true, right:sayBtn(`${personLabel(p)}. ${t('stillOwing')} ${sayAmount(p.balance)}.`,'','say nb-say','person')})}
    <header class="hdr nohdrtop">${backdrop(p.photoId&&S.media.get(p.photoId))}

      <h1>${esc(p.name||p.biz||p.phone||'—')}</h1>
      <p class="sub">${esc([p.name?p.biz:'', p.phone, p.desc].filter(Boolean).join(' · ')||t('noPhone'))}</p>
      <div class="lr">${svg('remind')}${p.lastRem?`${esc(t('lastReminded'))}: ${esc(fmtDate(p.lastRem.day))}`:esc(t('neverReminded'))}</div>
    </header>
    ${timeline(p)}
  </main></div>`;
}
function timeline(p){
  const ev=[];
  for(const d of p.debts){
    ev.push({at:d.at, day:d.day, html:`<li class="ev debt ${d.rev?'is-rev':''}"><span class="node">${svg('goods')}</span><div class="evb">
      <div class="evt"><b>${esc(d.desc||t('newSale'))}</b><span class="num">${esc(fmt(d.amount))}</span></div>
      <div class="evs">${esc(d.ref)} · ${esc(t('payBy'))}: ${esc(d.due?fmtDate(d.due):t('noDateShort'))}${!d.rev&&d.paidAmt?` · ${esc(t('stillOwing'))} ${esc(fmt(d.bal))}`:''}${!d.rev&&d.bal===0?` · ${svg('check','')}`:''}</div>
      ${d.photoId&&S.media.get(d.photoId)?`<img class="thumb" style="max-height:140px" src="${S.media.get(d.photoId)}" alt="">`:''}
      ${d.rev?'':`<div class="eva">${d.bal>0?`<button class="mini" data-act="promiseFor" data-pid="${d.personId}" data-debt="${d.id}">${svg('calendar')}${esc(t('changePayDay'))}</button>`:''}<button class="mini" data-act="shareDoc" data-id="${d.id}">${svg('share')}${esc(t('shareInvoice'))}</button><button class="mini" data-act="cancelRec" data-id="${d.id}">${svg('undo')}${esc(t('cancelThis'))}</button></div>`}
    </div></li>`});
  }
  for(const y of p.pays){
    const st=y.rev?'':y.state; const cls=y.rev?'is-rev':(st==='Waiting'?'wait':(st==='Rejected'?'grey':''));
    const m={Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')}[y.method]||y.method;
    ev.push({at:y.at, day:y.day, html:`<li class="ev pay ${cls}"><span class="node">${svg(y.method==='Cash'?'cash':y.method==='Transfer'?'transfer':'cashIn')}</span><div class="evb">
      <div class="evt"><b>${esc(y.forDebt?payKindLbl(y):t('payment'))} · ${esc(m)}</b><span class="num">${esc(fmt(y.amount))}</span></div>
      <div class="evs">${y.rc&&st==='Confirmed'?esc(y.rc)+' · ':''}${st==='Waiting'?`<span class="tag-wait">${esc(t('waiting'))}</span> `:''}${st==='Rejected'?`<span class="tag-wait">${esc(t('rejected'))}</span> `:''}${y.apps.length?y.apps.map(a=>esc(L.debts[a.debtId]?.ref||'')).join(', '):''}</div>
      ${y.proofId&&S.media.get(y.proofId)?`<img class="thumb" style="max-height:140px" src="${S.media.get(y.proofId)}" alt="">`:''}
      ${y.rev||st==='Rejected'?'':`<div class="eva">${st==='Confirmed'?`<button class="mini" data-act="shareDoc" data-id="${y.id}">${svg('share')}${esc(t('shareReceipt'))}</button>`:''}<button class="mini" data-act="cancelRec" data-id="${y.id}">${svg('undo')}${esc(t('cancelThis'))}</button></div>`}
    </div></li>`});
  }
  for(const pr of (p.promises||[])){
    ev.push({at:pr.at, day:pr.day, html:`<li class="ev rem"><span class="node">${svg('calendar')}</span><div class="evb">
      <div class="evt"><b>${esc(t('promised', pr.due?fmtDate(pr.due,true):t('noDate')))}</b></div>
      <div class="evs">${esc((pr.debtIds||[]).map(id=>L.debts[id]?.ref).filter(Boolean).join(', '))}</div></div></li>`});
  }
  for(const r of p.rems){
    ev.push({at:r.at, day:r.day, html:`<li class="ev rem"><span class="node">${svg(r.channel==='SMS'?'sms':'chat')}</span><div class="evb">
      <div class="evt"><b>${esc(t('reminderVia',r.channel))}</b><span class="num" style="color:var(--rem-ink)">${esc(fmt(r.total))}</span></div>
      <div class="evs">${esc(r.to||'')}</div></div></li>`});
  }
  const revOf=[...p.debts,...p.pays].filter(x=>x.rev);
  for(const x of revOf){
    const reason={wrongAmount:t('rWrongAmount'),wrongPerson:t('rWrongPerson'),mistake:t('rMistake'),undo:t('rUndo')}[x.rev.reason]||x.rev.reason;
    ev.push({at:x.rev.at, day:x.rev.day, html:`<li class="ev grey"><span class="node">${svg('undo')}</span><div class="evb">
      <div class="evt"><b>${esc(t('cancelledRec', x.ref || (t('payment')+' '+fmt(x.amount))))}</b></div><div class="evs">${esc(reason)}</div></div></li>`});
  }
  p.phones.forEach((ph,i)=>{
    const txt = i===0 ? t('numberAdded',ph.number) : t('numberChanged',p.phones[i-1].number,ph.number);
    ev.push({at:ph.at, day:ph.day, html:`<li class="ev grey"><span class="node">${svg('phone')}</span><div class="evb"><div class="evt"><b style="font-weight:600">${esc(txt)}</b></div></div></li>`});
  });
  ev.sort((a,b)=>b.at-a.at);
  let out='<ol class="tl">', last='';
  for(const e of ev){ if(e.day!==last){ out+=`<li class="day"><span>${esc(fmtDate(e.day))}</span></li>`; last=e.day; } out+=e.html; }
  return out+'</ol>';
}

/* ---------- My money (HOM-5, FIN-9) ---------- */
function viewMoney(){
  const td=today(); const per=S.period;
  const from = per==='today'?td : per==='week'?startOfWeek(td) : per==='month'?td.slice(0,8)+'01' : per==='year'?td.slice(0,5)+'01-01' : '';
  let given=0, recv=0, discs=0, vat=0, vatOwed=0;
  for(const d of Object.values(L.debts)) if(!d.rev && d.day>=from){ given+=d.amount; if(d.price){ discs+=d.price.disc||0; if(d.price.vat){ vat+=d.price.vat; vatOwed+=Math.round(d.price.vat*d.bal/d.amount/100)*100; } } }
  let cashIn=0, bankIn=0, cashOut=0, bankOut=0; const byCat={};
  for(const y of Object.values(L.pays)) if(!y.rev && y.state==='Confirmed' && y.day>=from){ recv+=y.amount; if(y.method==='Cash') cashIn+=y.amount; else bankIn+=y.amount; }
  for(const e of Object.values(L.exps||{})) if(!e.rev && e.day>=from && e.day<=td){ if(e.method==='Cash') cashOut+=e.amount; else bankOut+=e.amount; byCat[e.cat]=(byCat[e.cat]||0)+e.amount; }
  const mIn=cashIn+bankIn, mOut=cashOut+bankOut, hand=mIn-mOut;
  const owed=L.totals.owed;
  const pct = given ? Math.min(100, Math.round(recv/given*100)) : 0;
  const chip=(k,l)=>`<button class="chip ${per===k?'on':''}" data-act="period" data-p="${k}">${esc(t(l))}</button>`;
  return `<section class="page nodock">
    ${navBar({title:t('myMoney'), large:true, hide:true})}${largeTitle(t('myMoney'), sayBtn(`${t('moneyAtHandSay',sayAmount(mIn),sayAmount(mOut),sayAmount(hand))} ${t('creditGiven')} ${sayAmount(given)}. ${t('stillOwing')} ${sayAmount(owed)}.`,''))}
    <div class="pfilter"><label class="pbtn">${svg('calendar')}<span>${esc(t(({today:'today_p',week:'thisWeek',month:'thisMonth',year:'thisYear',all:'allTime'})[per]||'today_p'))}</span>${svg('chev','pchev')}
      <select data-sel="period" aria-label="${esc(t('periodL'))}">${[['today','today_p'],['week','thisWeek'],['month','thisMonth'],['year','thisYear'],['all','allTime']].map(([k,l])=>`<option value="${k}" ${per===k?'selected':''}>${esc(t(l))}</option>`).join('')}</select></label>
      <span class="prange">${esc(from?(from===td?fmtDate(td,true):`${fmtDate(from)} – ${fmtDate(td)}`):t('allTime'))}</span></div>
    <div class="hand">
      <div class="hrow2"><span>${esc(t('moneyIn'))}</span><b class="num in">${esc(fmt(mIn))}</b></div>
      <button class="hrow2 link" data-act="startOut"><span>${esc(t('moneyOut'))} <small>+</small></span><b class="num out">−${esc(fmt(mOut))}</b></button>
      <div class="htot"><span>${esc(t('moneyAtHand'))}</span><b class="num ${hand<0?'neg':''}">${esc(fmt(hand))}</b></div>
      <div class="hsplit"><span>${svg('cash')}${esc(t('cashL'))} <b class="num">${esc(fmt(cashIn-cashOut))}</b></span><span>${svg('bank')}${esc(t('bankL'))} <b class="num">${esc(fmt(bankIn-bankOut))}</b></span></div>
      ${byCat.cGoods?`<p class="restock">${svg('goods')}<span>${esc(t('restockNote',fmt(byCat.cGoods)))}</span></p>`:''}
    </div>
    ${mOut?`<div class="card spent"><h2>${esc(t('spentOn'))}</h2>${Object.entries(byCat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>{ const ic=(OUT_CATS.find(c=>c[0]===k)||[k,'other'])[1]; return `<div class="srow"><span class="oic c-${k}">${svg(ic)}</span><span class="sl">${esc(t(k))}<i style="width:${Math.max(3,Math.round(v/mOut*100))}%"></i></span><b class="num">${esc(fmt(v))}</b></div>`; }).join('')}</div>`:''}
    <p class="ghead">${esc(t('salesSect'))}</p>
    <div class="mgroup">
      <div class="mrow"><span>${esc(t('creditGiven'))}</span><b class="num">${esc(fmt(given))}</b></div>
      <div class="mrow"><span><i class="mdot2 in"></i>${esc(t('paid'))}</span><b class="num in">${esc(fmt(recv))}</b></div>
      <button class="mrow link" data-act="go" data-v="owing"><span><i class="mdot2 owe"></i>${esc(t('toRecover'))}</span><b class="num owe">${esc(fmt(owed))}</b>${svg('chev','dchev')}</button>
      <div class="mbar"><div class="bar3" role="img" aria-label="${pct}% ${esc(t('paid'))}"><i style="width:${pct}%"></i></div><small>${esc(t('paid'))} ${pct}%</small></div>
    </div>
    <p class="gfoot">${esc(per==='all'?t('equation'):t('owedTodayNote'))}</p>
    ${discs>0?`<div class="mcard"><span class="mic disc">${svg('goods')}</span><span class="ml">${esc(t('discountsGiven'))}</span><b class="num">${esc(fmt(discs))}</b></div>`:''}
    ${S.meta.vatOn||vat>0?vatCard(vat,vatOwed):''}
    ${allowed('sales')?`<div class="sgroup" style="margin-bottom:20px">${setRow({act:'go', data:'data-v="sales"', icon:'chart', sf:1, c:'#30B0C7', label:t('seeAllSales'), sub:t('salesSub')})}</div>`:''}
  </section>`;
}
/* VAT for the chosen period + filing date for last month's return */
function vatMonth(off){ const d=new Date(today()+'T12:00:00Z'); d.setUTCDate(1); d.setUTCMonth(d.getUTCMonth()+off); return d.toISOString().slice(0,7); }
function monthName(ym){ return new Date(ym+'-15T12:00:00Z').toLocaleDateString(dateLoc(),{month:'long',year:'numeric'}); }
function vatFor(ym){ let v=0; for(const d of Object.values(L.debts)) if(!d.rev && d.day.slice(0,7)===ym && d.price) v+=d.price.vat||0; return v; }
function fileBy(ym){ const d=new Date(ym+'-15T12:00:00Z'); d.setUTCMonth(d.getUTCMonth()+1); d.setUTCDate(21); return d.toISOString().slice(0,10); }
function vatCard(vat, vatOwed){
  const lm=vatMonth(-1), lv=vatFor(lm);
  return `<div class="card vatc"><h2>${svg('bank')} ${esc(t('vatCard'))}</h2>
    <div class="vrow"><span>${esc(t('vatOnSales'))}</span><b class="num">${esc(fmt(vat))}</b></div>
    <div class="vrow sub"><span>${esc(t('vatUnpaid'))}</span><span class="num">${esc(fmt(vatOwed))}</span></div>
    ${lv>0?`<p class="notice">${svg('calendar')}<span>${esc(t('noteVatFile',monthName(lm),fmt(lv),fmtDate(fileBy(lm),true)))}</span></p>`:''}
    <div class="dgrid"><button class="btn ghost" data-act="vatCsv" data-m="${vatMonth(0)}">${svg('download')}${esc(t('thisMonthS'))}</button><button class="btn ghost" data-act="vatCsv" data-m="${lm}">${svg('download')}${esc(t('lastMonthS'))}</button></div>
    <p class="hint" style="margin:10px 0 0">${esc(t('vatSummary'))} · ${esc(t('vatOnlySales'))} ${esc(t('notAdvice'))}</p></div>`;
}

/* ---------- Remind list (REM-1, FUP-3) ---------- */
function viewRemind(){
  const due=L.due, dueIds=new Set(due.map(p=>p.id));
  const rest=L.owing.filter(p=>!dueIds.has(p.id));
  const card=(p,isDue)=>`<div class="rcard"><div class="top2">${avatar(p)}<div class="nm"><b>${esc(personLabel(p))}</b><small>${esc(personSub(p))}</small>${p.late?`<br><span class="tag-late">${esc(t('late'))}</span>`:''}</div><span class="num">${esc(fmt(p.balance))}</span></div>
    ${p.phone?(isDue?`<div class="acts"><button class="btn rem" data-act="composeFor" data-pid="${p.id}">${svg('remind')}${esc(t('remindNow'))}</button><button class="btn ghost" data-act="fupLater" data-pid="${p.id}">${esc(t('later'))}</button><button class="btn ghost" data-act="fupSkip" data-pid="${p.id}">${esc(t('skipToday'))}</button></div>`
      :`<div class="acts" style="grid-template-columns:1fr"><button class="btn rem sm" data-act="composeFor" data-pid="${p.id}">${svg('remind')}${esc(t('remind'))}</button></div>`)
     :`<button class="nonum mini" style="margin-top:10px" data-act="changeNumber" data-id="${p.id}">${svg('phone')}${esc(t('addNumber'))}</button>`}
  </div>`;
  return `<section class="page nodock">
    ${navBar({back:'goBack', backLabel:t('home'), title:t('remind'), right:sayBtn(t('remindToday'),'remindToday','say nb-say')})}
    <div class="sect"><span>${esc(t('remindToday'))}</span></div>
    ${due.length?due.map(p=>card(p,true)).join(''):`<div class="card"><p style="color:var(--mute)">${esc(t('nobodyToday'))}</p></div>`}
    ${rest.length?`<div class="sect"><span>${esc(t('everyoneOwing'))}</span></div>${rest.map(p=>card(p,false)).join('')}`:''}
  </section>`;
}

/* ---------- Compose reminder (REM-2..5) ---------- */
/* Facts behind a reminder: what is open, what was paid, when it was due */
function remFacts(p){
  const td=today(); const open=p.debts.filter(d=>!d.rev&&d.bal>0).sort((a,b)=>a.day<b.day?-1:1);
  const dues=open.map(d=>d.due).filter(Boolean).sort(); const due=dues[0]||null;
  const lateDays = due && due<td ? Math.round((new Date(td+'T12:00:00Z')-new Date(due+'T12:00:00Z'))/864e5) : 0;
  return {open, due, lateDays, td};
}
function remTone(p){ return remFacts(p).lateDays>7 ? 'firm' : 'gentle'; }
function remDate(ds, lang){ const loc=({fr:'fr-FR'})[lang]||'en-GB'; try{ return new Date(ds+'T12:00:00').toLocaleDateString(loc,{day:'numeric',month:'long'}); }catch(e){ return ds; } }
function remBank(){ const m=S.meta; if(!m.acctNo) return ''; return `${[m.bankName,m.acctNo].filter(Boolean).join(' ')}${m.acctName?` (${m.acctName})`:''}`; }
function reminderText(p, lang, tone, short){
  const R=REM[lang]||REM.en, m=S.meta, f=remFacts(p); tone=tone||remTone(p); const firm=tone==='firm';
  const name=p.name||p.biz||p.desc||''; const shop=m.shopName||t('yourShop'); const who=String(m.signName||'').split(',')[0].trim();
  const D=x=>remDate(x,lang); const bank=remBank();
  if(short){
    // One SMS: plain characters only (₦ would turn it into a 70-character Unicode SMS), at most 160
    const plain=x=>['yo','ig'].includes(lang)?x.normalize('NFD').replace(/[\u0300-\u036f]/g,'').normalize('NFC'):x; // tone marks and dots would force a 70-character Unicode SMS
    const gsm=x=>plain(String(x)).replace(/₦/g,'N').replace(/[’‘]/g,"'").replace(/[“”]/g,'"').replace(/[—–]/g,'-').replace(/ {2,}/g,' ');
    const one=f.open.length===1?f.open[0]:null; const bankShort=m.acctNo?[m.bankName,m.acctNo].filter(Boolean).join(' '):'';
    const tries=[[one?(one.desc||''):'', one?D(one.day):'', bank],[one?(one.desc||''):'', one?D(one.day):'', bankShort],['','',bankShort],['','','']];
    for(const [ds,dt,bk] of tries){ const x=gsm(R.sms(name, shop, fmt(p.balance), ds, dt, bk)); if(x.length<=160) return x; }
    return gsm(R.sms(name, shop, fmt(p.balance), '', '', '')).slice(0,160);
  }
  const h=new Date().getHours(); const L=[];
  L.push(`${R.greet[h<12?0:h<17?1:2]}${name?' '+name:''},`);
  let body=R.me(who, shop)+' ';
  if(f.open.length===1){ const d=f.open[0]; body+= firm&&f.lateDays>0 ? R.oneLate(d.desc||'—', D(d.day), f.lateDays) : (firm?R.oneFirm:R.one)(d.desc||'—', D(d.day)); L.push(body.trim());
    if(d.paidAmt>0) L.push(R.thanksPaid(fmt(d.paidAmt)));
    L.push(`${R.bal}${lang==='fr'?' :':':'} ${fmt(d.bal)}`);
  } else { body+= firm&&f.lateDays>0 ? R.manyLate(f.lateDays) : firm?R.manyFirm:R.many; L.push(body.trim());
    L.push(f.open.map(d=>R.item(d.desc||'—', D(d.day), fmt(d.amount), d.paidAmt>0?fmt(d.paidAmt):'', fmt(d.bal))).join('\n'));
    L.push(`${R.total}${lang==='fr'?' :':':'} ${fmt(p.balance)}`);
  }
  const when = f.due ? (f.due===f.td ? R.today : f.due>f.td ? R.by(D(f.due)) : (firm ? '' : R.late(D(f.due), f.lateDays))) : (firm?'':R.none);
  L.push([when, firm?R.payFirm:'', bank?R.payBank(bank):R.payAny].filter(Boolean).join(' '));
  L.push(firm?R.ignoreFirm:R.ignore);
  L.push(`${R.thanks}\n${[shop, m.shopPhone?prettyPhone(m.shopPhone):''].filter(Boolean).join(' · ')}`);
  return L.join('\n\n');
}
function viewCompose(){
  const c=S.compose; const p=L.P[c.personId];
  return `<section class="flow">
    ${navBar({back:'fback', backLabel:t('back'), title:t('remind'), right:homeBtn()})}
    <div class="q"><div><h1>${esc(personLabel(p))}</h1><p class="sub">${esc(t('stillOwing'))}: <b style="color:var(--owe-ink)">${esc(fmt(p.balance))}</b></p></div>${sayBtn(t('msgSub'),'msgSub')}</div>
    <div class="fbody">
      <div class="dest"><div><small>${esc(t('sendTo'))}</small><span class="num">${esc(c.phone||'—')}</span></div><button class="btn ghost sm" data-act="changeNumber" data-id="${p.id}">${esc(t('change'))}</button></div>
      <div class="set" style="border:0;padding:4px 0"><span class="l">${esc(t('toneL'))}</span><div class="seg"><button class="${c.tone==='gentle'?'on':''}" data-act="remTone" data-v="gentle">${esc(t('toneGentle'))}</button><button class="${c.tone==='firm'?'on':''}" data-act="remTone" data-v="firm">${esc(t('toneFirm'))}</button></div></div>
      <label class="hint" style="display:block;margin:4px 2px 8px;font-weight:600" for="msg">${esc(t('message'))}</label>
      <textarea id="msg" class="field" data-in="msg">${esc(c.msg)}</textarea>
      <p class="hint">${esc(t('msgSub'))} ${esc(t('smsShort'))}</p>
      <div class="seg" style="margin-top:12px">${LANGS.map(([k,n])=>`<button class="${c.lang===k?'on':''}" data-act="remLang" data-l="${k}">${esc(n)}</button>`).join('')}</div>
    </div>
    <div class="cta row"><button class="btn rem grow" data-act="send" data-ch="WhatsApp" ${c.phone?'':'disabled'}>${svg('chat')}${esc(t('whatsapp'))}</button>
      <button class="btn rem grow" data-act="send" data-ch="SMS" ${c.phone?'':'disabled'}>${svg('sms')}${esc(t('sms'))}</button>${L.P[c.personId]&&emailOf(L.P[c.personId])?`<button class="btn rem grow" data-act="sendMail">${svg('mail')}${esc(t('emailL'))}</button>`:''}</div>
  </section>`;
}

/* ---------- My shop (HOM-6) ---------- */
function vatLimitTxt(){ return fmt(VAT_LIMIT).replace(/,000,000$/,' million').replace(/\.00$/,''); }
function taxCard(){
  const m=S.meta, s12=sales12(), r=Math.min(100,Math.round(s12/VAT_LIMIT*100));
  return `<div class="card taxc"><h2>${esc(t('tax'))}</h2>
    <div class="t12"><span>${esc(t('sales12'))}</span><b class="num">${esc(fmt(s12))}</b>
      <div class="bar2" role="img" aria-label="${r}%"><i style="width:${r}%;${r>=80?'background:var(--late)':''}"></i></div>
      <small>${esc(t('vatLimitNote',vatLimitTxt()))}</small></div>
    <button class="btn ghost block" data-act="vatCheck">${svg('check')}${esc(m.vatCheckedAt?t('vatCheckAgain'):t('vatCheck'))}</button>
    <div class="set"><span class="l">${esc(t('vatReg'))}</span><div class="seg"><button class="${m.vatOn?'on':''}" data-act="setVat" data-val="1">${esc(t('on'))}</button><button class="${m.vatOn?'':'on'}" data-act="setVat" data-val="0">${esc(t('off'))}</button></div></div>
    ${m.vatOn?`<div class="set"><label for="vtin">${esc(t('vatTin'))}</label><input id="vtin" class="inp" value="${esc(m.vatTin||'')}" data-meta="vatTin" maxlength="20" inputmode="numeric"></div>
      <div class="set"><label for="vrt">${esc(t('vatRate'))}</label><input id="vrt" class="inp" style="max-width:90px" value="${esc(m.vatRate||'7.5')}" data-meta="vatRate" maxlength="5" inputmode="decimal"></div>
      <div class="set col"><span class="l">${esc(t('vatPrices'))}</span><div class="seg"><button class="${m.vatIncl!==false?'on':''}" data-act="setVatIncl" data-val="1">${esc(t('vatInclOpt'))}</button><button class="${m.vatIncl===false?'on':''}" data-act="setVatIncl" data-val="0">${esc(t('vatAddOpt'))}</button></div></div>
      <p class="hint" style="margin:6px 0 0">${esc(t('vatOnlySales'))} ${esc(t('notAdvice'))}</p>`
     :`<p class="hint" style="margin:6px 0 0">${esc(t('vatNotOn'))}</p>`}
  </div>`;
}
function socialRows(){ const m=S.meta; if(Array.isArray(m.bizSocials)) return m.bizSocials; const s=socials(); return s.length?s:[{plat:'Instagram',handle:''}]; }
/* ---------- Settings: iOS-style grouped list; every topic opens its own page ---------- */
const SHOP_SECS = {
  biz:{icon:'shop', c:'#F0A23B', t:'bizProfile', biz:1},
  pay:{icon:'bank', c:'#34C759', t:'payDetails', biz:1},
  tax:{icon:'doc', c:'#5856D6', t:'tax', biz:1},
  brand:{icon:'pen', c:'#AF52DE', t:'brandFiles', biz:1},
  lang:{icon:'globe', c:'#007AFF', t:'langVoice'},
  display:{icon:'sun', c:'#5AC8FA', t:'display'},
  rem:{icon:'bell', c:'#FF3B30', t:'remind'},
  bak:{icon:'download', c:'#30B0C7', t:'backup'},
  pin:{icon:'lock', c:'#8E8E93', t:'pin'},
  about:{icon:'other', c:'#8E8E93', t:'about'},
};
function setRow(o){ /* {act, data, icon, c, label, value, badge, tip} */
  return `<button class="srow2" data-act="${o.act}" ${o.data||''}><span class="sic" style="background:${o.c}">${o.sf?sfIcon(o.icon):svg(o.icon)}</span><span class="sl2">${esc(o.label)}${o.sub?`<small>${esc(o.sub)}</small>`:''}</span>${o.value?`<span class="sv">${esc(o.value)}</span>`:''}${o.badge?`<i class="dbadge">${o.badge}</i>`:''}${svg('chev','dchev')}</button>`;
}
function secRow(k, value){ const s=SHOP_SECS[k]; return setRow({act:'shopSec', data:`data-v="${k}"`, icon:s.icon, c:s.c, label:t(s.t), value}); }
function shopSecBody(k){
  const m=S.meta;
  const seg=(act,cur,opts)=>`<div class="seg">${opts.map(([k,n])=>`<button class="${cur===k?'on':''}" data-act="${act}" data-val="${k}">${esc(n)}</button>`).join('')}</div>`;
  const hasDemo=[...S.recs.values()].some(r=>r.demo);
  switch(k){
    case 'biz': return `<div class="card biz"><p class="hint" style="margin:-4px 0 6px">${esc(t('bizProfileSub'))}</p>
      <div class="set"><label for="sn">${esc(t('shopName'))}</label><input id="sn" class="inp" value="${esc(m.shopName||'')}" data-meta="shopName" maxlength="60"></div>
      <div class="set"><label for="sp">${esc(t('shopPhone'))}</label><input id="sp" class="inp" type="tel" inputmode="tel" value="${esc(m.shopPhone||'')}" data-meta="shopPhone" maxlength="20"></div>
      <div class="set"><span class="l">${esc(t('onWa'))}</span><div class="seg"><button class="${m.phoneWa?'on':''}" data-act="setPhoneWa" data-val="1">${esc(t('yes'))}</button><button class="${m.phoneWa?'':'on'}" data-act="setPhoneWa" data-val="0">${esc(t('no'))}</button></div></div>
      <div class="set"><label for="se">${esc(t('bizEmail'))}</label><input id="se" class="inp" type="email" inputmode="email" value="${esc(m.bizEmail||'')}" data-meta="bizEmail" maxlength="80"></div>
      <div class="set"><label for="sa">${esc(t('bizAddress'))}</label><input id="sa" class="inp" value="${esc(m.bizAddress||'')}" data-meta="bizAddress" maxlength="90"></div>
      <div class="set col socs"><span class="l">${esc(t('socialAccts'))}</span>
        ${socialRows().map((x,i)=>`<div class="socrow"><select class="inp" aria-label="${esc(t('platform'))}" data-soc="${i}.plat">${PLATFORMS.map(pl=>`<option value="${pl}" ${x.plat===pl?'selected':''}>${esc(pl==='other'?t('other'):pl)}</option>`).join('')}</select>
          <input class="inp" maxlength="60" placeholder="${esc(t('handlePh'))}" aria-label="${esc(t('handlePh'))}" value="${esc(x.handle||'')}" data-soc="${i}.handle">
          <button class="ibx" data-act="socDel" data-i="${i}" aria-label="${esc(t('removeL'))}">${svg('x')}</button></div>`).join('')}
        ${socialRows().length<3?`<button class="btn ghost sm" data-act="socAdd">${svg('at')}${esc(t('addSocial'))}</button>`:''}</div>
      <div class="set"><label for="sw">${esc(t('bizWebsite'))}</label><input id="sw" class="inp" inputmode="url" value="${esc(m.bizWebsite||'')}" data-meta="bizWebsite" maxlength="60"></div>
      <div class="set"><label for="sr">${esc(t('bizReg'))}</label><input id="sr" class="inp" value="${esc(m.bizReg||'')}" data-meta="bizReg" maxlength="20"></div>
    </div>`;
    case 'pay': return `<p class="ghead">${esc(t('payToSub'))}</p><div class="card biz">
      <div class="set"><label for="sbk">${esc(t('bankName'))}</label><input id="sbk" class="inp" value="${esc(m.bankName||'')}" data-meta="bankName" maxlength="40"></div>
      <div class="set"><label for="sac">${esc(t('acctNo'))}</label><input id="sac" class="inp" inputmode="numeric" value="${esc(m.acctNo||'')}" data-meta="acctNo" maxlength="12"></div>
      <div class="set"><label for="san">${esc(t('acctName'))}</label><input id="san" class="inp" value="${esc(m.acctName||'')}" data-meta="acctName" maxlength="60"></div>
      <div class="set"><label for="srn">${esc(t('receiptNote'))}</label><input id="srn" class="inp" value="${esc(m.receiptNote||'')}" data-meta="receiptNote" maxlength="90" placeholder="${esc(t('receiptNotePh'))}"></div>
    </div>`;
    case 'tax': return taxCard().replace(/<h2>[\s\S]*?<\/h2>/,'');
    case 'brand': return `<div class="card bfcard"><p class="hint" style="margin:-4px 0 10px">${esc(t('brandFilesSub'))}</p>
      <div class="bfiles">${[['logo','bizLogo',t('logo')],['sign','bizSign',t('signature')],['stamp','bizStamp',t('stamp')]].map(([k,key,l])=>`<div class="bfile">
        <div class="bprev ${m[key]?'has':''}">${m[key]?`<img src="${m[key]}" alt="${esc(l)}">`:svg(k==='logo'?'shop':k==='sign'?'pen':'stampI')}</div>
        <b>${esc(l)}</b>
        <button class="btn ghost sm" data-act="brandUp" data-k="${k}">${svg('upload')}${esc(m[key]?t('change'):t('upload'))}</button>
        ${m[key]?`<button class="linkbtn" data-act="brandDel" data-k="${k}">${esc(t('removeImg'))}</button>`:''}</div>`).join('')}</div>
      <div class="set"><label for="ssn">${esc(t('signName'))}</label><input id="ssn" class="inp" value="${esc(m.signName||'')}" data-meta="signName" maxlength="50" placeholder="${esc(t('signNamePh'))}"></div>
      <div class="set"><span class="l">${esc(t('shopPic'))}</span><button class="btn ghost sm" data-act="shopPhoto">${m.shopPhoto?`<span class="av" style="width:32px;height:32px;border-radius:9px"><img src="${m.shopPhoto}" alt=""></span>`:svg('camera')}${esc(m.shopPhoto?t('changePhoto'):t('addPhoto'))}</button></div>
      <button class="btn block" style="margin-top:12px" data-act="previewDoc">${svg('doc')}${esc(t('previewDoc'))}</button>
    </div>`;
    case 'lang': return `<div class="card">
      <div class="set col"><span class="l">${esc(t('appLang'))}</span>${langRows('setLang',m.lang)}${['ha','yo','ig'].includes(m.lang)?`<small class="hint" style="margin:0">${esc(t('draftNote'))}</small>`:''}</div>
      <div class="set col"><span class="l">${esc(t('remLang'))}</span>${langRows('setRemLang',m.remLang)}</div>
      ${m.lang!=='en'?`<div class="set col"><button class="btn ghost block" data-act="resetLang">${svg('undo')}${esc(t('resetLang'))} · English</button><small class="hint" style="margin:0;text-align:center">${esc(t('resetSub'))}</small></div>`:''}
      <div class="set"><span class="l">${esc(t('voice'))}</span><div class="seg"><button class="${m.voice?'on':''}" data-act="setVoice" data-val="1">${svg('speaker')}${esc(t('on'))}</button><button class="${m.voice?'':'on'}" data-act="setVoice" data-val="0"><span class="round off" style="width:20px;height:20px;background:none;border:0;backdrop-filter:none">${svg('speaker')}</span>${esc(t('off'))}</button></div></div>
    </div>`;
    case 'display': return `<div class="card"><h2>${esc(t('easy'))}</h2>
      <div class="set col"><span class="l">${esc(t('textSize'))}</span><div class="seg"><button class="${m.textSize!=='large'?'on':''}" data-act="setSize" data-val="normal" style="font-size:15px">Aa ${esc(t('sizeNormal'))}</button><button class="${m.textSize==='large'?'on':''}" data-act="setSize" data-val="large" style="font-size:19px">Aa ${esc(t('sizeLarge'))}</button></div></div>
      <p class="hint" style="margin:4px 0 0">${esc(t('swipeHint'))}</p>
    </div><div class="card"><h2>${esc(t('theme'))}</h2>
      <div class="set col"><div class="seg">${[['system','auto','phone'],['light','light','sun'],['dark','dark','moon']].map(([k,l,ic])=>`<button class="${(m.theme||'system')===k?'on':''}" data-act="setTheme" data-val="${k}">${svg(ic)}${esc(t(l))}</button>`).join('')}</div></div>
    </div>`;
    case 'rem': return `<div class="card">
      <div class="set"><span class="l">${esc(t('notif'))}<small>${esc(notifState()==='on'?t('notifSub'):notifState()==='blocked'?t('notifBlocked'):notifState()==='na'?t('notifNA'):t('notifSub'))}</small></span>
        ${notifState()==='on'?`<span class="tag-wait" style="background:var(--in);color:var(--on-warm)">${esc(t('notifOnTxt'))}</span>`:notifState()==='ask'?`<button class="btn rem sm" data-act="notifOn">${svg('remind')}${esc(t('turnOn'))}</button>`:''}</div>
      <div class="set"><label class="l" for="dt">${esc(t('dailyTime'))}<small>${esc(t('dailySub'))}</small></label><input id="dt" class="inp" type="time" value="${esc(m.dailyTime)}" data-meta="dailyTime" style="max-width:130px"></div>
    </div>`;
    case 'bak': return `<div class="card"><p class="hint" style="margin:0 0 12px">${esc(t('backupSub'))}</p>
      ${m.lastBackup?`<p class="hint" style="margin:0 0 12px">${esc(t('lastBackup'))}: ${esc(fmtDate(m.lastBackup,true))}</p>`:''}
      <div class="stack"><button class="btn block" data-act="exportBackup">${svg('download')}${esc(t('saveBackup'))}</button>
      <button class="btn ghost block" data-act="importBackup">${svg('upload')}${esc(t('restore'))}</button></div>
    </div>`;
    case 'pin': return `<div class="card"><p class="hint" style="margin:0 0 12px">${esc(t('pinSub'))}</p>
      ${m.pinHash?`<button class="btn ghost block" data-act="removePin">${svg('lock')}${esc(t('removePin'))}</button>`:`<button class="btn ghost block" data-act="setPin">${svg('lock')}${esc(t('setPin'))}</button>`}
    </div>`;
    case 'about': return `<div class="aboutcard">${logoSvg(64)}<b>Paychase</b><small>${esc(t('tagline'))}</small><small>${esc(t('madeBy'))}</small></div><div class="card"><p class="hint" style="margin:0">${esc(t('aboutSub'))}</p>
      ${hasDemo?`<button class="btn ghost block" style="margin-top:12px" data-act="demoRemove">${esc(t('demoRemove'))}</button>`:''}
      ${DB.mem?`<p class="notice" style="margin-top:12px">${svg('warn')}${esc(t('storageOff'))}</p>`:''}
    </div>`;
  }
  return '';
}
function viewShop(){
  const m=S.meta, sec=S.view.sec, bizOk=allowed('bizEdit');
  if(sec && SHOP_SECS[sec] && (!SHOP_SECS[sec].biz || bizOk)){
    const s=SHOP_SECS[sec];
    return `<section class="page nodock ssec">
      ${navBar({back:'goBack', backLabel:t('myShop'), title:t(s.t), hide:true})}${largeTitle(t(s.t))}
      ${shopSecBody(sec)}
    </section>`;
  }
  const shopAv = m.shopPhoto ? `<span class="av lg"><img src="${m.shopPhoto}" alt=""></span>` : `<span class="av lg shopico">${svg('shop')}</span>`;
  const sub=[m.shopPhone, m.bizEmail, m.bizAddress].filter(Boolean)[0] || t('bizProfileSub');
  const dark=(m.theme||'system');
  const notif=notifState();
  return `<section class="page nodock sroot">
    ${navBar({title:t('myShop'), large:true, hide:true})}${largeTitle(t('myShop'))}
    <${bizOk?'button data-act="shopSec" data-v="biz"':'div'} class="sprof">${shopAv}<span class="sp-t"><b>${esc(m.shopName||'Paychase')}</b><small>${esc(sub)}</small></span>${bizOk?svg('chev','dchev'):''}</${bizOk?'button':'div'}>
    ${acctCard()}${allowed('plans')?planCard():''}
    ${bizOk?`<p class="ghead">${esc(t('bizSect'))}</p><div class="sgroup">${secRow('biz')}${secRow('pay', m.bankName||'')}${secRow('tax', m.vatOn?t('on'):'')}${secRow('brand')}</div>`:''}
    <p class="ghead">${esc(t('appSect'))}</p>
    <div class="sgroup">${secRow('lang', T[m.lang]?T[m.lang].langName:'')}${secRow('display', t(dark==='system'?'auto':dark))}${secRow('rem', notif==='on'?m.dailyTime:'')}
      ${m.voiceAdmin?setRow({act:'goStudio', icon:'speaker', c:'#FF9500', label:'Voice studio', sub:'Record natural voices for every language'}):''}</div>
    <p class="ghead">${esc(t('dataSect'))}</p>
    <div class="sgroup">${secRow('bak', m.lastBackup?fmtDate(m.lastBackup):'')}${secRow('pin', m.pinHash?t('on'):t('off'))}
      <div class="srow2 static"><span class="sic" style="background:#FFCC00;color:#1D222B">${svg('cash')}</span><span class="sl2">${esc(t('currency'))}</span><span class="sv">${esc(m.currency)} · ${esc(curLabel(m.currency))}</span></div></div>
    <p class="ghead">${esc(t('helpSect'))}</p>
    <div class="sgroup">${setRow({act:'tourStart', icon:'map', sf:1, c:'#FF9500', label:t('tourRow')})}${setRow({act:'go', data:'data-v="guide"', icon:'doc', sf:1, c:'#34C759', label:t('guide')})}${setRow({act:'legalOpen', data:'data-v=""', icon:'lock', c:'#5856D6', label:t('legalT')})}${secRow('about')}</div>
    <p class="sfoot">Paychase · ${esc(t('tagline'))}<br>${esc(t('madeBy'))}</p>
  </section>`;
}

/* ---------- Onboarding (ONB) ---------- */
function viewOnb(){
  const st=S.view.onb||'lang'; const m=S.meta;
  const brand=`<div class="brand">${backdrop()}${logoSvg(54)}<b class="wordmark">Paychase</b></div>`;
  if(st==='lang') return `<section class="onb">${brand}
    <div class="onbwhy"><b>${esc(t('tagline'))}</b><span>${esc(t('introB'))}</span>
      <ul>${[['goods','owe','i1t'],['cashIn','in','i2t'],['remind','rem','i3t']].map(([ic,c,k])=>`<li><span class="isic ${c}">${sfIcon(ic)}</span>${esc(t(k))}</li>`).join('')}</ul><small class="onbby">${esc(t('madeBy'))}</small></div>
    <div class="langs">${LANGS.map(([k])=>`<button class="lang ${m.lang===k?'on':''}" data-act="pickLang" data-l="${k}"><span>${esc(T[k].langName)}<small>${esc(T[k].langSub||T.en.langSub)}</small></span>${svg('speaker')}</button>`).join('')}</div>
    <div class="fbody"></div>
    ${legalLine()}
    <div class="cta"><button class="btn grow" data-act="onb" data-to="shop">${esc(t('next'))}</button></div></section>`;
  if(st==='shop') return `<section class="onb">${navBar({back:'onb" data-to="lang'})}${brand}
    <div class="q"><div><h1>${esc(t('shopQ'))}</h1><p class="sub">${esc(t('shopSub'))}</p></div>${sayBtn(t('shopQ'),'shopQ')}</div>
    <input class="field" data-meta-onb="shopName" value="${esc(m.shopName)}" placeholder="${esc(t('shopPh'))}" maxlength="60" data-autofocus>
    <div class="fbody"></div>
    <div class="cta"><button class="btn ghost" data-act="onb" data-to="photo" data-skip="1">${esc(t('skip'))}</button><button class="btn grow" data-act="onb" data-to="photo">${esc(t('next'))}</button></div></section>`;
  if(st==='photo') return `<section class="onb">${navBar({back:'onb" data-to="shop'})}${brand}
    <div class="q"><div><h1>${esc(t('shopPhotoQ'))}</h1></div>${sayBtn(t('shopPhotoQ'),'shopPhotoQ')}</div>
    ${m.shopPhoto?`<img class="thumb" src="${m.shopPhoto}" alt="">`:''}
    <button class="photo-btn" data-act="shopPhoto">${svg('camera')}${esc(m.shopPhoto?t('changePhoto'):t('addPhoto'))}</button>
    <div class="fbody"></div>
    <div class="cta"><button class="btn ghost" data-act="onb" data-to="currency">${esc(t('skip'))}</button><button class="btn grow" data-act="onb" data-to="currency">${esc(t('next'))}</button></div></section>`;
  return `<section class="onb">${navBar({back:'onb" data-to="photo'})}${brand}
    <div class="q"><div><h1>${esc(t('currencyQ'))}</h1><p class="sub">${esc(t('currencySub'))}</p></div>${sayBtn(t('currencyQ'),'currencyQ')}</div>
    <div class="tiles">${CURRENCIES.map(([c])=>`<button class="tile ${m.currency===c?'sel':''}" data-act="pickCur" data-c="${esc(c)}"><span class="tic" style="font-family:var(--f-d);font-size:17px;font-weight:600;background:var(--owe)">${esc(c)}</span><span>${esc(curLabel(c))}</span>${m.currency===c?svg('check'):''}</button>`).join('')}</div>
    <div class="fbody"></div>
    <div class="cta"><button class="btn grow" data-act="finishOnb">${esc(t('start'))}</button></div></section>`;
}

/* ---------- PIN lock ---------- */
function viewLock(){
  const n=(S.pinEntry||'').length;
  return `<section class="onb" style="text-align:center"><div class="brand" style="justify-content:center">${logoSvg(54)}<b class="wordmark">Paychase</b></div>
    <h1 style="font-family:var(--f-d);font-size:28px">${esc(t('enterPin'))}</h1>
    <div class="pinbox">${[0,1,2,3].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>
    ${keypad('pin')}
    <button class="linkbtn" data-act="forgotPin">${esc(t('forgotPin'))}</button></section>`;
}
function keypad(mode){
  const k=(v,l,cls='')=>`<button class="key ${cls}" data-act="key" data-mode="${mode}" data-k="${v}" aria-label="${esc(l||v)}">${l||v}</button>`;
  return `<div class="keys">${[1,2,3,4,5,6,7,8,9].map(n=>k(n)).join('')}${mode==='pin'?'<span></span>':k('000','000','fn')}${k(0)}${k('bs',svg('backspace'),'fn')}</div>`;
}

/* ---------- Modals ---------- */
function discLine(){
  const m=S.modal; if(!S.F) return ''; const v=parseFloat(String(m.v||'').replace(',','.'))||0; const gross=amtKobo();
  if(v<=0) return `${esc(fmt(gross))}`;
  const pb=priceBreak(gross,{mode:m.mode,v},false);
  if(pb.dk>=gross) return `<span style="color:var(--late)">${esc(t('discFree'))}</span>`;
  return `${esc(fmt(gross))} − ${esc(pctTxt(pb.pct))}% = <b>${esc(fmt(pb.net))}</b>`;
}
function viewModal(){
  const m=S.modal; if(!m) return '';
  let b='';
  switch(m.kind){
    case 'msg': b=`<h2>${esc(m.title)}</h2>${m.body?`<p>${esc(m.body)}</p>`:''}<div class="stack"><button class="btn block" data-act="closeModal">${esc(m.btn||t('done'))}</button></div>`; break;
    case 'overpay': b=`<h2>${esc(t('moreThanOwe'))}</h2><p>${esc(t('owesNow'))}: <b>${esc(fmt(m.bal))}</b></p><div class="stack"><button class="btn block" data-act="closeModal">${esc(t('changeAmount'))}</button></div>`; break;
    case 'didSend': { const p=L.P[m.personId]; b=`<h2>${esc(t('didSend'))}</h2><p>${esc(personLabel(p))} · ${esc(m.channel)}</p>
      <div class="stack"><button class="btn rem block" data-act="sentYes">${svg('check')}${esc(t('yes'))}</button><button class="btn ghost block" data-act="sentNo">${esc(t('no'))}</button></div>`; break; }
    case 'dueNow': {
      const td=today();
      const list=L.due.map(p=>{ const ds=p.debts.filter(d=>!d.rev&&d.bal>0&&d.due&&d.due<=td).map(d=>d.due).sort(); const first=ds[0]||td;
        const msg=reminderText(p,S.meta.remLang).split('\n').filter(Boolean).slice(0,2).join(' ');
        return `<div class="duecard"><div class="top2">${avatar(p)}<div class="nm"><b>${esc(personLabel(p))}</b><small>${first===td?esc(t('promisedToday')):esc(t('promisedLate',fmtDate(first)))}</small></div><span class="num">${esc(fmt(p.balance))}</span></div>
          <p class="msgprev">${svg('chat')}<span>${esc(msg)}…</span></p>
          ${p.phone?`<div class="acts"><button class="btn rem" data-act="dueSend" data-pid="${p.id}">${svg('remind')}${esc(t('reviewSend'))}</button><button class="btn ghost" data-act="fupLater" data-pid="${p.id}">${esc(t('later'))}</button><button class="btn ghost" data-act="fupSkip" data-pid="${p.id}" data-keep="1">${esc(t('skipToday'))}</button></div>`
            :`<button class="mini" style="margin-top:8px" data-act="changeNumber" data-id="${p.id}">${svg('phone')}${esc(t('addNumber'))}</button>`}</div>`; }).join('');
      b=`<h2>${svg('calendar')} ${esc(t('dueTitle'))}</h2><p>${esc(t('dueSub'))}</p>${list||`<p>${esc(t('nobodyToday'))}</p>`}<div class="stack"><button class="btn ghost block" data-act="closeModal">${esc(t('notNowAll'))}</button></div>`; break; }
    case 'promise': {
      const td=today(); const opts=[['tomorrow',t('tomorrow'),addDays(td,1)],['week',t('nextWeek'),addDays(td,7)],['month',t('endMonth'),endOfMonth(td)]];
      b=`<h2>${esc(m.ask?t('newPromiseQ'):t('changePayDay'))}</h2><p>${esc(t('newPromiseSub'))}</p>
        <div class="tiles" style="margin:0">${opts.map(([k,l,d])=>`<button class="tile" data-act="setPromise" data-k="${k}"><span class="tic rem">${svg('calendar')}</span><span>${esc(l)}<small>${esc(fmtDate(d,true))}</small></span></button>`).join('')}</div>
        ${dayPicker('setPromiseDate')}
        <div class="stack"><button class="btn ghost block" data-act="closeModal">${esc(m.ask?t('noNewDay'):t('close'))}</button></div>`; break; }
    case 'leave': b=`<h2>${esc(t('leaveQ'))}</h2><p>${esc(t('leaveSub'))}</p><div class="stack"><button class="btn block" data-act="closeModal">${esc(t('keepGoing'))}</button><button class="btn ghost block" data-act="leaveFlow">${svg('home')}${esc(t('leave'))}</button></div>`; break;
    case 'notifAsk': b=`<h2>${esc(t('notifAskTitle'))}</h2><p>${esc(t('notifAskBody'))}</p><div class="stack"><button class="btn rem block" data-act="notifOn">${svg('remind')}${esc(t('turnOn'))}</button><button class="btn ghost block" data-act="closeModal">${esc(t('notNow'))}</button></div>`; break;
    case 'later': b=`<h2>${esc(t('laterQ'))}</h2><div class="stack"><button class="btn ghost block" data-act="fupLaterSet" data-h="4">${svg('clock')}${esc(t('in4h'))}</button><button class="btn ghost block" data-act="fupLaterSet" data-h="tomorrow">${svg('calendar')}${esc(t('tomorrowAm'))}</button><button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`; break;
    case 'cancelRec': b=`<h2>${esc(t('whyCancel'))}</h2><p>${esc(m.label)}</p><div class="stack">
      ${[['wrongAmount','rWrongAmount'],['wrongPerson','rWrongPerson'],['mistake','rMistake']].map(([k,l])=>`<button class="btn ghost block" data-act="doCancel" data-r="${k}">${esc(t(l))}</button>`).join('')}
      <button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`; break;
    case 'number': b=`<h2>${esc(t('newNumberQ'))}</h2><input class="field tel" type="tel" inputmode="tel" id="numin" maxlength="20" data-autofocus value="">
      <div class="stack"><button class="btn block" data-act="saveNumber">${esc(t('save'))}</button><button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`; break;
    case 'backupAsk': b=`<h2>${esc(t('backupAsk'))}</h2><p>${esc(t('backupAskBody'))}</p><div class="stack"><button class="btn block" data-act="exportBackup">${svg('download')}${esc(t('saveBackup'))}</button><button class="btn ghost block" data-act="closeModal">${esc(t('notNow'))}</button></div>`; break;
    case 'restore': b=`<h2>${esc(t('restoreCheck'))}</h2><p><b>${m.sum.people}</b> ${esc(t('peopleL'))} · <b>${m.sum.debts}</b> ${esc(t('creditsL'))} · <b>${m.sum.pays}</b> ${esc(t('paymentsL'))} · <b>${m.sum.media}</b> ${esc(t('photosL'))}</p>
      <p>${esc(m.sum.shop||'')}</p><div class="stack"><button class="btn block" data-act="doRestore">${esc(t('replaceAll'))}</button><button class="btn ghost block" data-act="closeModal">${esc(t('close'))}</button></div>`; break;
    case 'pinSet': { const n=(m.entry||'').length; b=`<h2 style="text-align:center">${esc(m.first?t('confirmPin'):t('newPin'))}</h2><div class="pinbox">${[0,1,2,3].map(i=>`<i class="${i<n?'on':''}"></i>`).join('')}</div>${keypad('pinSet')}<button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button>`; break; }
    case 'forgot': b=`<h2>${esc(t('forgotPin'))}</h2><p>${esc(t('forgotSub'))}</p><input class="field tel" type="tel" id="fgin" data-autofocus><div class="stack"><button class="btn block" data-act="doForgot">${esc(t('next'))}</button><button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`; break;
    case 'vatcheck': {
      const L0=vatLimitTxt(), tile=(act,v,l,ic,cls)=>`<button class="tile" data-act="${act}" data-v="${v}"><span class="tic ${cls||'in'}">${svg(ic)}</span><span>${esc(l)}</span></button>`;
      if(m.step==='band') b=`<h2>${esc(t('vq1'))}</h2><p>${esc(t('vq1sub'))}</p><div class="tiles" style="margin:0">${tile('vatAns','b1',t('vb1'),'chart')}${tile('vatAns','b2',t('vb2'),'chart')}${tile('vatAns','b3',t('vb3'),'chart','owe')}${tile('vatAns','b4',t('vb4'),'other','grey')}</div>`;
      else if(m.step==='prof') b=`<h2>${esc(t('vq2'))}</h2><div class="tiles" style="margin:0">${tile('vatAns','yes',t('yes'),'check','owe')}${tile('vatAns','no',t('no'),'x')}</div>`;
      else if(m.step==='reg') b=`<h2>${esc(t('vq3'))}</h2><div class="tiles" style="margin:0">${tile('vatAns','yes',t('yes'),'check')}${tile('vatAns','no',t('no'),'x','grey')}</div>`;
      else { const R={exempt:['vrExempt','vrExemptSub','check','in'],close:['vrClose','vrCloseSub','clock','rem'],must:['vrMust','vrMustSub','warn','owe'],unsure:['vrUnsure','vrUnsureSub','other','grey'],reg:['vrReg','vrRegSub','check','in']}[m.res];
        const sub=t(R[1],L0); b=`<div class="vres"><span class="tic ${R[3]}">${svg(R[2])}</span><h2>${esc(t(R[0]))}</h2><p>${esc(sub)}</p><p class="hint">${esc(t('notAdvice'))}</p></div>
          <div class="stack">${m.res==='reg'?`<button class="btn block" data-act="vatTurnOn">${svg('check')}${esc(t('turnOnVat'))}</button>`:''}<button class="btn ${m.res==='reg'?'ghost':''} block" data-act="closeModal">${esc(t('done'))}</button></div>`; }
      if(m.step!=='res') b+=`<button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button>`;
      break; }
    case 'disc': {
      const pcts=['5','10','20','25','50'];
      b=`<h2>${esc(t('discountQ'))}</h2>
        <div class="seg" style="margin:4px 0 14px"><button class="${m.mode==='pct'?'on':''}" data-act="discMode" data-m="pct">${esc(t('pctTab'))}</button><button class="${m.mode==='amt'?'on':''}" data-act="discMode" data-m="amt">${esc(t('amtTab'))}</button></div>
        ${m.mode==='pct'?`<div class="chips dchips">${pcts.map(p=>`<button class="chip ${m.v===p?'on':''}" data-act="discPick" data-v="${p}">${p}%</button>`).join('')}</div>`:''}
        <label class="dinp"><span>${esc(m.mode==='pct'?t('otherPct'):t('amtTab'))}</span><input class="field" inputmode="decimal" maxlength="9" value="${esc(m.mode==='pct'&&pcts.includes(m.v)?'':m.v)}" placeholder="${m.mode==='pct'?'%':'₦'}" data-in="disc"></label>
        <p class="dline" id="dline">${discLine()}</p>
        ${m.warn?`<p class="notice warnbox">${svg('warn')}${esc(t('discBig'))}</p><div class="stack"><button class="btn owe block" data-act="discApply" data-ok="1">${esc(t('discYes'))}</button><button class="btn ghost block" data-act="closeModal">${esc(t('cancel'))}</button></div>`
          :`<div class="stack"><button class="btn block" data-act="discApply">${svg('check')}${esc(t('applyDisc'))}</button>${S.F&&S.F.disc?`<button class="btn ghost block" data-act="discRemove">${esc(t('removeDisc'))}</button>`:''}<button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`}`; break; }
    case 'docs': {
      const p=L.P[m.personId]; const full=m.docs.length===1&&m.docs[0].kind==='receipt';
      b=`<div class="dhd"><span class="dck">${svg('check')}</span><div><h2>${esc(m.ctx==='sale'?t('saleSaved'):t('saved'))}</h2><p class="dsum">${esc(p?personLabel(p):'')}${p&&p.balance>0?` · ${esc(t('stillOwing'))} ${esc(fmt(p.balance))}`:` · ${esc(t('paidFull'))}`}</p><p>${esc(t('docsSub'))}</p></div></div>
        <div class="docs">${m.docs.map((x,i)=>`<figure class="dcard"><figcaption><span class="dtag ${x.kind}">${esc(x.kind==='receipt'?t('docReceipt'):t('docInvoice'))}</span><b>${esc(x.title)}</b></figcaption>
          <img class="docprev" src="${x.url}" alt="${esc(x.title)}">
          <button class="btn wa block" data-act="docsShare" data-i="${i}">${svg('chat')}${esc(t('shareWa'))}</button>
          <div class="dgrid"><button class="btn ghost" data-act="docsPdf" data-i="${i}">${svg('doc')}${esc(t('savePdf'))}</button><button class="btn ghost" data-act="docsSave" data-i="${i}">${svg('download')}${esc(t('saveImg'))}</button></div></figure>`).join('')}</div>
        <button class="btn ghost block" data-act="closeModal">${esc(t('done'))}</button>${S.undo?undoBar(S.undo,true):''}`; break; }
    case 'doc': b=`<img class="docprev" src="${m.url}" alt="${esc(m.title)}"><div class="stack">
      <button class="btn block" data-act="docShare">${svg('share')}${esc(t('shareImg'))}</button>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:10px"><button class="btn ghost" data-act="docSave">${svg('download')}${esc(t('saveImg'))}</button><button class="btn ghost" data-act="docPdf">${svg('doc')}${esc(t('savePdf'))}</button></div>
      <button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`; break;
  }
  if(!b) b=proModal(m);
  return `<div class="scrim" data-act="scrim"><div class="sheet sh-${m.kind}" role="dialog" aria-modal="true">${b}</div></div>`;
}
