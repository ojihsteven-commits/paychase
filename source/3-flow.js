/* =====================================================================
   Part 3: New sale and Payment flows — one question per step (§4.2)
   ===================================================================== */
const QK = { // step -> [question key, sub key]
  who:null, np_phone:['phoneQ','phoneSub'], np_name:['nameQ','nameSub'], np_biz:['bizQ','bizSub'], dupe:['sameQ','sameSub'],
  what:['whatQ','whatSub'], amount:null, when:['whenQ',''], method:['howPaid',''], alert:['alertQ','alertSub'], check:['checkQ',''],
  deposit:['payNowQ','payNowSub'], depAmt:['depAmtQ',''], cat:['outWhatQ','outWhatSub'], note:['outNoteQ',''], omethod:['outHowQ','']
};
function qFor(step){
  const F=S.F;
  if(step==='who') return [F.kind==='credit'?'whoTook':'whoPaid',''];
  if(step==='amount') return F.kind==='credit'?['howMuch','howMuchSub']:F.kind==='out'?['outHowMuch','']:['howMuchPaid',''];
  if(step==='when') return [depKobo()>0?'whenBalQ':'whenQ',''];
  if(step==='method' && F.kind==='credit' && F.payMode==='all') return ['howPaid',''];
  return QK[step];
}
const amtKobo = () => (parseInt(S.F?.amt||'0',10)||0)*100;
const depKobo = () => (parseInt(S.F?.dep||'0',10)||0)*100;
const amtField = () => S.F && S.F.step==='depAmt' ? 'dep' : 'amt';
const curKobo = () => amtField()==='dep' ? depKobo() : amtKobo();
const saleBreak = () => priceBreak(amtKobo(), S.F.disc, S.F.kind==='credit' && S.F.vat);
const saleTotal = () => saleBreak().total;
const depConfirmed = () => depKobo()>0 && (S.F.method==='Cash' || S.F.alert==='yes');
function flowPerson(){ const F=S.F; if(F.walkIn) return {id:'walkin', walkin:true, name:'', phones:[], debts:[], balance:0}; return F.personId ? L.P[F.personId] : {id:'new', ...F.np, phone:F.np.phone, phones:[], debts:[], balance:0}; }
const itemsKobo = () => (S.F?.items||[]).reduce((s,it)=>s+(Math.max(0,parseInt(it.qty||'1',10)||0))*(parseInt(it.price||'0',10)||0)*100,0);
const cleanItems = () => (S.F?.items||[]).filter(it=>it.desc.trim() && (parseInt(it.price||'0',10)||0)>0).map(it=>({...(it.itemId?{itemId:it.itemId}:{}), desc:it.desc.trim(), qty:Math.max(1,parseInt(it.qty||'1',10)||1), price:(parseInt(it.price,10)||0)*100}));

function startFlow(kind, personId){
  const p = personId && L.P[personId];
  S.F = { kind, step:'who', hist:[], personId:null, ret: personId?{v:'person',id:personId}:{v:'home'},
    np:{phone:'',name:'',biz:'',desc:'',photo:null}, more:false, desc:'', photo:null, amt:'', dep:'', payMode:null, walkIn:false, items:null, disc:null, vat:!!S.meta.vatOn, due:undefined, method:null, alert:null, proof:null,
    idem:uid('idem'), q:'', dupes:[], cat:null, note:'', outDay:today() };
  if(kind==='out') S.F.step='amount';
  if(p && (kind==='credit' || p.balance>0)){ S.F.personId=personId; S.F.step = kind==='credit'?'what':'amount'; }
  if(kind==='pay' && !L.owing.length){ S.F=null; S.modal={kind:'msg', title:t('emptyTitle'), body:t('emptyBody')}; render(); return; }
  S.view={v:'flow'}; pushNav(); render(); sayStep();
}
function goStep(step){ S.F.hist.push(S.F.step); S.F.step=step; render(); window.scrollTo(0,0); sayStep(); buzz(); }
function sayStep(){ const q=qFor(S.F.step); if(q) speak(t(q[0]), q[0]); }
function flowBack(){
  const F=S.F; if(!F) return;
  if(F.hist.length){ F.step=F.hist.pop(); render(); return; }
  S.view=F.ret; S.F=null; stopSpeak(); render();
}

function viewFlow(){
  const F=S.F, credit=F.kind==='credit';
  const out=F.kind==='out';
  const main = out?['amount','cat','omethod'] : credit?(F.payMode==='all'?['who','what','amount','deposit','check']:['who','what','amount','deposit','when','check']):['who','amount','method','check'];
  const sm = (credit?{depAmt:'deposit',method:'deposit',alert:'deposit'}:{alert:'method'})[F.step] || {np_phone:'who',np_name:'who',np_biz:'who',dupe:'who',note:'cat'}[F.step] || F.step;
  const idx = main.indexOf(sm);
  const [qk, sk] = qFor(F.step); const qText=t(qk);
  let body='', primary='';
  const fp = F.walkIn ? flowPerson() : F.personId ? L.P[F.personId] : null;
  const who = fp ? `<div class="pc" style="margin-bottom:14px;min-height:72px">${avatar(fp)}<span class="nm"><b>${esc(personLabel(fp))}</b><small>${esc(personSub(fp))}</small></span>${fp.balance?`<span class="num">${esc(fmt(fp.balance))}</span>`:''}</div>` : '';
  switch(F.step){
    case 'who':
      body= credit ? `<div class="wtiles">
          <button class="wtile ret" data-act="whoRet"><span class="wic">${sfIcon('contacts')}</span><b>${esc(t('wRet'))}</b><small>${esc(t('wRetSub',customers().length))}</small></button>
          <button class="wtile new" data-act="np"><span class="wic">${svg('addPerson')}</span><b>${esc(t('wNew'))}</b><small>${esc(t('wNewSub'))}</small></button></div>
        <button class="wquick wsay" data-act="goSay">${sfIcon('mic')}<span><b>${esc(t('vSayRow'))}</b><small>${esc(t('vSaySub'))}</small></span>${svg('chev','dchev')}</button>
        <p class="ghead">${esc(t('wRetList'))}</p>
        <label class="osearch">${svg('search')}<span class="sr">${esc(t('custSearch'))}</span><input id="fq" type="search" autocomplete="off" placeholder="${esc(t('custSearch'))}" value="${esc(F.q)}" data-in="fq"></label>
        <div class="sgroup" id="flist">${whoCards()}</div>
        <button class="wquick" data-act="walkIn">${svg('cashIn')}<span><b>${esc(t('walkIn'))}</b><small>${esc(t('walkInSub'))}</small></span>${svg('chev','dchev')}</button>`
      : `<label class="osearch">${svg('search')}<span class="sr">${esc(t('custSearch'))}</span><input id="fq" type="search" autocomplete="off" placeholder="${esc(t('custSearch'))}" value="${esc(F.q)}" data-in="fq"></label>
        <p class="ghead">${esc(t('owingPeople'))}</p>
        <div class="sgroup" id="flist">${whoCards()}</div>`; break;
    case 'np_phone':
      body=`<input class="field tel" type="tel" inputmode="tel" autocomplete="tel" maxlength="20" placeholder="080..." value="${esc(F.np.phone)}" data-in="np.phone" data-autofocus>
        ${('contacts' in navigator && 'select' in (navigator.contacts||{}))?`<button class="photo-btn" data-act="contacts">${svg('contacts')}${esc(t('fromContacts'))}</button>`:''}`;
      primary=`<button class="btn ghost" data-act="npSkip">${esc(t('skip'))}</button><button class="btn grow" data-act="npNext">${esc(t('next'))}</button>`; break;
    case 'np_name':
      body=`<input class="field" type="text" autocomplete="off" maxlength="50" value="${esc(F.np.name)}" data-in="np.name" data-autofocus>`;
      primary=`<button class="btn ghost" data-act="npSkip">${esc(t('skip'))}</button><button class="btn grow" data-act="npNext">${esc(t('next'))}</button>`; break;
    case 'np_biz':
      body=`<input class="field" type="text" autocomplete="off" maxlength="60" value="${esc(F.np.biz)}" data-in="np.biz" data-autofocus>
        ${F.more?`<p class="hint" style="font-weight:600">${esc(t('descQ'))}</p><input class="field" style="font-size:18px" maxlength="80" placeholder="${esc(t('descPh'))}" value="${esc(F.np.desc)}" data-in="np.desc">
          ${F.np.photo?`<img class="thumb" src="${F.np.photo}" alt="">`:''}<button class="photo-btn" data-act="npPhoto">${svg('camera')}${esc(F.np.photo?t('changePhoto'):t('addPhoto'))}</button>`
        :`<button class="photo-btn" data-act="more">${svg('addPerson')}${esc(t('moreDetails'))}</button>`}`;
      primary=`<button class="btn ghost" data-act="npSkip">${esc(t('skip'))}</button><button class="btn grow" data-act="npNext">${esc(t('next'))}</button>`; break;
    case 'dupe':
      body=`<div class="stack">${F.dupes.map(id=>{ const p=L.P[id]; return `<button class="pc" data-act="pickDupe" data-id="${id}">${avatar(p)}<span class="nm"><b>${esc(personLabel(p))}</b><small>${esc(personSub(p))}</small></span><span class="num ${p.balance?'':'zero'}">${esc(fmt(p.balance))}</span></button>`; }).join('')}</div>
        <div class="stack" style="margin-top:14px"><button class="btn block" data-act="pickDupe" data-id="${F.dupes[0]}">${svg('check')}${esc(t('yesSame'))}</button><button class="btn ghost block" data-act="notDupe">${esc(t('noNew'))}</button></div>`; break;
    case 'what': {
      const chips=goodsChips(F.personId);
      if(F.items){
        const tot=itemsKobo();
        body=`${who}${catPicker('flowAddItem',F.items)}<p class="hint">${esc(t('itemsHint'))}</p><div class="items">${F.items.map((it,i)=>`<div class="itrow">
            <input class="inp idesc" maxlength="60" placeholder="${esc(t('itemDesc'))}" aria-label="${esc(t('itemDesc'))}" value="${esc(it.desc)}" data-in="it.${i}.desc">
            <input class="inp iqty" type="number" inputmode="numeric" min="1" placeholder="${esc(t('itemQty'))}" aria-label="${esc(t('itemQty'))}" value="${esc(it.qty)}" data-in="it.${i}.qty">
            <input class="inp iprice" type="number" inputmode="numeric" min="0" placeholder="${esc(t('itemPrice'))}" aria-label="${esc(t('itemPrice'))}" value="${esc(it.price)}" data-in="it.${i}.price">
            <button class="ibx" data-act="itemDel" data-i="${i}" aria-label="${esc(t('cancel'))}">${svg('x')}</button></div>`).join('')}</div>
          <button class="photo-btn" data-act="itemAdd">${svg('goods')}${esc(t('addRow'))}</button>
          <div class="itot"><span>${esc(t('itemsTotal'))}</span><b class="num" id="itot">${esc(fmt(tot))}</b></div>`;
        primary=`<button class="btn grow" data-act="whatNext">${esc(t('next'))}</button>`; break;
      }
      body=`${who}${catPicker('flowAddItem',null)}${chips.length?`<div class="chips">${chips.map(c=>`<button class="chip ${F.desc===c?'on':''}" data-act="goodsChip" data-v="${esc(c)}">${esc(c)}</button>`).join('')}</div>`:''}
        <input class="field" type="text" maxlength="80" placeholder="${esc(t('whatPh'))}" value="${esc(F.desc)}" data-in="desc" ${chips.length?'':'data-autofocus'}>
        ${F.photo?`<img class="thumb" src="${F.photo}" alt="">`:''}
        <div class="rowbtns"><button class="photo-btn" style="margin:0" data-act="goodsPhoto">${svg('camera')}${esc(F.photo?t('changePhoto'):t('addPhoto'))}</button>
        <button class="photo-btn" style="margin:0" data-act="itemsOn">${svg('doc')}${esc(t('addItems'))}</button></div>`;
      primary=`<button class="btn grow" data-act="whatNext">${esc(t('next'))}</button>`; break; }
    case 'amount': {
      const quick=[500,1000,2000,5000,10000,20000];
      body=`${who}<div class="amtbox"><span class="val ${F.amt?'':'zero'}" id="amtv">${amtHtml()}</span>${sayBtn(t('howMuch'), '', 'say', 'amount')}</div>
        ${!credit&&fp?`<p class="amtnote">${esc(t('owesNow'))}: <b>${esc(fmt(fp.balance))}</b></p>`:''}
        ${out?`<p class="amtnote">${esc(t('moneyOut'))}</p>`:''}
        <div class="chips qrow">${!credit&&fp?`<button class="chip on" data-act="fullPay">${esc(t('fullPayment'))}</button>`:''}${quick.map(q=>`<button class="chip" data-act="quick" data-v="${q}">${esc(fmt(q*100))}</button>`).join('')}</div>
        ${keypad('amt')}`;
      primary=`<button class="btn grow" id="amtNext" data-act="amtNext" ${F.amt?'':'disabled'}>${esc(t('next'))}</button>`; break; }
    case 'deposit':
      body=`${who}${priceBox()}
        <div class="tiles" style="margin-top:12px">
          ${[['all','payAll','payAllSub'],['part','payPart','payPartSub'],['none','payNone','payNoneSub']].map(([v,l,sub])=>{ const off=F.walkIn&&v!=='all';
            return `<button class="tile paym ${off?'off':''} ${F.payMode===v?'on':''}" data-act="pickDeposit" data-v="${v}" ${off?'aria-disabled="true"':''} aria-pressed="${F.payMode===v?'true':'false'}"><span class="tic">${svg(l)}</span><span class="pt">${esc(t(l))}<small>${esc(t(sub,fmt(saleTotal())))}</small></span>${svg('chev')}</button>`; }).join('')}
        </div>${F.walkIn?`<p class="hint">${esc(t('walkInOnlyFull'))}</p>`:''}`; break;
    case 'depAmt': {
      const tot=saleTotal(); const half=Math.floor(tot/200)*100;
      body=`${who}<div class="amtbox"><span class="val ${F.dep?'':'zero'}" id="amtv">${amtHtml()}</span>${sayBtn(t('depAmtQ'), '', 'say', 'amount')}</div>
        <p class="amtnote">${esc(t('fullPrice'))}: <b>${esc(fmt(tot))}</b></p>
        <div class="chips qrow">${half>0?`<button class="chip" data-act="quick" data-v="${half/100}">${esc(t('half'))} · ${esc(fmt(half))}</button>`:''}${[1000,5000,10000,20000,50000].filter(q=>q*100<tot).map(q=>`<button class="chip" data-act="quick" data-v="${q}">${esc(fmt(q*100))}</button>`).join('')}</div>
        ${keypad('amt')}`;
      primary=`<button class="btn grow" id="amtNext" data-act="depNext" ${F.dep?'':'disabled'}>${esc(t('next'))}</button>`; break; }
    case 'when': {
      const td=today();
      const opts=[['today',t('today'),td,'calendar'],['week',t('nextWeek'),addDays(td,7),'calendar'],['month',t('endMonth'),endOfMonth(td),'calendar'],['none',t('noDate'),null,'x']];
      body=`${who}<div class="tiles">${opts.map(([k,l,d,ic])=>`<button class="tile" data-act="pickDue" data-k="${k}"><span class="tic owe">${svg(ic)}</span><span>${esc(l)}${d?`<small>${esc(fmtDate(d,true))}</small>`:''}</span></button>`).join('')}</div>
        ${dayPicker('pickDueDate')}`; break; }
    case 'method':
      body=`${who}<div class="tiles three">${[['Cash','cash','cash'],['Transfer','transfer','transfer'],['Other','other','other']].map(([k,l,ic])=>`<button class="tile v" data-act="pickMethod" data-m="${k}"><span class="tic in">${svg(ic)}</span><span>${esc(t(l))}</span></button>`).join('')}</div>
        ${linked()&&can('links')?`<button class="tile pstk" data-act="pickMethod" data-m="Paystack"><span class="tic rem">${svg('bank')}</span><span>${esc(t('plink'))}<small>${esc(t('plinkSub'))}</small></span>${svg('chev')}</button>`:''}`; break;
    case 'alert':
      body=`${who}<div class="notice">${svg('bank')}<span>${esc(fmt(credit?depKobo():amtKobo()))} · ${esc(F.method==='Transfer'?t('transfer'):t('other'))}</span></div>
        ${F.proof?`<img class="thumb" src="${F.proof}" alt="">`:''}
        <button class="photo-btn" data-act="proofPhoto">${svg('camera')}${esc(F.proof?t('changePhoto'):t('addProof'))}</button>
        <div class="stack" style="margin-top:16px"><button class="btn in block" data-act="pickAlert" data-v="yes">${svg('check')}${esc(t('yesEntered'))}</button>
        <button class="btn grey block" data-act="pickAlert" data-v="no">${svg('clock')}${esc(t('notYet'))}</button></div>`; break;
    case 'cat':
      body=`<div class="notice">${svg('wallOut')}<span><b>${esc(fmt(amtKobo()))}</b> · ${esc(t('moneyOut'))}</span></div>
        <div class="ocats">${OUT_CATS.map(([k,ic])=>`<button class="ocat ${F.cat===k?'on':''}" data-act="outCat" data-k="${k}"><span class="oic c-${k}">${svg(ic)}</span><span>${esc(t(k))}</span></button>`).join('')}</div>`; break;
    case 'note':
      body=`<input class="field" type="text" maxlength="60" placeholder="${esc(t('outNotePh'))}" value="${esc(F.note)}" data-in="onote" data-autofocus>`;
      primary=`<button class="btn ghost" data-act="outNoteNext" data-skip="1">${esc(t('skip'))}</button><button class="btn grow" data-act="outNoteNext">${esc(t('next'))}</button>`; break;
    case 'omethod': {
      const td=today(), yd=addDays(td,-1);
      body=`<div class="notice">${svg('wallOut')}<span><b>${esc(fmt(amtKobo()))}</b> · ${esc(F.note||t(F.cat))}</span></div>
        <div class="seg oday"><button class="${F.outDay===td?'on':''}" data-act="outDay" data-d="${td}">${esc(t('today_p'))}</button><button class="${F.outDay===yd?'on':''}" data-act="outDay" data-d="${yd}">${esc(t('yesterdayS'))}</button></div>
        <div class="tiles" style="margin-top:12px">${[['Cash','cash','cash'],['Transfer','transfer','transfer']].map(([k,l,ic])=>`<button class="tile" data-act="outSave" data-m="${k}"><span class="tic outc">${svg(ic)}</span><span>${esc(t(l))}</span></button>`).join('')}</div>`; break; }
    case 'check': body=credit?checkCredit():checkPay(); primary=`<button class="btn grow ${credit&&F.payMode!=='all'?'owe':'in'}" data-act="saveFlow">${svg('check')}${esc(t('save'))}</button>`; break;
  }
  const tag = credit?`<span class="ftag owe">${svg('goods')}${esc(t('newSale'))}</span>`:`<span class="ftag in">${svg('cashIn')}${esc(t('payment'))}</span>`;
  const first = !F.hist.length;
  return `<section class="flow">
    ${navBar({back:'fback', backLabel: first?t('cancel'):t('back'), title: out?t('moneyOut'):credit?t('newSale'):t('payment'), sub:t('stepOf',idx+1,main.length), right:homeBtn()})}
    <div class="progress ${out?'out':credit?'owe':'in'}" role="progressbar" aria-valuemin="1" aria-valuemax="${main.length}" aria-valuenow="${idx+1}"><i style="width:${Math.round((idx+1)/main.length*100)}%"></i></div>
    <div class="q"><div><h1>${esc(qText)}</h1>${sk?`<p class="sub">${esc(t(sk))}</p>`:''}</div>${sayBtn(qText,qk)}</div>
    <div class="fbody">${body}</div>
    ${primary?`<div class="cta">${primary}</div>`:''}
  </section>`;
}
/* The price card on "How much did they pay now?": shows the maths and the two optional controls */
function priceBox(){
  const F=S.F, b=saleBreak(); const rows=[];
  const showSub = b.dk>0 || (b.vat>0 && !b.incl);
  if(showSub) rows.push(`<div class="pb-r"><span>${esc(t('subtotal'))}</span><span class="num">${esc(fmt(b.gross))}</span></div>`);
  if(b.dk>0) rows.push(`<div class="pb-r disc"><span>${esc(t('discount'))} (${esc(pctTxt(b.pct))}%)</span><span class="num">−${esc(fmt(b.dk))}</span></div>`);
  if(b.vat>0 && !b.incl) rows.push(`<div class="pb-r"><span>${esc(t('vatLbl',pctTxt(b.rate)))}</span><span class="num">+${esc(fmt(b.vat))}</span></div>`);
  return `<div class="pbox"><div class="pb-d">${svg('doc')}<span>${esc(F.desc||'—')}</span></div>${rows.join('')}
    <div class="pb-t"><span>${esc(showSub?t('total'):t('fullPrice'))}</span><b class="num">${esc(fmt(b.total))}</b></div>
    ${b.vat>0&&b.incl?`<div class="pb-n">${esc(t('vatOfWhich',pctTxt(b.rate)))}: ${esc(fmt(b.vat))}</div>`:''}
    <div class="pb-a"><button class="mini" data-act="discOpen">${svg('goods')}${esc(b.dk>0?t('discount')+' · '+pctTxt(b.pct)+'%':t('giveDiscount'))}</button>
    ${S.meta.vatOn?`<button class="mini ${F.vat?'on':''}" data-act="vatToggle" aria-pressed="${F.vat?'true':'false'}">${svg(F.vat?'check':'x')}${esc(F.vat?(b.incl?t('vatIncl',pctTxt(b.rate)):t('vatAdd',pctTxt(b.rate))):t('vatOff'))}</button>`:''}</div></div>`;
}
const OUT_CATS=[['cGoods','goods'],['cTransport','car'],['cRent','shop'],['cWorkers','people'],['cFood','food'],['cPhone','phone'],['cHome','home'],['cOther','other']];
/* Money out: its own append-only record; never touches debts or payments */
async function saveOut(method){
  const F=S.F; if(!F || S.busy || usedIdem(F.idem)) return; const amount=amtKobo(); if(amount<=0) return;
  S.busy=true; buzz(20);
  try{
    const e={id:uid('exp'),t:'exp',amount,cat:F.cat||'cOther',note:(F.note||'').trim(),method,day:F.outDay||today(),at:Date.now(),idem:F.idem};
    await commit([e]); endFlow(t('spentSaved',fmt(amount)),[e.id]);
  }catch(err){ console.error(err); toast(t('errSave')); } finally{ S.busy=false; }
}
function dayPicker(act){
  const td=today();
  return `<div class="daypick"><label for="pday"><b>${esc(t('pickDay'))}</b><small>${esc(t('pickDaySub'))}</small></label>
    <div class="dprow"><input id="pday" class="field" type="date" min="${td}" value="${addDays(td,1)}"><button class="btn rem" data-act="${act}">${svg('check')}${esc(t('useDay'))}</button></div></div>`;
}
function amtHtml(){ const k=curKobo(); const {cur,n}=fmtParts(k); return `<span class="cur">${esc(cur)}</span>${esc(n)}`; }
function whoCards(){
  const F=S.F; const credit=F.kind==='credit';
  let list = credit ? customers().slice().sort((a,b)=>b.lastAct-a.lastAct) : [...L.owing].sort((a,b)=>b.balance-a.balance);
  list=list.filter(p=>matches(p,F.q));
  if(!F.q && credit) list=list.slice(0,40);
  if(!list.length) return `<p class="cempty">${esc(F.q?t('noMatch'):t('wNoneYet'))}</p>`;
  const top=topIds();
  return list.map(p=>{ const v=visits(p); const last=p.debts.filter(d=>!d.rev).reduce((a,d)=>Math.max(a,d.at),0);
    const sub=[p.phone, v?t('visitsN',v):'', last?t('lastOn',fmtDate(new Date(last).toISOString().slice(0,10))):''].filter(Boolean).join(' · ');
    return `<button class="crow3" data-act="pickP" data-id="${p.id}"><span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))}${top.has(p.id)?` <i class="topstar" title="${esc(t('topCust'))}">★</i>`:''}</b><small>${esc(sub||personSub(p))}</small></span>${p.balance?`<span class="cowe num">${esc(fmt(p.balance))}</span>`:''}${svg('chev','dchev')}</button>`; }).join('');
}
function goodsChips(pid){
  const cnt=new Map(), mine=new Set();
  for(const d of Object.values(L.debts)){ if(d.rev||!d.desc) continue; cnt.set(d.desc,(cnt.get(d.desc)||0)+1); if(pid&&d.personId===pid) mine.add(d.desc); }
  return [...cnt.keys()].sort((a,b)=>(mine.has(b)-mine.has(a))||(cnt.get(b)-cnt.get(a))).slice(0,8);
}
function checkCredit(){
  const F=S.F; const p=flowPerson(); const isNew=!F.personId && !F.walkIn; const items=F.items?cleanItems():[];
  const pb=saleBreak(); const tot=pb.total, dep=depKobo(), conf=depConfirmed(); const owing = tot-(conf?dep:0);
  const m={Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')}[F.method]||'';
  return `<div class="check">${F.photo?`<img src="${F.photo}" alt="">`:''}
    <div class="hd">${isNew?`<span class="av">${svg('addPerson')}</span>`:avatar(p)}<div><b>${esc(personLabel(p))}</b><small>${esc(isNew?t('newPerson'):personSub(p))}</small></div></div>
    ${F.payMode?`<div class="sentence">${esc(F.payMode==='all'?t('chkAll',personLabel(p),fmt(tot)):F.payMode==='part'?t('chkPart',personLabel(p),fmt(dep),fmt(tot-dep)):t('chkNone',personLabel(p),fmt(tot)))}</div>`:''}
    ${owing>0?`<div style="padding:18px 18px 0;color:var(--mute);font-weight:700">${esc(t('stillOwing'))}</div>
    <div class="bigamt owe num" style="padding-top:6px">${esc(fmt(owing))}</div>`:`<div style="padding:18px 18px 0;color:var(--mute);font-weight:700">${esc(t('paidFull'))}</div>
    <div class="bigamt in num" style="padding-top:6px">${esc(fmt(tot))}</div>`}
    <dl>${items.length?items.map(it=>`<dt>${esc(it.qty>1?it.qty+' × '+it.desc:it.desc)}</dt><dd>${esc(fmt(it.qty*it.price))}</dd>`).join(''):`<dt>${esc(owing>0?t('whatQ'):t('itemCol'))}</dt><dd>${esc(F.desc||'—')}</dd>`}
      ${pb.dk>0?`<dt>${esc(t('subtotal'))}</dt><dd>${esc(fmt(pb.gross))}</dd><dt>${esc(t('discount'))} (${esc(pctTxt(pb.pct))}%)</dt><dd>−${esc(fmt(pb.dk))}</dd>`:''}
      ${pb.vat>0?`<dt>${esc(pb.incl?t('vatOfWhich',pctTxt(pb.rate)):t('vatLbl',pctTxt(pb.rate)))}</dt><dd>${esc(fmt(pb.vat))}</dd>`:''}
      ${pb.dk>0||pb.vat>0?`<dt>${esc(t('total'))}</dt><dd><b>${esc(fmt(tot))}</b></dd>`:''}
      ${dep?`<dt>${esc(t('fullPrice'))}</dt><dd>${esc(fmt(tot))}</dd>
      <dt>${esc(t('paidNow'))}</dt><dd style="color:var(--in-ink)">${esc(fmt(dep))} · ${esc(m)}${conf?'':` <span class="tag-wait">${esc(t('waiting'))}</span>`}</dd>`:''}
      <dt>${esc(owing>0?t('givenOn'):t('date'))}</dt><dd>${esc(fmtDate(today(),true))}</dd>
      ${owing>0?`<dt>${esc(t('payBy'))}</dt><dd>${esc(F.due?fmtDate(F.due,true):t('noDate'))}</dd>`:''}
      <dt>${esc(t('ref'))}</dt><dd>${esc(nextRef())}</dd></dl></div>
    ${dep&&!conf?`<p class="notice">${svg('bank')}${esc(t('alertSub'))}</p>`:''}
    <p class="hint" style="display:flex;gap:8px;align-items:center">${svg('undo')}${esc(t('cancel'))} · 10s</p>`;
}
function checkPay(){
  const F=S.F; const p=L.P[F.personId]; const amt=amtKobo(); const confirmed=F.method==='Cash'||F.alert==='yes';
  const after=confirmed? p.balance-amt : p.balance; const name=esc(personLabel(p));
  return `<div class="check">${F.proof?`<img src="${F.proof}" alt="">`:''}
    <div class="hd">${avatar(p)}<div><b>${name}</b><small>${esc({Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')}[F.method])}${confirmed?'':' · '+esc(t('waiting'))}</small></div></div>
    <div class="sentence">${confirmed?t('paidSentence',name,esc(fmt(amt)),esc(fmt(after))):t('waitSentence',name,esc(fmt(amt)),esc(fmt(after)))}</div></div>`;
}

/* ---------- Flow actions ---------- */
function npNext(skip){
  const F=S.F; const order=['np_phone','np_name','np_biz'];
  if(skip){ const k={np_phone:'phone',np_name:'name',np_biz:'biz'}[F.step]; F.np[k]=''; }
  const i=order.indexOf(F.step);
  if(i<2) return goStep(order[i+1]);
  if(!digits(F.np.phone) && !F.np.name.trim() && !F.np.biz.trim()){ toast(t('needOne')); F.hist=[]; F.step='np_phone'; render(); return; }
  // DEB-3: show possible matches, never merge automatically
  const ph=digits(F.np.phone).slice(-10), nm=F.np.name.trim().toLowerCase(), bz=F.np.biz.trim().toLowerCase();
  F.dupes=L.all.filter(p=>(ph.length>=7 && p.phones.some(x=>digits(x.number).slice(-10)===ph)) || (nm && (p.name||'').toLowerCase()===nm) || (bz && (p.biz||'').toLowerCase()===bz)).map(p=>p.id).slice(0,3);
  goStep(F.dupes.length?'dupe':'what');
}
async function saveFlow(){
  const F=S.F; if(!F || S.busy) return;
  if(usedIdem(F.idem)) return;           // FIN-7: double tap / retry can never save twice
  S.busy=true; buzz(20); const btn=document.querySelector('[data-act="saveFlow"]'); if(btn) btn.disabled=true;
  try{
    const at=Date.now(), day=today(); const recs=[], media=[];
    if(F.kind==='credit'){
      let pid=F.personId;
      if(F.walkIn){ pid=L.walkin?L.walkin.id:null; if(!pid){ pid=uid('per'); recs.push({id:pid,t:'person',walkin:true,name:'',biz:'',desc:'',photoId:null,at,day}); } }
      else if(!pid){
        pid=uid('per'); let photoId=null; if(F.np.photo){ photoId=uid('img'); media.push({id:photoId,data:F.np.photo}); }
        recs.push({id:pid,t:'person',name:F.np.name.trim(),biz:F.np.biz.trim(),desc:F.np.desc.trim(),photoId,at,day});
        if(digits(F.np.phone)) recs.push({id:uid('ph'),t:'phone',personId:pid,number:F.np.phone.trim(),at,day});
      }
      let gp=null; if(F.photo){ gp=uid('img'); media.push({id:gp,data:F.photo}); }
      const items=F.items?cleanItems():null;
      const pb=saleBreak();
      const debt={id:uid('debt'),t:'debt',ref:nextRef(),personId:pid,desc:F.desc.trim(),photoId:gp,amount:pb.total,day,due:F.payMode==='all'?null:(F.due||null),at:at+1,idem:F.idem};
      if(items && items.length) debt.items=items;
      if(F.quoteId) debt.quoteId=F.quoteId;
      if(pb.dk>0 || pb.vat>0) debt.price={gross:pb.gross, disc:pb.dk, pct:pb.pct, mode:F.disc?F.disc.mode:null, vat:pb.vat, rate:pb.rate, incl:pb.incl};
      if(pb.vat>0) debt.tin=S.meta.vatTin||'';
      if(debt.amount<=0) throw new Error('amount');
      if(F.walkIn && F.payMode!=='all') throw new Error('walkin');
      recs.push(debt);
      const targets=[]; const dep=depKobo();
      if(dep>0){
        if(dep>debt.amount || (dep===debt.amount && F.payMode!=='all')) throw new Error('deposit');
        const conf=depConfirmed();
        let proofId=null; if(F.proof){ proofId=uid('img'); media.push({id:proofId,data:F.proof}); }
        const pay={id:uid('pay'),t:'pay',personId:pid,amount:dep,method:F.method,state:conf?'Confirmed':'Waiting',proofId,forDebt:debt.id,day,at:at+2,idem:F.idem+':dep'};
        if(conf) pay.rc=nextRC();
        recs.push(pay); targets.push(pay.id);
        if(conf) recs.push({id:uid('app'),t:'app',payId:pay.id,debtId:debt.id,personId:pid,amount:dep,at:at+2});
      }
      targets.push(debt.id);
      await commit(recs,media);
      const owing = debt.amount-(depConfirmed()?dep:0);
      endFlow(owing>0?`${t('saved')} · ${t('stillOwing')} ${fmt(owing)}`:`${t('saleSaved')} · ${t('paidFull')}`, targets);
      const pay=targets.length>1 ? L.pays[targets[0]] : null;
      if(F.method==='Paystack' && pay) startPlink(pay.id); else openDocs(pid, pay&&pay.state==='Confirmed'?pay.id:null, owing>0?debt.id:null);
      if(debt.due) setTimeout(()=>maybeAskNotif(debt.due),10500);
    } else {
      const p=L.P[F.personId]; const amount=amtKobo();
      if(amount<=0) throw new Error('amount');
      if(amount>p.balance){ S.modal={kind:'overpay',bal:p.balance}; S.F.step='amount'; render(); return; }   // PAY-8
      const confirmed = F.method==='Cash' || F.alert==='yes';
      let proofId=null; if(F.proof){ proofId=uid('img'); media.push({id:proofId,data:F.proof}); }
      const pay={id:uid('pay'),t:'pay',personId:p.id,amount,method:F.method,state:confirmed?'Confirmed':'Waiting',proofId,day,at,idem:F.idem};
      if(confirmed) pay.rc=nextRC();
      recs.push(pay);
      if(confirmed){ const apps=buildApps(p.id,pay.id,amount); if(!apps){ S.modal={kind:'overpay',bal:p.balance}; render(); return; } recs.push(...apps); }
      await commit(recs,media);
      endFlow(`${t('saved')} · ${fmt(amount)}${confirmed?'':' · '+t('waiting')}`, [pay.id]);
      if(F.method==='Paystack') startPlink(pay.id); else if(confirmed) openDocs(p.id, pay.id, null, 'pay');
    }
  }catch(e){ console.error(e); toast(t('errSave')); }
  finally{ S.busy=false; }
}
function endFlow(label, targets){
  const F=S.F; S.F=null; S.view=F.ret; S.q=''; if(F.ret.v==='home') S.enterList=true;
  setUndo(label, targets);
  render();
}
let undoTimer=null;
function setUndo(label, targets){
  clearTimeout(undoTimer); S.undo={label,targets};
  undoTimer=setTimeout(()=>{ S.undo=null; const u=document.querySelector('.undo'); if(u) u.remove(); maybeAskBackup(); },10000);
}
/* BAK-1: ask once after the 10th record — after the Cancel window closes, so it never hides Cancel */
function maybeAskBackup(){
  if(recordCount()>=10 && !S.meta.backupAsked && !S.modal && S.view.v!=='flow' && S.meta.onboarded){
    S.modal={kind:'backupAsk'}; saveMeta({backupAsked:true}); speak(t('backupAsk'),'backupAsk'); render();
  }
}
async function reverse(target, reason){
  const day=today(), at=Date.now();
  for(const r of S.recs.values()) if(r.t==='rev' && r.target===target) return false;
  const x=L.debts[target]||L.pays[target]||(L.exps&&L.exps[target]); if(!x) return false;
  if(L.debts[target] && L.debts[target].apps.length) return 'blocked';     // FIN-6
  await commit([{id:uid('rev'),t:'rev',target,personId:x.personId,reason,day,at}]);
  return true;
}
