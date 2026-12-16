/* =====================================================================
   Part 9: Customers (the owner's contact book) and Broadcast.
   Every customer the owner sells to is kept with their phone/WhatsApp,
   email, note and an "offers" consent flag. Broadcast prepares one
   message for a chosen group; the owner sends each one with a tap
   (WhatsApp or SMS). Paychase never sends anything by itself.
   ===================================================================== */
SF.contacts='<path fill-rule="evenodd" d="M6.5 2.5h11A2.5 2.5 0 0 1 20 5v14a2.5 2.5 0 0 1-2.5 2.5h-11A2.5 2.5 0 0 1 4 19V5a2.5 2.5 0 0 1 2.5-2.5ZM12 12.2a3 3 0 1 0 0-6 3 3 0 0 0 0 6Zm-5 5.6c0 .5.4.9.9.9h8.2c.5 0 .9-.4.9-.9 0-2.4-2.2-4.1-5-4.1s-5 1.7-5 4.1Z"/>';
SF.bcast='<path d="M18.5 4.2a1 1 0 0 1 1.5.86v13.88a1 1 0 0 1-1.5.86L13 16.5H8.4l.95 3.8a1 1 0 0 1-.97 1.2H6.9a1 1 0 0 1-.96-.73L4.8 16.4A4.5 4.5 0 0 1 6.5 7.5H13Z"/><path d="M21.5 9.6a1 1 0 0 1 1 1v2.8a1 1 0 1 1-2 0v-2.8a1 1 0 0 1 1-1Z"/>';
I.bcast='<path d="M4 10v4a1 1 0 0 0 1 1h2l6 4V5L7 9H5a1 1 0 0 0-1 1Z"/><path d="M17 9a4 4 0 0 1 0 6M19.5 6.5a7.5 7.5 0 0 1 0 11"/>';
I.mail2='<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>';
I.edit='<path d="M4 20h4L19 9l-4-4L4 16Z"/><path d="m13.5 6.5 4 4"/>';
I.plus2='<path d="M12 5v14M5 12h14"/>';

/* ---------- Data helpers ---------- */
function customers(){ return Object.values(L.P).filter(p=>!p.walkin); }
function waNum(p){ const d=digits(p.phone||''); if(!d) return ''; return d.startsWith('0') ? (CC_OF[S.meta.currency]||'234')+d.slice(1) : d; }
const CC_OF={'₦':'234','GH₵':'233','KSh':'254','CFA':'225','$':'1'};
function consentOf(p){ return (p.info&&p.info.consent)||'unknown'; }      /* yes | no | unknown */
async function saveCinfo(pid, patch){
  const p=L.P[pid]; const cur=(p&&p.info)||{};
  const r={...cur, ...patch, id:'ci_'+pid, t:'cinfo', personId:pid, upd:Date.now(), at:cur.at||Date.now(), day:cur.day||today()};
  await commit([r]);
}
function custStats(p){
  const ds=p.debts.filter(d=>!d.rev); const last=ds.reduce((a,d)=>Math.max(a,d.at),0);
  return {bought:ds.reduce((a,d)=>a+d.amount,0), n:ds.length, last};
}

/* Visits = number of separate purchases. Top customers = most visits, then most spent (needs 2+ visits). */
function visits(p){ return p.debts.filter(d=>!d.rev).length; }
function rankList(){ return customers().map(p=>({p, v:visits(p), s:custStats(p).bought})).filter(x=>x.v>=2).sort((a,b)=>(b.v-a.v)||(b.s-a.s)); }
function topIds(){ return new Set(rankList().slice(0,5).map(x=>x.p.id)); }
/* ---------- Customers list: iOS Contacts style, A–Z sections ---------- */
function custMatch(p,q){ return matches(p,q) || ((p.info&&p.info.email||'').toLowerCase().includes(q.toLowerCase())); }
function custRowsHtml(){
  const q=(S.cq||'').trim(); const seg=S.cseg||'all';
  let list=customers().filter(p=>!q||custMatch(p,q));
  if(seg==='owe') list=list.filter(p=>p.balance>0);
  if(seg==='nophone') list=list.filter(p=>!p.phone);
  if(seg==='top'){ const r=rankList().filter(x=>!q||custMatch(x.p,q)).slice(0,20);
    if(!r.length) return `<p class="cempty">${esc(t('topNone'))}</p>`;
    return `<p class="gfoot" style="margin-top:4px">${esc(t('topHow'))}</p>${allowed('bcast')?`<div class="sgroup" style="margin-bottom:14px">${setRow({act:'bcReward', icon:'bcast', sf:1, c:'#FF9F0A', label:t('rewardT'), sub:t('rewardSub')})}</div>`:''}<div class="sgroup">${r.map((x,i)=>`<button class="crow3" data-act="custCard" data-id="${x.p.id}"><span class="rank ${i<3?'r'+(i+1):''}">${i+1}</span><span class="avs">${avatar(x.p)}</span><span class="cl3"><b>${esc(personLabel(x.p))}</b><small>${esc(t('visitsN',x.v))} · ${esc(fmt(x.s))}</small></span>${svg('chev','dchev')}</button>`).join('')}</div>`; }
  list.sort((a,b)=>personLabel(a).localeCompare(personLabel(b)));
  if(!list.length) return `<p class="cempty">${esc(q?t('noMatch'):t('custNone'))}</p>`;
  const groups={}; for(const p of list){ const ch=(personLabel(p)[0]||'#').toUpperCase(); const k=/[A-Z]/.test(ch)?ch:'#'; (groups[k]=groups[k]||[]).push(p); }
  return Object.keys(groups).sort().map(k=>`<p class="ghead cletter">${esc(k)}</p><div class="sgroup">${groups[k].map(p=>`<button class="crow3" data-act="custCard" data-id="${p.id}">
      <span class="avs">${avatar(p)}</span><span class="cl3"><b>${esc(personLabel(p))}</b><small>${esc(p.phone||t('noPhone'))}${p.info&&p.info.email?' · '+esc(p.info.email):''}</small></span>
      ${p.balance>0?`<span class="cowe num">${esc(fmt(p.balance))}</span>`:''}${consentOf(p)==='no'?`<span class="cnooff" title="${esc(t('offNo'))}">${svg('bcast')}</span>`:''}${svg('chev','dchev')}</button>`).join('')}</div>`).join('');
}
function viewCustomers(){
  const all=customers(); const withPhone=all.filter(p=>p.phone).length; const seg=S.cseg||'all';
  const segBtn=(k,l,n)=>`<button class="${seg===k?'on':''}" data-act="custSeg" data-v="${k}">${esc(l)}${n!=null?` <b>${n}</b>`:''}</button>`;
  return `<section class="page nodock custs">
    ${navBar({back:'goBack', backLabel:t('home'), title:t('customersT'), hide:true, right:allowed('sale')?`<button class="nb-icon" data-act="custNew" aria-label="${esc(t('custAdd'))}">${svg('plus2')}</button>`:''})}
    ${largeTitle(t('customersT'))}
    <p class="csub">${esc(t('custCount',all.length,withPhone))}</p>
    <label class="osearch">${svg('search')}<span class="sr">${esc(t('custSearch'))}</span><input id="cq" type="search" autocomplete="off" placeholder="${esc(t('custSearch'))}" value="${esc(S.cq||'')}" data-in="cq"></label>
    <div class="seg2">${segBtn('all',t('fAll'),all.length)}${segBtn('top',t('topL'))}${segBtn('owe',t('custOwe'),all.filter(p=>p.balance>0).length)}${segBtn('nophone',t('custNoPhone'),all.length-withPhone)}</div>
    <div class="sgroup ctools">
      ${allowed('bcast')?`<button class="srow2" data-act="goBcast"><span class="sic" style="background:#34C759">${sfIcon('bcast')}</span><span class="sl2">${esc(t('bcastT'))}<small>${esc(t('bcastSub'))}</small></span>${can('bcast')?'':`<span class="sv">${esc(planName('pro'))}</span>`}${svg('chev','dchev')}</button>`:''}
      ${allowed('sale')?`<button class="srow2" data-act="custNew"><span class="sic" style="background:#007AFF">${svg('addPerson')}</span><span class="sl2">${esc(t('custAdd'))}</span>${svg('chev','dchev')}</button>`:''}
      ${allowed('sale')&&('contacts' in navigator && 'select' in (navigator.contacts||{}))?`<button class="srow2" data-act="custImport"><span class="sic" style="background:#FF9500">${sfIcon('contacts')}</span><span class="sl2">${esc(t('custImport'))}<small>${esc(t('custImportSub'))}</small></span>${svg('chev','dchev')}</button>`:''}
      ${allowed('export')?`<button class="srow2" data-act="custExport"><span class="sic" style="background:#8E8E93">${svg('download')}</span><span class="sl2">${esc(t('custExport'))}<small>${esc(t('custExportSub'))}</small></span>${can('export')?'':`<span class="sv">${esc(planName('pro'))}</span>`}${svg('chev','dchev')}</button>`:''}
    </div>
    <div id="clist">${custRowsHtml()}</div>
  </section>`;
}

/* ---------- One customer: contact card (view, or edit form) ---------- */
function viewCust(){
  const p=L.P[S.view.id]; const st=custStats(p); const c=p.info||{}; const ed=S.cedit&&S.cedit.id===p.id?S.cedit:null;
  const wa=waNum(p);
  if(ed) return `<section class="page nodock ccard ssec">
    ${navBar({back:'custEditCancel', backLabel:t('cancel'), title:t('custEdit'), hide:false, right:`<button class="nb-done" data-act="custSave">${esc(t('done_'))}</button>`})}
    <div class="ccard-top">${avatar(p,true)}</div>
    <div class="card">
      <div class="set"><label for="ce-n">${esc(t('nameL'))}</label><input id="ce-n" class="inp" value="${esc(ed.name)}" data-ce="name" maxlength="60" autocomplete="off"></div>
      <div class="set"><label for="ce-b">${esc(t('bizL'))}</label><input id="ce-b" class="inp" value="${esc(ed.biz)}" data-ce="biz" maxlength="60" autocomplete="off"></div>
      <div class="set"><label for="ce-p">${esc(t('phoneL'))}</label><input id="ce-p" class="inp" type="tel" inputmode="tel" value="${esc(ed.phone)}" data-ce="phone" maxlength="20"></div>
      <div class="set"><label for="ce-e">${esc(t('bizEmail'))}</label><input id="ce-e" class="inp" type="email" inputmode="email" value="${esc(ed.email)}" data-ce="email" maxlength="80"></div>
      <div class="set col"><label for="ce-o">${esc(t('noteL'))}</label><input id="ce-o" class="inp" value="${esc(ed.note)}" data-ce="note" maxlength="120" placeholder="${esc(t('descPh'))}"></div>
    </div>
    <p class="gfoot">${esc(t('custEditNote'))}</p>
  </section>`;
  const qa=(act,icon,label,attr,off)=>`<button class="cact" data-act="${act}" ${attr} ${off?'disabled':''}>${svg(icon)}<span>${esc(label)}</span></button>`;
  const cons=consentOf(p);
  return `<section class="page nodock ccard">
    ${navBar({back:'goBack', backLabel:t('customersT'), title:personLabel(p), hide:true, right:allowed('sale')?`<button class="nb-done" data-act="custEdit" data-id="${p.id}">${esc(t('edit_'))}</button>`:''})}
    <div class="ccard-top">${avatar(p,true)}<h1>${esc(personLabel(p))}</h1>${p.biz&&p.name?`<p>${esc(p.biz)}</p>`:''}${topIds().has(p.id)?`<span class="topbadge">★ ${esc(t('topCust'))}</span>`:''}</div>
    <div class="cacts cacts4">
      ${qa('custCall','phone',t('callL'),`data-id="${p.id}"`,!p.phone)}
      ${qa('custWa','chat','WhatsApp',`data-id="${p.id}"`,!wa)}
      ${qa('custSms','sms','SMS',`data-id="${p.id}"`,!p.phone)}
      ${qa('custOpen','ledger',t('custPurch'),`data-pid="${p.id}"`,!st.n)}
    </div>
    <div class="sgroup cinfo">
      <div class="srow2 static"><span class="sl2"><small>${esc(t('phoneL'))}</small>${esc(p.phone||'—')}</span></div>
      ${c.email?`<div class="srow2 static"><span class="sl2"><small>${esc(t('bizEmail'))}</small>${esc(c.email)}</span></div>`:''}
      ${c.note||p.desc?`<div class="srow2 static"><span class="sl2"><small>${esc(t('noteL'))}</small>${esc(c.note||p.desc)}</span></div>`:''}
    </div>
    ${allowed('bcast')&&waNum(p)?`<div class="sgroup" style="margin-top:14px">${setRow({act:'custMsg', data:`data-id="${p.id}"`, icon:'bcast', sf:1, c:'#34C759', label:t('custQuick'), sub:t('custQuickSub')})}</div>`:''}
    <p class="ghead">${esc(t('custHistory'))}</p>
    <div class="sgroup">
      <div class="srow2 static"><span class="sl2">${esc(t('visitsL'))}</span><span class="sv">${(()=>{ const r=rankList().findIndex(x=>x.p.id===p.id); return esc(String(st.n))+(r>=0&&r<10?` · ${esc(t('rankN',r+1))}`:''); })()}</span></div>
      <div class="srow2 static"><span class="sl2">${esc(t('cBought'))}</span><span class="sv num">${esc(fmt(st.bought))}</span></div>
      <div class="srow2 static"><span class="sl2">${esc(t('cBalance'))}</span><span class="sv num ${p.balance?'owe':''}">${esc(fmt(p.balance))}</span></div>
      <div class="srow2 static"><span class="sl2">${esc(t('custLast'))}</span><span class="sv">${st.last?esc(fmtDate(new Date(st.last).toISOString().slice(0,10),true)):'—'}</span></div>
      <div class="srow2 static"><span class="sl2">${esc(t('custSince'))}</span><span class="sv">${esc(fmtDate(p.day,true))}</span></div>
    </div>
    <p class="ghead">${esc(t('offersH'))}</p>
    <div class="sgroup"><div class="srow2 static col"><span class="sl2">${esc(t('offersQ'))}<small>${esc(t('offersSub'))}</small></span>
      <div class="seg">${[['yes','offYes'],['unknown','offAsk'],['no','offNo']].map(([k,l])=>`<button class="${cons===k?'on':''}" data-act="custConsent" data-id="${p.id}" data-val="${k}">${esc(t(l))}</button>`).join('')}</div></div></div>
  </section>`;
}

/* ---------- Broadcast ---------- */
const BC_TPL = ['bcT1','bcT5','bcT2','bcT8','bcT6','bcT3','bcT4'];
function bcAudience(aud){
  const d30=addDays(today(),-30);
  let xs=customers().filter(p=>waNum(p) && consentOf(p)!=='no');
  if(aud==='yes') xs=xs.filter(p=>consentOf(p)==='yes');
  if(aud==='owe') xs=xs.filter(p=>p.balance>0);
  if(aud==='paid') xs=xs.filter(p=>p.balance===0 && p.debts.some(d=>!d.rev));
  if(aud==='recent') xs=xs.filter(p=>p.debts.some(d=>!d.rev && d.day>=d30));
  if(aud==='top'){ const ids=new Set(rankList().slice(0,10).map(x=>x.p.id)); xs=xs.filter(p=>ids.has(p.id)); }
  if(aud==='pick'){ const sel=new Set((S.B&&S.B.pick)||[]); xs=customers().filter(p=>waNum(p) && sel.has(p.id)); }
  return xs.sort((a,b)=>personLabel(a).localeCompare(personLabel(b)));
}
function bcText(msg, p){
  const first=(p.name||'').split(' ')[0];
  const body=msg.replace(/\{name\}/g, first||'').replace(/^\s*,\s*/,'').trim();
  return `${body}\n\n— ${S.meta.shopName||'Paychase'}${S.meta.shopPhone?' · '+S.meta.shopPhone:''}\n${t('bcStop')}`;
}
function bcPickRows(){ const sel=new Set(S.B.pick||[]); const q=(S.bq||'').trim();
  const xs=customers().filter(p=>waNum(p) && consentOf(p)!=='no' && (!q||custMatch(p,q))).sort((a,b)=>personLabel(a).localeCompare(personLabel(b)));
  return xs.map(p=>`<button class="srow2" data-act="bcPickT" data-id="${p.id}"><span class="avs">${avatar(p)}</span><span class="sl2">${esc(personLabel(p))}<small>${esc(p.phone)}</small></span>${sel.has(p.id)?svg('check','bcchk'):'<span class="bcchk"></span>'}</button>`).join('')||`<p class="cempty">${esc(t('noMatch'))}</p>`; }
function bcRecs(){ return [...S.recs.values()].filter(r=>r.t==='bcast').sort((a,b)=>b.at-a.at); }
function viewBcast(){
  const B=S.B=S.B||{aud:'all', ch:'wa', msg:'', step:'compose'};
  const run=B.runId && S.recs.get(B.runId);
  if(B.step==='send' && run){
    const sent=new Set(run.sent||[]); const ids=run.ids.filter(id=>L.P[id]); const done=ids.filter(id=>sent.has(id)).length;
    const next=ids.find(id=>!sent.has(id));
    return `<section class="page nodock bcast">
      ${navBar({back:'bcBack', backLabel:t('bcastT'), title:t('bcSending'), hide:false})}
      <div class="bcprog"><b class="num">${done} / ${ids.length}</b><span>${esc(t('bcSentOf'))}</span><div class="bar3 blue"><i style="width:${ids.length?Math.round(done/ids.length*100):0}%"></i></div>
        ${next?`<button class="btn block bcnext" data-act="bcSend" data-id="${next}">${svg(run.ch==='sms'?'sms':'chat')}${esc(t('bcSendTo',personLabel(L.P[next])))}</button>`:`<p class="bcdone">${svg('check')}${esc(t('bcAllDone'))}</p>`}
        <p class="gfoot" style="margin:10px 0 0">${esc(t('bcHow'))}</p></div>
      <p class="ghead">${esc(t('bcList'))}</p>
      <div class="sgroup">${ids.map(id=>{ const p=L.P[id]; const ok=sent.has(id); return `<button class="srow2" data-act="bcSend" data-id="${id}"><span class="avs">${avatar(p)}</span><span class="sl2">${esc(personLabel(p))}<small>${esc(p.phone)}</small></span><span class="sv ${ok?'okc':''}">${ok?esc(t('bcSent')):esc(t('bcSendBtn'))}</span></button>`; }).join('')}</div>
    </section>`;
  }
  const auds=[['all','bcAll'],['yes','bcYes'],['owe','custOwe'],['paid','fPaidUp'],['recent','bcRecent'],['top','bcTop'],['pick','bcPick']];
  const items=(typeof activeItems==='function'?activeItems():[]).filter(i=>i.price>0);
  const list=bcAudience(B.aud); const noPhone=customers().filter(p=>!waNum(p)).length; const optedOut=customers().filter(p=>consentOf(p)==='no').length;
  const hist=bcRecs().slice(0,5);
  const sample=list[0]||{name:'Ada'};
  return `<section class="page nodock bcast ssec">
    ${navBar({back:'goBack', backLabel:t('customersT'), title:t('bcastT'), hide:true})}${largeTitle(t('bcastT'))}
    <p class="csub">${esc(t('bcIntro'))}</p>
    <p class="ghead">${esc(t('bcWho'))}</p>
    <div class="sgroup">${auds.map(([k,l])=>{ const n=bcAudience(k).length; return `<button class="srow2" data-act="bcAud" data-v="${k}"><span class="sl2">${esc(t(l))}</span><span class="sv">${n}</span>${B.aud===k?svg('check','bcchk'):'<span class="bcchk"></span>'}</button>`; }).join('')}</div>
    ${B.aud==='pick'?`<label class="osearch" style="margin-top:12px">${svg('search')}<input type="search" placeholder="${esc(t('custSearch'))}" value="${esc(S.bq||'')}" data-in="bq" autocomplete="off"></label><div class="sgroup" id="bcpick">${bcPickRows()}</div>`:''}
    <p class="gfoot">${esc(t('bcSkip',noPhone,optedOut))}</p>
    <p class="ghead">${esc(t('bcMsg'))}</p>
    <div class="card bcmsg">
      <div class="bctpl">${BC_TPL.map(k=>`<button data-act="bcTpl" data-k="${k}">${esc(t(k+'n'))}</button>`).join('')}</div>
      <textarea id="bcm" class="inp" rows="5" maxlength="700" placeholder="${esc(t('bcPh'))}" data-in="bcm">${esc(B.msg)}</textarea>
      <p class="hint" style="margin:6px 0 10px">${esc(t('bcNameTip'))}</p>
      ${items.length?`<button class="cline cbtn bcadd" data-act="bcItems">${svg('goods')}${esc(t('bcAddItems'))}</button>`:''}
    </div>
    ${B.itemsOpen&&items.length?`<p class="ghead">${esc(t('bcPickItems'))}</p><div class="sgroup">${items.map(i=>`<button class="srow2" data-act="bcItem" data-id="${i.id}"><span class="sl2">${esc(i.name)}</span><span class="sv num">${esc(fmt(i.price))}</span>${svg(B.msg.includes(i.name)?'check':'plus2','bcchk')}</button>`).join('')}</div>`:''}
    <p class="ghead">${esc(t('bcPreview'))}</p>
    <div class="bcprev"><div class="bubble" id="bcpv">${esc(bcText(B.msg||t('bcPh'), sample)).replace(/\n/g,'<br>')}</div></div>
    <p class="ghead">${esc(t('bcVia'))}</p>
    <div class="card"><div class="set col"><div class="seg"><button class="${B.ch==='wa'?'on':''}" data-act="bcCh" data-v="wa">${svg('chat')}WhatsApp</button><button class="${B.ch==='sms'?'on':''}" data-act="bcCh" data-v="sms">${svg('sms')}SMS</button></div></div></div>
    <div class="bcgo"><button class="btn block" data-act="bcStart" ${list.length&&B.msg.trim()?'':'disabled'}>${sfIcon('bcast')}${esc(t('bcStart',list.length))}</button>
      <p class="gfoot" style="margin:8px 4px 0">${esc(t('bcRule'))}</p></div>
    ${hist.length?`<p class="ghead">${esc(t('bcHist'))}</p><div class="sgroup">${hist.map(r=>`<button class="srow2" data-act="bcResume" data-id="${r.id}"><span class="sl2">${esc((r.msg||'').slice(0,48))}${(r.msg||'').length>48?'…':''}<small>${esc(fmtDate(r.day,true))} · ${esc(r.ch==='sms'?'SMS':'WhatsApp')}</small></span><span class="sv">${(r.sent||[]).length}/${r.ids.length}</span>${svg('chev','dchev')}</button>`).join('')}</div>`:''}
  </section>`;
}

/* ---------- Actions ---------- */
Object.assign(A, {
  custSeg:(d)=>{ S.cseg=d.v; render(); },
  custCard:(d)=>{ buzz(6); S.cedit=null; go({v:'cust', id:d.id}); },
  custNew:()=>{ if(!allowed('sale')) return; S.cedit={id:null, name:'', biz:'', phone:'', email:'', note:''}; S.modal={kind:'custNew'}; render(); setTimeout(()=>{ const i=document.getElementById('cn-n'); if(i) i.focus(); },60); },
  custEdit:(d)=>{ const p=L.P[d.id]; const c=p.info||{}; S.cedit={id:p.id, name:p.name||'', biz:p.biz||'', phone:p.phone||'', email:c.email||'', note:c.note||p.desc||''}; render(); },
  custEditCancel:()=>{ S.cedit=null; render(); },
  custSave:async()=>{ const e=S.cedit; if(!e) return; const p=L.P[e.id]; const recs=[];
    if(digits(e.phone)!==digits(p.phone||'') && digits(e.phone)) recs.push({id:uid('ph'),t:'phone',personId:p.id,number:e.phone.trim(),at:Date.now(),day:today()});
    if(recs.length) await commit(recs);
    await saveCinfo(p.id, {name:e.name.trim()||p.name, biz:e.biz.trim(), email:e.email.trim(), note:e.note.trim()});
    S.cedit=null; toast(t('saved')); render(); },
  custCreate:async()=>{ const e=S.cedit; if(!e) return; const name=e.name.trim(), ph=e.phone.trim();
    if(!name && !digits(ph)){ toast(t('custNeed')); return; }
    const dup=digits(ph) && customers().find(p=>digits(p.phone||'').slice(-10)===digits(ph).slice(-10));
    if(dup){ toast(t('custDup',personLabel(dup))); S.modal=null; S.cedit=null; go({v:'cust', id:dup.id}); return; }
    const at=Date.now(), day=today(), pid=uid('per'); const recs=[{id:pid,t:'person',name,biz:e.biz.trim(),desc:'',photoId:null,at,day}];
    if(digits(ph)) recs.push({id:uid('ph'),t:'phone',personId:pid,number:ph,at:at+1,day});
    await commit(recs);
    if(e.email.trim()||e.note.trim()) await saveCinfo(pid,{email:e.email.trim(), note:e.note.trim()});
    S.modal=null; S.cedit=null; toast(t('custAdded')); go({v:'cust', id:pid}); },
  custImport:async()=>{ try{
      const cs=await navigator.contacts.select(['name','tel','email'],{multiple:true}); if(!cs||!cs.length) return;
      const have=new Set(customers().map(p=>digits(p.phone||'').slice(-10)).filter(Boolean));
      const recs=[]; let n=0, skip=0; const at=Date.now(), day=today();
      for(const c of cs){ const ph=(c.tel||[])[0]||''; const k=digits(ph).slice(-10); const name=((c.name||[])[0]||'').trim();
        if(!k && !name){ skip++; continue; } if(k && have.has(k)){ skip++; continue; } if(k) have.add(k);
        const pid=uid('per'); recs.push({id:pid,t:'person',name,biz:'',desc:'',photoId:null,at:at+n*3,day});
        if(k) recs.push({id:uid('ph'),t:'phone',personId:pid,number:ph,at:at+n*3+1,day});
        const em=((c.email||[])[0]||'').trim(); if(em) recs.push({id:'ci_'+pid,t:'cinfo',personId:pid,email:em,upd:at,at:at+n*3+2,day});
        n++; }
      if(recs.length) await commit(recs);
      toast(t('custImported',n,skip)); render();
    }catch(e){ console.error(e); } },
  custExport:()=>{ if(!gate('export')) return;
    const q=v=>`"${String(v==null?'':v).replace(/"/g,'""')}"`;
    const rows=[['Name','Business','Phone','WhatsApp','Email','Note','Offers','Bought','Balance','Customer since'].map(q).join(',')];
    for(const p of customers().sort((a,b)=>personLabel(a).localeCompare(personLabel(b)))){ const st=custStats(p); const c=p.info||{};
      rows.push([p.name,p.biz,p.phone,waNum(p)?'+'+waNum(p):'',c.email,c.note||p.desc,consentOf(p),(st.bought/100).toFixed(2),(p.balance/100).toFixed(2),p.day].map(q).join(',')); }
    const blob=new Blob(['﻿'+rows.join('\n')],{type:'text/csv'}); const a=document.createElement('a'); a.href=URL.createObjectURL(blob); a.download=`customers-${today()}.csv`; a.click(); setTimeout(()=>URL.revokeObjectURL(a.href),4000); },
  custConsent:async(d)=>{ buzz(6); await saveCinfo(d.id,{consent:d.val, consentAt:Date.now()}); render(); },
  custCall:(d)=>{ const p=L.P[d.id]; if(p&&p.phone) location.href='tel:'+p.phone.replace(/\s/g,''); },
  custWa:(d)=>{ const p=L.P[d.id]; const n=waNum(p); if(n) window.open('https://wa.me/'+n,'_blank'); },
  custSms:(d)=>{ const p=L.P[d.id]; if(p&&p.phone) location.href='sms:'+p.phone.replace(/\s/g,''); },
  goBcast:()=>{ if(!allowed('bcast')) return; if(!gate('bcast')) return; S.B=S.B&&S.B.step==='compose'?S.B:{aud:'all', ch:'wa', msg:(S.B&&S.B.msg)||'', step:'compose'}; go({v:'bcast'}); },
  bcAud:(d)=>{ S.B.aud=d.v; render(); },
  bcReward:()=>{ if(!allowed('bcast')) return; if(!gate('bcast')) return; S.B={aud:'top', ch:'wa', msg:t('bcT8'), step:'compose'}; go({v:'bcast'}); },
  bcPickT:(d)=>{ const a=new Set(S.B.pick||[]); a.has(d.id)?a.delete(d.id):a.add(d.id); S.B.pick=[...a]; const y=window.scrollY; render(); window.scrollTo(0,y); },
  bcItems:()=>{ S.B.itemsOpen=!S.B.itemsOpen; render(); },
  bcItem:(d)=>{ const i=L.items[d.id]; if(!i) return; const line=`• ${i.name} — ${fmt(i.price)}`; if(!S.B.msg.includes(line)) S.B.msg=(S.B.msg.trim()?S.B.msg.trimEnd()+'\n':'')+line; const y=window.scrollY; render(); window.scrollTo(0,y); },
  custMsg:(d)=>{ if(!allowed('bcast')) return; if(!gate('bcast')) return; S.B={aud:'pick', pick:[d.id], ch:'wa', msg:'', step:'compose'}; go({v:'bcast'}); },
  bcCh:(d)=>{ S.B.ch=d.v; render(); },
  bcTpl:(d)=>{ S.B.msg=t(d.k); render(); },
  bcStart:async()=>{ const B=S.B; const ids=bcAudience(B.aud).map(p=>p.id); if(!ids.length||!B.msg.trim()) return;
    const id=uid('bc'); await commit([{id,t:'bcast',msg:B.msg.trim(),aud:B.aud,ch:B.ch,ids,sent:[],upd:Date.now(),at:Date.now(),day:today()}]);
    B.runId=id; B.step='send'; render(); window.scrollTo(0,0); },
  bcResume:(d)=>{ const r=S.recs.get(d.id); if(!r) return; S.B={aud:r.aud, ch:r.ch, msg:r.msg, step:'send', runId:r.id}; render(); window.scrollTo(0,0); },
  bcBack:()=>{ S.B.step='compose'; S.B.runId=null; render(); },
  bcSend:async(d)=>{ const r=S.recs.get(S.B.runId); const p=L.P[d.id]; if(!r||!p) return;
    const text=bcText(r.msg, p); const n=waNum(p);
    const url = r.ch==='sms' ? `sms:${p.phone.replace(/\s/g,'')}?body=${encodeURIComponent(text)}` : `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
    window.open(url, '_blank');
    if(!(r.sent||[]).includes(p.id)) await commit([{...r, sent:[...(r.sent||[]), p.id], upd:Date.now()}]);
    render(); },
});
/* Typing: search, broadcast message, new/edit customer fields (no re-render, so the keyboard stays up) */
document.addEventListener('input', e=>{ const el=e.target;
  if(el.dataset.in==='cq'){ S.cq=el.value; const l=document.getElementById('clist'); if(l) l.innerHTML=custRowsHtml(); }
  else if(el.dataset.in==='bcm'){ S.B.msg=el.value; const pv=document.getElementById('bcpv'); const s=bcAudience(S.B.aud)[0]||{name:'Ada'}; if(pv) pv.innerHTML=esc(bcText(el.value||t('bcPh'), s)).replace(/\n/g,'<br>'); const b=document.querySelector('[data-act="bcStart"]'); if(b) b.disabled=!(el.value.trim() && bcAudience(S.B.aud).length); }
  else if(el.dataset.in==='bq'){ S.bq=el.value; const l=document.getElementById('bcpick'); if(l) l.innerHTML=bcPickRows(); }
  else if(el.dataset.ce && S.cedit){ S.cedit[el.dataset.ce]=el.value; }
});
/* New customer sheet (rendered through the shared modal layer) */
function custNewSheet(){ const e=S.cedit||{};
  return `<div class="custnew"><div class="mhead"><button class="linkbtn" data-act="closeModal">${esc(t('cancel'))}</button><b>${esc(t('custAdd'))}</b><button class="linkbtn strong" data-act="custCreate">${esc(t('save'))}</button></div>
    <div class="card"><div class="set"><label for="cn-n">${esc(t('nameL'))}</label><input id="cn-n" class="inp" value="${esc(e.name||'')}" data-ce="name" maxlength="60" autocomplete="off"></div>
    <div class="set"><label for="cn-p">${esc(t('phoneL'))}</label><input id="cn-p" class="inp" type="tel" inputmode="tel" value="${esc(e.phone||'')}" data-ce="phone" maxlength="20"></div>
    <div class="set"><label for="cn-b">${esc(t('bizL'))}</label><input id="cn-b" class="inp" value="${esc(e.biz||'')}" data-ce="biz" maxlength="60"></div>
    <div class="set"><label for="cn-e">${esc(t('bizEmail'))}</label><input id="cn-e" class="inp" type="email" inputmode="email" value="${esc(e.email||'')}" data-ce="email" maxlength="80"></div>
    <div class="set col"><label for="cn-o">${esc(t('noteL'))}</label><input id="cn-o" class="inp" value="${esc(e.note||'')}" data-ce="note" maxlength="120" placeholder="${esc(t('descPh'))}"></div></div>
    <p class="gfoot">${esc(t('custNewNote'))}</p></div>`;
}

/* ---------- Strings ---------- */
const CUST_T = {
  en:{bcTop:'Top customers (best 10)', bcT8n:'Thank-you reward', bcT8:'Hi {name}, you are one of our best customers and we are grateful. As a thank you, enjoy 10% off your next purchase this month. Just show this message.', rewardT:'Reward your top customers', rewardSub:'Send a thank-you offer to your best 10 customers.', wRet:'Returning customer', wRetSub:n=>n===1?'Pick from your 1 saved customer':`Pick from your ${n} saved customers`, wNew:'New customer', wNewSub:'Save their details as you sell', wRetList:'Returning customers', wNoneYet:'No saved customers yet. Choose New customer.', visitsN:n=>n===1?'1 visit':`${n} visits`, lastOn:d=>`last ${d}`, topCust:'Top customer', topL:'Top', topNone:'Customers who buy from you two or more times appear here.', topHow:'Ranked by number of visits, then by how much they spent.', visitsL:'Visits', rankN:n=>`#${n} customer`, newPerson:'New customer', walkIn:'Quick sale — no customer details', walkInSub:'Paid in full now. Nothing is saved about the buyer.', walkInOnlyFull:'A quick sale must be paid in full. To sell on credit, go back and choose a returning or new customer.', bcPick:'Choose people', bcAddItems:'Add products and prices', bcPickItems:'Tap to add to the message', bcT5n:'Product offer', bcT5:'Hi {name}, here is what we have for you today:', bcT6n:'Announcement', bcT6:'Hi {name}, an update from our shop: ', bcT7n:'Price update', custQuick:'Quick message', custQuickSub:'Send news, an offer or prices to this customer.', customersT:'Customers', customersSub:'Everyone you sell to, with their phone numbers, in one place.', custCount:(n,p)=>`${n} customers · ${p} with a phone number`, custSearch:'Search name, phone or email', custOwe:'Owe you', custNoPhone:'No phone', custNone:'No customers yet. Every sale adds one, or add them here.',
    custAdd:'Add customer', custImport:'Import from phone contacts', custImportSub:'Pick the people who buy from you.', custExport:'Export customers', custExportSub:'A spreadsheet (CSV) of names, numbers and balances.', custImported:(n,s)=>`${n} added${s?` · ${s} already here or empty`:''}`,
    custEdit:'Edit customer', nameL:'Name', bizL:'Business', phoneL:'Phone', noteL:'Note', done_:'Done', edit_:'Edit', callL:'Call', custPurch:'Purchases', custHistory:'With you', custLast:'Last purchase', custSince:'Customer since', custEditNote:'Changing the phone number keeps the old one in the history.',
    offersH:'Offers and news', offersQ:'Agreed to get offers from you?', offersSub:'Ask them once. People who say No are never included in a broadcast.', offYes:'Yes', offAsk:'Not asked', offNo:'No',
    custNeed:'Add a name or a phone number.', custDup:n=>`${n} already has this number`, custAdded:'Customer added', custNewNote:'Saved in your customer book. You can sell to them or send news any time.',
    bcastT:'Broadcast', bcastSub:'Send one message to many customers on WhatsApp or SMS.', bcIntro:'Write one message, choose who gets it, then send it to each person with one tap. It goes from your own WhatsApp or SMS.', bcWho:'Who gets it',
    bcAll:'All customers', bcYes:'Only those who said Yes to offers', bcRecent:'Bought in the last 30 days', bcSkip:(a,b)=>`Left out: ${a} without a phone number${b?`, ${b} who said No to offers`:''}.`,
    bcMsg:'Message', bcPh:'Hi {name}, new stock just arrived at our shop. Come and see!', bcNameTip:'{name} becomes each customer’s first name. Your shop name and a stop line are added for you.', bcPreview:'Preview', bcVia:'Send with',
    bcStart:n=>`Get ready to send to ${n}`, bcRule:'Paychase never sends on its own. You press send for every person.', bcHist:'Recent broadcasts', bcSending:'Sending', bcSentOf:'sent', bcSendTo:n=>`Send to ${n}`, bcAllDone:'Done. Everyone on the list got your message.', bcHow:'Each tap opens WhatsApp with the message ready. Press send there, then come back for the next person.', bcList:'People on this list', bcSent:'Sent', bcSendBtn:'Send',
    bcStop:'Reply STOP if you don’t want these messages.', bcT1n:'New stock', bcT1:'Hi {name}, new stock just arrived. Come and see before it finishes!', bcT2n:'Discount', bcT2:'Hi {name}, this week only: 10% off for our regular customers. We would love to see you.', bcT3n:'Closed / holiday', bcT3:'Hi {name}, please note our shop will be closed on [day]. We open again on [day]. Thank you.', bcT4n:'Thank you', bcT4:'Hi {name}, thank you for buying from us. We appreciate you!',
    fBcast:'Broadcast offers to your customers'},
  pcm:{bcTop:'Top customers (di best 10)', bcT8n:'Thank you gift', bcT8:'Hi {name}, you be one of our best customers and we thank you. As thank you, you get 10% off your next buy dis month. Just show dis message.', rewardT:'Reward your top customers', rewardSub:'Send thank you offer to your best 10 customers.', wRet:'Customer wey don buy before', wRetSub:n=>`Pick from your ${n} customers`, wNew:'New customer', wNewSub:'Save dem details as you dey sell', wRetList:'Customers wey don buy before', wNoneYet:'No customer yet. Choose New customer.', visitsN:n=>n===1?'1 time':`${n} times`, lastOn:d=>`last ${d}`, topCust:'Top customer', topL:'Top', topNone:'Customers wey buy pass one time go show here.', topHow:'We rank dem by how many times dem buy, then how much dem spend.', visitsL:'Times dem buy', rankN:n=>`Number ${n} customer`, newPerson:'New customer', walkIn:'Quick sale — no customer details', walkInSub:'Dem pay all now. We no go save anything about dem.', walkInOnlyFull:'Quick sale must pay all. If na credit, go back choose customer.', bcPick:'Choose people', bcAddItems:'Add tins and price', bcPickItems:'Touch to add am', bcT5n:'Offer', bcT5:'Hi {name}, see wetin we get for you today:', bcT6n:'Announcement', bcT6:'Hi {name}, news from our shop: ', custQuick:'Quick message', custQuickSub:'Send news, offer or price to dis customer.', customersT:'Customers', customersSub:'Everybody wey dey buy from you, with dem number, for one place.', custCount:(n,p)=>`${n} customers · ${p} get number`, custSearch:'Find name, number or email', custOwe:'Dey owe you', custNoPhone:'No number', custNone:'No customer yet. Every sale go add one, or add dem here.',
    custAdd:'Add customer', custImport:'Bring from phone contacts', custImportSub:'Pick di people wey dey buy from you.', custExport:'Export customers', custExportSub:'Spreadsheet (CSV) of names, numbers and balance.', custImported:(n,s)=>`${n} don enter${s?` · ${s} don dey before or empty`:''}`,
    custEdit:'Edit customer', nameL:'Name', bizL:'Business', phoneL:'Number', noteL:'Note', done_:'Done', edit_:'Edit', callL:'Call', custPurch:'Wetin dem buy', custHistory:'With you', custLast:'Last time dem buy', custSince:'Customer since', custEditNote:'If you change di number, di old one go still dey for history.',
    offersH:'Offers and news', offersQ:'Dem agree make you dey send dem offers?', offersSub:'Ask dem once. Who talk No no go ever dey for broadcast.', offYes:'Yes', offAsk:'I never ask', offNo:'No',
    custNeed:'Put name or number.', custDup:n=>`${n} don get dis number`, custAdded:'Customer don enter', custNewNote:'E don save for your customer book.',
    bcastT:'Broadcast', bcastSub:'Send one message to plenty customers for WhatsApp or SMS.', bcIntro:'Write one message, choose who go get am, then send am to each person with one touch. E go from your own WhatsApp or SMS.', bcWho:'Who go get am',
    bcAll:'All customers', bcYes:'Only who talk Yes to offers', bcRecent:'Buy for last 30 days', bcSkip:(a,b)=>`Dem no dey: ${a} wey no get number${b?`, ${b} wey talk No`:''}.`,
    bcMsg:'Message', bcPh:'Hi {name}, new market don land for our shop. Come see am!', bcNameTip:'{name} go turn each customer first name. Shop name and stop line go join by itself.', bcPreview:'How e go look', bcVia:'Send with',
    bcStart:n=>`Ready to send to ${n}`, bcRule:'Paychase no dey send by itself. You go press send for each person.', bcHist:'Broadcast wey you send before', bcSending:'Dey send', bcSentOf:'don send', bcSendTo:n=>`Send to ${n}`, bcAllDone:'E don finish. Everybody don get your message.', bcHow:'Each touch go open WhatsApp with di message ready. Press send there, then come back for di next person.', bcList:'People for dis list', bcSent:'Don send', bcSendBtn:'Send',
    bcStop:'Reply STOP if you no want dis kind message.', bcT1n:'New market', bcT1:'Hi {name}, new market don land. Come see am before e finish!', bcT2n:'Discount', bcT2:'Hi {name}, dis week only: 10% off for our regular customers.', bcT3n:'We close', bcT3:'Hi {name}, our shop go close on [day]. We go open again on [day]. Thank you.', bcT4n:'Thank you', bcT4:'Hi {name}, thank you say you buy from us!'},
  fr:{bcTop:'Meilleurs clients (top 10)', bcT8n:'Merci fidélité', bcT8:'Bonjour {name}, vous faites partie de nos meilleurs clients. Pour vous remercier : 10 % de remise sur votre prochain achat ce mois-ci. Montrez simplement ce message.', rewardT:'Récompenser vos meilleurs clients', rewardSub:'Envoyez une offre de remerciement à vos 10 meilleurs clients.', wRet:'Client habituel', wRetSub:n=>`Choisir parmi vos ${n} clients`, wNew:'Nouveau client', wNewSub:'Ses coordonnées sont enregistrées pendant la vente', wRetList:'Clients habituels', wNoneYet:'Aucun client enregistré. Choisissez Nouveau client.', visitsN:n=>n===1?'1 visite':`${n} visites`, lastOn:d=>`dernière ${d}`, topCust:'Meilleur client', topL:'Top', topNone:'Les clients qui achètent au moins deux fois apparaissent ici.', topHow:'Classés par nombre de visites, puis par montant dépensé.', visitsL:'Visites', rankN:n=>`Client n° ${n}`, newPerson:'Nouveau client', walkIn:'Vente rapide — sans client', walkInSub:'Payé en entier. Rien n’est enregistré sur l’acheteur.', walkInOnlyFull:'Une vente rapide doit être payée en entier.', bcPick:'Choisir des personnes', bcAddItems:'Ajouter produits et prix', bcPickItems:'Touchez pour ajouter', bcT5n:'Offre produit', bcT5:'Bonjour {name}, voici nos produits du jour :', bcT6n:'Annonce', bcT6:'Bonjour {name}, une nouvelle de la boutique : ', custQuick:'Message rapide', custQuickSub:'Envoyer une nouvelle, une offre ou des prix.', customersT:'Clients', customersSub:'Tous vos clients et leurs numéros, au même endroit.', custCount:(n,p)=>`${n} clients · ${p} avec un numéro`, custSearch:'Chercher un nom, un numéro ou un e-mail', custOwe:'Vous doivent', custNoPhone:'Sans numéro', custNone:'Aucun client. Chaque vente en ajoute un, ou ajoutez-les ici.',
    custAdd:'Ajouter un client', custImport:'Importer des contacts', custImportSub:'Choisissez les personnes qui achètent chez vous.', custExport:'Exporter les clients', custExportSub:'Un tableau (CSV) des noms, numéros et soldes.', custImported:(n,s)=>`${n} ajoutés${s?` · ${s} déjà présents ou vides`:''}`,
    custEdit:'Modifier le client', nameL:'Nom', bizL:'Entreprise', phoneL:'Téléphone', noteL:'Note', done_:'OK', edit_:'Modifier', callL:'Appeler', custPurch:'Achats', custHistory:'Avec vous', custLast:'Dernier achat', custSince:'Client depuis', custEditNote:'L’ancien numéro reste dans l’historique.',
    offersH:'Offres et nouvelles', offersQ:'Accepte de recevoir vos offres ?', offersSub:'Demandez une fois. Ceux qui disent Non ne sont jamais inclus.', offYes:'Oui', offAsk:'Pas demandé', offNo:'Non',
    custNeed:'Ajoutez un nom ou un numéro.', custDup:n=>`${n} a déjà ce numéro`, custAdded:'Client ajouté', custNewNote:'Enregistré dans votre carnet de clients.',
    bcastT:'Diffusion', bcastSub:'Un message à plusieurs clients, par WhatsApp ou SMS.', bcIntro:'Écrivez un message, choisissez qui le reçoit, puis envoyez-le à chacun d’un geste, depuis votre WhatsApp ou vos SMS.', bcWho:'Destinataires',
    bcAll:'Tous les clients', bcYes:'Seulement ceux qui ont dit Oui', bcRecent:'Achat ces 30 derniers jours', bcSkip:(a,b)=>`Exclus : ${a} sans numéro${b?`, ${b} qui ont dit Non`:''}.`,
    bcMsg:'Message', bcPh:'Bonjour {name}, du nouveau stock vient d’arriver. Passez voir !', bcNameTip:'{name} devient le prénom de chaque client. Le nom de la boutique et une ligne STOP sont ajoutés.', bcPreview:'Aperçu', bcVia:'Envoyer par',
    bcStart:n=>`Préparer l’envoi à ${n}`, bcRule:'Paychase n’envoie jamais seul. Vous appuyez sur envoyer pour chaque personne.', bcHist:'Diffusions récentes', bcSending:'Envoi', bcSentOf:'envoyés', bcSendTo:n=>`Envoyer à ${n}`, bcAllDone:'Terminé. Tout le monde a reçu votre message.', bcHow:'Chaque geste ouvre WhatsApp avec le message prêt. Envoyez-le, puis revenez pour la personne suivante.', bcList:'Personnes de la liste', bcSent:'Envoyé', bcSendBtn:'Envoyer',
    bcStop:'Répondez STOP pour ne plus recevoir ces messages.', bcT1n:'Nouveau stock', bcT1:'Bonjour {name}, du nouveau stock est arrivé. Venez avant qu’il ne parte !', bcT2n:'Promotion', bcT2:'Bonjour {name}, cette semaine seulement : 10 % de remise pour nos fidèles clients.', bcT3n:'Fermeture', bcT3:'Bonjour {name}, la boutique sera fermée le [jour]. Réouverture le [jour]. Merci.', bcT4n:'Merci', bcT4:'Bonjour {name}, merci pour votre achat !'},
  ha:{bcTop:'Manyan abokan ciniki (10)', rewardT:'Saka wa manyan abokan ciniki', wRet:'Tsohon abokin ciniki', wNew:'Sabon abokin ciniki', wRetList:'Tsofaffin abokan ciniki', visitsN:n=>`Ziyara ${n}`, topCust:'Babban abokin ciniki', topL:'Mafi', visitsL:'Ziyara', newPerson:'Sabon abokin ciniki', walkIn:'Saurin siyarwa — babu suna', bcPick:'Zaɓi mutane', bcAddItems:'Ƙara kaya da farashi', custQuick:'Saƙo da sauri', customersT:'Abokan ciniki', customersSub:'Duk masu saye da lambobinsu a wuri ɗaya.', custCount:(n,p)=>`${n} abokan ciniki · ${p} da lamba`, custSearch:'Nemi suna, lamba ko imel', custOwe:'Suna binka', custNoPhone:'Babu lamba', custAdd:'Ƙara abokin ciniki', custImport:'Shigo daga lambobin waya', custExport:'Fitar da abokan ciniki',
    custEdit:'Gyara', nameL:'Suna', bizL:'Kasuwanci', phoneL:'Lamba', noteL:'Bayani', done_:'An gama', edit_:'Gyara', callL:'Kira', custPurch:'Sayayya', offersH:'Tayi da labarai', offersQ:'Ya yarda ya karɓi tayinka?', offYes:'Eh', offAsk:'Ban tambaya ba', offNo:"A'a",
    bcastT:'Aika wa da yawa', bcastSub:'Aika saƙo ɗaya ga abokan ciniki da yawa.', bcWho:'Wa zai karɓa', bcAll:'Duk abokan ciniki', bcMsg:'Saƙo', bcVia:'Aika ta', bcStart:n=>`Shirya aika wa ${n}`, bcRule:'Paychase ba ya aika da kansa.', bcSendTo:n=>`Aika wa ${n}`, bcSent:'An aika', bcSendBtn:'Aika', bcStop:'Amsa STOP idan ba ka son waɗannan saƙonni.'},
  yo:{bcTop:'Àwọn oníbàárà tó ga jù (10)', rewardT:'San èrè fún àwọn oníbàárà tó ga jù', wRet:'Oníbàárà tó ti rà rí', wNew:'Oníbàárà tuntun', wRetList:'Àwọn oníbàárà tó ti rà rí', visitsN:n=>`Ìgbà ${n}`, topCust:'Oníbàárà tó ga jù', topL:'Àwọn tó ga jù', visitsL:'Ìgbà tí wọ́n rà', newPerson:'Oníbàárà tuntun', walkIn:'Títà kíákíá — kò sí orúkọ', bcPick:'Yan àwọn ènìyàn', bcAddItems:'Fi ọjà àti iye kún un', custQuick:'Ọ̀rọ̀ kíákíá', customersT:'Àwọn oníbàárà', customersSub:'Gbogbo ẹni tó ń rà lọ́wọ́ rẹ àti nọ́mbà wọn.', custCount:(n,p)=>`Oníbàárà ${n} · ${p} ní nọ́mbà`, custSearch:'Wá orúkọ, nọ́mbà tàbí ímeèlì', custOwe:'Wọ́n jẹ ọ́', custNoPhone:'Kò sí nọ́mbà', custAdd:'Fi oníbàárà kún', custImport:'Mú wá láti inú fóònù', custExport:'Gbé àwọn oníbàárà jáde',
    custEdit:'Ṣàtúnṣe', nameL:'Orúkọ', bizL:'Iṣẹ́', phoneL:'Nọ́mbà', noteL:'Àkíyèsí', done_:'Ó parí', edit_:'Ṣàtúnṣe', callL:'Pè', custPurch:'Ohun tí wọ́n rà', offersH:'Ìpolówó àti ìròyìn', offersQ:'Ṣé wọ́n gbà láti máa gba ìpolówó?', offYes:'Bẹ́ẹ̀ni', offAsk:'N kò tíì béèrè', offNo:'Rárá',
    bcastT:'Ìfiránṣẹ́ sí ọ̀pọ̀', bcastSub:'Fi ọ̀rọ̀ kan ránṣẹ́ sí ọ̀pọ̀ oníbàárà.', bcWho:'Ta ni yóò gbà á', bcAll:'Gbogbo oníbàárà', bcMsg:'Ọ̀rọ̀', bcVia:'Fi ránṣẹ́ pẹ̀lú', bcStart:n=>`Múra láti fi ránṣẹ́ sí ${n}`, bcRule:'Paychase kò ní fi ránṣẹ́ fúnra rẹ̀.', bcSendTo:n=>`Fi ránṣẹ́ sí ${n}`, bcSent:'Ó ti lọ', bcSendBtn:'Fi ránṣẹ́', bcStop:'Dáhùn STOP tí o kò bá fẹ́ àwọn ọ̀rọ̀ wọ̀nyí mọ́.'},
  ig:{bcTop:'Ndị ahịa kacha mma (10)', rewardT:'Kwụọ ndị ahịa kacha mma ụgwọ ọrụ', wRet:'Onye ahịa na-alọghachi', wNew:'Onye ahịa ọhụrụ', wRetList:'Ndị ahịa na-alọghachi', visitsN:n=>`Ugboro ${n}`, topCust:'Onye ahịa kacha mma', topL:'Ndị kacha', visitsL:'Ugboro ha zụrụ', newPerson:'Onye ahịa ọhụrụ', walkIn:'Ahịa ngwa ngwa — enweghị aha', bcPick:'Họrọ ndị mmadụ', bcAddItems:'Tinye ngwaahịa na ọnụahịa', custQuick:'Ozi ngwa ngwa', customersT:'Ndị ahịa', customersSub:'Onye ọ bụla na-azụ n’aka gị na nọmba ha.', custCount:(n,p)=>`Ndị ahịa ${n} · ${p} nwere nọmba`, custSearch:'Chọọ aha, nọmba ma ọ bụ email', custOwe:'Ha ji gị', custNoPhone:'Enweghị nọmba', custAdd:'Tinye onye ahịa', custImport:'Bubata site na kọntaktị', custExport:'Bupụ ndị ahịa',
    custEdit:'Dezie', nameL:'Aha', bizL:'Azụmahịa', phoneL:'Nọmba', noteL:'Ndetu', done_:'Emechaala', edit_:'Dezie', callL:'Kpọọ', custPurch:'Ihe ha zụrụ', offersH:'Onyinye na ozi', offersQ:'Ha kwere ịnata onyinye gị?', offYes:'Ee', offAsk:'Ajụbeghị m', offNo:'Mba',
    bcastT:'Zipu ọtụtụ', bcastSub:'Zipu otu ozi nye ọtụtụ ndị ahịa.', bcWho:'Onye ga-anata ya', bcAll:'Ndị ahịa niile', bcMsg:'Ozi', bcVia:'Zipu site na', bcStart:n=>`Kwadebe iziga ${n}`, bcRule:'Paychase anaghị ezipu n’onwe ya.', bcSendTo:n=>`Zipu ${n}`, bcSent:'Ezipụla', bcSendBtn:'Zipu', bcStop:'Zaa STOP ma ọ bụrụ na ịchọghị ozi ndị a.'},
};
for(const k in CUST_T) if(T[k]) Object.assign(T[k], CUST_T[k]);
for(const k of ['pcm','fr','ha','yo','ig']) if(T[k] && !T[k].fBcast) T[k].fBcast=T.en.fBcast;

