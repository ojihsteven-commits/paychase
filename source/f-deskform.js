/* =====================================================================
   Part 17: Desktop, second step.
   • New sale, Payment and Money out open as a window over the page, on one
     form. They fill the same S.F the phone fills and save through the same
     saveFlow / saveOut, so every money rule is shared.
   • Customers as a table with the customer card beside it.
   • Settings and Notifications laid out for a wide window.
   ===================================================================== */

/* ---------- The window ---------- */
function deskIsWin(){ return isDesk() && S.meta.onboarded && !S.locked && ((S.view.v==='flow'&&S.F) || (S.view.v==='compose'&&S.compose)); }
function deskUnder(){ const v=S.view.v==='compose'?S.compose.back:S.F.ret; const keep=S.view; let h='';
  S.view=(v&&v.v&&!['flow','compose'].includes(v.v))?v:{v:'home'}; try{ h=viewMain(); } finally { S.view=keep; } return h; }
function deskWindow(){
  const comp=S.view.v==='compose';
  return `${deskUnder()}<div class="dk-scrim ${document.querySelector('.dk-scrim')?'':'in'}" data-act="dkScrim"><div class="dk-win ${comp||S.F.kind==='out'?'slim':''}" role="dialog" aria-modal="true" aria-label="${esc(comp?t('remind'):dfTitle())}">
    ${comp?`<button class="dk-x" data-act="dkClose" aria-label="${esc(t('close'))}">${svg('x')}</button><div class="dk-pane" id="dkw">${viewCompose()}</div>`:deskForm()}</div></div>`;
}
function deskClose(force){
  if(S.view.v==='compose'){ A.fback(); return; }
  const F=S.F; if(!F) return;
  if(!force && dfDirty(F)){ S.modal={kind:'leave'}; render(); return; }
  S.modal=null; S.F=null; S.view=F.ret; render();
}
function dfDirty(F){ return !!(F.amt&&F.amt!=='0' || F.dep || F.walkIn || F.np.phone || F.np.name || F.np.biz || F.photo || (F.items||[]).some(x=>x.desc.trim()||x.price) || F.cat || F.method); }

/* ---------- Form state ---------- */
function dfTitle(){ return t({credit:'newSale',pay:'payment',out:'moneyOut'}[S.F.kind]); }
function dfItemsKobo(){ return cleanItems().reduce((s,x)=>s+x.qty*x.price,0); }
/* Bring the form's fields into the shape the phone's steps leave behind */
function dfSync(){
  const F=S.F; if(!F || F.kind!=='credit') return;
  const it=cleanItems(); F.amt=it.length?String(Math.round(dfItemsKobo()/100)):'';
  F.desc=it.map(x=>x.qty>1?`${x.qty} × ${x.desc}`:x.desc).join(', ').slice(0,120);
  if(F.walkIn && F.payMode!=='all') F.payMode='all';
  if(F.payMode==='all'){ F.dep=F.amt?String(Math.round(saleTotal()/100)):''; F.due=null; }
  if(F.payMode==='none'){ F.dep=''; F.method=null; F.alert=null; F.proof=null; }
}
/* What is still missing, in the owner's words. '' = ready to save */
function dfMissing(){
  const F=S.F; const pay=()=>!F.method?t('dfNeedHow'):(F.method!=='Cash'&&F.method!=='Paystack'&&!F.alert)?t('dfNeedAlert'):'';
  if(F.kind==='out') return amtKobo()<=0?t('dfNeedAmt'):!F.cat?t('dfNeedCat'):!F.method?t('dfNeedHow'):'';
  if(F.kind==='pay'){ const p=L.P[F.personId]; if(!p) return t('dfNeedWho'); if(amtKobo()<=0) return t('dfNeedAmt'); if(amtKobo()>p.balance) return t('moreThanOwe'); return pay(); }
  if(!F.personId && !F.walkIn && !(F.isNew && (digits(F.np.phone)||F.np.name.trim()||F.np.biz.trim()))) return t('dfNeedWho');
  const half=(F.items||[]).some(x=>(!!x.desc.trim())!==((parseInt(x.price||'0',10)||0)>0));
  if(half) return t('dfNeedRow'); if(!cleanItems().length) return t('needItem');
  if(!F.payMode) return t('dfNeedMode');
  if(F.payMode==='part'){ if(depKobo()<=0) return t('dfNeedAmt'); if(depKobo()>=saleTotal()) return t('depTooBig'); }
  if(F.payMode!=='none'){ const m=pay(); if(m) return m; }
  if(F.payMode!=='all' && F.due===undefined) return t('dfNeedDue');
  if(F.dupes && F.dupes.length) return t('sameQ');
  return '';
}

/* ---------- The form ---------- */
function dfSeg(list, cur, act){ return `<div class="df-seg">${list.map(([k,l,off])=>`<button type="button" class="${cur===k?'on':''}" data-act="${act}" data-v="${k}" aria-pressed="${cur===k}" ${off?'disabled':''}>${esc(l)}</button>`).join('')}</div>`; }
function dfWho(){
  const F=S.F, credit=F.kind==='credit';
  if(F.personId || F.walkIn){ const p=flowPerson(); return `<div class="df-who">${F.walkIn?`<span class="dk-ic g">${sfIcon('cashIn')}</span>`:avatar(p)}<span class="dk-tt"><b>${esc(personLabel(p))}</b><small>${esc(F.walkIn?t('walkInSub'):[personSub(p),p.balance?`${t('stillOwing')} ${fmt(p.balance)}`:''].filter(Boolean).join(' · '))}</small></span><button class="dk-link" data-act="dfWhoClear">${esc(t('change'))}</button></div>`; }
  if(F.isNew) return `<div class="df-grid3"><label>${esc(t('nameL'))}<input class="df-in" maxlength="50" value="${esc(F.np.name)}" data-in="np.name" data-autofocus></label><label>${esc(t('phoneL'))}<input class="df-in" type="tel" maxlength="20" placeholder="080..." value="${esc(F.np.phone)}" data-in="np.phone"></label><label>${esc(t('bizL'))}<input class="df-in" maxlength="60" value="${esc(F.np.biz)}" data-in="np.biz"></label></div>
      ${F.dupes&&F.dupes.length?`<div class="df-dupe"><b>${esc(t('sameQ'))}</b>${F.dupes.map(id=>{ const p=L.P[id]; return `<button class="dk-row" data-act="dfDupe" data-id="${id}">${avatar(p)}<span class="dk-tt"><b>${esc(personLabel(p))}</b><small>${esc(personSub(p))}</small></span></button>`; }).join('')}<button class="dk-b" data-act="dfNotDupe">${esc(t('noNew'))}</button></div>`:''}
      <button class="dk-link" data-act="dfWhoClear">${esc(t('dfPickSaved'))}</button>`;
  return `<label class="osearch">${svg('search')}<span class="sr">${esc(t('custSearch'))}</span><input id="fq" type="search" autocomplete="off" placeholder="${esc(t('custSearch'))}" value="${esc(F.q)}" data-in="fq" data-autofocus></label>
    <div class="df-plist" id="flist">${whoCards()}</div>
    ${credit?`<div class="df-row"><button class="dk-b" data-act="dfNew">${esc(t('wNew'))}</button><button class="dk-b" data-act="dfWalk">${esc(t('walkIn'))}</button></div>`:''}`;
}
function dfPaid(){ /* how the money came */
  const F=S.F, ms=[['Cash',t('cash')],['Transfer',t('transfer')],['Other',t('other')]]; if(F.kind!=='out' && linked()&&can('links')) ms.push(['Paystack',t('paystackL')]);
  return `<h3>${esc(t(F.kind==='out'?'outHowQ':'howPaid'))}</h3>${dfSeg(F.kind==='out'?ms.slice(0,2):ms,F.method,'dfMethod')}
    ${F.kind!=='out'&&F.method&&F.method!=='Cash'&&F.method!=='Paystack'?`<h3>${esc(t('alertQ'))}</h3>${dfSeg([['yes',t('yesEntered')],['no',t('notYet')]],F.alert,'dfAlert')}<div class="df-row"><button class="dk-link" data-act="proofPhoto">${esc(F.proof?t('changePhoto'):t('addProof'))}</button>${F.proof?`<img class="df-ph" src="${F.proof}" alt="">`:''}</div>`:''}
    ${F.method==='Paystack'?`<p class="df-note">${esc(t('plinkSub'))}</p>`:''}`;
}
function dfAmtIn(k,v,auto){ return `<label class="df-amt"><span>${esc(S.meta.currency||'₦')}</span><input inputmode="numeric" autocomplete="off" data-in="${k}" value="${esc(v?Number(v).toLocaleString('en-US'):'')}" placeholder="0" ${auto?'data-autofocus':''} aria-label="${esc(t('howMuch'))}"></label>`; }
function deskForm(){
  const F=S.F, k=F.kind; let left='';
  if(k==='credit'){
    if(!F.items || !F.items.length) F.items=[{desc:F.desc||'',qty:'1',price:F.amt||''}];
    dfSync();
    const td=today(), due=[['today',t('today'),td],['week',t('nextWeek'),addDays(td,7)],['month',t('endMonth'),endOfMonth(td)],['none',t('noDate'),null]];
    const dueK=F.due===undefined?'':(due.find(x=>x[2]===F.due)||['date'])[0];
    left=`<section><h2>${esc(t('whoTook'))}</h2>${dfWho()}</section>
    <section><h2>${esc(t('whatQ'))}</h2>${catPicker('flowAddItem',F.items)}
      <table class="df-items"><thead><tr><th>${esc(t('itemDesc'))}</th><th>${esc(t('itemQty'))}</th><th>${esc(t('itemPrice'))}</th><th></th><th></th></tr></thead><tbody>${F.items.map((x,i)=>`<tr><td><input class="df-in" list="dfgoods" maxlength="60" aria-label="${esc(t('itemDesc'))}" value="${esc(x.desc)}" data-in="it.${i}.desc" ${F.personId||F.walkIn?(i===0&&!x.desc?'data-autofocus':''):''}></td><td><input class="df-in" type="number" min="1" aria-label="${esc(t('itemQty'))}" value="${esc(x.qty)}" data-in="it.${i}.qty"></td><td><input class="df-in" type="number" min="0" aria-label="${esc(t('itemPrice'))}" value="${esc(x.price)}" data-in="it.${i}.price"></td><td class="num" id="dfl${i}"></td><td><button class="ibx" data-act="itemDel" data-i="${i}" aria-label="${esc(t('removeL'))}">${svg('x')}</button></td></tr>`).join('')}</tbody></table>
      <datalist id="dfgoods">${goodsChips(F.personId).map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
      <div class="df-row"><button class="dk-link" data-act="dfAddRow">${esc(t('addRow'))}</button><button class="dk-link" data-act="goodsPhoto">${esc(F.photo?t('changePhoto'):t('addPhoto'))}</button>${F.photo?`<img class="df-ph" src="${F.photo}" alt="">`:''}</div></section>
    <section><h2>${esc(t('dfNowQ'))}</h2>${dfSeg([['all',t('payAll')],['part',t('payPart'),F.walkIn],['none',t('payNone'),F.walkIn]],F.payMode,'dfMode')}
      ${F.payMode==='part'?`<h3>${esc(t('depAmtQ'))}</h3>${dfAmtIn('dfdep',F.dep,!F.dep)}`:''}${F.payMode&&F.payMode!=='none'?dfPaid():''}</section>
    ${F.payMode&&F.payMode!=='all'?`<section><h2>${esc(t(F.payMode==='part'?'whenBalQ':'whenQ'))}</h2>${dfSeg(due.map(x=>[x[0],x[1]]),dueK,'dfDue')}<label class="df-date">${esc(t('pickDay'))}<input class="df-in" type="date" min="${td}" value="${esc(F.due||'')}" data-dfdate></label></section>`:''}`;
  } else if(k==='pay'){
    const p=L.P[F.personId];
    left=`<section><h2>${esc(t('whoPaid'))}</h2>${dfWho()}</section>${p?`<section><h2>${esc(t('howMuchPaid'))}</h2>${dfAmtIn('dfamt',F.amt,!F.amt)}<div class="df-row"><button class="dk-b" data-act="dfFull">${esc(t('fullPayment'))} · ${esc(fmt(p.balance))}</button></div></section><section>${dfPaid()}</section>`:''}`;
  } else {
    const td=today(), yd=addDays(td,-1);
    left=`<section><h2>${esc(t('outHowMuch'))}</h2>${dfAmtIn('dfamt',F.amt,!F.amt)}</section>
      <section><h2>${esc(t('outWhatQ'))}</h2><div class="df-cats">${OUT_CATS.map(([c,ic])=>`<button class="${F.cat===c?'on':''}" data-act="dfCat" data-v="${c}" aria-pressed="${F.cat===c}">${svg(ic)}<span>${esc(t(c))}</span></button>`).join('')}</div>${F.cat==='cOther'?`<input class="df-in" maxlength="60" placeholder="${esc(t('outNotePh'))}" value="${esc(F.note)}" data-in="onote">`:''}</section>
      <section>${dfPaid()}<div style="height:12px"></div>${dfSeg([[td,t('today_p')],[yd,t('yesterdayS')]],F.outDay,'dfDay')}</section>`;
  }
  return `<header class="dk-wh"><h1>${esc(dfTitle())}</h1><button class="dk-x" data-act="dkClose" aria-label="${esc(t('close'))}">${svg('x')}</button></header>
    <div class="df"><div class="df-l" id="dkw">${left}</div><aside class="df-r" id="dfsum">${dfSummary()}</aside></div>`;
}
function dfSummary(){
  const F=S.F; const r=(l,v,c='')=>`<div class="df-s ${c}"><span>${esc(l)}</span><b class="num">${esc(v)}</b></div>`; let h='';
  if(F.kind==='credit'){ dfSync(); const b=saleBreak(), dep=depKobo(), conf=depConfirmed(), it=cleanItems(), owing=b.total-(conf?dep:0);
    h=`${it.map(x=>r(x.qty>1?`${x.qty} × ${x.desc}`:x.desc,fmt(x.qty*x.price),'it')).join('')}
      ${b.dk>0||(b.vat>0&&!b.incl)?r(t('subtotal'),fmt(b.gross)):''}${b.dk>0?r(`${t('discount')} (${pctTxt(b.pct)}%)`,'−'+fmt(b.dk)):''}${b.vat>0?r(b.incl?t('vatOfWhich',pctTxt(b.rate)):t('vatLbl',pctTxt(b.rate)),fmt(b.vat)):''}
      ${r(t('total'),fmt(b.total),'big')}
      ${b.gross>0?`<div class="df-row"><button class="dk-link" data-act="discOpen">${esc(b.dk>0?t('discount')+' · '+pctTxt(b.pct)+'%':t('giveDiscount'))}</button>${S.meta.vatOn?`<button class="dk-link" data-act="vatToggle" aria-pressed="${!!F.vat}">${esc(F.vat?(b.incl?t('vatIncl',pctTxt(b.rate)):t('vatAdd',pctTxt(b.rate))):t('vatOff'))}</button>`:''}</div>`:''}
      ${F.payMode?r(t('paidNow'),fmt(conf?dep:0),'in')+(dep&&!conf&&F.method&&(F.alert||F.method==='Paystack')?r(t('waiting'),fmt(dep)):'')+r(t('stillOwing'),fmt(owing),owing>0?'ow big':'big'):''}
      ${owing>0&&F.due!==undefined&&F.payMode&&F.payMode!=='all'?r(t('payBy'),F.due?fmtDate(F.due,true):t('noDate')):''}`;
  } else if(F.kind==='pay'){ const p=L.P[F.personId]; if(p){ const conf=F.method==='Cash'||F.alert==='yes', a=amtKobo(), wait=F.method&&F.method!=='Cash'&&(F.alert==='no');
      h=r(t('owesNow'),fmt(p.balance))+r(t('payment'),fmt(a),'in')+(wait?r(t('waiting'),fmt(a)):'')+r(t('stillOwing'),fmt(Math.max(0,p.balance-(wait&&!conf?0:a))),'ow big'); } }
  else h=(F.cat?r(F.note.trim()||t(F.cat),''):'')+r(t('moneyOut'),fmt(amtKobo()),'big');
  const miss=dfMissing();
  return `<div class="df-sum">${h}</div><div class="df-go"><p role="status">${esc(miss)}</p><button class="dk-b lg main" data-act="dfSave" ${miss?'disabled':''}>${esc(t('save'))}</button></div>`;
}
function dfLive(){ const F=S.F; if(!F || !deskIsWin()) return; const s=document.getElementById('dfsum'); if(!s) return; s.innerHTML=dfSummary();
  (F.items||[]).forEach((x,i)=>{ const c=document.getElementById('dfl'+i); if(c){ const v=(Math.max(1,parseInt(x.qty||'1',10)||1))*(parseInt(x.price||'0',10)||0)*100; c.textContent=v?fmt(v):''; } }); }
document.addEventListener('input',e=>{ const F=S.F; if(!F || !isDesk() || S.view.v!=='flow') return; const k=e.target.dataset.in;
  if(k==='dfamt'||k==='dfdep'){ const v=e.target.value.replace(/\D/g,'').replace(/^0+/,'').slice(0,10); F[k==='dfamt'?'amt':'dep']=v; e.target.value=v?Number(v).toLocaleString('en-US'):''; }
  if(e.target.dataset.dfdate!==undefined){ F.due=e.target.value&&e.target.value>=today()?e.target.value:undefined; document.querySelectorAll('[data-act="dfDue"]').forEach(b=>b.classList.remove('on')); }
  if(k&&k.startsWith('np.')){ F.dupes=[]; F.dupOk=false; }
  setTimeout(dfLive,0); });
Object.assign(A,{
  dkScrim:(d,e)=>{ if(e.target.classList.contains('dk-scrim')) deskClose(); },
  dkClose:()=>deskClose(),
  dfWhoClear:()=>{ const F=S.F; F.personId=null; F.walkIn=false; F.isNew=false; F.dupes=[]; F.q=''; if(F.kind==='pay') F.amt=''; render(); },
  dfNew:()=>{ const F=S.F; F.isNew=true; F.np={phone:'',name:'',biz:'',desc:'',photo:null}; if(digits(F.q).length>=7) F.np.phone=F.q; else F.np.name=F.q; render(); },
  dfWalk:()=>{ const F=S.F; F.walkIn=true; F.personId=null; F.isNew=false; F.payMode='all'; render(); },
  dfDupe:(d)=>{ const F=S.F; F.personId=d.id; F.isNew=false; F.dupes=[]; render(); },
  dfNotDupe:()=>{ S.F.dupes=[]; S.F.dupOk=true; render(); },
  dfAddRow:()=>{ S.F.items.push({desc:'',qty:'1',price:''}); render(); const r=document.querySelectorAll('.df-items tbody tr'); r[r.length-1]?.querySelector('input').focus(); },
  dfMode:(d)=>{ const F=S.F; if(F.walkIn&&d.v!=='all') return; if(F.payMode!==d.v){ if(d.v==='part'||F.payMode==='all') F.dep=''; if(F.payMode==='all') F.due=undefined; } F.payMode=d.v; render(); },
  dfMethod:(d)=>{ const F=S.F; if(d.v==='Paystack'){ if(!linked()||!navigator.onLine){ toast(t('needNet')); return; } if(!gate('links')) return; } F.method=d.v; F.alert=d.v==='Paystack'?'no':null; if(d.v==='Cash'||d.v==='Paystack') F.proof=null; render(); },
  dfAlert:(d)=>{ S.F.alert=d.v; render(); },
  dfDue:(d)=>{ const td=today(); S.F.due={today:td,week:addDays(td,7),month:endOfMonth(td),none:null}[d.v]; render(); },
  dfCat:(d)=>{ S.F.cat=d.v; if(d.v!=='cOther') S.F.note=''; render(); },
  dfDay:(d)=>{ S.F.outDay=d.v; render(); },
  dfFull:()=>{ S.F.amt=String(Math.round(L.P[S.F.personId].balance/100)); render(); },
  dfSave:()=>{ const F=S.F; if(!F || S.busy) return; dfSync(); if(dfMissing()) return dfLive();
    if(F.kind==='out') return saveOut(F.method);
    if(F.kind==='credit' && F.isNew && !F.personId && !F.dupOk){ F.dupes=findDupes(F.np); if(F.dupes.length){ render(); document.querySelector('.df-dupe')?.scrollIntoView({block:'nearest'}); return; } }
    F.step='check'; saveFlow(); },
});
document.addEventListener('keydown',e=>{ if(!isDesk() || !L || S.locked || !S.meta.onboarded) return;
  if(e.key==='Escape' && !S.tour){ if(S.modal){ if(!['didSend','restore'].includes(S.modal.kind)){ S.modal=null; render(); } } else if(deskIsWin()) deskClose(); else if(S.view.v==='cust') go({v:'customers'}); return; }
  if(e.key==='Enter' && deskIsWin() && S.F && !S.modal){ if((e.metaKey||e.ctrlKey)){ e.preventDefault(); A.dfSave(); } else if(e.target.matches('.df-items input')){ e.preventDefault(); const f=[...document.querySelectorAll('.df-items input')], i=f.indexOf(e.target); if(f[i+1]) f[i+1].focus(); else A.dfAddRow(); } }
});

/* ---------- Customers: table, card beside it ---------- */
const CT_COLS=[['name','nameL'],['phone','phoneL'],['visits','visitsL'],['bought','cBought'],['last','custLast'],['bal','cBalance']];
function deskCustRows(){
  const q=(S.cq||'').trim(), seg=S.cseg||'all', [sk,dir]=S.ctSort||(seg==='top'?['rank',1]:['name',1]); const top=topIds(), rank=new Map(rankList().map((x,i)=>[x.p.id,i]));
  let xs=customers().filter(p=>!q||custMatch(p,q)); if(seg==='owe') xs=xs.filter(p=>p.balance>0); if(seg==='nophone') xs=xs.filter(p=>!p.phone); if(seg==='top') xs=xs.filter(p=>rank.has(p.id)&&rank.get(p.id)<20);
  if(!xs.length) return `<p class="dk-none">${esc(q?t('noMatch'):seg==='top'?t('topNone'):t('custNone'))}</p>`;
  const v=xs.map(p=>{ const s=custStats(p); return {p,s,name:personLabel(p).toLowerCase(),phone:p.phone||'',visits:s.n,bought:s.bought,last:s.last,bal:p.balance,rank:rank.has(p.id)?rank.get(p.id):1e9}; });
  v.sort((a,b)=>(a[sk]<b[sk]?-1:a[sk]>b[sk]?1:0)*dir || (a.name<b.name?-1:1));
  return `<table class="dk-ct"><thead><tr>${CT_COLS.map(([k,l])=>`<th class="c-${k}" aria-sort="${sk===k?(dir>0?'ascending':'descending'):'none'}"><button data-act="ctSort" data-v="${k}">${esc(t(l))}${sk===k?`<i>${dir>0?'↑':'↓'}</i>`:''}</button></th>`).join('')}</tr></thead>
    <tbody>${v.map(({p,s})=>`<tr class="${S.view.v==='cust'&&S.view.id===p.id?'on':''}" data-act="custCard" data-id="${p.id}"><td class="c-name"><button class="ct-n">${avatar(p)}<span class="dk-tt"><b>${esc(personLabel(p))}${top.has(p.id)?` <i class="topstar">★</i>`:''}</b>${p.name&&p.biz?`<small>${esc(p.biz)}</small>`:''}</span></button></td><td class="c-phone">${esc(p.phone||'—')}</td><td class="c-visits num">${s.n}</td><td class="c-bought num">${esc(fmt(s.bought))}</td><td class="c-last">${s.last?esc(fmtDate(dayOf(s.last))):'—'}</td><td class="c-bal num ${p.balance?'ow':''}">${esc(fmt(p.balance))}</td></tr>`).join('')}</tbody></table>`;
}
function deskCustomers(){
  const all=customers(), noP=all.filter(p=>!p.phone).length, seg=S.cseg||'all', open=S.view.v==='cust'&&L.P[S.view.id];
  const pro=f=>can(f)?'':` · ${planName('pro')}`;
  return `<section class="dk dk-custs ${open?'open':''}"><div class="dk-cl" id="dkl"><header class="dk-top"><div><h1>${esc(t('customersT'))}</h1><p>${esc(t('custCount',all.length,all.length-noP))}</p></div>
      <div class="dk-acts">${allowed('export')?`<button class="dk-b lg" data-act="custExport">${esc(t('dkExport')+pro('export'))}</button>`:''}${allowed('bcast')?`<button class="dk-b lg" data-act="goBcast">${esc(t('bcastT')+pro('bcast'))}</button>`:''}${allowed('sale')?`<button class="dk-b lg main" data-act="custNew">${esc(t('custAdd'))}</button>`:''}</div></header>
    <div class="ct-bar"><label class="osearch">${svg('search')}<span class="sr">${esc(t('custSearch'))}</span><input id="cq" type="search" autocomplete="off" placeholder="${esc(t('custSearch'))}" value="${esc(S.cq||'')}" data-in="cq"></label>
      ${dfSeg([['all',`${t('fAll')} ${all.length}`],['top',t('topL')],['owe',`${t('custOwe')} ${all.filter(p=>p.balance>0).length}`],['nophone',`${t('custNoPhone')} ${noP}`]],seg,'custSeg')}</div>
    ${seg==='top'&&allowed('bcast')&&rankList().length?`<div class="dk-sign"><span class="dk-ic o">${sfIcon('bcast')}</span><span class="dk-tt"><b>${esc(t('rewardT'))}</b><small>${esc(t('rewardSub'))}</small></span><button class="dk-b main" data-act="bcReward">${esc(t('open_'))}</button></div>`:''}
    <div class="dk-card ct-wrap" id="clist">${deskCustRows()}</div></div>
    ${open?`<aside class="dk-side" id="dkd" data-pid="${S.view.id}">${S.cedit?'':`<button class="dk-x" data-act="go" data-v="customers" aria-label="${esc(t('close'))}">${svg('x')}</button>`}${viewCust()}</aside>`:''}</section>`;
}
A.ctSort=(d)=>{ const c=S.ctSort||['name',1]; S.ctSort=[d.v, c[0]===d.v?-c[1]:(['name','phone'].includes(d.v)?1:-1)]; const l=document.getElementById('clist'); if(l) l.innerHTML=deskCustRows(); };

/* ---------- Settings: sections on the left, the open one on the right ---------- */
function deskShop(root, page){
  const keep=S.view, sec=keep.sec&&SHOP_SECS[keep.sec]?keep.sec:(allowed('bizEdit')?'biz':'lang'); let l,r;
  try{ S.view={v:'shop'}; l=page(); S.view={v:'shop',sec}; r=page(); } finally { S.view=keep; }
  return `<section class="dk dk-split dk-shop"><div class="dk-list" id="dkl">${l.replace(`data-act="shopSec" data-v="${sec}"`,`data-act="shopSec" aria-current="true" data-v="${sec}"`)}</div><div class="dk-detail" id="dkd" data-pid="${sec}">${r}</div></section>`;
}
/* ---------- Notifications ---------- */
function deskInbox(){
  const n=notes(), tasks=deskTasks();
  return `<section class="dk dk-home"><header class="dk-top"><div><h1>${esc(t('notes'))}</h1><p>${esc(n.items.length?`${t('needsAction')} · ${n.items.length}`:t('upToDate'))}</p></div></header>
    <div class="dk-cols"><section class="dk-card"><div class="dk-h"><h2>${esc(t('hNeeds'))}</h2></div>${tasks.join('')||`<p class="dk-none">${esc(t('upToDateSub'))}</p>`}</section>
    <section class="dk-card"><div class="dk-h"><h2>${esc(t('doneToday'))}</h2></div>${n.done.length?n.done.map(d=>`<div class="dk-task"><span class="dk-tt"><b>${esc(d.txt)}</b></span><small class="dk-tm">${esc(fmtTime(d.at))}</small></div>`).join(''):`<p class="dk-none">${esc(t('dkNoDone'))}</p>`}</section></div></section>`;
}
const DF_T={
  en:{dkExport:'Export',dkNoDone:'Nothing done yet today.',dfNowQ:'How much did they pay now?',dfPickSaved:'Pick a saved customer instead',dfNeedWho:'Choose the customer.',dfNeedRow:'Each item needs a name and a price.',dfNeedMode:'Choose how much they paid now.',dfNeedAmt:'Enter the amount.',dfNeedHow:'Choose how it was paid.',dfNeedAlert:'Did the bank alert enter?',dfNeedDue:'Choose the pay day, or No date.',dfNeedCat:'Choose what it was for.'},
  pcm:{dkExport:'Export',dkNoDone:'Nothing done today yet.',dfNowQ:'How much dem pay now?',dfPickSaved:'Pick saved customer instead',dfNeedWho:'Pick the customer.',dfNeedRow:'Each item need name and price.',dfNeedMode:'Pick how much dem pay now.',dfNeedAmt:'Put the amount.',dfNeedHow:'Pick how dem pay.',dfNeedAlert:'The bank alert don enter?',dfNeedDue:'Pick the pay day, or No date.',dfNeedCat:'Pick wetin e be for.'},
  fr:{dkExport:'Exporter',dkNoDone:'Rien de fait aujourd’hui.',dfNowQ:'Combien a-t-il payé maintenant ?',dfPickSaved:'Choisir un client enregistré',dfNeedWho:'Choisissez le client.',dfNeedRow:'Chaque article doit avoir un nom et un prix.',dfNeedMode:'Indiquez ce qui a été payé.',dfNeedAmt:'Saisissez le montant.',dfNeedHow:'Choisissez le mode de paiement.',dfNeedAlert:'L’alerte bancaire est-elle arrivée ?',dfNeedDue:'Choisissez la date, ou Sans date.',dfNeedCat:'Choisissez la dépense.'},
  ha:{dkNoDone:'Ba a yi komai ba tukuna yau.',dfNowQ:'Nawa suka biya yanzu?',dfPickSaved:'Zaɓi tsohon abokin ciniki',dfNeedWho:'Zaɓi abokin ciniki.',dfNeedRow:'Kowane kaya na bukatar suna da farashi.',dfNeedMode:'Zaɓi nawa suka biya.',dfNeedAmt:'Shigar da adadin.',dfNeedHow:'Zaɓi yadda aka biya.',dfNeedAlert:'Alert ɗin banki ya shigo?',dfNeedDue:'Zaɓi ranar biya.',dfNeedCat:'Zaɓi abin da aka kashe a kai.'},
  yo:{dkNoDone:'Kò sí ohun tí a ti ṣe lónìí.',dfNowQ:'Èló ni wọ́n san báyìí?',dfPickSaved:'Yan oníbàárà tó wà tẹ́lẹ̀',dfNeedWho:'Yan oníbàárà.',dfNeedRow:'Ọjà kọ̀ọ̀kan nílò orúkọ àti iye.',dfNeedMode:'Yan iye tí wọ́n san.',dfNeedAmt:'Tẹ iye owó.',dfNeedHow:'Yan bí wọ́n ṣe san.',dfNeedAlert:'Ṣé alert ti wọlé?',dfNeedDue:'Yan ọjọ́ ìsanwó.',dfNeedCat:'Yan ohun tí a ná an sí.'},
  ig:{dkNoDone:'Ọ dịghị ihe emere taa.',dfNowQ:'Ego ole ka ha kwụrụ ugbu a?',dfPickSaved:'Họrọ onye ahịa echekwara',dfNeedWho:'Họrọ onye ahịa.',dfNeedRow:'Ihe ọ bụla chọrọ aha na ọnụahịa.',dfNeedMode:'Họrọ ego ole ha kwụrụ.',dfNeedAmt:'Tinye ego ole.',dfNeedHow:'Họrọ otu e si kwụọ.',dfNeedAlert:'Alert ụlọ akụ ọ batala?',dfNeedDue:'Họrọ ụbọchị ịkwụ ụgwọ.',dfNeedCat:'Họrọ ihe e ji ya mee.'},
};
for(const k in DF_T) if(T[k]) Object.assign(T[k], DF_T[k]);
