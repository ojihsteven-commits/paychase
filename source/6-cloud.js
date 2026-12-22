/* =====================================================================
   Part 6: Paychase accounts — sign-in, sync, team and roles, staff
   commissions, and Paystack payment links. The phone stays the working copy:
   everything works offline and syncs when there is signal.
   Server: Supabase project "paychase" (RLS per business, append-only records).
   ===================================================================== */
const CLOUD = { url:'https://glelzfcfiahqssaxsutd.supabase.co', key:'sb_publishable_Ueou2jbx8HAxCs2RB8x_lg_1QI_W5pW' };
const acct = () => S.meta.acct || null;
const linked = () => !!(acct() && acct().bid && acct().refresh);
const myRole = () => linked() ? (acct().role||'staff') : 'owner';
const isStaff = () => myRole()==='staff', isAcct = () => myRole()==='accountant', isBoss = () => ['owner','manager'].includes(myRole());
/* What this role may do on this device (the server enforces the same rules again) */
function allowed(what){
  const r=myRole();
  const deny={staff:['bcast','money','out','bizEdit','plans','catEdit','stock','team','export','commission','sales'], accountant:['bcast','sale','pay','out','catEdit','stock','team','plans','bizEdit','commission'], manager:['plans'], owner:[]}[r]||[];
  return !deny.includes(what);
}
const SYNC_TYPES = {
  owner:null, manager:null,
  staff:new Set(['person','phone','debt','pay','pstate','app','rem','promise','fup','quote','cinfo']),
  accountant:new Set(['pstate','rem']),
};
function canPush(t){ const s=SYNC_TYPES[myRole()]; if(s && !s.has(t)) return false;
  if(['item','quote','qstate'].includes(t) && planRank(plan())<2) return false;
  if(['stk','cset','crule'].includes(t) && planRank(plan())<3) return false; return true; }
const VERSIONED = new Set(['item','bizprof','crule','cinfo','bcast']);
const BIZ_FIELDS = ['shopName','shopPhone','phoneWa','bizEmail','bizAddress','bizSocials','bizWebsite','bizReg','bankName','acctNo','acctName','receiptNote','vatOn','vatRate','vatIncl','vatTin','currency','bizType','signName','payLink'];

/* ---------- Strings ---------- */
Object.assign(T.en, {
  acctT:'Paychase account', acctSub:'Sign in to keep your records safe online and use them on more than one device.', acctBenefits:'Same records on phone, tablet and computer · staff logins · payment links',
  contactL:'Phone number or email', sendCode:'Send sign-in message', codeSent:(c)=>c.includes('@')?`We sent an email to ${c}. Open the link in it on this same device and browser. If the email shows a code instead, type it here.`:`We sent a code by SMS to ${c}. Type it here.`, signedInOk:'Signed in', codeL:'Code', verify:'Sign in', changeContact:'Use a different number or email',
  needNet:'This needs internet. Your records are safe on this phone.', signedInAs:(c)=>`Signed in as ${c}`, signOut:'Sign out', signOutQ:'Sign out of Paychase account?', signOutSub:'Records stay on this phone. They stop syncing until you sign in again.',
  linkT:'Connect this notebook', createBiz:'Put this notebook online', createBizSub:'You become the owner. Everything on this phone is copied to your account.', joinBiz:'Join a business with a code', joinSub:'For staff. Ask the owner for a 6-letter code.', inviteCode:'Invite code', join:'Join', useBiz:(n)=>`Open ${n}`,
  mustBeEmpty:'This phone already has records. Save a backup, then reset the app before joining another business.', linkedTo:(n,r)=>`${n} · ${r}`, lastSync:(w)=>`Synced ${w}`, neverSynced:'Not synced yet', syncNow:'Sync now', syncing:'Syncing…', syncOk:'Up to date', syncFail:'Sync paused — will retry',
  r_owner:'Owner', r_manager:'Manager', r_staff:'Staff', r_accountant:'Accountant', justNow:'just now', minsAgo:(n)=>`${n} min ago`,
  teamT:'Team', teamSub:'Staff see the customers and their own sales. They never see your totals or money out.', inviteT:'Add someone', inviteName:'Their name', inviteRole:'Role', makeInvite:'Get invite code', inviteReady:(c)=>`Invite code: ${c}`, inviteShare:'Send on WhatsApp',
  inviteMsg:(b,c)=>`You are invited to ${b} on Paychase. Open Paychase → Settings → Paychase account → Join with a code, and enter: ${c} (valid 7 days).`,
  deactivate:'Remove access', reactivate:'Give access back', inactive:'No access', you:'You',
  staffT:'Staff performance', staffSub:'Sales by each person, their commission, and what you have paid them.', salesBy:'Sales', countL:'No. of sales', moneyInL:'Money in', commission:'Commission', commRule:'Commission rule', commPct:'% of sales', commFixed:'Fixed per sale', earned:'Earned', paidOut:'Paid', unpaid:'Unpaid', payOut:'Pay commission', payOutQ:(n)=>`Pay commission to ${n}`, payoutSaved:'Commission paid · added to Money out', setRule:'Save rule', noRule:'No rule set', byL:'By',
  plink:'Paystack QR or link', scanToPay:'Customer scans with their phone camera to pay', plinkSub:'Customer pays by card, transfer or USSD. Paychase confirms it.', creatingLink:'Making the payment link…', linkReady:'Payment link ready', linkWait:'Waiting for the customer to pay…', linkPaid:'Paid · confirmed by Paystack', linkCopy:'Copy link', linkCopied:'Link copied', linkShare:'Send on WhatsApp',
  linkMsg:(b,a,u)=>`${b}: pay ${a} securely with Paystack (card, transfer or USSD): ${u}`, linkFail:'Could not make the link. Check the internet and try again.', paystackL:'Paystack', waitingPaystack:'Waiting for Paystack',
  subOpen:'Opening Paystack…', planNotReady:'Paying for plans opens when the Paystack plans are set up.',
});
for(const [k,v] of Object.entries({pcm:{acctT:'Paychase account',signOut:'Comot'}, ha:{acctT:'Asusun Paychase'}, yo:{acctT:'Àkáǹtì Paychase'}, ig:{acctT:'Akaụntụ Paychase'}, fr:{acctT:'Compte Paychase', signOut:'Se déconnecter'}})) if(T[k]) Object.assign(T[k], v);

/* ---------- HTTP ---------- */
async function api(path, {method='GET', body, headers={}, auth=true, prefer}={}){
  if(!navigator.onLine) throw new Error('offline');
  if(auth && linked()) await ensureToken();
  const a=acct();
  const h={apikey:CLOUD.key, 'Content-Type':'application/json', ...headers};
  if(auth && a && a.access) h.Authorization='Bearer '+a.access;
  if(prefer) h.Prefer=prefer;
  const r=await fetch(CLOUD.url+path,{method, headers:h, body:body==null?undefined:JSON.stringify(body)});
  const txt=await r.text(); let data=null; try{ data=txt?JSON.parse(txt):null; }catch(e){ data=txt; }
  if(!r.ok){ const err=new Error((data&&(data.msg||data.message||data.error_description||data.error))||('HTTP '+r.status)); err.status=r.status; err.data=data; throw err; }
  return data;
}
const rpc = (name, args) => api('/rest/v1/rpc/'+name, {method:'POST', body:args||{}});
function normContact(c){ c=String(c||'').trim(); if(c.includes('@')) return {email:c.toLowerCase()}; let d=digits(c); if(d.startsWith('0')) d='234'+d.slice(1); return {phone:'+'+d}; }
async function saveTokens(res, extra={}){
  const a={...(acct()||{}), ...extra, access:res.access_token, refresh:res.refresh_token, exp:Date.now()+((res.expires_in||3600)-60)*1000};
  if(res.user){ a.uid=res.user.id; a.contact=res.user.phone?('+'+String(res.user.phone).replace(/^\+/,'')):res.user.email; }
  await saveMeta({acct:a});
}
let refreshing=null;
async function ensureToken(){
  const a=acct(); if(!a || !a.refresh) return;
  if(a.exp && a.exp>Date.now()) return;
  if(!refreshing) refreshing=(async()=>{
    const r=await fetch(CLOUD.url+'/auth/v1/token?grant_type=refresh_token',{method:'POST',headers:{apikey:CLOUD.key,'Content-Type':'application/json'},body:JSON.stringify({refresh_token:a.refresh})});
    const j=await r.json().catch(()=>({}));
    if(!r.ok){ if(r.status===400||r.status===401){ await saveMeta({acct:{...a, refresh:null, access:null, lost:true}}); } throw new Error('session'); }
    await saveTokens(j);
  })().finally(()=>{ refreshing=null; });
  return refreshing;
}

/* ---------- Commit hooks (called by core commit) ---------- */
function beforeSave(r){
  if(!linked()) return;
  if(r.t==='meta'){ if(BIZ_FIELDS.some(k=>JSON.stringify(r[k])!==JSON.stringify(S.meta[k]))){ r.bizUpd=Date.now(); bizDirty=true; } return; }
  if(!r._pulled && !r.by && ['debt','pay','exp','quote','rem','stk','cset'].includes(r.t)){ r.by=acct().uid; r.byName=acct().name||''; }
}
/* Sync only when a real record or the business profile changed. (Every sync saves its own
   bookkeeping in meta; reacting to that made the app sync and redraw every two seconds.) */
let bizDirty=false;
function afterCommit(recs){ if(!linked()) return; if(recs.some(r=>r.t!=='meta') || bizDirty){ bizDirty=false; syncSoon(); } }
/* Redraw after a background sync only when nothing is in the way: an open menu, a sheet,
   a field being typed in, or a step-by-step flow. Otherwise wait for a quiet moment. */
function quietRender(){
  const busy=document.querySelector('.drawer.open') || S.F || (S.modal && S.modal.kind!=='plink') || (document.activeElement && /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName));
  if(busy){ S.needRender=true; return; } S.needRender=false; render();
}
setInterval(()=>{ if(S.needRender) quietRender(); }, 1500);

/* ---------- Sync: push new facts, pull everyone else's ---------- */
let syncTimer=null, syncing=false, syncAgain=false;
function syncSoon(ms=2000){ clearTimeout(syncTimer); syncTimer=setTimeout(()=>syncNow(), ms); }
async function syncNow(quiet=true){
  if(!linked() || !navigator.onLine) return false;
  if(syncing){ syncAgain=true; return false; }
  syncing=true; S.syncState='busy'; paintSync();
  try{
    await refreshMembership();
    await pushRecs();
    await pullRecs();
    await saveMeta({acct:{...acct(), lastSync:Date.now(), err:null}});
    S.syncState='ok'; return true;
  }catch(e){ console.error('sync',e); S.syncState='err'; try{ await saveMeta({acct:{...acct(), err:String(e.message||e)}}); }catch(x){} if(!quiet) toast(t('syncFail')); return false; }
  finally{ syncing=false; paintSync(); if(syncAgain){ syncAgain=false; syncSoon(500); } }
}
function paintSync(){ const el=document.getElementById('syncline'); if(el) el.innerHTML=syncLine(); }
async function refreshMembership(){
  const list=await rpc('my_businesses'); const a=acct();
  const b=(list||[]).find(x=>x.business_id===a.bid);
  if(!b){ await saveMeta({acct:{...a, role:null, removed:true}}); throw new Error('no access'); }
  await saveMeta({acct:{...a, role:b.role, name:b.display_name||a.name||'', bizName:b.name, plan:b.plan, trialPlan:b.trial_plan, trialUntil:b.trial_until, trialUsed:b.trial_used, periodEnd:b.current_period_end, removed:false}});
}
async function pushRecs(){
  const a=acct(); const T0=Date.now()-1; const since=a.pushedTs||0;
  const rows=[], vrows=[];
  for(const r of S.recs.values()){
    const ts=Math.max(r.at||0, r.upd||0);
    if(ts<=since || ts>T0) continue;
    if(r._pulled && !(r.upd && r.upd>(r._pulledUpd||0))) continue;
    if(!canPush(r.t)) continue;
    const body={...r}; delete body._pulled; delete body._pulledUpd;
    (VERSIONED.has(r.t)?vrows:rows).push({business_id:a.bid, id:r.id, t:r.t, body, at:r.at||0, upd:r.upd||0});
  }
  const m=S.meta;
  if(m.bizUpd && m.bizUpd>since && m.bizUpd<=T0 && isBoss()){ const body={id:'bizprof', t:'bizprof'}; for(const k of BIZ_FIELDS) body[k]=m[k]; vrows.push({business_id:a.bid, id:'bizprof', t:'bizprof', body, at:m.bizUpd, upd:m.bizUpd}); }
  for(let i=0;i<rows.length;i+=400) await api('/rest/v1/records?on_conflict=business_id,id',{method:'POST', body:rows.slice(i,i+400), prefer:'resolution=ignore-duplicates,return=minimal'});
  for(let i=0;i<vrows.length;i+=400) await api('/rest/v1/records?on_conflict=business_id,id',{method:'POST', body:vrows.slice(i,i+400), prefer:'resolution=merge-duplicates,return=minimal'});
  await saveMeta({acct:{...acct(), pushedTs:T0}});
}
async function pullRecs(){
  let cursor=acct().cursor||0, changed=false;
  for(let guard=0; guard<50; guard++){
    const rows=await api(`/rest/v1/records?select=id,t,body,upd,rev,created_by&business_id=eq.${acct().bid}&rev=gt.${cursor}&order=rev.asc&limit=1000`);
    if(!rows || !rows.length) break;
    const put=[]; let metaPatch=null;
    for(const row of rows){
      cursor=Math.max(cursor,row.rev);
      if(row.t==='bizprof'){ if((row.upd||0)>(S.meta.bizUpd||0)){ metaPatch=metaPatch||{}; for(const k of BIZ_FIELDS) if(k in row.body) metaPatch[k]=row.body[k]; metaPatch.bizUpd=row.upd; } continue; }
      const local=S.recs.get(row.id);
      if(local && !((row.upd||0)>(local.upd||0))) continue;
      put.push({...row.body, id:row.id, t:row.t, by:row.body.by||row.created_by||null, _pulled:true, _pulledUpd:row.upd||0});
    }
    if(put.length) await DB.put(put), put.forEach(r=>S.recs.set(r.id,r));
    if(put.length || metaPatch) changed=true;
    await saveMeta({...(metaPatch||{}), acct:{...acct(), cursor}});   // also re-derives
    if(rows.length<1000) break;
  }
  if(changed) quietRender();
}
setInterval(()=>{ if(linked() && document.visibilityState==='visible') syncNow(); }, 30000);
window.addEventListener('online', ()=>syncSoon(500));

/* ---------- Account page ---------- */
function syncLine(){
  const a=acct(); if(!a) return '';
  if(S.syncState==='busy') return esc(t('syncing'));
  if(a.err && S.syncState==='err') return esc(t('syncFail'));
  if(!a.lastSync) return esc(t('neverSynced'));
  const m=Math.round((Date.now()-a.lastSync)/60000);
  return esc(t('lastSync', m<1?t('justNow'):t('minsAgo',m)));
}
function acctCard(){
  const a=acct();
  return `<div class="card acctcard"><h2>${esc(t('acctT'))}</h2>
    ${linked()?`<div class="set"><span class="l">${esc(t('linkedTo', a.bizName||S.meta.shopName||'', t('r_'+(a.role||'staff'))))}<small id="syncline">${syncLine()}</small></span><button class="btn ghost sm" data-act="go" data-v="account">${svg('chev')}</button></div>`
      :`<p class="hint" style="margin:0 0 8px">${esc(t('acctBenefits'))}</p><button class="btn block" data-act="go" data-v="account">${esc(t('verify'))}</button>`}</div>`;
}
function viewAccount(){
  const a=acct()||{}; const AF=S.AF=S.AF||{step:'contact', contact:'', code:'', invite:''};
  let body='';
  if(!a.refresh){
    body = AF.step==='code'
      ? `<div class="card wform"><p class="hint" style="margin:0 0 8px">${esc(t('codeSent',AF.contact))}</p>
          <input class="field" inputmode="numeric" autocomplete="one-time-code" maxlength="8" placeholder="${esc(t('codeL'))}" value="${esc(AF.code)}" data-af="code" data-autofocus>
          <div class="stack" style="margin-top:12px"><button class="btn block" data-act="acctVerify">${esc(t('verify'))}</button><button class="linkbtn" data-act="acctBack">${esc(t('changeContact'))}</button></div></div>`
      : `<p class="gsub">${esc(t('acctSub'))}</p><div class="card wform">
          <label class="hint" style="display:block;margin:0 0 6px;font-weight:600" for="acin">${esc(t('contactL'))}</label>
          <input id="acin" class="field" inputmode="email" autocomplete="username" maxlength="80" placeholder="0803… / you@mail.com" value="${esc(AF.contact)}" data-af="contact" data-autofocus>
          <button class="btn block" style="margin-top:12px" data-act="acctSend">${esc(t('sendCode'))}</button>${legalLine()}</div>`;
  } else if(!a.bid){
    const list=S.myBiz||[];
    body=`<p class="gsub">${esc(t('signedInAs',a.contact||''))}</p>
      ${list.length?`<div class="card">${list.map(b=>`<div class="set"><span class="l">${esc(b.name||'—')}<small>${esc(t('r_'+b.role))}</small></span><button class="btn ghost sm" data-act="acctUse" data-id="${b.business_id}">${esc(t('useBiz',''))}${svg('chev')}</button></div>`).join('')}</div>`:''}
      <div class="card"><h2>${esc(t('linkT'))}</h2>
        <button class="tile" data-act="acctCreate"><span class="tic in">${svg('upload')}</span><span>${esc(t('createBiz'))}<small>${esc(t('createBizSub'))}</small></span></button>
        <div class="set col" style="margin-top:10px"><span class="l">${esc(t('joinBiz'))}<small>${esc(t('joinSub'))}</small></span>
          <div style="display:flex;gap:8px"><input class="inp" maxlength="8" style="text-transform:uppercase;letter-spacing:.2em;font-weight:700" placeholder="ABC123" value="${esc(AF.invite)}" data-af="invite"><button class="btn sm" data-act="acctJoin">${esc(t('join'))}</button></div></div></div>
      <div class="wfoot"><button class="btn ghost block" data-act="acctSignOut">${esc(t('signOut'))}</button></div>`;
  } else {
    body=`<div class="card"><div class="set"><span class="l">${esc(a.bizName||S.meta.shopName||'')}<small>${esc(t('r_'+(a.role||'staff')))} · ${esc(a.contact||'')}</small></span><i class="ptag cur">${esc(planName(plan()))}</i></div>
        <div class="set"><span class="l">${esc(t('syncNow'))}<small id="syncline">${syncLine()}</small></span><button class="btn ghost sm" data-act="acctSync">${svg('undo')}${esc(t('syncNow'))}</button></div></div>
      ${isBoss()?`<div class="card"><div class="set"><span class="l">${esc(t('teamT'))}${lockTag('staff')}<small>${esc(t('teamSub'))}</small></span><button class="btn ghost sm" data-act="wgo" data-v="team" data-f="staff">${svg('chev')}</button></div></div>`:''}
      <div class="wfoot"><button class="btn ghost block" data-act="acctSignOut">${esc(t('signOut'))}</button></div>`;
  }
  return proPage(t('acctT'), body, {back:'tab', backLabel:t('myShop')}).replace('data-act="tab"','data-act="tab" data-v="shop"');
}

/* ---------- Team ---------- */
function viewTeam(){
  const list=S.team||[]; const I0=S.inv||{name:'',role:'staff',code:''};
  return proPage(t('teamT'), `<p class="gsub">${esc(t('teamSub'))}</p>
    <div>${list.map(m=>`<div class="crow ${m.active?'':'off'}"><span class="cic service">${svg('people')}</span><span class="cn"><b>${esc(m.display_name||m.contact||'—')}${m.user_id===acct().uid?' · '+esc(t('you')):''}</b><small>${esc(t('r_'+m.role))} · ${esc(m.contact||'')}${m.active?'':' · '+esc(t('inactive'))}</small></span>
      ${m.role!=='owner'&&m.user_id!==acct().uid?`<button class="mini" data-act="teamToggle" data-id="${m.user_id}" data-on="${m.active?0:1}">${esc(m.active?t('deactivate'):t('reactivate'))}</button>`:''}</div>`).join('')||`<p class="hint" style="padding:0 16px">${esc(t('syncing'))}</p>`}</div>
    <div class="card wform"><h2>${esc(t('inviteT'))}</h2>
      <div class="set"><label for="ivn">${esc(t('inviteName'))}</label><input id="ivn" class="inp" maxlength="40" value="${esc(I0.name)}" data-inv="name"></div>
      <div class="set"><span class="l">${esc(t('inviteRole'))}</span><div class="seg">${['staff','accountant',...(myRole()==='owner'?['manager']:[])].map(r=>`<button class="${I0.role===r?'on':''}" data-act="invRole" data-v="${r}">${esc(t('r_'+r))}</button>`).join('')}</div></div>
      ${I0.code?`<div class="invcode"><b>${esc(I0.code)}</b><button class="btn wa" data-act="invShare">${svg('chat')}${esc(t('inviteShare'))}</button></div>`
        :`<button class="btn block" data-act="invMake">${esc(t('makeInvite'))}</button>`}</div>`,
    {back:'wback', backLabel:t('workspace')});
}
async function loadTeam(){ try{ S.team=await rpc('team',{p_business:acct().bid}); const names={}; for(const m of S.team) names[m.user_id]=m.display_name||m.contact||''; await saveMeta({acct:{...acct(), names}}); render(); }catch(e){ toast(e.message); } }
const staffName = id => !id ? t('you') : id===(acct()&&acct().uid) ? t('you') : ((acct()&&acct().names||{})[id] || t('r_staff'));

/* ---------- Staff performance and commissions (Business) ---------- */
function commRules(){ const m={}; for(const r of S.recs.values()) if(r.t==='crule') m[r.userId]=r; return m; }
function viewStaff(){
  const from=periodFrom(S.salesP||'month'); const rules=commRules();
  const by={}; const row=id=>by[id||'']=by[id||'']||{id:id||'', n:0, sales:0, inn:0, earnedAll:0, paid:0};
  for(const d of Object.values(L.debts)){ if(d.rev) continue; const r=row(d.by); const rule=rules[d.by||'']; const c=!rule?0:rule.mode==='fixed'?rule.val:Math.round(d.amount*rule.val/100);
    r.earnedAll+=c; if(d.day>=from){ r.n++; r.sales+=d.amount; } }
  for(const y of Object.values(L.pays)) if(!y.rev && y.state==='Confirmed' && y.day>=from) row(y.by).inn+=y.amount;
  for(const r of S.recs.values()) if(r.t==='cset') row(r.userId).paid+=r.amount;
  const rows=Object.values(by).sort((a,b)=>b.sales-a.sales); const P=S.salesP||'month';
  return proPage(t('staffT'), `<p class="gsub">${esc(t('staffSub'))}</p>
    <div class="wtools"><div class="seg">${['today','week','month','year','all'].map(k=>`<button class="${P===k?'on':''}" data-act="staffP" data-v="${k}">${esc({today:t('today_p'),week:t('thisWeek'),month:t('thisMonth'),year:t('thisYear'),all:t('allTime')}[k])}</button>`).join('')}</div></div>
    <div class="tblwrap"><table class="ptable"><thead><tr><th>${esc(t('byL'))}</th><th class="r">${esc(t('countL'))}</th><th class="r">${esc(t('salesTot'))}</th><th class="r">${esc(t('moneyInL'))}</th><th>${esc(t('commRule'))}</th><th class="r">${esc(t('earned'))}</th><th class="r">${esc(t('paidOut'))}</th><th class="r">${esc(t('unpaid'))}</th><th></th></tr></thead><tbody>
    ${rows.map(r=>{ const rule=rules[r.id]; const un=Math.max(0,r.earnedAll-r.paid); return `<tr><td class="cust">${esc(staffName(r.id))}</td><td class="r">${r.n}</td><td class="r num">${esc(fmt(r.sales))}</td><td class="r num in">${esc(fmt(r.inn))}</td>
      <td><button class="mini" data-act="ruleOpen" data-id="${r.id}">${esc(!rule?t('noRule'):rule.mode==='fixed'?fmt(rule.val)+' / '+t('countL').toLowerCase():pctTxt(rule.val)+'%')}</button></td>
      <td class="r num">${esc(fmt(r.earnedAll))}</td><td class="r num">${esc(fmt(r.paid))}</td><td class="r num owe">${esc(fmt(un))}</td><td>${un>0?`<button class="mini rem" data-act="payoutOpen" data-id="${r.id}" data-v="${un}">${esc(t('payOut'))}</button>`:''}</td></tr>`; }).join('')}</tbody></table></div>`,
    {back:'wback', backLabel:t('workspace')});
}
function cloudModal(m){
  switch(m.kind){
    case 'rule': return `<h2>${esc(t('commRule'))} · ${esc(staffName(m.id))}</h2>
      <div class="seg" style="margin:0 0 12px"><button class="${m.mode==='pct'?'on':''}" data-act="ruleMode" data-v="pct">${esc(t('commPct'))}</button><button class="${m.mode==='fixed'?'on':''}" data-act="ruleMode" data-v="fixed">${esc(t('commFixed'))}</button></div>
      <input class="field" inputmode="decimal" value="${esc(m.v)}" data-sm="v" data-autofocus>
      <div class="stack"><button class="btn block" data-act="ruleSave">${esc(t('setRule'))}</button><button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`;
    case 'payout': return `<h2>${esc(t('payOutQ',staffName(m.id)))}</h2><input class="field" inputmode="decimal" value="${esc(m.v)}" data-sm="v" data-autofocus>
      <div class="seg" style="margin:12px 0"><button class="${m.method==='Cash'?'on':''}" data-act="payoutM" data-v="Cash">${esc(t('cash'))}</button><button class="${m.method==='Transfer'?'on':''}" data-act="payoutM" data-v="Transfer">${esc(t('transfer'))}</button></div>
      <div class="stack"><button class="btn block" data-act="payoutSave">${svg('check')}${esc(t('save'))}</button><button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`;
    case 'signout': return `<h2>${esc(t('signOutQ'))}</h2><p>${esc(t('signOutSub'))}</p><div class="stack"><button class="btn block" data-act="acctSignOutYes">${esc(t('signOut'))}</button><button class="btn ghost block" data-act="closeModal">${esc(t('close'))}</button></div>`;
    case 'plink': { const y=L.pays[m.payId]; const paid=y && y.state==='Confirmed';
      return `<div class="vres"><span class="tic ${paid?'in':'rem'}">${svg(paid?'check':'clock')}</span><h2>${esc(paid?t('linkPaid'):m.url?t('linkReady'):t('creatingLink'))}</h2>
        <p class="num" style="font-size:28px;font-weight:700">${esc(fmt(m.amount))}</p>${!paid&&m.url?`<p class="hint">${esc(t('linkWait'))}</p>`:''}</div>
        ${m.url&&!paid?`<div class="qrbox">${qrSvg(m.url)}<p>${esc(t('scanToPay'))}</p></div><p class="plinkurl">${esc(m.url)}</p><div class="stack"><button class="btn wa block" data-act="plinkShare">${svg('chat')}${esc(t('linkShare'))}</button><button class="btn ghost block" data-act="plinkCopy">${esc(t('linkCopy'))}</button>`:'<div class="stack">'}
        <button class="${paid?'btn block':'linkbtn'}" data-act="plinkClose">${esc(paid?t('done'):t('close'))}</button></div>`; }
  }
  if(m.kind==='custNew') return custNewSheet();
  if(m.kind==='legalNew') return legalSheet();
  return '';
}

/* QR of the payment link, drawn as one SVG path (library: qrcode-generator, MIT, in 0-qr.js) */
function qrSvg(text){
  try{ const q=qrcode(0,'M'); q.addData(text); q.make(); const n=q.getModuleCount(), m=4; let d='';
    for(let r=0;r<n;r++) for(let c=0;c<n;c++) if(q.isDark(r,c)) d+=`M${c+m} ${r+m}h1v1h-1z`;
    return `<svg class="qrsvg" viewBox="0 0 ${n+2*m} ${n+2*m}" role="img" aria-label="QR"><rect width="100%" height="100%" fill="#fff"/><path d="${d}" fill="#000"/></svg>`;
  }catch(e){ console.error(e); return ''; }
}
/* ---------- Paystack payment link from a sale or a payment ---------- */
let plinkPoll=null;
async function startPlink(payId){
  const y=L.pays[payId]; if(!y) return;
  S.modal={kind:'plink', payId, amount:y.amount, url:y.payUrl||null}; render();
  if(!y.payUrl){
    try{
      const d=y.forDebt&&L.debts[y.forDebt]; const p=L.P[y.personId];
      const res=await api('/functions/v1/payreq-create',{method:'POST', body:{business_id:acct().bid, pay_id:y.id, amount:y.amount, kind:'link', person_id:y.personId, debt_id:y.forDebt||null,
        description:[p?personLabel(p):'', d?(d.desc||''):''].filter(Boolean).join(' · '), items:d&&d.items?d.items:null}});
      await commit([{...S.recs.get(y.id), payUrl:res.url, payreqId:res.id, payRef:res.reference, payExp:res.expires_at}].map(r=>{ delete r._pulled; return r; }));
      if(S.modal && S.modal.kind==='plink'){ S.modal.url=res.url; render(); }
    }catch(e){ console.error(e); S.modal={kind:'msg', title:t('linkFail'), body:String(e.message||'')}; render(); return; }
  }
  clearInterval(plinkPoll); plinkPoll=setInterval(async()=>{ if(!S.modal || S.modal.kind!=='plink'){ clearInterval(plinkPoll); return; } await syncNow(); const z=L.pays[payId]; if(z && z.state==='Confirmed'){ clearInterval(plinkPoll); buzz(40); render(); } }, 5000);
}

/* ---------- Actions ---------- */
Object.assign(A, {
  acctSend:async()=>{ const AF=S.AF; if(!AF.contact.trim()) return; if(!navigator.onLine){ toast(t('needNet')); return; }
    try{ const c=normContact(AF.contact); await api('/auth/v1/otp?redirect_to='+encodeURIComponent(location.origin+location.pathname),{method:'POST', auth:false, body:{...c, create_user:true}}); AF.step='code'; AF.code=''; render(); }
    catch(e){ toast(e.message); } },
  acctBack:()=>{ S.AF.step='contact'; render(); },
  acctVerify:async()=>{ const AF=S.AF; const c=normContact(AF.contact);
    try{ const res=await api('/auth/v1/verify',{method:'POST', auth:false, body:{...c, token:AF.code.trim(), type:c.email?'email':'sms'}});
      await saveTokens(res,{bid:null}); S.myBiz=await rpc('my_businesses').catch(()=>[]); render(); }
    catch(e){ toast(e.message); } },
  acctCreate:async()=>{ try{ const bid=await rpc('create_business',{p_name:S.meta.shopName||'', p_display:S.meta.signName||''});
      await saveMeta({acct:{...acct(), bid, role:'owner', pushedTs:0, cursor:0}, bizUpd:Date.now()});
      if(S.meta.trial && S.meta.trial.until>=today()){ try{ await rpc('start_trial',{p_business:bid, p_plan:S.meta.trial.plan}); }catch(e){} }
      await syncNow(false); render(); toast(t('syncOk')); }catch(e){ toast(e.message); } },
  acctUse:async(d)=>{ if([...S.recs.values()].some(r=>!r.demo)){ S.modal={kind:'msg', title:t('mustBeEmpty')}; render(); return; }
    await saveMeta({acct:{...acct(), bid:d.id, pushedTs:0, cursor:0}}); await syncNow(false); render(); },
  acctJoin:async()=>{ const code=(S.AF.invite||'').trim().toUpperCase(); if(code.length<6) return;
    if([...S.recs.values()].some(r=>!r.demo)){ S.modal={kind:'msg', title:t('mustBeEmpty')}; render(); return; }
    try{ const bid=await rpc('accept_invite',{p_code:code}); await saveMeta({acct:{...acct(), bid, pushedTs:0, cursor:0}}); await syncNow(false); render(); }catch(e){ toast(e.message); } },
  acctSync:async()=>{ const ok=await syncNow(false); if(ok) toast(t('syncOk')); render(); },
  acctSignOut:()=>{ S.modal={kind:'signout'}; render(); },
  acctSignOutYes:async()=>{ try{ await api('/auth/v1/logout',{method:'POST'}); }catch(e){} await saveMeta({acct:null}); S.AF=null; S.modal=null; go({v:'shop'}); },
  invRole:(d)=>{ S.inv=S.inv||{name:'',role:'staff',code:''}; S.inv.role=d.v; S.inv.code=''; render(); },
  invMake:async()=>{ const I0=S.inv=S.inv||{name:'',role:'staff',code:''}; if(!gate('staff')) return;
    try{ I0.code=await rpc('create_invite',{p_business:acct().bid, p_role:I0.role, p_name:I0.name.trim()}); render(); loadTeam(); }catch(e){ toast(e.message); } },
  invShare:()=>{ const I0=S.inv; window.open(`https://wa.me/?text=${encodeURIComponent(t('inviteMsg', acct().bizName||S.meta.shopName||'', I0.code))}`,'_blank','noopener'); },
  teamToggle:async(d)=>{ try{ await rpc('set_member',{p_business:acct().bid, p_user:d.id, p_active:d.on==='1'}); loadTeam(); }catch(e){ toast(e.message); } },
  staffP:(d)=>{ S.salesP=d.v; render(); },
  ruleOpen:(d)=>{ if(!gate('commission')) return; const r=commRules()[d.id]; S.modal={kind:'rule', id:d.id, mode:r?r.mode:'pct', v:r?String(r.mode==='fixed'?r.val/100:r.val):''}; render(); },
  ruleMode:(d)=>{ S.modal.mode=d.v; render(); },
  ruleSave:async()=>{ const m=S.modal; const v=parseFloat(String(m.v).replace(',','.'))||0; if(v<0 || (m.mode==='pct'&&v>100)) return;
    const now=Date.now(); const id='crule_'+(m.id||'owner'); const old=S.recs.get(id);
    await commit([{id, t:'crule', userId:m.id||'', mode:m.mode, val:m.mode==='fixed'?Math.round(v*100):v, at:old?old.at:now, upd:now}]); S.modal=null; render(); },
  payoutOpen:(d)=>{ if(!gate('commission')) return; S.modal={kind:'payout', id:d.id, v:String(Math.round(+d.v/100)), method:'Cash'}; render(); },
  payoutM:(d)=>{ S.modal.method=d.v; render(); },
  payoutSave:async()=>{ const m=S.modal; const amount=kn(m.v); if(amount<=0) return; const at=Date.now(), day=today();
    await commit([{id:uid('cset'),t:'cset',userId:m.id||'',amount,day,at},{id:uid('exp'),t:'exp',amount,cat:'cWorkers',note:t('commission')+': '+staffName(m.id),method:m.method,day,at:at+1}]);
    S.modal=null; toast(t('payoutSaved')); render(); },
  plinkShare:()=>{ const m=S.modal; const y=L.pays[m.payId]; const p=y&&L.P[y.personId];
    window.open(`https://wa.me/${p&&!p.walkin?waNumber(p.phone):''}?text=${encodeURIComponent(t('linkMsg', S.meta.shopName||'', fmt(m.amount), m.url))}`,'_blank','noopener'); },
  plinkCopy:async()=>{ try{ await navigator.clipboard.writeText(S.modal.url); toast(t('linkCopied')); }catch(e){ toast(S.modal.url); } },
  plinkClose:()=>{ clearInterval(plinkPoll); S.modal=null; render(); },
});
/* Paystack as a way to pay inside New sale and Payment: saved as "waiting", confirmed only by Paystack */
const _pickMethod=A.pickMethod;
A.pickMethod=(d)=>{ if(d.m==='Paystack'){ if(!linked()||!navigator.onLine){ toast(t('needNet')); return; } if(!gate('links')) return;
  S.F.method='Paystack'; S.F.alert='no'; goStep(S.F.kind==='credit'&&S.F.payMode!=='all'?'when':'check'); return; } _pickMethod(d); };
for(const [k,w] of [['startCredit','sale'],['startPay','pay'],['startOut','out']]){ const f=A[k]; A[k]=(d,e)=>{ if(!allowed(w)) return; f(d,e); }; }
const _wgo=A.wgo;
A.wgo=(d)=>{ if(d.v==='team'){ if(!gate('staff')) return; S.team=null; go({v:'team'}); loadTeam(); return; } _wgo(d); };
document.addEventListener('input', e=>{ const ds=e.target.dataset;
  if(ds.af && S.AF) S.AF[ds.af]=e.target.value;
  else if(ds.inv){ S.inv=S.inv||{name:'',role:'staff',code:''}; S.inv[ds.inv]=e.target.value; } });

/* Start the app only after every part has loaded */
/* The sign-in email's link comes back here with the session in the address (#access_token=…) */
/* The tab that asked for the link picks up the sign-in made in the new tab */
try{ const bcIn=new BroadcastChannel('paychase'); bcIn.onmessage=e=>{ if(e.data==='signedin' && !S.F && !(acct()||{}).refresh) location.reload(); }; }catch(e){}
async function authFromLink(){
  const h=new URLSearchParams((location.hash||'').replace(/^#/,''));
  if(h.get('error') || h.get('error_code')){ try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){} toast(t('linkOld'),7000); if(!S.locked){ if(!S.meta.onboarded) await saveMeta({onboarded:true, legalV:LEGAL.v, legalAt:Date.now()}); go({v:'account'}); } return; }
  if(!h.get('access_token') || !h.get('refresh_token')) return;
  try{ history.replaceState(null,'',location.pathname+location.search); }catch(e){}
  try{
    const r=await fetch(CLOUD.url+'/auth/v1/user',{headers:{apikey:CLOUD.key, Authorization:'Bearer '+h.get('access_token')}});
    const user=r.ok?await r.json():null;
    await saveTokens({access_token:h.get('access_token'), refresh_token:h.get('refresh_token'), expires_in:+h.get('expires_in')||3600, user}, acct()&&acct().bid?{}:{bid:null});
    S.myBiz=await rpc('my_businesses').catch(()=>[]); S.AF=null; toast(t('signedInOk'));
    if(!S.meta.onboarded) await saveMeta({onboarded:true, legalV:LEGAL.v, legalAt:Date.now()}); /* a new browser: straight to choosing the shop, not the set-up questions */
    try{ const bc=new BroadcastChannel('paychase'); bc.postMessage('signedin'); setTimeout(()=>bc.close(),500); }catch(e){}
    S.view={v:'account'}; render();
  }catch(e){ console.error(e); toast(t('needNet')); }
}
/* boot runs at the end of Part 7 */
