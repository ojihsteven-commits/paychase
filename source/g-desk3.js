/* =====================================================================
   Part 18: Desktop, third step: one search for the whole app, and
   My business laid out for a wide window.
   ===================================================================== */

/* ---------- Search everything (Ctrl/Cmd + K) ---------- */
function findPages(){
  const x=[]; const add=(label,run)=>x.push({k:'page',label,run}); const g=(v)=>()=>go({v});
  if(allowed('sale')) add(t('newSale'),()=>A.startCredit({})); if(allowed('pay')&&L.owing.length) add(t('payment'),()=>A.startPay({})); if(allowed('out')) add(t('moneyOut'),()=>A.startOut({}));
  add(t('home'),g('home')); add(t('toRecover'),g('owing')); add(t('remind'),()=>A.openRemind({})); add(t('notes'),g('inbox')); add(t('customersT'),g('customers')); if(allowed('money')) add(t('myMoney'),g('money'));
  if(allowed('bcast')) add(t('bcastT'),()=>A.goBcast({})); if(allowed('sales')) add(t('salesT'),()=>A.wgo({v:'sales',f:'sales'})); add(catLabel(),()=>A.wgo({v:'catalogue',f:'catalogue'})); add(t('quotes'),()=>A.wgo({v:'quotes',f:'quotes'}));
  if(sellsGoods()&&allowed('stock')) add(t('stockT'),()=>A.wgo({v:'stock',f:'stock'})); if(allowed('plans')) add(t('plansT'),g('plans'));
  add(t('myShop'),g('shop')); for(const k in SHOP_SECS){ const s=SHOP_SECS[k]; if(!s.biz||allowed('bizEdit')) add(`${t('myShop')} › ${t(s.t)}`,()=>go({v:'shop',sec:k})); } add(t('guide'),g('guide'));
  return x;
}
function findRun(q){
  q=q.trim(); const lq=deacc(q), dg=q.replace(/[₦,\s]/g,''), num=/^\d{3,}$/.test(dg)?dg:null; const out=[];
  const cust=p=>({k:'cust',p,label:personLabel(p),sub:personSub(p),amt:p.balance?fmt(p.balance):'',run:()=>deskGo(p.id)});
  if(!q){ return [...findPages().slice(0,3), ...L.owing.slice().sort((a,b)=>b.lastAct-a.lastAct).slice(0,5).map(cust)]; }
  const amt=n=>num&&String(Math.round(n/100)).startsWith(num);
  out.push(...customers().filter(p=>custMatch(p,q)||deacc(personLabel(p)).includes(lq)||(p.balance>0&&amt(p.balance))).sort((a,b)=>b.lastAct-a.lastAct).slice(0,6).map(cust));
  out.push(...Object.values(L.debts).filter(d=>!d.rev&&L.P[d.personId]&&((d.ref||'').toLowerCase().includes(lq)||deacc(d.desc).includes(lq)||amt(d.amount))).sort((a,b)=>b.at-a.at).slice(0,5).map(d=>({k:'sale',label:d.desc||t('newSale'),sub:`${d.ref} · ${personLabel(L.P[d.personId])} · ${fmtDate(d.day)}`,amt:fmt(d.amount),run:()=>findSale(d.personId,d.id)})));
  out.push(...Object.values(L.pays).filter(y=>!y.rev&&y.state==='Confirmed'&&L.P[y.personId]&&((y.rc||'').toLowerCase().includes(lq)||amt(y.amount))).sort((a,b)=>b.at-a.at).slice(0,4).map(y=>({k:'pay',label:`${t('payment')} · ${personLabel(L.P[y.personId])}`,sub:[y.rc,fmtDate(y.day)].filter(Boolean).join(' · '),amt:'+'+fmt(y.amount),run:()=>findSale(y.personId,y.forDebt||(y.apps[0]||{}).debtId)})));
  out.push(...findPages().filter(x=>deacc(x.label).includes(lq)).slice(0,5));
  return out;
}
function findSale(pid,id){ deskGo(pid); S.custAll=pid; render(); const el=id&&document.getElementById('di-'+id); if(el){ el.scrollIntoView({block:'center'}); el.classList.add('hi'); setTimeout(()=>el.classList.remove('hi'),2200); } }
function findList(){
  const m=S.modal; m.res=findRun(m.q); m.i=Math.max(0,Math.min(m.i||0,m.res.length-1)); if(!m.res.length) return `<p class="dk-none">${esc(t('noMatch'))}</p>`;
  const H={cust:'customersT',sale:'dkSales',pay:'cPaymentsMade',page:'fndGo'}; let last='';
  return m.res.map((x,i)=>{ const h=x.k!==last?`<p class="fd-h">${esc(t(H[x.k]))}</p>`:''; last=x.k;
    return `${h}<button class="fd-r ${i===m.i?'on':''}" data-act="findPick" data-i="${i}" role="option" aria-selected="${i===m.i}">${x.p?avatar(x.p):`<span class="fd-ic">${svg({sale:'goods',pay:'cashIn',page:'chev'}[x.k])}</span>`}<span class="dk-tt"><b>${esc(x.label)}</b>${x.sub?`<small>${esc(x.sub)}</small>`:''}</span>${x.amt?`<b class="num">${esc(x.amt)}</b>`:''}</button>`; }).join('');
}
function findBox(){ return `<label class="osearch">${svg('search')}<span class="sr">${esc(t('fndPh'))}</span><input id="fdq" type="search" autocomplete="off" placeholder="${esc(t('fndPh'))}" value="${esc(S.modal.q)}" data-in="find" role="combobox" aria-expanded="true" aria-controls="fdl"></label><div id="fdl" role="listbox">${findList()}</div>`; }
function findPaint(){ const l=document.getElementById('fdl'); if(l){ l.innerHTML=findList(); l.querySelector('.on')?.scrollIntoView({block:'nearest'}); } }
Object.assign(A,{
  findOpen:()=>{ if(S.modal||deskIsWin()) return; S.modal={kind:'find',q:'',i:0}; render(); document.getElementById('fdq')?.focus(); },
  findPick:(d)=>{ const x=S.modal&&S.modal.res&&S.modal.res[+d.i]; if(!x) return; S.modal=null; render(); x.run(); },
});
document.addEventListener('input',e=>{ if(e.target.dataset.in==='find'&&S.modal&&S.modal.kind==='find'){ S.modal.q=e.target.value; S.modal.i=0; findPaint(); } });
document.addEventListener('keydown',e=>{ if(!isDesk()||!L||S.locked||!S.meta.onboarded||S.tour) return;
  if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==='k'){ e.preventDefault(); A.findOpen(); return; }
  if(e.key==='/'&&!S.modal&&!['owing','person'].includes(S.view.v)&&!(e.target.closest&&e.target.closest('input,textarea,select'))){ e.preventDefault(); A.findOpen(); return; }
  if(!S.modal||S.modal.kind!=='find') return;
  if(e.key==='ArrowDown'||e.key==='ArrowUp'){ e.preventDefault(); S.modal.i+=e.key==='ArrowDown'?1:-1; findPaint(); } else if(e.key==='Enter'){ e.preventDefault(); A.findPick({i:S.modal.i}); } });

/* ---------- The menu always answers ----------
   Whatever is open (tour, sheet, sale window) makes way when a menu item is clicked.
   A half-filled form still asks first, then carries on to the page that was clicked. */
document.addEventListener('click',e=>{
  if(!isDesk() || S.locked || !S.meta.onboarded) return;
  let b=e.target.closest && e.target.closest('.side [data-act]');
  if(!b && S.tour && !e.target.closest('.tcard')) b=[...document.querySelectorAll('.side [data-act]')].find(x=>{ const r=x.getBoundingClientRect(); return e.clientX>=r.left&&e.clientX<=r.right&&e.clientY>=r.top&&e.clientY<=r.bottom; });
  if(!b || !(S.tour||S.modal||deskIsWin())) return;
  e.stopPropagation(); e.preventDefault(); const d={...b.dataset};
  if(S.tour) tourClose(true);
  if(S.modal && ['didSend','restore'].includes(S.modal.kind)){ const sh=document.querySelector('.sheet'); if(sh){ sh.classList.remove('nudge'); void sh.offsetWidth; sh.classList.add('nudge'); } return; }
  if(S.view.v==='flow' && S.F){ if(dfDirty(S.F)){ S.modal={kind:'leave',next:d}; render(); return; } S.modal=null; deskClose(true); }
  else if(deskIsWin()){ S.modal=null; S.compose=null; S.view={v:'home'}; }
  S.modal=null; render(); if(A[d.act]) A[d.act](d,e);
},true);

/* ---------- My business ---------- */
function shortMoney(k){ const n=k/100, c=S.meta.currency==='CFA'?'':(S.meta.currency||'₦'); const f=(v,s)=>`${c}${(Math.round(v*10)/10).toString()}${s}`; return n>=1e6?f(n/1e6,'m'):n>=1000?f(n/1e3,'k'):f(n,''); }
function niceMax(v){ if(v<=0) return 1; const p=Math.pow(10,Math.floor(Math.log10(v))); return [1,2,2.5,5,10].map(x=>x*p).find(x=>x>=v); }
function moneyBuckets(per){
  const td=today(), out=[]; const mName=ym=>new Date(ym+'-15T12:00:00Z').toLocaleDateString(dateLoc(),{month:'short',timeZone:'UTC'});
  if(per==='week'){ const s=startOfWeek(td); for(let i=0;i<7;i++){ const d=addDays(s,i); out.push({k:d,l:new Date(d+'T12:00:00Z').toLocaleDateString(dateLoc(),{weekday:'short',timeZone:'UTC'}),full:fmtDate(d,true)}); } }
  else if(per==='month'){ const e=endOfMonth(td); for(let d=td.slice(0,8)+'01'; d<=e; d=addDays(d,1)) out.push({k:d,l:String(+d.slice(8)),full:fmtDate(d,true)}); }
  else if(per==='year'){ for(let m=1;m<=12;m++){ const k=`${td.slice(0,4)}-${String(m).padStart(2,'0')}`; out.push({k,l:mName(k),full:monthName(k)}); } }
  else for(let i=11;i>=0;i--){ const k=vatMonth(-i); out.push({k,l:mName(k),full:monthName(k)}); }
  const n=out[0].k.length, ix=new Map(out.map(b=>[b.k,b])); out.forEach(b=>{b.i=0;b.o=0;});
  for(const y of Object.values(L.pays)) if(!y.rev&&y.state==='Confirmed'){ const b=ix.get(y.day.slice(0,n)); if(b) b.i+=y.amount; }
  for(const e of Object.values(L.exps||{})) if(!e.rev){ const b=ix.get(e.day.slice(0,n)); if(b) b.o+=e.amount; }
  return out;
}
function moneyChart(per){
  const bs=moneyBuckets(per), top=Math.max(...bs.map(b=>Math.max(b.i,b.o)));
  const head=`<div class="dk-h"><h2>${esc(t('mbFlow'))}${per==='all'?` · ${esc(t('mb12'))}`:''}</h2><span class="mc-lg"><i class="in"></i>${esc(t('moneyIn'))}<i class="out"></i>${esc(t('moneyOut'))}</span></div>`;
  if(!top) return `<section class="dk-card">${head}<p class="dk-none">${esc(t('mbNone'))}</p></section>`;
  const mx=niceMax(top/100)*100, h=v=>v?Math.max(1.5,v/mx*100):0;
  return `<section class="dk-card">${head}<div class="mc"><div class="mc-y" aria-hidden="true">${[1,.5,0].map(f=>`<span style="bottom:${f*100}%">${esc(shortMoney(mx*f))}</span>`).join('')}</div>
      <div class="mc-p"><div class="mc-g" aria-hidden="true"><i></i><i></i><i></i></div>${bs.map((b,i)=>`<div class="mc-b ${i<bs.length/5?'l':i>bs.length*.8?'r':''}" tabindex="${b.i||b.o?0:-1}" aria-label="${esc(`${b.full}: ${t('moneyIn')} ${fmt(b.i)}, ${t('moneyOut')} ${fmt(b.o)}`)}"><span class="mc-bars"><i class="in" style="height:${h(b.i)}%"></i><i class="out" style="height:${h(b.o)}%"></i></span><small class="${bs.length>12&&i%5?'off':''}">${esc(b.l)}</small><span class="mc-t"><b>${esc(b.full)}</b><span><i class="in"></i>${esc(t('moneyIn'))}<b class="num">${esc(fmt(b.i))}</b></span><span><i class="out"></i>${esc(t('moneyOut'))}<b class="num">${esc(fmt(b.o))}</b></span></span></div>`).join('')}</div></div>
    <details class="mc-d"><summary>${esc(t('mbNums'))}</summary><table class="dk-ct"><thead><tr><th>${esc(t('date'))}</th><th class="c-bal">${esc(t('moneyIn'))}</th><th class="c-bal">${esc(t('moneyOut'))}</th></tr></thead><tbody>${bs.filter(b=>b.i||b.o).map(b=>`<tr><td>${esc(b.full)}</td><td class="c-bal num">${esc(fmt(b.i))}</td><td class="c-bal num">${esc(fmt(b.o))}</td></tr>`).join('')}</tbody></table></details></section>`;
}
function deskMoney(){
  const c=moneyCalc(), per=S.period, td=today(); const kpi=(k,v,sub,cls='',data='')=>`<${data?'button':'div'} class="dk-kpi ${cls}" ${data}><small>${esc(t(k))}</small><b class="num">${esc(fmt(v))}</b>${sub?`<span>${sub}</span>`:''}</${data?'button':'div'}>`;
  const row=(l,v,cls='')=>`<div class="mb-r"><span>${esc(l)}</span><b class="num ${cls}">${esc(fmt(v))}</b></div>`;
  return `<section class="dk dk-home"><header class="dk-top"><div><h1>${esc(t('myMoney'))}</h1><p>${esc(c.from?(c.from===td?fmtDate(td,true):`${fmtDate(c.from)} – ${fmtDate(td)}`):t('allTime'))}</p></div><div class="dk-acts">${allowed('sales')?`<button class="dk-b lg" data-act="go" data-v="sales">${esc(t('seeAllSales'))}</button>`:''}${allowed('out')?`<button class="dk-b lg main" data-act="startOut">${esc(t('moneyOut'))}</button>`:''}</div></header>
    <div class="mb-per">${dfSeg([['today',t('today_p')],['week',t('thisWeek')],['month',t('thisMonth')],['year',t('thisYear')],['all',t('allTime')]],per,'mbPer')}</div>
    <div class="dk-kpis mb-k"><div class="dk-main"><small>${esc(t('moneyAtHand'))}</small><b class="num">${esc(signed(c.hand))}</b><span>${esc(t('cashL'))} ${esc(signed(c.cashIn-c.cashOut))} · ${esc(t('bankL'))} ${esc(signed(c.bankIn-c.bankOut))}</span></div>
      ${kpi('moneyIn',c.mIn)}${kpi('moneyOut',c.mOut)}${kpi('creditGiven',c.given)}</div>
    ${per==='today'?'':moneyChart(per)}
    <div class="dk-cols"><section class="dk-card"><div class="dk-h"><h2>${esc(t('spentOn'))}</h2></div>${c.mOut?Object.entries(c.byCat).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`<div class="mb-c"><span>${esc(t(k))}</span><span class="mb-t"><i style="width:${Math.max(1,v/c.mOut*100)}%"></i></span><b class="num">${esc(fmt(v))}</b><small>${Math.round(v/c.mOut*100)}%</small></div>`).join('')+(c.byCat.cGoods?`<p class="dk-none">${esc(t('restockNote',fmt(c.byCat.cGoods)))}</p>`:''):`<p class="dk-none">${esc(t('mbNoOut'))}</p>`}</section>
      <div><section class="dk-card"><div class="dk-h"><h2>${esc(t('salesSect'))}</h2></div>${row(t('creditGiven'),c.given)}${row(t('paid'),c.recv,'in')}${c.discs>0?row(t('discountsGiven'),c.discs):''}<button class="mb-r" data-act="go" data-v="owing"><span>${esc(t('toRecover'))}</span><b class="num ow">${esc(fmt(L.totals.owed))}</b></button><p class="dk-none">${esc(per==='all'?t('equation'):t('owedTodayNote'))}</p></section>
      ${S.meta.vatOn||c.vat>0?`<div class="mb-vat">${vatCard(c.vat,c.vatOwed)}</div>`:''}</div></div></section>`;
}
A.mbPer=(d)=>{ S.period=d.v; render(); };
/* ---------- Set-up on a computer: what Paychase is on the left, one question on the right ---------- */
function deskOnb(st){
  const m=S.meta, order=['lang','shop','photo','currency'], i=Math.max(0,order.indexOf(st)); let body, act;
  const back=i?`<button class="dk-b lg" data-act="onb" data-to="${order[i-1]}">${esc(t('back'))}</button>`:'<span></span>', next=(to,skip)=>`${skip?`<button class="dk-b lg" data-act="onb" data-to="${to}" ${st==='shop'?'data-skip="1"':''}>${esc(t('skip'))}</button>`:''}<button class="dk-b lg main" data-act="onb" data-to="${to}">${esc(t('next'))}</button>`;
  if(st==='lang'){ body=`<h1>${esc(t('appLang'))}</h1><div class="do-lang">${LANGS.map(([k])=>`<button class="${m.lang===k?'on':''}" data-act="pickLang" data-l="${k}" aria-pressed="${m.lang===k}">${esc(T[k].langName)}${m.lang===k?svg('check'):''}</button>`).join('')}</div>`; act=next('shop'); }
  else if(st==='shop'){ body=`<h1>${esc(t('shopQ'))}</h1><p>${esc(t('shopSub'))}</p><input class="do-in" data-meta-onb="shopName" value="${esc(m.shopName)}" placeholder="${esc(t('shopPh'))}" maxlength="60" data-autofocus>`; act=next('photo',1); }
  else if(st==='photo'){ body=`<h1>${esc(t('shopPhotoQ'))}</h1>${m.shopPhoto?`<img class="do-ph" src="${m.shopPhoto}" alt="">`:''}<button class="dk-b lg" data-act="shopPhoto">${svg('camera')} ${esc(m.shopPhoto?t('changePhoto'):t('addPhoto'))}</button>`; act=next('currency',1); }
  else { body=`<h1>${esc(t('currencyQ'))}</h1><p>${esc(t('currencySub'))}</p><div class="do-lang">${CURRENCIES.map(([c])=>`<button class="${m.currency===c?'on':''}" data-act="pickCur" data-c="${esc(c)}" aria-pressed="${m.currency===c}"><span><b>${esc(c)}</b> ${esc(curLabel(c))}</span>${m.currency===c?svg('check'):''}</button>`).join('')}</div>`; act=`<button class="dk-b lg main" data-act="finishOnb">${esc(t('start'))}</button>`; }
  return `<section class="do"><div class="do-card"><div class="do-why"><div class="do-logo">${logoSvg(48)}<b>Paychase</b></div><h2>${esc(t('tagline'))}</h2><p>${esc(t('introB'))}</p>
      <ul>${[['goods','i1t'],['cashIn','i2t'],['remind','i3t']].map(([ic,k])=>`<li>${sfIcon(ic)}<span>${esc(t(k))}</span></li>`).join('')}</ul><small>${esc(t('madeBy'))}</small></div>
    <div class="do-form"><div class="do-body">${body}</div>${st==='lang'?`<div class="do-have"><span>${esc(t('dkSignT'))}</span><button class="dk-b lg" data-act="onbSignIn">${esc(t('dkSignGo'))}</button></div>${legalLine()}`:''}<div class="do-act">${back}<span class="do-next">${act}</span></div></div></div></section>`;
}
document.addEventListener('keydown',e=>{ if(e.key==='Enter' && isDesk() && !S.meta.onboarded && e.target.matches && e.target.matches('.do-in')){ e.preventDefault(); document.querySelector('.do-next .main')?.click(); } });
const D3_T={
  en:{linkOld:'This sign-in link has expired or was already used. Ask for a new one.', fndPh:'Search customers, sales, receipts or pages',fndBtn:'Search',fndGo:'Go to',dkSales:'Sales',mbFlow:'Money in and out',mb12:'last 12 months',mbNone:'No money in or out in this period.',mbNoOut:'No money out recorded in this period.',mbNums:'See the numbers'},
  pcm:{linkOld:'Dis sign-in link don expire or person don use am. Ask for new one.', fndPh:'Find customer, sale, receipt or page',fndBtn:'Find',fndGo:'Go to',dkSales:'Sales',mbFlow:'Money wey enter and comot',mb12:'last 12 months',mbNone:'No money enter or comot for this time.',mbNoOut:'No money out for this time.',mbNums:'See the numbers'},
  fr:{linkOld:'Ce lien de connexion a expiré ou a déjà servi. Demandez-en un nouveau.', fndPh:'Chercher un client, une vente, un reçu ou une page',fndBtn:'Rechercher',fndGo:'Aller à',dkSales:'Ventes',mbFlow:'Entrées et sorties',mb12:'12 derniers mois',mbNone:'Aucun mouvement sur cette période.',mbNoOut:'Aucune dépense sur cette période.',mbNums:'Voir les chiffres'},
  ha:{linkOld:'Wannan link na shiga ya ƙare ko an riga an yi amfani da shi. Nemi sabo.', fndPh:'Nemo abokin ciniki, ciniki ko rasit',fndBtn:'Nemo',fndGo:'Je zuwa',dkSales:'Ciniki',mbFlow:'Kuɗin shiga da fita',mb12:'watanni 12',mbNone:'Babu kuɗin shiga ko fita a wannan lokaci.',mbNoOut:'Babu kuɗin fita a wannan lokaci.',mbNums:'Duba lambobi'},
  yo:{linkOld:'Línkì ìwọlé yìí ti parí tàbí a ti lò ó. Béèrè fún tuntun.', fndPh:'Wá oníbàárà, ọjà tàbí rìsíìtì',fndBtn:'Wá',fndGo:'Lọ sí',dkSales:'Ọjà títà',mbFlow:'Owó wíwọlé àti jíjáde',mb12:'oṣù 12 sẹ́yìn',mbNone:'Kò sí owó tó wọlé tàbí jáde ní àsìkò yìí.',mbNoOut:'Kò sí owó tó jáde ní àsìkò yìí.',mbNums:'Wo àwọn iye'},
  ig:{linkOld:'Njikọ nbanye a agwụla oge ma ọ bụ ejirila ya. Rịọ nke ọhụrụ.', fndPh:'Chọọ onye ahịa, ire ahịa ma ọ bụ risiti',fndBtn:'Chọọ',fndGo:'Gaa na',dkSales:'Ahịa',mbFlow:'Ego batara na nke pụrụ',mb12:'ọnwa 12 gara aga',mbNone:'Enweghị ego batara ma ọ bụ pụọ n’oge a.',mbNoOut:'Enweghị ego pụrụ n’oge a.',mbNums:'Lee ọnụọgụ'},
};
for(const k in D3_T) if(T[k]) Object.assign(T[k], D3_T[k]);
