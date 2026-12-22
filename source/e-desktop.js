/* =====================================================================
   Part 16: Desktop (1100px and wider). Same records and money rules as the
   phone, laid out for sitting down to review and chase.
   • Home: figures across the top, what needs you, who owes you.
   • To recover: customer list on the left, the chosen customer on the right.
   The phone and tablet layouts are untouched.
   ===================================================================== */
const DESK_MQ=window.matchMedia?matchMedia('(min-width:1100px)'):null;
function isDesk(){ return !!(DESK_MQ && DESK_MQ.matches); }
const DESK_VIEWS=new Set(['home','owing','person']);
if(DESK_MQ){ try{ DESK_MQ.addEventListener('change',()=>{ if(L && S.meta && !S.locked && DESK_VIEWS.has(S.view.v)) render(); }); }catch(e){} }
function deskAmt(n){ return S.meta.hideBal?'••••••':fmt(n); }

/* ---------- Home ---------- */
function deskTask(o){ return `<div class="dk-task"><span class="dk-ic ${o.cls}">${sfIcon(o.icon)||''}</span>
  <span class="dk-tt"><b>${esc(o.title)}</b><small>${o.sub}</small></span><span class="dk-ta">${o.acts}</span></div>`; }
function deskTasks(){
  const td=today(), b=(label,act,data,main)=>`<button class="dk-b ${main===2?'main':main?'soft':''}" data-act="${act}" ${data||''}>${esc(label)}</button>`;
  const rows=notes().items.map(n=>{
    if(n.kind==='alert'){ const m=n.y.method==='Transfer'?t('transfer'):n.y.method==='Paystack'?t('waitingPaystack'):t('other');
      return deskTask({cls:'g',icon:'cashIn',title:t('noteAlert',personLabel(n.p)),sub:`${esc(m)} · <span class="num">${esc(deskAmt(n.y.amount))}</span> · ${esc(fmtDate(n.y.day))}`,
        acts:b(t('itArrived'),'arrived',`data-id="${n.y.id}"`,2)+b(t('itDidNot'),'notcome',`data-id="${n.y.id}"`)}); }
    if(n.kind==='due') return deskTask({cls:'b',icon:'remind',title:personLabel(n.p),sub:`${esc(n.first===td?t('promisedToday'):t('promisedLate',fmtDate(n.first)))} · <span class="num">${esc(deskAmt(n.p.balance))}</span>`,
        acts:n.p.phone?b(t('reviewSend'),'dueSend',`data-pid="${n.p.id}"`,1)+b(t('later'),'fupLater',`data-pid="${n.p.id}"`)+b(t('skipToday'),'fupSkip',`data-pid="${n.p.id}"`):b(t('addNumber'),'changeNumber',`data-id="${n.p.id}"`,1)});
    if(n.kind==='spend') return deskTask({cls:'r',icon:'wallOut',title:t('noteSpend'),sub:esc(t('noteSpendSub')),acts:b(t('moneyOut'),'startOut','',1)+b(t('noSpendToday'),'noSpend')});
    if(n.kind==='vat') return deskTask({cls:'o',icon:'doc',title:n.title,sub:esc(n.sub),acts:b(t('open_'),'tab',`data-v="${n.tab||'shop'}"`,1)});
    return deskTask({cls:'p',icon:'doc',title:t('noteBackup'),sub:esc(t('noteBackupSub',S.meta.lastBackup?fmtDate(S.meta.lastBackup,true):'')),acts:b(t('saveBackup'),'exportBackup','',1)});
  });
  const oq=Object.values(L.quotes||{}).filter(q=>q.status==='open').length;
  if(oq && can('quotes')) rows.push(deskTask({cls:'b',icon:'doc',title:t('openQuotes',oq),sub:'',acts:b(t('open_'),'wgo','data-v="quotes" data-f="quotes"',1)}));
  return rows;
}
function deskAging(){
  const g={late:0,soon:0,later:0,nodate:0}; for(const p of L.owing) g[owingInfo(p).group]+=p.balance;
  const lab={late:'fLate',soon:'fSoon',later:'fLater',nodate:'fNoDate'}; if(!L.owing.length) return '';
  return `<div class="dk-age"><div class="ostack2" aria-hidden="true">${Object.keys(g).map(k=>g[k]?`<i class="g-${k}" style="flex:${g[k]}"></i>`:'').join('')}</div>
    <div class="olegend">${Object.keys(g).map(k=>g[k]?`<span class="g-${k}"><i></i>${esc(t(lab[k]))} <b class="num">${esc(deskAmt(g[k]))}</b></span>`:'').join('')}</div></div>`;
}
/* The computer keeps its own notebook until the owner signs in: say so instead of looking empty */
function deskSignIn(){ if((acct()||{}).bid || recordCount()>0) return '';
  return `<div class="dk-sign"><span class="dk-ic o">${sfIcon('phone')}</span><span class="dk-tt"><b>${esc(t('dkSignT'))}</b><small>${esc(t('dkSignB'))}</small></span><button class="dk-b main" data-act="go" data-v="account">${esc(t('dkSignGo'))}</button></div>`; }
function deskHome(){
  const owing=L.owing, late=owing.filter(p=>p.late).length, d=homeToday(), mon=allowed('money');
  const cur=S.meta.currency||'₦', cfa=cur==='CFA', hide=!!S.meta.hideBal, nm=(S.meta.shopName||'').trim();
  const big=hide?'<span class="h4dots">••••••</span>':`${cfa?'':`<i>${esc(cur)}</i>`}<span id="totn">${esc(fmtParts(S.shownTotal==null?0:S.shownTotal).n)}</span>${cfa?' <i>CFA</i>':''}`;
  const kpi=(k,v,data)=>`<button class="dk-kpi" ${data}><small>${esc(t(k))}</small><b class="num">${esc(deskAmt(v))}</b></button>`;
  const tasks=deskTasks();
  const top=owing.map(p=>({p,i:owingInfo(p)})).sort((a,b)=>b.i.days-a.i.days||b.p.balance-a.p.balance).slice(0,8);
  const pays=Object.values(L.pays).filter(y=>!y.rev&&y.state==='Confirmed'&&L.P[y.personId]).sort((a,b)=>(b.stateAt||b.at)-(a.stateAt||a.at)).slice(0,6);
  return `<section class="dk dk-home">
    <header class="dk-top"><div><h1>${esc(greet())}${nm?`, ${esc(nm)}`:''}</h1><p><span id="hdate">${esc(dateLine())}</span> · <span id="hclock">${esc(nowHM())}</span></p></div>
      <div class="dk-acts" id="hqa">${allowed('out')?`<button class="dk-b lg" data-act="startOut">${esc(t('moneyOut'))}</button>`:''}${allowed('pay')&&owing.length?`<button class="dk-b lg" data-act="startPay">${esc(t('payment'))}</button>`:''}${allowed('sale')?`<button class="dk-b lg main" data-act="startCredit">${esc(t('newSale'))}</button>`:''}</div></header>
    ${deskSignIn()}
    <div class="dk-kpis ${mon?'':'one'}"><div class="dk-main"><button class="dk-hit" data-act="go" data-v="owing" aria-label="${esc(t('toRecover'))}"></button><small>${esc(t('moneyToRecover'))}</small><b class="num">${big}</b>
        <span>${owing.length?`${esc(t('hCust',owing.length))}${late?` · ${esc(t('lateN',late))}`:''}`:esc(t('hNone'))}</span>
        <button class="h4eye" data-act="hideBal" aria-label="${esc(hide?t('hShow'):t('hHide'))}">${hide?I4.eye:I4.eyeOff}</button></div>
      ${mon?kpi('collectedToday',d.inn,'data-act="tab" data-v="money"')+kpi('spentToday',d.out,'data-act="tab" data-v="money"')+kpi('salesToday',d.sales,'data-act="wgo" data-v="sales" data-f="sales"'):''}</div>
    <div class="dk-cols"><div>
      <section class="dk-card"><div class="dk-h"><h2>${esc(t('hNeeds'))}</h2>${tasks.length?`<span>${tasks.length}</span>`:''}</div>
        ${tasks.length?tasks.slice(0,8).join('')+(tasks.length>8?`<button class="dk-more" data-act="tab" data-v="inbox">${esc(t('seeAll'))}</button>`:''):`<p class="dk-none">${esc(t('upToDateSub'))}</p>`}</section>
      ${pays.length?`<section class="dk-card"><div class="dk-h"><h2>${esc(t('dkPays'))}</h2></div>${pays.map(y=>{ const p=L.P[y.personId]; const m={Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')}[y.method]||y.method;
        return `<button class="dk-li" data-act="${p.walkin?'noop':'deskPick'}" data-pid="${p.id}">${avatar(p)}<span class="dk-tt"><b>${esc(personLabel(p))}</b><small>${esc(m)}${y.rc?' · '+esc(y.rc):''}</small></span><span class="dk-r"><b class="num in">+${esc(deskAmt(y.amount))}</b><small>${esc(shortDay(y.stateAt?dayOf(y.stateAt):y.day))}</small></span></button>`; }).join('')}</section>`:''}
    </div><div>
      ${owing.length?`<section class="dk-card"><div class="dk-h"><h2>${esc(t('hWhoOwes'))}</h2><button class="dk-link" data-act="go" data-v="owing">${esc(t('seeAll'))}</button></div>${deskAging()}
        ${top.map(({p,i})=>`<button class="dk-li" data-act="deskPick" data-pid="${p.id}">${avatar(p)}<span class="dk-tt"><b>${esc(personLabel(p))}</b><small>${esc((lastDebt(p)||{}).desc||personSub(p))}</small></span><span class="dk-r"><b class="num">${esc(deskAmt(p.balance))}</b><small class="${i.late?'lt':''}">${esc(i.late?t('daysLate',i.days):i.firstDue?t('dueOn',fmtDate(i.firstDue)):t('noDate'))}</small></span></button>`).join('')}</section>`
      :`<div class="dk-intro">${introCard()}</div>`}
    </div></div></section>`;
}

/* ---------- To recover: list on the left, customer on the right ---------- */
function deskRow(p){
  const i=owingInfo(p), on=S.openCust===p.id; const ld=lastDebt(p)||p.debts.filter(d=>!d.rev).sort((a,b)=>b.at-a.at)[0];
  const st=p.balance===0?t('stPaid'):i.late?t('daysLate',i.days):i.firstDue?t('dueOn',fmtDate(i.firstDue)):t('noDate');
  return `<li id="cr-${p.id}"><button class="dk-row ${on?'on':''}" data-act="deskPick" data-pid="${p.id}" aria-current="${on}">${avatar(p)}<span class="dk-tt"><b>${esc(personLabel(p))}</b><small>${esc(ld?(ld.desc||t('newSale')):personSub(p))}</small></span><span class="dk-r"><b class="num">${esc(fmt(p.balance))}</b><small class="${i.late?'lt':''}">${esc(st)}</small></span></button></li>`;
}
const deskKey=()=>(S.owingFilter||'all')+'|'+(S.owingPer||'all');
function deskSel(list){
  if(S.deskFk!==deskKey()){ S.deskFk=deskKey(); S.deskKeep=null; }
  if(S.view.v==='person' && L.P[S.view.id]) return S.view.id;
  if(S.openCust && L.P[S.openCust] && (S.oq || S.deskKeep===S.openCust || list.some(p=>p.id===S.openCust))) return S.openCust;
  return list[0]?list[0].id:null;
}
function deskOwing(){
  let list=custList();
  if(S.view.v==='person' && !list.some(p=>p.id===S.view.id)){ S.oq=''; S.owingPer='all'; S.owingFilter=L.P[S.view.id].balance===0?'paid':'all'; S.deskFk=deskKey(); list=custList(); }
  S.openCust=deskSel(list);
  const p=S.openCust&&L.P[S.openCust];
  const f=S.owingFilter||'all', inf=L.owing.map(x=>owingInfo(x).group), cnt=g=>g==='all'?inf.length:inf.filter(x=>x===g).length;
  const paidN=Object.values(L.P).filter(x=>x.balance===0 && x.debts.some(d=>!d.rev)).length;
  const label={all:'fAll',late:'fLate',soon:'fSoon',later:'fLater',nodate:'fNoDate',paid:'fPaidUp'}, fp=fmtParts(L.owing.reduce((a,x)=>a+x.balance,0));
  return `<section class="dk dk-split">
    <div class="dk-list" id="dkl"><div class="dk-lh"><h1>${esc(t('toRecover'))}</h1><b class="num">${esc(fp.cur)}${esc(fp.n)}</b>
        <p>${esc(t('owingSum',inf.length,cnt('late')))}</p>
        <label class="osearch">${svg('search')}<span class="sr">${esc(t('cSearch'))}</span><input id="oq" type="search" autocomplete="off" placeholder="${esc(t('cSearch'))}" value="${esc(S.oq||'')}" data-in="oq"></label>
        <div class="pfilter ofbtns">
          ${filterBtn('owingFilterV', S.oq?'all':f, Object.keys(label).map(g=>{ const n=g==='paid'?paidN:cnt(g); return [g,`${t(label[g])} (${n})`,`${t(label[g])} · ${n}`]; }),'filter',t('filterL'))}
          ${filterBtn('owingPerV', S.owingPer||'all', PERIODS.map(([k,l])=>[k,t(l),k==='all'?t('allTime'):t(l)]),'calendar',t('periodSold'))}
          ${filterBtn('owingSortV', S.owingSort||'recent', [['recent','sRecent'],['big','sBig'],['late','sLate'],['old','sOld'],['az','sAZ']].map(([k,l])=>[k,t(l)]),'sort',t('sortL'))}</div></div>
      <ul id="olist">${custListHtml()}</ul></div>
    <div class="dk-detail" id="dkd" data-pid="${p?p.id:''}">${p?deskCust(p):`<p class="dk-none">${esc(L.owing.length?t('nobodyHere'):t('allPaidUp'))}</p>`}</div></section>`;
}
function deskCust(p){
  const i=owingInfo(p), sales=p.debts.filter(d=>!d.rev).sort((a,b)=>b.at-a.at), pays=p.pays.filter(y=>!y.rev&&y.state!=='Rejected');
  const bought=sales.reduce((a,d)=>a+d.amount,0), paid=pays.filter(y=>y.state==='Confirmed').reduce((a,y)=>a+y.amount,0);
  const mName=y=>({Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')}[y.method]||y.method);
  const lk=(act,data,label,cls='')=>`<button class="dk-link ${cls}" data-act="${act}" ${data}>${esc(label)}</button>`;
  const photo=id=>id&&S.media.get(id)?`<img class="dk-ph" src="${S.media.get(id)}" alt="">`:'';
  /* An item and the payments towards it share one reference and stay together */
  const pay=(n,y,amt,ref)=>`<div class="dk-pay ${y.state==='Waiting'?'wait':''}"><span class="dk-tt"><b>${ref?`<span class="cref2">${esc(ref)}</span> · `:''}${esc(t('cTxN',n))}</b><small>${esc(fmtDate(y.day))} · ${esc(fmtTime(y.at))} · ${esc(mName(y))}${y.rc&&y.state==='Confirmed'?' · '+esc(y.rc):''}${amt<y.amount?' · '+esc(t('cOfPay',fmt(y.amount))):''}${y.state==='Waiting'?' · '+esc(t('waiting')):''}</small>${photo(y.proofId)}</span>
      <span class="dk-la">${y.state==='Waiting'?lk('arrived',`data-id="${y.id}"`,t('itArrived'))+lk('notcome',`data-id="${y.id}"`,t('itDidNot'),'q'):lk('shareDoc',`data-id="${y.id}"`,t('shareReceipt'))}${lk('cancelRec',`data-id="${y.id}"`,t('cancelThis'),'q')}</span><b class="num ${y.state==='Confirmed'?'in':''}">+${esc(fmt(amt))}</b></div>`;
  const lim=S.custAll===p.id?sales.length:10;
  const item=d=>{ let n=0; const st=d.bal===0?t('stPaid'):d.paidAmt?`${fmt(d.bal)} ${t('cLeft')}`:t('stOwing');
    const tx=d.apps.map(a=>({a,y:L.pays[a.payId]})).filter(x=>x.y).sort((a,b)=>a.y.at-b.y.at).map(x=>pay(++n,x.y,x.a.amount,d.ref)).join('')+pays.filter(y=>y.state==='Waiting'&&y.forDebt===d.id).map(y=>pay(++n,y,y.amount,d.ref)).join('');
    const late=d.bal>0&&d.due&&d.due<today();
    return `<section class="dk-item"><div class="dk-ih"><div class="dk-tt"><b>${esc(d.desc||t('newSale'))}</b><small><span class="cref2">${esc(d.ref)}</span> · ${esc(fmtDate(d.day,true))} · ${esc(fmtTime(d.at))}${d.bal>0?` · <span class="${late?'lt':''}">${esc(t('payBy'))}: ${esc(d.due?fmtDate(d.due):t('noDateShort'))}</span>`:''}</small></div><span class="dk-r"><b class="num">${esc(fmt(d.amount))}</b><small class="${d.bal===0?'ok':'ow'}">${esc(st)}</small></span></div>
      ${d.items&&d.items.length?`<div class="dk-its">${d.items.map(x=>`<span>${x.qty>1?x.qty+' × ':''}${esc(x.desc)} <b class="num">${esc(fmt(x.price*x.qty))}</b></span>`).join('')}</div>`:''}${photo(d.photoId)}
      ${tx?tx:`<p class="dk-np">${esc(t('cNoPayYet'))}</p>`}
      <div class="dk-if">${lk('shareDoc',`data-id="${d.id}"`,t('shareInvoice'))}${d.bal>0?lk('promiseFor',`data-pid="${p.id}" data-debt="${d.id}"`,t('changePayDay')):''}${lk('cancelRec',`data-id="${d.id}"`,t('cancelThis'),'q')}</div></section>`; };
  const loose=[]; for(const y of pays){ const used=y.apps.reduce((a,x)=>a+x.amount,0); if(y.state==='Confirmed'&&y.amount-used>0) loose.push([y,y.amount-used]); if(y.state==='Waiting'&&!(y.forDebt&&L.debts[y.forDebt])) loose.push([y,y.amount]); }
  /* Everything that is not an item or a payment: reminders, promises, numbers, cancellations */
  const ev=[]; for(const r of p.rems) ev.push([r.at,r.day,t('reminderVia',r.channel),fmt(r.total)]);
  for(const r of (p.promises||[])) ev.push([r.at,r.day,t('promised',r.due?fmtDate(r.due,true):t('noDate')),'']);
  for(const y of p.pays) if(!y.rev&&y.state==='Rejected') ev.push([y.at,y.day,`${t('payment')} · ${t('rejected')}`,fmt(y.amount)]);
  for(const x of [...p.debts,...p.pays]) if(x.rev) ev.push([x.rev.at,x.rev.day,`${t('cancelledRec',x.ref||t('payment'))} · ${({wrongAmount:t('rWrongAmount'),wrongPerson:t('rWrongPerson'),mistake:t('rMistake'),undo:t('rUndo')})[x.rev.reason]||x.rev.reason}`,fmt(x.amount)]);
  p.phones.forEach((h,k)=>ev.push([h.at,h.day,k?t('numberChanged',p.phones[k-1].number,h.number):t('numberAdded',h.number),'']));
  ev.sort((a,b)=>b[0]-a[0]);
  const st=(k,v,c='')=>`<div><small>${esc(t(k))}</small><b class="num ${c}">${esc(v)}</b></div>`;
  return `<header class="dk-ch">${avatar(p,true)}<div class="dk-tt"><h1>${esc(personLabel(p))}</h1><p>${esc([p.name?p.biz:'',p.phone,p.desc].filter(Boolean).join(' · ')||t('noPhone'))}</p><p>${p.lastRem?`${esc(t('lastReminded'))}: ${esc(fmtDate(p.lastRem.day))}`:esc(t('neverReminded'))}</p></div>
      <div class="dk-acts">${allowed('sale')?`<button class="dk-b lg" data-act="startCredit" data-pid="${p.id}">${esc(t('newSale'))}</button>`:''}${allowed('pay')?`<button class="dk-b lg ${p.phone&&p.balance>0?'':'main'}" data-act="startPay" data-pid="${p.id}">${esc(t('payment'))}</button>`:''}${p.balance>0?(p.phone?`<button class="dk-b lg main" data-act="composeFor" data-pid="${p.id}">${esc(t('remind'))}</button>`:`<button class="dk-b lg main" data-act="changeNumber" data-id="${p.id}">${esc(t('addNumber'))}</button>`):''}</div></header>
    <div class="dk-stats">${st('cBalance',fmt(p.balance),p.balance?'ow':'')}${st('cBought',fmt(bought))}${st('paid',fmt(paid))}${st('payBy',i.firstDue?(i.late?t('daysLate',i.days):fmtDate(i.firstDue)):t('noDateShort'),i.late?'lt':'')}</div>
    <div class="dk-h2"><h2>${esc(t('dkItems'))}</h2><span>${p.walkin?'':lk('cust2',`data-id="${p.id}"`,t('dkCard'))}${p.phone&&!p.walkin?lk('changeNumber',`data-id="${p.id}"`,t('changeNumber')):''}</span></div>
    ${sales.slice(0,lim).map(item).join('')||`<p class="dk-none">${esc(t('cNoTx'))}</p>`}
    ${sales.length>lim?`<button class="dk-more" data-act="custAll" data-pid="${p.id}">${esc(t('cShowAllItems',sales.length))}</button>`:''}
    ${loose.length?`<section class="dk-item"><div class="dk-ih"><div class="dk-tt"><b>${esc(t('cExtraPaid'))}</b><small>${esc(t('cExtraSub'))}</small></div></div>${loose.map(([y,a],k)=>pay(k+1,y,a,'')).join('')}</section>`:''}
    ${ev.length?`<div class="dk-h2"><h2>${esc(t('dkHist'))}</h2></div><section class="dk-item dk-ev">${ev.map(e=>`<div><span>${esc(fmtDate(e[1]))}</span><span>${esc(e[2])}</span><b class="num">${esc(e[3])}</b></div>`).join('')}</section>`:''}`;
}
function deskGo(pid){ S.deskKeep=S.openCust=pid; S.custAll=null; if(S.view.v==='owing'){ render(); } else { S.oq=''; S.owingPer='all'; const p=L.P[pid]; S.owingFilter=p&&p.balance===0?'paid':'all'; S.deskFk=deskKey(); go({v:'owing'}); }
  document.getElementById('cr-'+pid)?.scrollIntoView({block:'nearest'}); }
Object.assign(A,{
  deskPick:(d)=>{ if(L.P[d.pid]) deskGo(d.pid); },
  cust2:(d)=>go({v:'cust',id:d.id}),
  onbSignIn:async()=>{ await saveMeta({onboarded:true, legalV:LEGAL.v, legalAt:Date.now()}); go({v:'account'}); },
});
/* Up / Down moves through the customers; "/" jumps to search */
document.addEventListener('keydown',e=>{
  if(!isDesk() || !L || S.locked || S.modal || S.tour || !['owing','person'].includes(S.view.v) || e.metaKey||e.ctrlKey||e.altKey) return;
  const inp=e.target.closest&&e.target.closest('input,textarea,select,[contenteditable]');
  if(e.key==='/' && !inp){ e.preventDefault(); const q=$('#oq'); if(q) q.focus(); return; }
  if((e.key!=='ArrowDown'&&e.key!=='ArrowUp') || (inp && inp.id!=='oq')) return;
  const xs=custList(); if(!xs.length) return; e.preventDefault();
  const i=xs.findIndex(p=>p.id===S.openCust), n=i<0?0:Math.max(0,Math.min(xs.length-1,i+(e.key==='ArrowDown'?1:-1)));
  if(inp) inp.blur(); deskGo(xs[n].id);
});
const DESK_T={
  en:{dkPays:'Latest payments',dkItems:'Items bought',dkHist:'Reminders and changes',dkCard:'Customer card',dkSignT:'Already using Paychase on your phone?',dkSignB:'Sign in to the same account here to see those records. This computer starts empty until you do.',dkSignGo:'Sign in',dkHave:'I already use Paychase — sign in'},
  pcm:{dkPays:'Latest payments',dkItems:'Wetin dem buy',dkHist:'Reminders and changes',dkCard:'Customer card',dkSignT:'You don dey use Paychase for your phone?',dkSignB:'Sign in with the same account here to see your records. This computer go empty until you sign in.',dkSignGo:'Sign in',dkHave:'I don dey use Paychase — sign in'},
  fr:{dkPays:'Derniers paiements',dkItems:'Articles achetés',dkHist:'Rappels et modifications',dkCard:'Fiche client',dkSignT:'Vous utilisez déjà Paychase sur votre téléphone ?',dkSignB:'Connectez-vous ici au même compte pour voir vos données. Cet ordinateur reste vide jusque-là.',dkSignGo:'Se connecter',dkHave:'J’utilise déjà Paychase — se connecter'},
  ha:{dkPays:'Biyan kuɗi na baya-bayan nan',dkItems:'Abubuwan da aka saya',dkHist:'Tunatarwa da canje-canje',dkSignT:'Kana amfani da Paychase a wayarka?',dkSignB:'Shiga da wannan asusun a nan don ganin bayananka.',dkSignGo:'Shiga'},
  yo:{dkPays:'Ìsanwó tuntun',dkItems:'Ohun tí wọ́n rà',dkHist:'Ìránnilétí àti àyípadà',dkSignT:'Ṣé o ti ń lo Paychase lórí fóònù rẹ?',dkSignB:'Wọlé pẹ̀lú àkáǹtì kan náà níbí láti rí àkọsílẹ̀ rẹ.',dkSignGo:'Wọlé'},
  ig:{dkPays:'Ịkwụ ụgwọ ọhụrụ',dkItems:'Ihe ha zụrụ',dkHist:'Ncheta na mgbanwe',dkSignT:'Ị na-eji Paychase na ekwentị gị?',dkSignB:'Banye n’otu akaụntụ ahụ ebe a ka ị hụ ndekọ gị.',dkSignGo:'Banye'},
};
for(const k in DESK_T) if(T[k]) Object.assign(T[k], DESK_T[k]);
