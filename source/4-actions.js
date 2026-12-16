/* =====================================================================
   Part 4: actions, documents, backup, PIN, boot
   ===================================================================== */
let toastTimer=null;
function toast(msg){ const el=$('#toast'); el.innerHTML=`<div role="status">${esc(msg)}</div>`; clearTimeout(toastTimer); toastTimer=setTimeout(()=>{el.innerHTML='';},3200); }
function pushNav(){ try{ if(!history.state||!history.state.r) history.pushState({r:1},''); }catch(e){} }
/* Back-gesture preview. Android shows a picture of the screen that Back would go to. Earlier
   entries in the phone's history (older visits, older versions of the app) made that picture an
   old screen. Now Paychase always keeps one entry of its own on top while it is open, so Back
   never leaves to an old entry; and each time Home shows, the entry underneath is re-taken so
   its picture is the Home you are looking at now. */
function homeGuard(refresh){ try{
  if(S.locked || !S.meta.onboarded || S.ignorePop) return;
  const has=history.state && history.state.r;
  if(!has){ history.pushState({r:1},''); return; }
  if(refresh && S.view.v==='home' && !document.querySelector('.drawer.open')){ S.ignorePop='repush'; history.back(); setTimeout(()=>{ if(S.ignorePop==='repush'){ S.ignorePop=false; if(!(history.state&&history.state.r)) history.pushState({r:1},''); } },700); }
}catch(e){} }
function go(view){ stopSpeak(); if(view.v==='owing' && S.meta.owingSeenDay!==today()) saveMeta({owingSeenDay:today()}); S.view=view; if(view.v==='home') S.enterList=true; if(view.v!=='home') pushNav(); render(); window.scrollTo(0,0); }

const A = {
  hideBal:async()=>{ buzz(6); await saveMeta({hideBal:!S.meta.hideBal}); render(); },
  /* navigation */
  go:(d)=>go({v:d.v}), home:()=>go({v:'home'}), person:(d)=>go({v:'person',id:d.id}),
  scrim:(d,e)=>{ if(e.target.classList.contains('scrim') && S.modal && !['didSend','restore'].includes(S.modal.kind)){ S.modal=null; render(); } },
  closeModal:()=>{ S.modal=null; render(); },
  say:(d)=>{
    if(S.speaking && S.speaking===d.sid){ stopSpeak(); return; }
    const text = d.sid==='amount' && S.F ? (curKobo()?sayAmount(curKobo()):d.text) : d.text;
    speak(text, d.k, true, d.sid);
  },
  toggleVoice:async()=>{ const on=!S.meta.voice; await saveMeta({voice:on}); if(on) speak(t('voiceOn'),'voiceOn',true); else { stopSpeak(); } toast(on?t('voiceOn'):t('voiceOff')); render(); },
  toggleTheme:async()=>{ const dark=document.documentElement.dataset.theme==='dark'; await saveMeta({theme:dark?'light':'dark'}); applyTheme(); render(); },
  goBack:()=>goBack(false),
  guideJump:(d,e)=>{ if(e) e.preventDefault(); const el=document.getElementById('g-step-'+d.n); if(el){ el.scrollIntoView({behavior:'smooth',block:'start'}); el.classList.remove('flash'); void el.offsetWidth; el.classList.add('flash'); } },
  drawer:()=>toggleDrawer(),
  drawerClose:()=>toggleDrawer(false),
  noop:()=>{},
  owingFilter:(d)=>{ S.owingFilter=d.v; S.oq=''; S.enterList=true; render(); },
  custToggle:(d)=>{ buzz(6); stopSpeak(); S.openCust = S.openCust===d.pid ? null : d.pid; S.custAll=null; const y=window.scrollY; render(); window.scrollTo(0,y); custReveal(); },
  custOpen:(d)=>{ buzz(6); S.openCust=d.pid; S.custAll=null; S.oq=''; const p=L.P[d.pid]; S.owingFilter = p&&p.balance===0 ? 'paid' : 'all'; go({v:'owing'}); custReveal(); },
  custAll:(d)=>{ S.custAll=d.pid; const y=window.scrollY; render(); window.scrollTo(0,y); },
  oqClear:()=>{ S.oq=''; render(); const i=$('#oq'); if(i) i.focus(); },
  shopSec:(d)=>{ buzz(6); go({v:'shop', sec:d.v||''}); },
  owingSort:(d)=>{ S.owingSort=d.v; S.enterList=true; render(); },
  goHome:()=>goHome(),
  leaveFlow:()=>{ S.modal=null; S.F=null; S.compose=null; stopSpeak(); go({v:'home'}); },
  tab:(d)=>{ buzz(6); if(d.v==='owing') S.enterList=true; const cur=TAB_OF[S.view.v]; if(cur===d.v && S.view.v===d.v){ window.scrollTo({top:0,behavior:'smooth'}); return; } S.F=null; S.compose=null; S.modal=null; go({v:d.v}); },
  setSize:async(d)=>{ await saveMeta({textSize:d.val}); applyTheme(); render(); },
  setHand:async(d)=>{ await saveMeta({hand:d.val}); applyTheme(); render(); toast(d.val==='left'?t('handLeft'):t('handRight')); },
  setPlainBg:async(d)=>{ await saveMeta({plainBg:d.val==='1'}); render(); },
  setTheme:async(d)=>{ await saveMeta({theme:d.val}); applyTheme(); render(); },
  period:(d)=>{ S.period=d.p; render(); },

  /* flows */
  startCredit:(d)=>{ speak(t('newSale'),'newSale'); startFlow('credit', d.pid); },
  startOut:()=>{ speak(t('moneyOut'),'moneyOut'); startFlow('out'); },
  outCat:(d)=>{ S.F.cat=d.k; goStep(d.k==='cOther'?'note':'omethod'); },
  outNoteNext:(d)=>{ if(d.skip) S.F.note=''; goStep('omethod'); },
  outDay:(d)=>{ S.F.outDay=d.d; render(); },
  outSave:(d)=>saveOut(d.m),
  noSpend:async()=>{ await saveMeta({noSpend:today()}); render(); },
  startPay:(d)=>{ speak(t('payment'),'payment'); startFlow('pay', d.pid); },
  fback:()=>{ if(S.view.v==='compose'){ const b=S.compose.back; S.compose=null; S.view=b; render(); return; } flowBack(); },
  pickP:(d)=>{ S.F.personId=d.id; S.F.walkIn=false; goStep(S.F.kind==='credit'?'what':'amount'); },
  whoRet:()=>{ const i=$('#fq'); if(i){ i.scrollIntoView({behavior:'smooth',block:'center'}); setTimeout(()=>i.focus(),250); } },
  walkIn:()=>{ S.F.walkIn=true; S.F.personId=null; S.F.payMode='all'; goStep('what'); },
  np:()=>{ S.F.walkIn=false; S.F.np={phone:'',name:'',biz:'',desc:'',photo:null}; S.F.np.phone = digits(S.F.q).length>=7 ? S.F.q : ''; if(!S.F.np.phone && S.F.q) S.F.np.name=S.F.q; goStep('np_phone'); },
  npNext:()=>npNext(false), npSkip:()=>npNext(true),
  more:()=>{ S.F.more=true; render(); },
  npPhoto:()=>pickPhoto(u=>{ S.F.np.photo=u; render(); }),
  contacts:async()=>{ try{ const [c]=await navigator.contacts.select(['name','tel'],{multiple:false}); if(c){ if(c.tel&&c.tel[0]) S.F.np.phone=c.tel[0]; if(c.name&&c.name[0]) S.F.np.name=c.name[0]; render(); } }catch(e){} },
  pickDupe:(d)=>{ S.F.personId=d.id; goStep('what'); },
  notDupe:()=>{ S.F.personId=null; goStep('what'); },
  goodsChip:(d)=>{ S.F.desc=d.v; render(); },
  goodsPhoto:()=>pickPhoto(u=>{ S.F.photo=u; render(); }),
  whatNext:()=>{
    const F=S.F;
    if(F.items){ const it=cleanItems(); if(!it.length){ toast(t('needItem')); speak(t('needItem')); return; }
      const tot=it.reduce((s,x)=>s+x.qty*x.price,0); F.amt=String(Math.round(tot/100)); F.desc=it.map(x=>x.qty>1?`${x.qty} × ${x.desc}`:x.desc).join(', ').slice(0,120); goStep('deposit'); return; }
    if(!F.desc.trim() && !F.photo){ toast(t('needWhat')); return; } goStep('amount'); },
  itemsOn:()=>{ const F=S.F; F.items=[{desc:F.desc.trim(),qty:'1',price:F.amt||''},{desc:'',qty:'1',price:''}]; render(); },
  itemAdd:()=>{ S.F.items.push({desc:'',qty:'1',price:''}); render(); const r=document.querySelectorAll('.idesc'); if(r.length) r[r.length-1].focus(); },
  itemDel:(d)=>{ const F=S.F; F.items.splice(+d.i,1); if(!F.items.length) F.items=null; render(); },
  key:(d)=>keyPress(d.mode, d.k),
  quick:(d)=>{ S.F[amtField()]=String(d.v); updAmt(); speak(sayAmount(curKobo())); },
  fullPay:()=>{ const p=L.P[S.F.personId]; S.F.amt=String(Math.round(p.balance/100)); updAmt(); speak(t('fullPayment')+'. '+sayAmount(p.balance)); },
  amtNext:()=>{
    const F=S.F, k=amtKobo(); if(k<=0) return;
    if(F.kind==='out'){ goStep('cat'); return; }
    if(F.kind==='pay'){ const p=L.P[F.personId]; if(k>p.balance){ S.modal={kind:'overpay',bal:p.balance}; render(); speak(t('moreThanOwe'),'moreThanOwe'); return; } goStep('method'); }
    else goStep('deposit');
  },
  pickDeposit:(d,e)=>{ const F=S.F;
    if(F.walkIn && d.v!=='all'){ S.modal={kind:'msg',title:t('walkInOnlyFull')}; render(); speak(t('walkInOnlyFull')); return; }
    const el=e&&e.target&&e.target.closest('.paym');
    if(el && !d.go){ document.querySelectorAll('.paym').forEach(x=>x.classList.toggle('on',x===el)); buzz(10);
      const sent=t({all:'sentAll',part:'sentPart',none:'sentNone'}[d.v]); const h=document.querySelector('.flow .q h1'); if(h){ h.textContent=sent; h.classList.add('done'); } speak(sent, {all:'sentAll',part:'sentPart',none:'sentNone'}[d.v]);
      setTimeout(()=>{ if(S.F===F && F.step==='deposit') A.pickDeposit({...d,go:1}); }, window.__flashMs!=null?window.__flashMs:650); return; }
    F.payMode=d.v; F.method=null; F.alert=null; F.proof=null;
    if(d.v==='none'){ F.dep=''; goStep('when'); }
    else if(d.v==='all'){ F.dep=String(Math.round(saleTotal()/100)); F.due=null; goStep('method'); }
    else { if(F.dep && depKobo()>=saleTotal()) F.dep=''; goStep('depAmt'); } },
  depNext:()=>{ const k=depKobo(); if(k<=0) return; if(k>=saleTotal()){ S.modal={kind:'msg',title:t('depTooBig'),btn:t('changeAmount')}; render(); speak(t('depTooBig')); return; } goStep('method'); },
  /* discount sheet (applies before All / Part / Nothing) */
  discOpen:()=>{ const d=S.F.disc; S.modal={kind:'disc', mode:d?d.mode:'pct', v:d?String(d.v):'', warn:false}; render(); speak(t('discountQ')); },
  discMode:(d)=>{ S.modal.mode=d.m; S.modal.v=''; S.modal.warn=false; render(); },
  discPick:(d)=>{ S.modal.v=d.v; S.modal.warn=false; render(); },
  discApply:(d)=>{
    const m=S.modal, v=parseFloat(String(m.v).replace(',','.'))||0, gross=amtKobo();
    if(v<=0){ S.F.disc=null; S.modal=null; render(); return; }
    const disc={mode:m.mode, v:m.mode==='pct'?Math.round(v*10)/10:Math.round(v)};
    const dk=priceBreak(gross,disc,false).dk;
    if(dk>=gross){ toast(t('discFree')); speak(t('discFree')); return; }
    if(dk*2>gross && !d.ok){ m.warn=true; render(); speak(t('discBig')); return; }
    S.F.disc=disc; S.modal=null; render(); speak(t('total')+'. '+sayAmount(saleTotal()));
  },
  discRemove:()=>{ S.F.disc=null; S.modal=null; render(); },
  setPhoneWa:async(d)=>{ await saveMeta({phoneWa:d.val==='1'}); render(); },
  socAdd:async()=>{ const l=socialRows().map(x=>({...x})); if(l.length<3) l.push({plat:'Instagram',handle:''}); await saveMeta({bizSocials:l}); render(); },
  socDel:async(d)=>{ const l=socialRows().map(x=>({...x})); l.splice(+d.i,1); await saveMeta({bizSocials:l}); render(); },
  setVat:async(d)=>{ await saveMeta({vatOn:d.val==='1'}); render(); },
  setVatIncl:async(d)=>{ await saveMeta({vatIncl:d.val==='1'}); render(); },
  vatCheck:()=>{ S.modal={kind:'vatcheck', step:'band', a:{}}; render(); speak(t('vq1')); },
  vatAns:async(d)=>{ const m=S.modal; const st=m.step; m.a[st]=d.v;
    if(st==='band'){ m.step='prof'; render(); speak(t('vq2')); return; }
    if(st==='prof'){ m.step='reg'; render(); speak(t('vq3')); return; }
    const a=m.a; let res;
    if(a.reg==='yes') res='reg';
    else if(a.prof==='yes' || a.band==='b3') res='must';
    else if(a.band==='b4') res='unsure';
    else if(a.band==='b2' || sales12()>=VAT_LIMIT*0.8) res='close';
    else res='exempt';
    m.step='res'; m.res=res; await saveMeta({vatBand:a.band, vatProf:a.prof, vatRegAns:a.reg, vatCheckedAt:today()}); render();
    const R={exempt:'vrExempt',close:'vrClose',must:'vrMust',unsure:'vrUnsure',reg:'vrReg'}[res]; speak(t(R)); },
  vatTurnOn:async()=>{ S.modal=null; await saveMeta({vatOn:true}); render(); setTimeout(()=>document.getElementById('vtin')?.focus(),200); },
  vatCsv:(d)=>{
    const ym=d.m, rows=[['Date','Ref','Customer','Subtotal','Discount','VAT','Total']];
    const q=v=>'"'+String(v).replace(/"/g,'""')+'"', n=k=>(k/100).toFixed(2);
    for(const x of Object.values(L.debts).filter(x=>!x.rev && x.day.slice(0,7)===ym).sort((a,b)=>a.at-b.at)){ const pr=x.price||{}; rows.push([x.day,x.ref,personLabel(L.P[x.personId]||{}),n(pr.gross||x.amount),n(pr.disc||0),n(pr.vat||0),n(x.amount)]); }
    const tot=Object.values(L.debts).filter(x=>!x.rev&&x.day.slice(0,7)===ym).reduce((s,x)=>s+((x.price&&x.price.vat)||0),0);
    rows.push([]); rows.push(['','','VAT total','','',n(tot),'']); rows.push(['',S.meta.shopName||'', 'TIN '+(S.meta.vatTin||''),'','','','']);
    const blob=new Blob(['\ufeff'+rows.map(r=>r.map(q).join(',')).join('\r\n')],{type:'text/csv'});
    const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download=`paychase-vat-${ym}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); toast(t('saved'));
  },
  vatToggle:()=>{ S.F.vat=!S.F.vat; render(); },
  pickDueDate:()=>{ const v=($('#pday')||{}).value; if(!v||v<today()){ toast(t('pickDay')); return; } S.F.due=v; goStep('check'); },
  promiseFor:(d)=>{ S.modal={kind:'promise',personId:d.pid,debt:d.debt||null}; render(); },
  setPromise:(d)=>{ const td=today(); savePromise({tomorrow:addDays(td,1),week:addDays(td,7),month:endOfMonth(td)}[d.k]); },
  setPromiseDate:()=>{ const v=($('#pday')||{}).value; if(!v||v<today()){ toast(t('pickDay')); return; } savePromise(v); },
  dueSend:(d)=>{ S.modal=null; S.fromDue=true; A.composeFor(d); },
  notifOn:()=>enableNotifications(),
  pickDue:(d)=>{ const td=today(); S.F.due={today:td,week:addDays(td,7),month:endOfMonth(td),none:null}[d.k]; goStep('check'); },
  pickMethod:(d)=>{ S.F.method=d.m; S.F.alert=null; const after=S.F.kind==='credit'&&S.F.payMode!=='all'?'when':'check'; goStep(d.m==='Cash'?after:'alert'); },
  proofPhoto:()=>pickPhoto(u=>{ S.F.proof=u; render(); }),
  pickAlert:(d)=>{ S.F.alert=d.v; goStep(S.F.kind==='credit'&&S.F.payMode!=='all'?'when':'check'); },
  saveFlow:()=>saveFlow(),
  undo:async()=>{
    const u=S.undo; if(!u) return; S.undo=null; clearTimeout(undoTimer); if(S.modal && S.modal.kind==='docs') S.modal=null;
    for(const id of u.targets) await reverse(id,'undo');
    toast(t('cancelled')); render(); maybeAskBackup();
  },

  /* waiting transfers (PAY-5) */
  arrived:async(d)=>{
    if(S.busy) return; const y=L.pays[d.id]; if(!y||y.state!=='Waiting'||y.rev) return; S.busy=true;
    try{
      const apps=buildApps(y.personId,y.id,y.amount,y.forDebt);
      if(!apps){ S.modal={kind:'msg',title:t('moreThanOweNow')}; render(); return; }
      await commit([{id:'pst_'+y.id,t:'pstate',payId:y.id,state:'Confirmed',rc:nextRC(),at:Date.now(),day:today()}, ...apps]);
      const p=L.P[y.personId]; render();
      const dd=y.forDebt&&L.debts[y.forDebt]; openDocs(p.id, y.id, dd&&dd.bal>0?dd.id:null, 'pay');
    } finally { S.busy=false; }
  },
  notcome:async(d)=>{
    if(S.busy) return; const y=L.pays[d.id]; if(!y||y.state!=='Waiting') return; S.busy=true;
    try{ await commit([{id:'pst_'+y.id,t:'pstate',payId:y.id,state:'Rejected',at:Date.now(),day:today()}]); render(); } finally { S.busy=false; }
  },

  /* person page */
  changeNumber:(d)=>{ S.modal={kind:'number',personId:d.id}; render(); },
  saveNumber:async()=>{
    const v=($('#numin')||{}).value||''; if(digits(v).length<7){ toast(t('phoneQ')); return; }
    const pid=S.modal.personId; await commit([{id:uid('ph'),t:'phone',personId:pid,number:v.trim(),at:Date.now(),day:today()}]);
    if(S.compose && S.compose.personId===pid) S.compose.phone=v.trim();
    S.modal=null; toast(t('saved')); render();
  },
  cancelRec:(d)=>{
    const x=L.debts[d.id]||L.pays[d.id]; if(!x) return;
    if(L.debts[d.id] && x.apps.length){ S.modal={kind:'msg',title:t('blockedDebt')}; render(); speak(t('blockedDebt')); return; }
    S.modal={kind:'cancelRec',id:d.id,label:`${x.ref||t('payment')} · ${x.desc||''} · ${fmt(x.amount)}`}; render();
  },
  doCancel:async(d)=>{ const id=S.modal.id; S.modal=null; const r=await reverse(id,d.r); if(r==='blocked') S.modal={kind:'msg',title:t('blockedDebt')}; else if(r) toast(t('cancelled')); render(); },
  brandUp:(d)=>{ const key={logo:'bizLogo',sign:'bizSign',stamp:'bizStamp'}[d.k]; pickBrand(d.k, async r=>{ await saveMeta({[key]:r.url}); toast(r.cleaned?t('imgCleaned'):t('saved')); render(); }); },
  brandDel:async(d)=>{ const key={logo:'bizLogo',sign:'bizSign',stamp:'bizStamp'}[d.k]; await saveMeta({[key]:null}); render(); },
  previewDoc:async()=>{
    try{ const amt=2500000, day=today();
      const p={id:'sample', name:t('sampleCustomer'), biz:'', phone:'0800 000 0000', balance:0, phones:[]};
      const sale={id:'s', ref:'RM-0000', desc:t('sampleItem'), amount:amt, bal:0, paidAmt:amt, items:[{desc:t('sampleItem'),qty:1,price:amt}], day};
      const y={id:'y', rc:'RC-0000', amount:amt, method:'Transfer', state:'Confirmed', day, apps:[], forDebt:'s'};
      const r=await makeDoc(null,{p,sale,y}); S.modal={kind:'doc',...r}; render();
    }catch(e){ console.error(e); toast(t('errDoc')); } },
  docsShare:(d)=>docsShare(+d.i), docsSave:(d)=>{ const x=S.modal.docs[+d.i]; const a=document.createElement('a'); a.href=x.url; a.download=x.file; document.body.appendChild(a); a.click(); a.remove(); },
  docsPdf:(d)=>{ const x=S.modal.docs[+d.i]; $('#print').innerHTML=`<img src="${x.url}" alt="">`; setTimeout(()=>{ try{ window.print(); }catch(e){ toast(t('cantShare')); } },60); },
  shareDoc:async(d)=>{ try{ const r=await makeDoc(d.id); S.modal={kind:'doc',...r}; render(); }catch(e){ console.error(e); toast(t('errDoc')); } },
  docShare:async()=>{
    const m=S.modal; try{
      const f=new File([m.blob], m.file, {type:'image/png'});
      if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f], title:m.title}); return; }
    }catch(e){ if(e && e.name==='AbortError') return; }
    toast(t('cantShare'));
  },
  docSave:()=>{ const m=S.modal; const a=document.createElement('a'); a.href=m.url; a.download=m.file; document.body.appendChild(a); a.click(); a.remove(); },
  docPdf:()=>{ const m=S.modal; $('#print').innerHTML=`<img src="${m.url}" alt="">`; setTimeout(()=>{ try{ window.print(); }catch(e){ toast(t('cantShare')); } },60); },

  /* remind (REM, FUP) */
  openRemind:()=>{ if(S.meta.fupShown!==today()) saveMeta({fupShown:today()}); speak(t('remind'),'remind'); go({v:'remind'}); },
  composeFor:(d)=>{
    const p=L.P[d.pid]; if(!p) return;
    if(!p.balance){ toast(t('emptyTitle')); return; }
    const tone=remTone(p); S.compose={personId:p.id, phone:p.phone, lang:S.meta.remLang, tone, msg:reminderText(p,S.meta.remLang,tone), edited:false, back:{...S.view}};
    go({v:'compose'}); speak(t('msgSub'),'msgSub');
  },
  remLang:(d)=>{ const c=S.compose; c.lang=d.l; c.msg=reminderText(L.P[c.personId],d.l,c.tone); c.edited=false; render(); },
  remTone:(d)=>{ const c=S.compose; c.tone=d.v; c.msg=reminderText(L.P[c.personId],c.lang,c.tone); c.edited=false; render(); },
  send:(d)=>{
    const c=S.compose; if(!c.phone) return; const ch=d.ch;
    // SMS gets the one-message version unless the owner changed the words herself
    const msg=encodeURIComponent(ch==='SMS' && !c.edited ? reminderText(L.P[c.personId],c.lang,c.tone,true) : c.msg);
    let num=digits(c.phone); if(num.length===11 && num[0]==='0') num='234'+num.slice(1); else if(num.length===10) num='234'+num;
    const url = ch==='WhatsApp' ? `https://wa.me/${num}?text=${msg}` : `sms:${c.phone.replace(/[^\d+]/g,'')}?&body=${msg}`;
    S.modal={kind:'didSend',personId:c.personId,channel:ch};             // REM-6: always ask, never assume
    const a=document.createElement('a'); a.href=url; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove();
    setTimeout(render,400);
  },
  sentYes:async()=>{
    const m=S.modal, c=S.compose; const p=L.P[m.personId];
    await commit([{id:uid('rem'),t:'rem',personId:p.id,debts:p.debts.filter(x=>!x.rev&&x.bal>0).map(x=>x.id),channel:m.channel,sent:true,total:p.balance,to:c?c.phone:p.phone,at:Date.now(),day:today()}]);
    S.compose=null; const back=c?c.back:{v:'home'}; S.view=back; toast(t('reminderVia',m.channel));
    S.modal = p.balance>0 ? {kind:'promise',personId:p.id,ask:true} : null;   // ask for the new pay day they gave
    render();
  },
  sentNo:()=>{ S.modal=null; render(); },
  fupLater:(d)=>{ S.modal={kind:'later',personId:d.pid}; render(); },
  fupLaterSet:async(d)=>{
    const pid=S.modal.personId; let until;
    if(d.h==='4') until=Date.now()+4*3600e3; else { until=new Date(`${addDays(today(),1)}T${S.meta.dailyTime||'08:00'}:00`).getTime(); }
    await commit([{id:uid('fup'),t:'fup',personId:pid,action:'later',until,at:Date.now(),day:today()}]); S.modal=null; render();
  },
  fupSkip:async(d)=>{ await commit([{id:uid('fup'),t:'fup',personId:d.pid,action:'skip',at:Date.now(),day:today()}]); if(S.modal&&S.modal.kind==='dueNow'&&!L.due.length) S.modal=null; render(); },

  /* onboarding + settings */
  pickLang:async(d)=>{ S.meta.lang=d.l; S.meta.remLang=d.l; render(); speak(T[d.l].greet,'greet',true); },
  onb:(d)=>{ if(d.skip) S.meta.shopName=''; S.view={...S.view, onb:d.to}; render(); },
  pickCur:(d)=>{ S.meta.currency=d.c; render(); },
  finishOnb:async()=>{ await saveMeta({onboarded:true, legalV:LEGAL.v, legalAt:Date.now()}); S.view={v:'home'}; render(); speak(t('emptyBody'),'emptyBody'); },
  shopPhoto:()=>pickPhoto(async u=>{ S.meta.shopPhoto=u; if(S.meta.onboarded) await saveMeta({shopPhoto:u}); render(); }),
  setLang:async(d)=>{ await saveMeta({lang:d.val}); document.documentElement.lang=d.val==='pcm'?'pcm':d.val; render(); },
  resetLang:async()=>{ await saveMeta({lang:'en'}); document.documentElement.lang='en'; render(); toast(t('resetDone')); },
  setRemLang:async(d)=>{ await saveMeta({remLang:d.val}); render(); },
  setVoice:async(d)=>{ await saveMeta({voice:d.val==='1'}); render(); },
  exportBackup:()=>exportBackup(), importBackup:()=>importBackup(), doRestore:()=>doRestore(),
  setPin:()=>{ if(digits(S.meta.shopPhone).length<7){ S.modal={kind:'msg',title:t('needShopPhone')}; render(); return; } S.modal={kind:'pinSet',entry:'',first:null}; render(); },
  removePin:async()=>{ await saveMeta({pinHash:null}); toast(t('saved')); render(); },
  forgotPin:()=>{ S.modal={kind:'forgot'}; render(); },
  doForgot:async()=>{ const v=digits(($('#fgin')||{}).value).slice(-10); if(v.length>=7 && v===digits(S.meta.shopPhone).slice(-10)){ S.locked=false; S.modal=null; await saveMeta({pinHash:null}); render(); } else toast(t('pinWrong')); },
  demo:()=>loadDemo(), demoRemove:()=>removeDemo(),
};

function updAmt(){
  const f=amtField(); const v=$('#amtv'); if(v){ v.innerHTML=amtHtml(); v.classList.toggle('zero',!S.F[f]); }
  const n=$('#amtNext'); if(n) n.disabled=!S.F[f];
}
async function keyPress(mode,k){
  buzz(8);
  if(mode==='amt'){
    const fld=amtField(); let a=S.F[fld];
    if(k==='bs') a=a.slice(0,-1);
    else if(k==='000'){ if(a) a+='000'; }
    else if(!(a==='' && k==='0')) a+=k;
    if(a.length>10){ toast(t('tooMany')); return; }
    S.F[fld]=a; updAmt(); return;
  }
  if(mode==='pin'){
    let e=S.pinEntry||''; e = k==='bs'?e.slice(0,-1):(e+k).slice(0,4); S.pinEntry=e; render();
    if(e.length===4){ const h=await hashPin(e); S.pinEntry=''; if(h===S.meta.pinHash){ S.locked=false; } else toast(t('pinWrong')); render(); }
    return;
  }
  if(mode==='pinSet'){
    const m=S.modal; let e=m.entry||''; e = k==='bs'?e.slice(0,-1):(e+k).slice(0,4); m.entry=e; render();
    if(e.length===4){
      if(!m.first){ m.first=e; m.entry=''; render(); }
      else if(m.first===e){ await saveMeta({pinHash:await hashPin(e)}); S.modal=null; toast(t('saved')); render(); }
      else { m.first=null; m.entry=''; toast(t('pinMismatch')); render(); }
    }
  }
}

/* ---------- Share invoice / receipt (SHR) — drawn on device ---------- */
function roundRect(g,x,y,w,h,r){ g.beginPath(); g.moveTo(x+r,y); g.arcTo(x+w,y,x+w,y+h,r); g.arcTo(x+w,y+h,x,y+h,r); g.arcTo(x,y+h,x,y,r); g.arcTo(x,y,x+w,y,r); g.closePath(); }
function loadImg(src){ return new Promise(r=>{ if(!src) return r(null); const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; }); }
function wrapText(g, text, x, y, maxW, lh){
  const words=String(text).split(/\s+/); let line='', yy=y;
  for(const w of words){ const tst=line?line+' '+w:w; if(g.measureText(tst).width>maxW && line){ g.fillText(line,x,yy); line=w; yy+=lh; } else line=tst; }
  if(line) g.fillText(line,x,yy); return yy;
}
/* Receipts and invoices after a sale, a payment or a confirmed transfer (one sheet, both papers) */
async function openDocs(personId, payId, debtId, ctx){
  const ids=[payId,debtId].filter(Boolean); if(!ids.length || window.__skipDocs) return;   // __skipDocs: older automated tests only
  try{
    const docs=[]; for(const id of ids){ const r=await makeDoc(id); docs.push({...r, id, kind:id===payId?'receipt':'invoice'}); }
    if(S.view.v==='flow') return;
    S.modal={kind:'docs', personId, docs, ctx:ctx||'sale'}; render();
  }catch(e){ console.error(e); toast(t('errDoc')); }
}
async function docsShare(i){
  const m=S.modal; const x=m.docs[i]; const p=L.P[m.personId];
  try{
    const f=new File([x.blob], x.file, {type:'image/png'});
    if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f], title:x.title, text:x.text}); return; }
  }catch(e){ if(e && e.name==='AbortError') return; }
  // No file sharing on this phone: save the picture, then open WhatsApp with the words
  A.docsSave({i}); const ph=p&&!p.walkin?waNumber(p.phone):'';
  window.open(`https://wa.me/${ph}?text=${encodeURIComponent(x.text)}`,'_blank','noopener');
}
function waNumber(n){ let d=digits(n||''); if(!d) return ''; if(d.startsWith('0')) d='234'+d.slice(1); return d; }
/* Code 128-B barcode of the reference number, drawn as bars (no library) */
const C128=['212222','222122','222221','121223','121322','131222','122213','122312','132212','221213','221312','231212','112232','122132','122231','113222','123122','123221','223211','221132','221231','213212','223112','312131','311222','321122','321221','312212','322112','322211','212123','212321','232121','111323','131123','131321','112313','132113','132311','211313','231113','231311','112133','112331','132131','113123','113321','133121','313121','211331','231131','213113','213311','213131','311123','311321','331121','312113','312311','332111','314111','221411','431111','111224','111422','121124','121421','141122','141221','112214','112412','122114','122411','142112','142211','241211','221114','413111','241112','134111','111242','121142','121241','114212','124112','124211','411212','421112','421211','212141','214121','412121','111143','111341','131141','114113','114311','411113','411311','113141','114131','311141','411131','211412','211214','211232','2331112'];
function code128(txt){
  const vals=[...String(txt)].map(ch=>Math.min(94,Math.max(0,ch.charCodeAt(0)-32)));
  let sum=104; vals.forEach((v,i)=>sum+=v*(i+1));
  return [104,...vals,sum%103,106].map(v=>C128[v]).join('');
}
function drawBarcode(g, txt, cx, y, w, h){
  const pat=code128(txt); const units=[...pat].reduce((s,d)=>s+ +d,0)+20; const u=w/units; let x=cx-w/2+10*u, bar=true;
  g.fillStyle='#111';
  for(const d of pat){ const ww=+d*u; if(bar) g.fillRect(Math.round(x),y,Math.max(1,Math.round(ww)),h); x+=ww; bar=!bar; }
}
/* Receipt and invoice: one neutral white ticket. The only brand colour is the owner's own logo;
   numbers carry meaning colours (deductions red, money paid green, balance orange). */
async function makeDoc(id, sample){
  try{ await document.fonts.ready; }catch(e){}
  const q=!sample && L.quotes && L.quotes[id];
  const d=sample?null:q?{...q, amount:q.total, bal:q.total, paidAmt:0, price:null, due:null}:L.debts[id], y=sample?sample.y:L.pays[id]; const inv=!!d; const r=d||y; const p=sample?sample.p:L.P[r.personId]; const m=S.meta;
  const W=1080, H=3200, M=70, CX=M, CW=W-2*M, P=CX+64, R=CX+CW-64;
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const F='"Noto Sans","Helvetica Neue",Arial,system-ui,sans-serif';
  const BG='#EDEDED', INK='#3C4043', DARK='#202124', MUTE='#9AA0A6', LINE='#E6E6E6', RED='#D93025', GREEN='#188038', ORANGE='#E37400';
  const txt=(s,x,yy,{size=32,w=400,col=INK,al='left'}={})=>{ g.font=`${w} ${size}px ${F}`; g.fillStyle=col; g.textAlign=al; g.fillText(s,x,yy); g.textAlign='left'; };
  const fit=(s,max,size,w)=>{ g.font=`${w} ${size}px ${F}`; s=String(s); while(g.measureText(s).width>max && s.length>3) s=s.slice(0,-2)+'…'; return s; };
  g.textBaseline='alphabetic'; g.fillStyle=BG; g.fillRect(0,0,W,H);
  // ticket body (height known at the end; draw white tall, trim later)
  g.fillStyle='#fff'; g.fillRect(CX,M,CW,H-2*M);
  const sale = sample ? sample.sale : inv ? d : (y.forDebt && L.debts[y.forDebt]) || null;
  const tinTxt = (sale && sale.tin) || (m.vatOn ? m.vatTin : '');
  const refTxt = inv ? d.ref : (y.rc || 'RC-'+String(Object.values(L.pays).filter(x=>!x.rc && x.state==='Confirmed' && x.at<=y.at).length).padStart(4,'0'));
  const dayTxt = q ? q.day : inv ? today() : (y.stateAt ? new Date(y.stateAt).toISOString().slice(0,10) : y.day);
  const docName = q ? t('quotation') : inv ? (d.price&&d.price.vat>0 ? t('taxInvoice') : t('invoice')) : t('receipt');
  // ---- header: logo exactly as uploaded (transparent PNG sits on white), date and reference on the right
  let Y=M+64;
  const logo=await loadImg(m.bizLogo||m.shopPhoto);
  let lh=0;
  if(logo){
    if(m.bizLogo){ const sc=Math.min(320/logo.width, 120/logo.height); lh=logo.height*sc; g.drawImage(logo,P,Y,logo.width*sc,lh); }
    else { lh=110; g.save(); roundRect(g,P,Y,110,110,24); g.clip(); const sc=Math.max(110/logo.width,110/logo.height); g.drawImage(logo,P+55-logo.width*sc/2,Y+55-logo.height*sc/2,logo.width*sc,logo.height*sc); g.restore(); }
  }
  txt(fmtDate(dayTxt,true), R, Y+40, {size:30, col:MUTE, al:'right'});
  txt(refTxt, R, Y+82, {size:28, col:MUTE, al:'right'});
  Y += logo ? lh + 56 : 40;
  txt(fit(m.shopName||t('myShop'), CW-128, 36, 500), P, Y, {size:36, w:500, col:DARK}); Y+=8;
  const hl=[[m.bizReg?`${t('regNo')} ${m.bizReg}`:'', tinTxt?`${t('tin')} ${tinTxt}`:''].filter(Boolean).join('  ·  ')].filter(Boolean);
  for(const l of hl){ Y+=40; txt(fit(l, CW-128, 26, 400), P, Y, {size:26, col:MUTE}); }
  Y+=48; g.fillStyle=LINE; g.fillRect(CX,Y,CW,2);
  // ---- document name + customer
  Y+=70; txt(docName.toUpperCase(), P, Y, {size:26, col:MUTE});
  txt(fit(personLabel(p), 520, 32, 500), R, Y, {size:32, w:500, col:DARK, al:'right'});
  const csub=p.walkin?'':[p.name&&p.biz?p.biz:'', p.phone].filter(Boolean).join(' · ');
  if(csub){ Y+=40; txt(fit(csub,520,26,400), R, Y, {size:26, col:MUTE, al:'right'}); }
  // ---- table
  Y+=70; txt(t('descCol').toUpperCase(), P, Y, {size:26, col:MUTE});
  const lines=[];
  if(sale && sale.items && sale.items.length) for(const it of sale.items) lines.push([it.desc, it.qty, it.price, it.qty*it.price]);
  else if(sale) lines.push([sale.desc||t('newSale'), null, null, sale.price?sale.price.gross:sale.amount]);
  else lines.push([`${t('payment')} · ${({Cash:t('cash'),Transfer:t('transfer'),Other:t('other'),Paystack:t('paystackL')})[y.method]||''}`, null, null, y.amount]);
  const hasQty=lines.some(l=>l[1]!=null && l[1]>1);
  txt(t('amtCol').toUpperCase(), R, Y, {size:26, col:MUTE, al:'right'});
  Y+=28; g.fillStyle=LINE; g.fillRect(P,Y,R-P,2); Y+=14;
  for(const [ds,q,pr,tot] of lines){
    Y+=58; g.font=`400 34px ${F}`; g.fillStyle=INK; const ey=wrapText(g, ds, P, Y, R-P-260, 44);
    txt(fmt(tot), R, Y, {size:34, col:INK, al:'right'});
    if(hasQty && q!=null){ Y=ey+38; txt(`${q} × ${fmt(pr)}`, P, Y, {size:26, col:MUTE}); } else Y=ey;
  }
  if(!inv && !sale && y.apps && y.apps.length){ Y+=42; txt(y.apps.map(a=>L.debts[a.debtId]?.ref).filter(Boolean).join(', '), P, Y, {size:26, col:MUTE}); }
  // ---- totals
  const pr = sale && sale.price; const bal = inv ? d.bal : (sale ? sale.bal : p.balance);
  const rows=[];
  if(pr){ if(pr.disc>0 || (pr.vat>0 && !pr.incl)) rows.push([t('subtotal'), fmt(pr.gross), INK]);
    if(pr.disc>0) rows.push([`${t('discount')} (${pctTxt(pr.pct)}%)`, '−'+fmt(pr.disc), RED]);
    if(pr.vat>0 && !pr.incl) rows.push([t('vatLbl',pctTxt(pr.rate)), '+'+fmt(pr.vat), INK]); }
  Y+=36;
  for(const [l,v,col] of rows){ Y+=54; txt(l, P, Y, {size:30, col:MUTE}); txt(v, R, Y, {size:30, col, al:'right'}); }
  const totalV = sale ? sale.amount : y.amount;
  Y+=72; txt(t('total'), P, Y, {size:34, col:INK}); txt(fmt(totalV), R, Y, {size:46, w:600, col:DARK, al:'right'});
  if(pr && pr.vat>0 && pr.incl){ Y+=40; txt(`${t('vatOfWhich',pctTxt(pr.rate))}: ${fmt(pr.vat)}`, R, Y, {size:24, col:MUTE, al:'right'}); }
  Y+=30; g.fillStyle=LINE; g.fillRect(P,Y,R-P,2);
  const paidV = inv ? d.paidAmt : y.amount;
  if(q){ if(q.valid){ Y+=56; txt(t('validUntil',fmtDate(q.valid,true)), R, Y, {size:28, col:MUTE, al:'right'}); } if(q.note){ Y+=60; g.font=`400 28px ${F}`; g.fillStyle=INK; Y=wrapText(g, q.note, P, Y, R-P, 38); } }
  else { Y+=60; txt(inv?t('paidSoFar'):t('amountPaid'), P, Y, {size:30, col:MUTE}); txt(fmt(paidV), R, Y, {size:32, w:500, col:GREEN, al:'right'});
  Y+=54; txt(t('balance'), P, Y, {size:30, col:MUTE}); txt(bal>0?fmt(bal):`${fmt(0)} · ${t('paidStamp')}`, R, Y, {size:32, w:600, col:bal>0?ORANGE:GREEN, al:'right'});
  if(inv && d.due && d.bal>0){ Y+=44; txt(`${t('payBy')} ${fmtDate(d.due,true)}`, R, Y, {size:26, col:MUTE, al:'right'}); } }
  if(inv && (m.acctNo || m.bankName) && d.bal>0){
    Y+=70; txt(t('payTo').toUpperCase(), P, Y, {size:24, col:MUTE});
    Y+=44; txt(fit([m.bankName,m.acctNo].filter(Boolean).join('  ·  '), R-P, 32, 500), P, Y, {size:32, w:500, col:DARK});
    if(m.acctName){ Y+=40; txt(fit(m.acctName,R-P,28,400), P, Y, {size:28, col:INK}); }
  }
  // ---- signature and stamp
  const sig=await loadImg(m.bizSign), stp=await loadImg(m.bizStamp);
  if(sig || stp || m.signName){
    Y+=60; const top=Y, colW=380, sigH=120;
    if(sig){ const sc=Math.min(colW/sig.width, sigH/sig.height); g.drawImage(sig, P, top+sigH-sig.height*sc, sig.width*sc, sig.height*sc); }
    const lineY=top+sigH+12; g.fillStyle='#C8C8C8'; g.fillRect(P,lineY,colW,2);
    txt(t('authSign'), P, lineY+36, {size:24, col:MUTE});
    if(m.signName) txt(fit(m.signName,colW,26,500), P, lineY+70, {size:26, w:500, col:INK});
    if(stp){ const S0=200, sc=Math.min(S0/stp.width,S0/stp.height), w=stp.width*sc, h=stp.height*sc;
      g.save(); g.translate(R-S0/2, top+S0/2); g.rotate(-0.1); g.globalAlpha=.9; g.globalCompositeOperation='multiply'; g.drawImage(stp,-w/2,-h/2,w,h); g.restore(); }
    Y=Math.max(lineY+(m.signName?70:36), stp?top+210:0);
  }
  // ---- contact block: one detail per line, each with the same grey line icon
  const cells=[];
  if(m.shopPhone) cells.push(['phone', prettyPhone(m.shopPhone), m.phoneWa?3:1]);
  if(m.bizEmail) cells.push(['mail', String(m.bizEmail).trim(), 1]);
  if(m.bizAddress) cells.push(['pin', String(m.bizAddress).trim(), 2]);
  if(m.bizWebsite) cells.push(['globe', cleanSite(m.bizWebsite), 1]);
  for(const x of socials()) cells.push(['at', `${x.plat==='other'?'':x.plat.toUpperCase()+'  '}${cleanHandle(x.handle)}`, 1, x.plat!=='other']);
  if(cells.length){
    Y+=60; g.fillStyle=LINE; g.fillRect(P,Y,R-P,2); Y+=56; txt(t('contactL').toUpperCase(), P, Y, {size:24, col:MUTE});
    const icons={}; for(const k of new Set(cells.map(c=>c[0]))) icons[k]=await loadImg('data:image/svg+xml;utf8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="64" height="64" fill="none" stroke="#80868B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">${I[k]}</svg>`));
    const colW=(R-P)/2, IS=30, gap=14; let col=0, rowY=Y+20;
    const put=(cell,x,w)=>{ const [k,label,,plat]=cell; const yy=rowY+44; if(icons[k]) g.drawImage(icons[k], x, yy-IS+6, IS, IS);
      const tx=x+IS+gap, maxw=w-IS-gap-16;
      if(plat){ const sp=label.indexOf('  '); const a=label.slice(0,sp), b=label.slice(sp+2); txt(a, tx, yy, {size:20, w:600, col:MUTE}); g.font=`600 20px ${F}`; const aw=g.measureText(a).width+12; txt(fit(b,maxw-aw,28,400), tx+aw, yy, {size:28, col:INK}); }
      else if(cell[2]===3){ txt(label, tx, yy, {size:28, col:INK}); g.font=`400 28px ${F}`; const lw=g.measureText(label).width+18; txt(t('callWa').toUpperCase(), tx+lw, yy, {size:20, w:600, col:MUTE}); }
      else { g.font=`400 28px ${F}`; const words=String(label); if(cell[2]===2){ const ey=wrapText(g, words, tx, yy, maxw, 38); g.fillStyle=INK; return ey-yy; } txt(fit(words,maxw,28,400), tx, yy, {size:28, col:INK}); }
      return 0; };
    for(const cell of cells){
      if(cell[2]>=2){ if(col===1){ rowY+=52; col=0; } g.fillStyle=INK; const extra=put(cell,P,R-P); rowY+=52+extra; continue; }
      put(cell, P+col*colW, colW); if(col===1){ rowY+=52; col=0; } else col=1;
    }
    if(col===1) rowY+=52;
    Y=rowY+4;
  }
  // ---- note
  Y+=64; g.font=`400 26px ${F}`; g.fillStyle=MUTE; g.textAlign='center'; Y=wrapCenter(g, q?t('quoteNote'):inv?t('invThanks'):(m.receiptNote||t('rcptThanks')), W/2, Y, CW-128, 36); g.textAlign='left';
  // ---- perforation: dashed tear line with a notch on each side
  Y+=56;
  g.strokeStyle='#D6D6D6'; g.lineWidth=2; g.setLineDash([10,8]); g.beginPath(); g.moveTo(CX+30,Y); g.lineTo(CX+CW-30,Y); g.stroke(); g.setLineDash([]);
  g.fillStyle=BG; g.beginPath(); g.arc(CX,Y,22,0,Math.PI*2); g.fill(); g.beginPath(); g.arc(CX+CW,Y,22,0,Math.PI*2); g.fill();
  // ---- stub: barcode of the reference
  Y+=50; drawBarcode(g, refTxt, W/2, Y, 520, 120); Y+=160;
  txt(refTxt, W/2, Y, {size:24, col:MUTE, al:'center'});
  Y+=40; txt(t('madeWith'), W/2, Y, {size:20, col:'#BDC1C6', al:'center'});
  Y+=50;
  const bottom=Y; g.fillStyle=BG; g.fillRect(0,bottom,W,H-bottom);
  const out=document.createElement('canvas'); out.width=W; out.height=bottom+M; const og=out.getContext('2d'); og.drawImage(c,0,0);
  const url=out.toDataURL('image/png'); const blob=await new Promise(res=>out.toBlob(res,'image/png'));
  const title=`${q?t('quotation'):inv?t('invoice'):t('receipt')} ${refTxt}`;
  const text=[m.shopName||t('myShop'), `${title} · ${q?t('total')+' '+fmt(q.total):inv?t('balance')+' '+fmt(d.bal):t('amountPaid')+' '+fmt(y.amount)}`, inv&&m.acctNo?`${t('payTo')}: ${[m.bankName,m.acctNo,m.acctName].filter(Boolean).join(' · ')}`:''].filter(Boolean).join('\n');
  return {url, blob, file:`${refTxt}-${(personLabel(p)).replace(/[^\w]+/g,'-')}.png`, title, text};
}
function wrapCenter(g, text, cx, y, maxW, lh){
  const words=String(text).split(/\s+/); let line='', yy=y;
  for(const w of words){ const tst=line?line+' '+w:w; if(g.measureText(tst).width>maxW && line){ g.fillText(line,cx,yy); line=w; yy+=lh; } else line=tst; }
  if(line) g.fillText(line,cx,yy); return yy;
}

/* ---------- Backup and restore (MVP: one file) ---------- */
async function exportBackup(){
  const meta={...S.meta, pinHash:null, acct:null};
  const data={app:'paychase', v:1, exportedAt:new Date().toISOString(), meta, records:[...S.recs.values()], media:[...S.media].map(([id,data])=>({id,data}))};
  const blob=new Blob([JSON.stringify(data)],{type:'application/json'});
  const name=`paychase-backup-${today()}.json`;
  let done=false;
  try{ const f=new File([blob],name,{type:'application/json'}); if(navigator.canShare && navigator.canShare({files:[f]})){ await navigator.share({files:[f],title:name}); done=true; } }catch(e){ if(e&&e.name==='AbortError') return; }
  if(!done){ const u=URL.createObjectURL(blob); const a=document.createElement('a'); a.href=u; a.download=name; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000); }
  await saveMeta({lastBackup:today(), backupAsked:true}); S.modal=null; toast(t('saved')); render();
}
function validateBackup(o){
  if(!o || !['remi','paychase'].includes(o.app) || !Array.isArray(o.records) || !Array.isArray(o.media)) return null;
  const types=new Set(['person','phone','debt','pay','pstate','app','rev','rem','fup','promise','exp','item','stk','quote','qstate','cset','crule','cinfo','bcast','ccount']);
  for(const r of o.records){
    if(!r || typeof r.id!=='string' || !types.has(r.t) || typeof r.at!=='number') return null;
    if(['debt','pay','app','exp'].includes(r.t) && (!Number.isInteger(r.amount) || r.amount<=0)) return null;
  }
  for(const m of o.media) if(!m || typeof m.id!=='string' || typeof m.data!=='string' || !m.data.startsWith('data:image/')) return null;
  // Rebuild the ledger in isolation and check FIN-9 before touching real data
  const keep={recs:S.recs, L};
  try{ S.recs=new Map(o.records.map(r=>[r.id,r])); derive(); const T0=L.totals; if(T0.given!==T0.received+T0.owed) return null; }
  catch(e){ return null; }
  finally{ S.recs=keep.recs; L=keep.L; }
  return { people:o.records.filter(r=>r.t==='person').length, debts:o.records.filter(r=>r.t==='debt').length, pays:o.records.filter(r=>r.t==='pay').length, media:o.media.length, shop:o.meta&&o.meta.shopName };
}
function importBackup(){
  const i=document.createElement('input'); i.type='file'; i.accept='application/json,.json';
  i.onchange=async()=>{ const f=i.files&&i.files[0]; if(!f) return;
    try{ const o=JSON.parse(await f.text()); const sum=validateBackup(o); if(!sum){ S.modal={kind:'msg',title:t('badFile')}; render(); return; }
      S.pendingRestore=o; S.modal={kind:'restore',sum}; render(); }
    catch(e){ S.modal={kind:'msg',title:t('badFile')}; render(); } };
  i.click();
}
async function doRestore(){
  const o=S.pendingRestore; if(!o) return;
  const meta={...DEFAULT_META, ...(o.meta||{}), id:'meta', t:'meta', onboarded:true, pinHash:S.meta.pinHash};
  await DB.replaceAll([...o.records, meta], o.media);
  S.recs=new Map(o.records.map(r=>[r.id,r])); S.media=new Map(o.media.map(m=>[m.id,m.data])); S.meta=meta; S.pendingRestore=null;
  derive(); S.modal=null; S.view={v:'home'}; toast(t('restored')); render();
}

/* ---------- Sample customers for practice ---------- */
async function loadDemo(){
  const td=today(), D=86400000, now=Date.now();
  const mk=(off)=>({day:addDays(td,-off), at:now-off*D});
  const people=[
    ['Chioma Eze','Chioma Provisions','08031234567',''],
    ['Musa Bello','Bello Tailoring','08059876543',''],
    ['Ada Okafor','Ada Studio','07061112233',''],
    ['Sani Abdullahi','Sani Building Materials','08127778899',''],
    ['Tunde','','', 'Tall man, blue kiosk'],
    ['Grace Udo','Grace Boutique','08090001122',''],
    ['Kemi Adeyemi','','08134445566',''],
  ];
  const recs=[]; const ids=[];
  people.forEach(([name,biz,phone,desc],i)=>{ const id=uid('per'); ids.push(id); const m=mk(35-i);
    recs.push({id,t:'person',name,biz,desc,photoId:null,...m,demo:true});
    if(phone) recs.push({id:uid('ph'),t:'phone',personId:id,number:phone,...m,demo:true}); });
  let n=0; for(const r of S.recs.values()) if(r.t==='debt') n++;
  const debt=(pi,desc,naira,off,dueOff)=>{ n++; const m=mk(off); recs.push({id:uid('debt'),t:'debt',ref:'RM-'+String(n).padStart(4,'0'),personId:ids[pi],desc,photoId:null,amount:naira*100,...m,due:dueOff===null?null:addDays(td,dueOff),idem:uid('idem'),demo:true}); };
  debt(0,'Rice, 50kg bag',78000,20,-6);
  debt(1,'Ankara fabric, 6 yards',18500,3,4);
  debt(2,'Bridal makeup',45000,14,-1);
  debt(3,'Cement, 10 bags',95000,30,0);
  debt(3,'Iron rods',42000,9,null);
  debt(4,'Groundnut oil, 2 kegs',24000,1,null);
  debt(5,'Lace material',12000,12,-2);
  debt(6,'Wedding photoshoot',150000,6,10);
  const shootId=recs[recs.length-1].id;
  await commit(recs);
  const pay=async(pi,naira,method,off,state)=>{ const m=mk(off); const y={id:uid('pay'),t:'pay',personId:ids[pi],amount:naira*100,method,state,proofId:null,...m,idem:uid('idem'),demo:true};
    const out=[y]; if(state==='Confirmed'){ const a=buildApps(ids[pi],y.id,y.amount); a.forEach(x=>{x.demo=true; x.at=y.at;}); out.push(...a); } await commit(out); };
  await pay(0,30000,'Cash',10,'Confirmed');
  await pay(3,50000,'Transfer',5,'Confirmed');
  await pay(5,12000,'Cash',2,'Confirmed');
  await pay(2,20000,'Transfer',0,'Waiting');
  { const m=mk(6); const y={id:uid('pay'),t:'pay',personId:ids[6],amount:6000000,method:'Transfer',state:'Confirmed',proofId:null,forDebt:shootId,...m,at:m.at+5,idem:uid('idem'),demo:true};
    await commit([y,{id:uid('app'),t:'app',payId:y.id,debtId:shootId,personId:ids[6],amount:6000000,at:y.at,demo:true}]); }
  await commit([{id:uid('rem'),t:'rem',personId:ids[0],debts:[],channel:'WhatsApp',sent:true,total:4800000,to:'08031234567',...mk(4),demo:true}]);
  if(!S.meta.shopName) await saveMeta({shopName:'Mama Ngozi Stores'});
  render(); toast(t('saved'));
}
async function removeDemo(){
  const ids=[...S.recs.values()].filter(r=>r.demo).map(r=>r.id);
  // also remove anything the owner added on top of sample people
  const demoPeople=new Set([...S.recs.values()].filter(r=>r.demo&&r.t==='person').map(r=>r.id));
  for(const r of S.recs.values()) if(r.personId && demoPeople.has(r.personId) && !r.demo) ids.push(r.id);
  await DB.del(ids); ids.forEach(i=>S.recs.delete(i)); derive(); S.view={v:'home'}; render();
}

/* ---------- Boot ---------- */
async function boot(){
  await DB.open();
  const [recs, media]=await Promise.all([DB.all('rec'),DB.all('media')]);
  for(const r of recs){ if(r.t==='meta') S.meta={...DEFAULT_META,...r}; else S.recs.set(r.id,r); }
  for(const m of media) S.media.set(m.id,m.data);
  derive();
  if(S.meta.pinHash) S.locked=true;
  applyTheme();
  try{ matchMedia('(prefers-color-scheme: dark)').addEventListener('change',()=>{ if((S.meta.theme||'system')==='system'){ applyTheme(); render(); } }); }catch(e){}
  document.documentElement.lang = S.meta.lang||'en';
  render();

  document.addEventListener('click', e=>{
    const el=e.target.closest('[data-act]'); if(!el || el.disabled) return;
    const fn=A[el.dataset.act]; if(fn){ fn(el.dataset, e); }
  });
  document.addEventListener('input', e=>{
    const el=e.target, k=el.dataset.in;
    if(k==='q'){ S.q=el.value; const l=$('#plist'); if(l) l.innerHTML=homeRows(); const h=$('#h3rh'); if(h) h.textContent=S.q?t('hResults'):t('hRecent'); }
    else if(k==='oq'){ S.oq=el.value; const l=$('#olist'); if(l) l.innerHTML=custListHtml(); const c=$('#ocount'); if(c) c.textContent=S.oq.trim()?t('cResults'):t({all:'fAll',late:'fLate',soon:'fSoon',later:'fLater',nodate:'fNoDate',paid:'fPaidUp'}[S.owingFilter||'all']); document.querySelectorAll('.ofilt2 button').forEach(b=>b.classList.toggle('on', !S.oq.trim() && b.dataset.v===(S.owingFilter||'all'))); }
    else if(k==='fq'){ S.F.q=el.value; const l=$('#flist'); if(l) l.innerHTML=whoCards(); }
    else if(k && k.startsWith('np.')) S.F.np[k.slice(3)]=el.value;
    else if(k==='onote'){ S.F.note=el.value; }
    else if(k==='disc' && S.modal && S.modal.kind==='disc'){ S.modal.v=el.value.replace(/[^\d.,]/g,''); S.modal.warn=false; const o=$('#dline'); if(o) o.innerHTML=discLine(); document.querySelectorAll('[data-act="discPick"]').forEach(c=>c.classList.toggle('on',c.dataset.v===S.modal.v)); }
    else if(k && k.startsWith('it.')){ const [,i,f]=k.split('.'); if(S.F.items&&S.F.items[i]){ S.F.items[i][f]=el.value; const o=$('#itot'); if(o) o.textContent=fmt(itemsKobo()); } }
    else if(k==='desc'){ S.F.desc=el.value; document.querySelectorAll('[data-act="goodsChip"]').forEach(c=>c.classList.toggle('on',c.dataset.v===el.value)); }
    else if(k==='msg'){ S.compose.msg=el.value; S.compose.edited=true; }
    if(el.dataset.metaOnb) S.meta[el.dataset.metaOnb]=el.value;
  });
  document.addEventListener('change', e=>{ const k=e.target.dataset.meta; if(k) saveMeta({[k]:e.target.value.trim()});
    if(e.target.dataset.sel==='period'){ S.period=e.target.value; render(); return; }
    if(e.target.dataset.sel==='owingSort'){ S.owingSort=e.target.value; S.enterList=true; render(); return; }
    const sc=e.target.dataset.soc; if(sc){ const [i,f]=sc.split('.'); const l=socialRows().map(x=>({...x})); if(l[i]){ l[i][f]=f==='handle'?cleanHandle(e.target.value):e.target.value; if(f==='handle') e.target.value=l[i][f]; saveMeta({bizSocials:l}); } } });
  document.addEventListener('keydown', e=>{ if(e.key==='Escape' && document.querySelector('.drawer.open')){ toggleDrawer(false); return; }
    if(e.key==='Enter' && e.target.matches('input.field')){ const b=document.querySelector('.cta .btn.grow:not([disabled])'); if(b){ e.preventDefault(); b.click(); } }
  });
  window.addEventListener('popstate', ()=>{ if(S.ignorePop==='repush'){ S.ignorePop=false; try{ history.pushState({r:1},''); }catch(e){} return; } goBack(true); try{ if(!(history.state&&history.state.r)) history.pushState({r:1},''); }catch(e){} });
  initSwipeBack();
  document.addEventListener('visibilitychange', ()=>{ if(document.visibilityState==='visible'){ derive(); if(!document.activeElement || document.activeElement===document.body) render(); } });

  initTips();
  initPayDay();
  try{ if(navigator.storage && navigator.storage.persist) navigator.storage.persist(); }catch(e){}
  try{ if('serviceWorker' in navigator && (location.protocol==='https:'||location.hostname==='localhost') && !window.__REMI_PREVIEW) navigator.serviceWorker.register('sw.js'); }catch(e){}
}
/* ---------- One "back" for everything: buttons, phone back key, edge swipe ---------- */
/* Bring the opened customer's row into view below the large title */
function custReveal(){ requestAnimationFrame(()=>{ const r=document.getElementById('cr-'+S.openCust); if(!r) return; const top=r.getBoundingClientRect().top; if(top<70 || top>window.innerHeight*0.55) window.scrollTo({top:window.scrollY+top-80, behavior:'smooth'}); }); }
function goBack(fromHistory){
  buzz(8);
  if(document.querySelector('.drawer.open')){ toggleDrawer(false); if(fromHistory && S.view.v!=='home') pushNav(); return; }
  if(S.locked || !S.meta.onboarded) return;
  if(S.modal){ S.modal=null; render(); if(fromHistory) pushNav(); return; }
  if(S.view.v==='flow' && S.F){ flowBack(); if(fromHistory && S.view.v!=='home') pushNav(); return; }
  if(S.view.v==='compose'){ A.fback(); if(fromHistory && S.view.v!=='home') pushNav(); return; }
  if(S.view.v==='legal'){ stopSpeak(); S.view = S.view.doc ? {v:'legal'} : {v:'shop'}; render(); window.scrollTo(0,0); if(fromHistory) pushNav(); return; }
  if(S.view.v==='shop' && S.view.sec){ stopSpeak(); S.view={v:'shop'}; render(); window.scrollTo(0,0); if(fromHistory) pushNav(); return; }
  if(S.view.v!=='home'){ stopSpeak(); S.F=null; S.compose=null; S.view={v:'home'}; S.enterList=true; render(); window.scrollTo(0,0); }
}
function toggleDrawer(force){
  const d=document.querySelector('.drawer'), sc=document.querySelector('.dscrim'), hb=document.querySelector('.home2 [data-act="drawer"]'); if(!d) return;
  const open = force===undefined ? !d.classList.contains('open') : force;
  buzz(8); d.classList.toggle('open',open); sc&&sc.classList.toggle('open',open); hb&&hb.classList.toggle('x',open);
  hb&&hb.setAttribute('aria-expanded',open);
  hb&&hb.setAttribute('aria-label',open?t('closeMenu'):t('menu'));
  document.querySelector('.home2')?.classList.toggle('pushed',open);
  if(open){ pushNav(); if((S.meta.edgeSeen||0)<3) saveMeta({edgeSeen:(S.meta.edgeSeen||0)+1}); } else setTimeout(()=>homeGuard(true),400);
  document.querySelector('.h4edge')?.classList.toggle('hid',open);
}
/* Home from anywhere; a flow with entries asks before throwing them away */
function goHome(){
  buzz(8);
  const F=S.F;
  if(S.view.v==='flow' && F && (F.hist.length || F.amt || F.desc || F.dep || F.np.phone || F.np.name)){ S.modal={kind:'leave'}; render(); return; }
  S.F=null; S.compose=null; S.modal=null; stopSpeak(); go({v:'home'});
}
/* Gestures.
   Home: swipe right anywhere opens the menu, swipe left anywhere closes it. The menu follows the finger
   and decides on release (past a third of its width, or a quick flick). Vertical scrolling is untouched:
   the gesture only takes over once the finger is clearly moving sideways.
   Other pages: swipe right from the left edge goes back, as before. */
function initSwipeBack(){
  let st=null, hint=null;
  const skip=el=>!!(el && el.closest && el.closest('input,textarea,select,[contenteditable],[data-noswipe],#tour,.sheet,.modal,.scrim,.toast'));
  const drawerOk=()=>S.view.v==='home' && S.meta.onboarded && !S.locked && !S.modal && !document.getElementById('tour')?.children.length && (()=>{ const d=document.querySelector('.drawer'); return d && getComputedStyle(d).display!=='none'; })();
  const parts=()=>({d:document.querySelector('.drawer'), sc:document.querySelector('.dscrim')});
  document.addEventListener('touchstart',e=>{
    if(e.touches.length!==1){ st=null; return; } const p=e.touches[0];
    const open=!!document.querySelector('.drawer.open');
    if(drawerOk() && (open || !skip(e.target))){ st={mode:'drawer', open, sx:p.clientX, sy:p.clientY, t:Date.now(), dx:0, lock:null}; return; }
    if(!open && p.clientX<28 && S.view.v!=='home'){ st={mode:'back', sx:p.clientX, sy:p.clientY, lock:null};
      hint=document.createElement('div'); hint.className='swipehint'; hint.innerHTML=svg('back'); document.body.appendChild(hint); return; }
    st=null;
  },{passive:true});
  document.addEventListener('touchmove',e=>{
    if(!st) return; const p=e.touches[0]; const dx=p.clientX-st.sx, dy=p.clientY-st.sy;
    if(st.lock===null){ if(Math.abs(dx)<10 && Math.abs(dy)<10) return; st.lock = Math.abs(dx)>Math.abs(dy)*1.2 ? 'x' : 'y';
      if(st.lock==='y'){ if(hint){ hint.remove(); hint=null; } st=null; return; }
      if(st.mode==='drawer' && ((st.open && dx>0) || (!st.open && dx<0))){ st=null; return; } }
    if(st.mode==='back'){ if(hint){ hint.style.transform=`translate(${Math.min(dx,90)-48}px,-50%) scale(${Math.min(1,.5+dx/160)})`; hint.style.top=st.sy+'px'; hint.classList.toggle('ready',dx>70); } return; }
    e.preventDefault(); st.dx=dx; st.lt=Date.now(); st.lx=p.clientX;
    const {d,sc}=parts(); if(!d) return; const w=d.offsetWidth||300;
    const off = st.open ? Math.min(0,Math.max(-w,dx)) : Math.min(0,Math.max(-w,dx-w));
    const k=1+off/w; /* 0 closed → 1 open */
    d.classList.add('dragging'); d.style.transition='none'; d.style.visibility='visible'; d.style.opacity='1'; d.style.transform=`translateX(${off}px)`;
    if(sc){ sc.style.transition='none'; sc.style.opacity=String(k); sc.style.pointerEvents='none'; }
    st.k=k; st.w=w;
  },{passive:false});
  const end=e=>{
    if(hint){ hint.remove(); hint=null; } if(!st) return; const g=st; st=null;
    if(g.mode==='back'){ const p=e.changedTouches[0]; const dx=p.clientX-g.sx, dy=Math.abs(p.clientY-g.sy); if(dx>70 && dy<60) goBack(false); return; }
    if(g.lock!=='x' || g.k==null) return;
    const v=g.dx/Math.max(1,(g.lt||Date.now())-g.t); /* px per ms, average */
    const open = g.open ? !(g.k<0.67 || v<-0.35) : (g.k>0.33 || v>0.35);
    const {d,sc}=parts(); if(!d) return;
    requestAnimationFrame(()=>{ d.classList.remove('dragging'); d.style.transition=''; d.style.transform=''; d.style.opacity=''; d.style.visibility='';
      if(sc){ sc.style.transition=''; sc.style.opacity=''; sc.style.pointerEvents=''; }
      const isOpen=d.classList.contains('open'); if(open!==isOpen) toggleDrawer(open); });
  };
  document.addEventListener('touchend',end,{passive:true}); document.addEventListener('touchcancel',end,{passive:true});
}

/* ---------- Pay day: promises, pop-up list, phone notifications ---------- */
async function savePromise(due){
  const m=S.modal; const p=L.P[m.personId]; if(!p) return;
  const ids = m.debt ? [m.debt] : p.debts.filter(d=>!d.rev&&d.bal>0).map(d=>d.id);
  await commit([{id:uid('prm'),t:'promise',personId:p.id,debtIds:ids,due,at:Date.now(),day:today()}]);
  S.modal=null; toast(t('promiseSaved',fmtDate(due,true))); render(); maybeAskNotif(due);
}
function notifState(){
  if(!('Notification' in window) || !('serviceWorker' in navigator) || window.__REMI_PREVIEW) return 'na';
  if(Notification.permission==='granted') return 'on';
  if(Notification.permission==='denied') return 'blocked';
  return 'ask';
}
function maybeAskNotif(due){
  if(!due || S.modal || S.meta.notifAsked || notifState()!=='ask') return;
  S.modal={kind:'notifAsk'}; saveMeta({notifAsked:true}); render();
}
async function enableNotifications(){
  try{
    const r=await Notification.requestPermission();
    if(r==='granted'){
      const reg=await navigator.serviceWorker.ready;
      try{ if('periodicSync' in reg){ await reg.periodicSync.register('remi-payday',{minInterval:6*3600e3}); } }catch(e){}
      try{ reg.active && reg.active.postMessage({type:'config', dailyTime:S.meta.dailyTime, tz:S.meta.tz, body:t('notifBody')}); }catch(e){}
    }
  }catch(e){}
  S.modal=null; render();
}
/* Show the pay-day list once a day, at or after the reminder time; notify instead when Paychase is in the background */
async function payDayCheck(force){
  if(S.locked || !S.meta.onboarded) return;
  derive();
  const td=today(); if(!L.due.length) return;
  if(!force && (nowHM()<S.meta.dailyTime || S.meta.duePopDay===td)) return;
  if(document.visibilityState==='visible'){
    if(S.view.v==='flow'||S.view.v==='compose'||S.modal) return;
    await saveMeta({duePopDay:td}); S.modal={kind:'dueNow'}; render(); speak(t('dueTitle')+'. '+t('dueSub'),'dueTitle');
  } else if(notifState()==='on' && S.meta.notifDay!==td){
    try{ const reg=await navigator.serviceWorker.ready; await reg.showNotification('Paychase',{body:t('notifBody'),tag:'remi-payday',icon:'icon-192.png',badge:'icon-192.png',data:{url:'./#due'}}); await saveMeta({notifDay:td}); try{ const c=await caches.open('remi-state'); await c.put('/__notified',new Response(td)); }catch(e){} }catch(e){}
  }
}
function initPayDay(){
  setTimeout(()=>{ if(location.hash==='#due' && S.meta.onboarded && !S.locked) go({v:'inbox'}); else payDayCheck(false); },600);
  if(location.hash==='#due'){ try{ history.replaceState(history.state,'',location.pathname+location.search); }catch(e){} }
  setInterval(()=>payDayCheck(false),60000);
  document.addEventListener('visibilitychange',()=>{ if(document.visibilityState==='visible') setTimeout(()=>payDayCheck(false),300); else payDayCheck(false); });
  try{ navigator.serviceWorker && navigator.serviceWorker.addEventListener('message',e=>{ if(e.data&&e.data.type==='due' && S.meta.onboarded && !S.locked){ S.modal=null; go({v:'inbox'}); } }); }catch(e){}
  try{ navigator.serviceWorker && navigator.serviceWorker.ready.then(reg=>reg.active&&reg.active.postMessage({type:'config', dailyTime:S.meta.dailyTime, tz:S.meta.tz, body:t('notifBody')})); }catch(e){}
}

/* ---------- Tooltips on the side modules (mouse hover and keyboard focus) ---------- */
function initTips(){
  const tip=document.createElement('div'); tip.id='tip'; tip.setAttribute('role','tooltip'); document.body.appendChild(tip);
  let cur=null, timer=null;
  const show=el=>{
    const txt=el.dataset.tip; if(!txt) return; cur=el; tip.textContent=txt;
    const r=el.getBoundingClientRect(); tip.className='show';
    const tw=Math.min(260, window.innerWidth-r.right-16);
    if(tw>=150){ tip.style.width=''; tip.style.maxWidth=tw+'px'; tip.style.left=(r.right+10)+'px'; tip.dataset.side='right'; }
    else { const w=Math.min(240,window.innerWidth-16); const lx=Math.max(8,Math.min(r.left+r.width/2-w/2, window.innerWidth-w-8)); tip.style.maxWidth=w+'px'; tip.style.width=w+'px'; tip.style.left=lx+'px'; tip.dataset.side='below'; tip.style.setProperty('--ax',(r.left+r.width/2-lx-5)+'px'); }
    const th=tip.offsetHeight;
    tip.style.top = tip.dataset.side==='right' ? Math.min(window.innerHeight-th-8, Math.max(8, r.top+r.height/2-th/2))+'px' : (r.bottom+8)+'px';
  };
  const hide=()=>{ cur=null; clearTimeout(timer); tip.className=''; };
  document.addEventListener('pointerover',e=>{ if(e.pointerType!=='mouse') return; const el=e.target.closest('[data-tip]'); if(el===cur) return; clearTimeout(timer); if(!el) return hide(); timer=setTimeout(()=>show(el),250); });
  document.addEventListener('pointerout',e=>{ const el=e.target.closest('[data-tip]'); if(el && !el.contains(e.relatedTarget)) hide(); });
  document.addEventListener('focusin',e=>{ const el=e.target.closest('[data-tip]'); if(el && el.matches(':focus-visible')) show(el); else hide(); });
  document.addEventListener('focusout',hide);
  document.addEventListener('pointerdown',hide); window.addEventListener('scroll',hide,true);
}
window.addEventListener('error', e=>{ console.error(e.error||e.message); });
/* boot() runs at the end of Part 5 */
