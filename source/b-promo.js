/* =====================================================================
   Part 11: Broadcast, fully equipped — photos from the gallery, offers
   with any % discount and an end date, a branded offer poster, and
   three channels: WhatsApp, SMS and Email. Plus one filter style
   (a pull-down button) everywhere instead of sideways-scrolling chips.
   Paychase still never sends by itself: every message is one tap by
   the owner, from the owner's own WhatsApp, SMS or email app.
   ===================================================================== */
I.filter='<path d="M4 6h16M7 12h10M10 18h4"/>';
I.sort='<path d="M8 4v16M4 8l4-4 4 4M16 20V4M12 16l4 4 4-4"/>';
I.mail='<rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3.5 6.5 8.5 6.5 8.5-6.5"/>';
I.image='<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="8.5" cy="9.5" r="1.8"/><path d="m21 16-5-5-9 9"/>';
I.tag='<path d="M3 12V4h8l10 10-8 8Z"/><circle cx="7.5" cy="8.5" r="1.3"/>';

/* ---------- One filter style for the whole app: a pill button that opens the phone's own picker ---------- */
function filterBtn(act, cur, opts, icon, aria){
  const sel=opts.find(o=>o[0]===cur)||opts[0];
  return `<label class="pbtn">${svg(icon||'filter')}<span>${esc(sel[2]||sel[1])}</span>${svg('chev','pchev')}
    <select data-selact="${act}" aria-label="${esc(aria||'')}">${opts.map(o=>`<option value="${esc(o[0])}" ${o[0]===cur?'selected':''}>${esc(o[1])}</option>`).join('')}</select></label>`;
}
document.addEventListener('change', e=>{ const a=e.target.dataset && e.target.dataset.selact; if(a && A[a]) A[a]({v:e.target.value}); });
const PERIODS = [['all','allTime'],['today','today_p'],['week','thisWeek'],['month','thisMonth'],['year','thisYear']];
function periodFrom(per){ const td=today(); return per==='today'?td : per==='week'?startOfWeek(td) : per==='month'?td.slice(0,8)+'01' : per==='year'?td.slice(0,5)+'01-01' : ''; }

/* ---------- Broadcast: audience by channel ---------- */
function emailOf(p){ return ((p.info&&p.info.email)||'').trim(); }
function reach(p, ch){ return ch==='email' ? !!emailOf(p) : ch==='sms' ? !!digits(p.phone||'') : !!waNum(p); }
function bcAudience(aud, ch){
  ch=ch||(S.B&&S.B.ch)||'wa'; const d30=addDays(today(),-30);
  if(aud==='pick'){ const sel=new Set((S.B&&S.B.pick)||[]); return customers().filter(p=>reach(p,ch) && sel.has(p.id)).sort((a,b)=>personLabel(a).localeCompare(personLabel(b))); }
  let xs=customers().filter(p=>reach(p,ch) && consentOf(p)!=='no');
  if(aud==='yes') xs=xs.filter(p=>consentOf(p)==='yes');
  if(aud==='owe') xs=xs.filter(p=>p.balance>0);
  if(aud==='paid') xs=xs.filter(p=>p.balance===0 && p.debts.some(d=>!d.rev));
  if(aud==='recent') xs=xs.filter(p=>p.debts.some(d=>!d.rev && d.day>=d30));
  if(aud==='top'){ const ids=new Set(rankList().slice(0,10).map(x=>x.p.id)); xs=xs.filter(p=>ids.has(p.id)); }
  return xs.sort((a,b)=>personLabel(a).localeCompare(personLabel(b)));
}
function bcPickRows(){ const sel=new Set(S.B.pick||[]); const q=(S.bq||'').trim(); const ch=S.B.ch||'wa';
  const xs=customers().filter(p=>reach(p,ch) && consentOf(p)!=='no' && (!q||custMatch(p,q))).sort((a,b)=>personLabel(a).localeCompare(personLabel(b)));
  return xs.map(p=>`<button class="srow2" data-act="bcPickT" data-id="${p.id}"><span class="avs">${avatar(p)}</span><span class="sl2">${esc(personLabel(p))}<small>${esc(ch==='email'?emailOf(p):p.phone)}</small></span>${sel.has(p.id)?svg('check','bcchk'):'<span class="bcchk"></span>'}</button>`).join('')||`<p class="cempty">${esc(t('noMatch'))}</p>`; }
function bcText(msg, p, ch){
  const first=(p.name||'').split(' ')[0];
  const body=msg.replace(/\{name\}/g, first||'').replace(/^\s*,\s*/,'').trim();
  const sign=`— ${S.meta.shopName||'Paychase'}${S.meta.shopPhone?' · '+S.meta.shopPhone:''}`;
  return `${body}\n\n${sign}\n${t(ch==='email'?'bcStopMail':'bcStop')}`;
}
function bcSubject(B){ return (B.subject||'').trim() || `${S.meta.shopName||'Paychase'}: ${t(B.off&&B.off.on?'bcSubjOffer':'bcSubjNews')}`; }

/* ---------- Offer: any % off, end date, products with old and new price ---------- */
const offPrice = (kobo,pct) => Math.round(kobo*(100-pct)/100/100)*100;
function offerText(B){
  const o=B.off; const pct=Math.max(1,Math.min(90,parseInt(o.pct,10)||0)); const its=(o.items||[]).map(id=>L.items&&L.items[id]).filter(Boolean);
  const lines=[t('offHead',pct)];
  for(const i of its) lines.push(`• ${i.name}: ${fmt(i.price)} → ${fmt(offPrice(i.price,pct))}`);
  if(o.until) lines.push(t('offEnds', fmtDate(o.until,true)));
  return lines.join('\n');
}
/* Branded poster (1080×1350): photo on top, % badge, products and prices, shop name and phone */
async function makePoster(B){
  const o=B.off, pct=Math.max(1,Math.min(90,parseInt(o.pct,10)||0));
  const W=1080, H=1350, c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const font=(w,s)=>`${w} ${s}px -apple-system, "SF Pro Display", "Segoe UI", Roboto, "Noto Sans", sans-serif`;
  g.fillStyle='#FFFFFF'; g.fillRect(0,0,W,H);
  const top=780; const src=(B.photos||[]).find(x=>!x.poster);
  if(src){ const img=await new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src.data; });
    if(img){ const k=Math.max(W/img.width, top/img.height); const w=img.width*k, h=img.height*k; g.save(); g.beginPath(); g.rect(0,0,W,top); g.clip(); g.drawImage(img,(W-w)/2,(top-h)/2,w,h); g.restore(); } }
  else { const gr=g.createLinearGradient(0,0,W,top); gr.addColorStop(0,'#F7BC5E'); gr.addColorStop(1,'#E07A12'); g.fillStyle=gr; g.fillRect(0,0,W,top);
    g.fillStyle='rgba(255,255,255,.95)'; g.font=font('800',120); g.textAlign='center'; g.fillText(S.meta.shopName||'Paychase', W/2, top/2+40); }
  /* badge */
  g.fillStyle='#FF3B30'; g.beginPath(); g.arc(W-190, 190, 150, 0, Math.PI*2); g.fill();
  g.fillStyle='#FFFFFF'; g.textAlign='center'; g.font=font('800',112); g.fillText(`${pct}%`, W-190, 205); g.font=font('700',46); g.fillText('OFF', W-190, 262);
  /* panel */
  g.textAlign='left'; let y=top+100; g.fillStyle='#1D1D1F'; g.font=font('800',78);
  g.fillText(o.title||t('offPosterT'), 64, y); y+=30;
  const its=(o.items||[]).map(id=>L.items&&L.items[id]).filter(Boolean).slice(0,4);
  g.font=font('500',50);
  const gap=its.length>2?74:92;
  for(const i of its){ y+=gap; g.fillStyle='#1D1D1F'; const nm=i.name.length>26?i.name.slice(0,25)+'…':i.name; g.fillText(nm, 64, y);
    const np=fmt(offPrice(i.price,pct)), op=fmt(i.price); g.textAlign='right'; g.font=font('800',56); g.fillStyle='#C93400'; g.fillText(np, W-64, y);
    const npw=g.measureText(np).width; g.font=font('500',38); g.fillStyle='#8E8E93'; const ox=W-64-npw-24; g.fillText(op, ox, y); const ow=g.measureText(op).width;
    g.strokeStyle='#8E8E93'; g.lineWidth=3; g.beginPath(); g.moveTo(ox-ow, y-12); g.lineTo(ox, y-12); g.stroke(); g.textAlign='left'; g.font=font('500',50); }
  if(o.until){ y+=72; g.fillStyle='#6E6E73'; g.font=font('600',40); g.fillText(t('offEnds', fmtDate(o.until,true)), 64, y); }
  g.fillStyle='#F2F2F7'; g.fillRect(0,H-120,W,120); g.fillStyle='#1D1D1F'; g.font=font('700',40);
  g.fillText(S.meta.shopName||'Paychase', 64, H-48); g.textAlign='right'; g.fillStyle='#007AFF'; g.font=font('600',40); g.fillText(S.meta.shopPhone||'', W-64, H-48);
  return c.toDataURL('image/jpeg', .86);
}

/* ---------- Broadcast screen ---------- */
const BC_TPL2 = ['bcT1','bcT5','bcT2','bcT8','bcT6','bcT3','bcT4'];
function viewBcast(){
  const B=S.B=S.B||{aud:'all', ch:'wa', msg:'', step:'compose'};
  B.photos=B.photos||[]; B.off=B.off||{on:false, pct:20, until:'', items:[], title:''};
  const run=B.runId && S.recs.get(B.runId);
  if(B.step==='send' && run) return viewBcastSend(B, run);
  const ch=B.ch||'wa';
  const auds=[['all','bcAll'],['yes','bcYes'],['owe','custOwe'],['paid','fPaidUp'],['recent','bcRecent'],['top','bcTop'],['pick','bcPick']];
  const items=(typeof activeItems==='function'?activeItems():[]).filter(i=>i.price>0);
  const list=bcAudience(B.aud,ch); const noReach=customers().filter(p=>!reach(p,ch)).length; const optedOut=customers().filter(p=>consentOf(p)==='no').length;
  const hist=bcRecs().slice(0,5); const sample=list[0]||{name:'Ada'};
  const o=B.off; const pct=parseInt(o.pct,10)||0;
  const chName={wa:'WhatsApp',sms:'SMS',email:t('emailL')};
  return `<section class="page nodock bcast ssec">
    ${navBar({back:'goBack', backLabel:t('customersT'), title:t('bcastT'), hide:true})}${largeTitle(t('bcastT'))}
    <p class="csub">${esc(t('bcIntro2'))}</p>

    <div class="bcl"><p class="ghead">${esc(t('bcVia'))}</p>
    <div class="seg2 bcch">${['wa','sms','email'].map(k=>`<button class="${ch===k?'on':''}" data-act="bcCh" data-v="${k}">${svg(k==='wa'?'chat':k==='sms'?'sms':'mail')} ${esc(chName[k])}</button>`).join('')}</div>

    <p class="ghead">${esc(t('bcWho'))}</p>
    <div class="sgroup bcaud">${auds.map(([k,l])=>{ const n=bcAudience(k,ch).length; return `<button class="srow2 ${B.aud===k?'on':''}" data-act="bcAud" data-v="${k}"><span class="sl2">${esc(t(l))}</span><span class="sv">${n}</span>${B.aud===k?svg('check','bcchk'):'<span class="bcchk"></span>'}</button>`; }).join('')}</div>
    ${B.aud==='pick'?`<label class="osearch" style="margin-top:12px">${svg('search')}<input type="search" placeholder="${esc(t('custSearch'))}" value="${esc(S.bq||'')}" data-in="bq" autocomplete="off"></label><div class="sgroup" id="bcpick">${bcPickRows()}</div>`:''}
    <p class="gfoot">${esc(t(ch==='email'?'bcSkipMail':'bcSkip',noReach,optedOut))}</p>

    <p class="ghead">${esc(t('bcMsg'))}</p>
    <div class="pfilter" style="margin-bottom:8px">${filterBtn('bcTplSel','', [['',t('bcTplPick')],...BC_TPL2.map(k=>[k,t(k+'n')])], 'doc', t('bcTplPick'))}</div>
    <div class="card bcmsg">
      ${ch==='email'?`<input class="inp bcsubj" maxlength="90" placeholder="${esc(t('bcSubjPh'))}" value="${esc(B.subject||'')}" data-in="bcsubj">`:''}
      <textarea id="bcm" class="inp" rows="5" maxlength="900" placeholder="${esc(t('bcPh'))}" data-in="bcm">${esc(B.msg)}</textarea>
      <p class="hint" style="margin:6px 0 10px">${esc(t('bcNameTip'))}</p>
      ${items.length?`<button class="cline cbtn bcadd" data-act="bcItems">${svg('goods')}${esc(t('bcAddItems'))}</button>`:''}
    </div>
    ${B.itemsOpen&&items.length?`<p class="ghead">${esc(t('bcPickItems'))}</p><div class="sgroup">${items.map(i=>`<button class="srow2" data-act="bcItem" data-id="${i.id}"><span class="sl2">${esc(i.name)}</span><span class="sv num">${esc(fmt(i.price))}</span>${svg(B.msg.includes(i.name)?'check':'plus2','bcchk')}</button>`).join('')}</div>`:''}

    <p class="ghead">${esc(t('bcPhotos'))}</p>
    <div class="bcphotos">${B.photos.map((p,i)=>`<div class="bcph"><img src="${p.data}" alt="">${p.poster?`<span class="phtag">${esc(t('offPoster'))}</span>`:''}<button class="phx" data-act="bcPhotoDel" data-i="${i}" aria-label="${esc(t('removeL'))}">${svg('x')}</button></div>`).join('')}
      ${B.photos.length<4?`<button class="bcph add" data-act="bcPhotoAdd">${svg('image')}<span>${esc(t('bcAddPhotos'))}</span></button>`:''}</div>
    <p class="gfoot">${esc(t(ch==='sms'?'bcPhSms':ch==='email'?'bcPhMail':'bcPhWa'))}</p>

    <p class="ghead">${esc(t('offH'))}</p>
    <div class="sgroup">
      <button class="srow2" data-act="offToggle"><span class="sic" style="background:#FF3B30">${svg('tag')}</span><span class="sl2">${esc(t('offAdd'))}<small>${esc(t('offAddSub'))}</small></span><span class="tgl ${o.on?'on':''}" role="switch" aria-checked="${o.on}"><i></i></span></button>
      ${o.on?`<div class="srow2 static col"><span class="sl2">${esc(t('offPct'))}</span>
          <div class="pctrow"><button class="stp" data-act="offStep" data-v="-5" aria-label="−5">−</button><label class="pctbox"><input type="number" inputmode="numeric" min="1" max="90" value="${esc(String(o.pct))}" data-in="offpct" aria-label="${esc(t('offPct'))}"><span>%</span></label><button class="stp" data-act="offStep" data-v="5" aria-label="+5">+</button></div>
          <div class="pctchips">${[5,10,15,20,25,30,40,50].map(v=>`<button class="${pct===v?'on':''}" data-act="offPct" data-v="${v}">${v}%</button>`).join('')}</div></div>
        <div class="srow2 static"><label class="sl2" for="offu">${esc(t('offUntil'))}</label><input id="offu" class="inp offdate" type="date" min="${today()}" value="${esc(o.until||'')}" data-in="offuntil"></div>
        <div class="srow2 static"><label class="sl2" for="offt">${esc(t('offTitleL'))}</label><input id="offt" class="inp offdate" maxlength="28" placeholder="${esc(t('offPosterT'))}" value="${esc(o.title||'')}" data-in="offtitle"></div>
        ${items.length?items.map(i=>{ const on=(o.items||[]).includes(i.id); return `<button class="srow2" data-act="offItem" data-id="${i.id}"><span class="sl2">${esc(i.name)}<small>${esc(fmt(i.price))} → <b class="offnew">${esc(fmt(offPrice(i.price,Math.max(1,Math.min(90,pct||1)))))}</b></small></span>${on?svg('check','bcchk'):svg('plus2','bcchk')}</button>`; }).join(''):`<div class="srow2 static"><span class="sl2"><small>${esc(t('offNoItems'))}</small></span></div>`}
        <button class="srow2" data-act="offInsert"><span class="sl2 tint">${esc(t('offInsert'))}</span></button>
        <button class="srow2" data-act="offPoster"><span class="sl2 tint">${esc(t('offMakePoster'))}</span></button>`:''}
    </div>

    </div><div class="bcr"><p class="ghead">${esc(t('bcPreview'))}</p>
    <div class="bcprev ${ch}">${ch==='email'?`<div class="mailprev"><small>${esc(t('subjL'))}</small><b id="bcsj">${esc(bcSubject(B))}</b></div>`:''}
      <div class="bubble" id="bcpvw">${B.photos.length&&ch!=='sms'?`<div class="bimgs n${Math.min(B.photos.length,4)}">${B.photos.map(p=>`<img src="${p.data}" alt="">`).join('')}</div>`:''}<div id="bcpv">${esc(bcText(B.msg||t('bcPh'), sample, ch)).replace(/\n/g,'<br>')}</div></div></div>

    <div class="bcgo"><button class="btn block ${ch}" data-act="bcStart" ${list.length&&B.msg.trim()?'':'disabled'}>${sfIcon('bcast')}${esc(t('bcStart',list.length))}</button>
      <p class="gfoot" style="margin:8px 4px 0">${esc(t('bcRule'))}</p></div>
    ${hist.length?`<p class="ghead">${esc(t('bcHist'))}</p><div class="sgroup">${hist.map(r=>`<button class="srow2" data-act="bcResume" data-id="${r.id}"><span class="sl2">${esc((r.msg||'').slice(0,48))}${(r.msg||'').length>48?'…':''}<small>${esc(fmtDate(r.day,true))} · ${esc(chName[r.ch]||'WhatsApp')}${(r.photos||[]).length?` · ${esc(t('nPhotos',(r.photos||[]).length))}`:''}</small></span><span class="sv">${(r.sent||[]).length}/${r.ids.length}</span>${svg('chev','dchev')}</button>`).join('')}</div>`:''}</div>
  </section>`;
}
function viewBcastSend(B, run){
  const sent=new Set(run.sent||[]); const ids=run.ids.filter(id=>L.P[id]); const done=ids.filter(id=>sent.has(id)).length;
  const next=ids.find(id=>!sent.has(id)); const ph=(run.photos||[]).length; const ch=run.ch||'wa';
  const how = ch==='email' ? (ph?'bcHowMailPh':'bcHowMail') : ch==='sms' ? 'bcHowSms' : (ph?'bcHowWaPh':'bcHow');
  return `<section class="page nodock bcast">
    ${navBar({back:'bcBack', backLabel:t('bcastT'), title:t('bcSending'), hide:false})}
    <div class="bcprog"><b class="num">${done} / ${ids.length}</b><span>${esc(t('bcSentOf'))}</span><div class="bar3 blue"><i style="width:${ids.length?Math.round(done/ids.length*100):0}%"></i></div>
      ${next?`<button class="btn block bcnext ${ch}" data-act="bcSend" data-id="${next}">${svg(ch==='sms'?'sms':ch==='email'?'mail':'chat')}${esc(t('bcSendTo',personLabel(L.P[next])))}</button>`:`<p class="bcdone">${svg('check')}${esc(t('bcAllDone'))}</p>`}
      <p class="gfoot" style="margin:10px 0 0">${esc(t(how))}</p></div>
    ${ch==='wa'&&ph?`<div class="sgroup" style="margin-top:14px">${setRow({act:'bcStatus', icon:'image', c:'#25D366', label:t('bcStatus'), sub:t('bcStatusSub')})}</div>`:''}
    <p class="ghead">${esc(t('bcList'))}</p>
    <div class="sgroup">${ids.map(id=>{ const p=L.P[id]; const ok=sent.has(id); return `<button class="srow2" data-act="bcSend" data-id="${id}"><span class="avs">${avatar(p)}</span><span class="sl2">${esc(personLabel(p))}<small>${esc(ch==='email'?emailOf(p):p.phone)}</small></span><span class="sv ${ok?'okc':''}">${ok?esc(t('bcSent')):esc(t('bcSendBtn'))}</span></button>`; }).join('')}</div>
  </section>`;
}

/* ---------- Helpers for sending ---------- */
async function dataToFile(d, name){ const b=await (await fetch(d)).blob(); return new File([b], name, {type:b.type||'image/jpeg'}); }
async function runFiles(run){ return Promise.all((run.photos||[]).map((id,i)=>dataToFile(S.media.get(id), `${(S.meta.shopName||'paychase').replace(/\W+/g,'-').toLowerCase()}-${i+1}.jpg`))); }
function openUrl(u){ const a=document.createElement('a'); a.href=u; a.target='_blank'; a.rel='noopener'; document.body.appendChild(a); a.click(); a.remove(); }
async function shareFiles(files, text, title){ if(navigator.canShare && files.length && navigator.canShare({files})){ try{ await navigator.share({files, text, title}); return true; }catch(e){ return e && e.name==='AbortError' ? 'abort' : false; } } return false; }

Object.assign(A, {
  bcCh:(d)=>{ S.B.ch=d.v; render(); },
  bcTplSel:(d)=>{ if(d.v){ S.B.msg=t(d.v); render(); } },
  bcTpl:(d)=>{ S.B.msg=t(d.k); render(); },
  bcPhotoAdd:()=>{ const i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.multiple=true; i.style.display='none'; document.body.appendChild(i);
    i.onchange=async()=>{ const fs=[...(i.files||[])].slice(0, 4-S.B.photos.length); i.remove();
      for(const f of fs){ try{ S.B.photos.push({data:await compressImage(f,1280,.82)}); }catch(e){ toast(t('errPhoto')); } } render(); };
    i.click(); },
  bcPhotoDel:(d)=>{ S.B.photos.splice(+d.i,1); render(); },
  offToggle:()=>{ S.B.off.on=!S.B.off.on; render(); },
  offPct:(d)=>{ S.B.off.pct=+d.v; const y=window.scrollY; render(); window.scrollTo(0,y); },
  offStep:(d)=>{ S.B.off.pct=Math.max(1,Math.min(90,(parseInt(S.B.off.pct,10)||0)+(+d.v))); const y=window.scrollY; render(); window.scrollTo(0,y); },
  offItem:(d)=>{ const a=new Set(S.B.off.items||[]); a.has(d.id)?a.delete(d.id):a.add(d.id); S.B.off.items=[...a]; const y=window.scrollY; render(); window.scrollTo(0,y); },
  offInsert:()=>{ const B=S.B; const block=offerText(B); B.msg=(B.msg.trim()?B.msg.trimEnd()+'\n\n':t('bcT5').replace(/:$/,'')+'\n\n')+block; render(); const m=$('#bcm'); if(m) m.scrollIntoView({block:'center'}); },
  offPoster:async()=>{ const B=S.B; try{ const d=await makePoster(B); B.photos=B.photos.filter(p=>!p.poster); B.photos.unshift({data:d, poster:true}); if(B.photos.length>4) B.photos.length=4; render(); toast(t('offPosterMade')); }catch(e){ console.error(e); toast(t('errPhoto')); } },
  bcStart:async()=>{ const B=S.B; const ch=B.ch||'wa'; const ids=bcAudience(B.aud,ch).map(p=>p.id); if(!ids.length||!B.msg.trim()) return;
    const media=B.photos.map(p=>({id:uid('img'), data:p.data}));
    const id=uid('bc'); await commit([{id,t:'bcast',msg:B.msg.trim(),subject:ch==='email'?bcSubject(B):'',aud:B.aud,ch,ids,sent:[],photos:media.map(m=>m.id),offer:B.off.on?{pct:B.off.pct,until:B.off.until,items:B.off.items}:null,upd:Date.now(),at:Date.now(),day:today()}], media);
    B.runId=id; B.step='send'; render(); window.scrollTo(0,0); },
  bcSend:async(d)=>{ const r=S.recs.get(S.B.runId); const p=L.P[d.id]; if(!r||!p) return; const ch=r.ch||'wa';
    const text=bcText(r.msg, p, ch); const files=(r.photos||[]).length&&ch!=='sms' ? await runFiles(r) : [];
    let ok=true;
    if(ch==='email'){
      const to=emailOf(p);
      if(files.length){ try{ await navigator.clipboard.writeText(to); toast(t('bcMailCopied',to)); }catch(e){} const s=await shareFiles(files, text, r.subject); if(s==='abort') ok=false; else if(!s) openUrl(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(r.subject||'')}&body=${encodeURIComponent(text)}`); }
      else openUrl(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(r.subject||'')}&body=${encodeURIComponent(text)}`);
    } else if(ch==='sms'){ openUrl(`sms:${p.phone.replace(/[^\d+]/g,'')}?&body=${encodeURIComponent(text)}`); }
    else if(files.length){ toast(t('bcPickInWa',personLabel(p))); const s=await shareFiles(files, text); if(s==='abort') ok=false; else if(!s){ openUrl(`https://wa.me/${waNum(p)}?text=${encodeURIComponent(text)}`); toast(t('bcNoShare')); } }
    else openUrl(`https://wa.me/${waNum(p)}?text=${encodeURIComponent(text)}`);
    if(ok && !(r.sent||[]).includes(p.id)) await commit([{...r, sent:[...(r.sent||[]), p.id], upd:Date.now()}]);
    render(); },
  bcStatus:async()=>{ const r=S.recs.get(S.B.runId); if(!r) return; const files=await runFiles(r); const s=await shareFiles(files, bcText(r.msg,{name:''},'wa')); if(!s) toast(t('bcNoShare')); },
  /* Filters (one style everywhere) */
  owingFilterV:(d)=>A.owingFilter({v:d.v}),
  owingPerV:(d)=>{ S.owingPer=d.v; S.enterList=true; render(); },
  owingSortV:(d)=>{ S.owingSort=d.v; S.enterList=true; render(); },
});
document.addEventListener('input', e=>{ const el=e.target; if(!S.B) return;
  const k=el.dataset.in;
  if(k==='bcsubj'){ S.B.subject=el.value; const s=$('#bcsj'); if(s) s.textContent=bcSubject(S.B); }
  else if(k==='offpct'){ S.B.off.pct=el.value; }
  else if(k==='offuntil'){ S.B.off.until=el.value; }
  else if(k==='offtitle'){ S.B.off.title=el.value; }
  else if(k==='bcm'){ const pv=$('#bcpv'); const s=bcAudience(S.B.aud,S.B.ch)[0]||{name:'Ada'}; if(pv) pv.innerHTML=esc(bcText(el.value||t('bcPh'), s, S.B.ch)).replace(/\n/g,'<br>'); const b=document.querySelector('[data-act="bcStart"]'); if(b) b.disabled=!(el.value.trim() && bcAudience(S.B.aud,S.B.ch).length); }
});
document.addEventListener('change', e=>{ if(e.target.dataset && e.target.dataset.in==='offpct' && S.B){ S.B.off.pct=Math.max(1,Math.min(90,parseInt(e.target.value,10)||1)); render(); } });

/* ---------- Email in reminders and on the customer card ---------- */
Object.assign(A, {
  sendMail:()=>{ const c=S.compose; const p=c&&L.P[c.personId]; const to=p&&emailOf(p); if(!to) return;
    openUrl(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(t('remSubj', S.meta.shopName||'Paychase'))}&body=${encodeURIComponent(c.msg)}`);
    S.modal={kind:'didSend',personId:c.personId,channel:'Email'}; setTimeout(render,400); },
  custMail:(d)=>{ const p=L.P[d.id]; const to=p&&emailOf(p); if(to) openUrl(`mailto:${encodeURIComponent(to)}`); },
});

/* ---------- Strings ---------- */
const PROMO_T = {
  en:{emailL:'Email', bcIntro2:'Choose how to send, who gets it, write your message, add photos or an offer, then send to each person with one tap from your own WhatsApp, SMS or email.',
    bcSkipMail:(a,b)=>`Left out: ${a} without an email address${b?`, ${b} who said No to offers`:''}.`, bcTplPick:'Start from a template', bcSubjPh:'Subject (for email)', subjL:'Subject', bcSubjOffer:'a special offer for you', bcSubjNews:'news from our shop',
    bcPhotos:'Photos', bcAddPhotos:'Add photos', bcPhWa:'Up to 4 photos from your gallery. They are shared with the message to WhatsApp.', bcPhSms:'SMS cannot carry photos. Choose WhatsApp or Email to send them.', bcPhMail:'Photos are attached through your email app.',
    offH:'Offer', offAdd:'Add an offer', offAddSub:'A discount, the end date and the products it covers.', offPct:'Discount', offUntil:'Offer ends', offTitleL:'Poster title', offPosterT:'Special offer', offNoItems:'Add products to your catalogue to list their offer prices here.', offInsert:'Put the offer in the message', offMakePoster:'Make an offer poster from the first photo', offPoster:'Poster', offPosterMade:'Poster added to the photos',
    offHead:p=>`SPECIAL OFFER: ${p}% OFF`, offEnds:d=>`Offer ends ${d}.`,
    bcStopMail:'Reply to this email if you don’t want these messages.', nPhotos:n=>n===1?'1 photo':`${n} photos`,
    bcHowWaPh:'Each tap opens your share sheet with the photos and message. Choose WhatsApp, then the customer’s chat, and press send.', bcHowSms:'Each tap opens your SMS app with the message ready. Press send, then come back for the next person.', bcHowMail:'Each tap opens your email app with the message ready. Press send, then come back.', bcHowMailPh:'Each tap copies the customer’s email and opens your share sheet with the photos. Choose your email app, paste the address in “To”, and send.',
    bcStatus:'Post to your WhatsApp Status', bcStatusSub:'Share the photos and message once, for everyone who has your number.', bcPickInWa:n=>`Choose ${n} in WhatsApp`, bcNoShare:'This phone cannot share photos straight to WhatsApp. The message opened without the photos.', bcMailCopied:e=>`Email copied: ${e}`,
    remSubj:s=>`Payment reminder from ${s}`, filterL:'Filter', periodSold:'Sold', sortL:'Sort'},
  pcm:{emailL:'Email', bcIntro2:'Choose how to send, who go get am, write your message, add picture or offer, then send to each person with one touch.', bcTplPick:'Start from template', bcPhotos:'Pictures', bcAddPhotos:'Add pictures', bcPhWa:'Reach 4 pictures from your gallery. Dem go go with di message for WhatsApp.', bcPhSms:'SMS no fit carry picture. Choose WhatsApp or Email.', offH:'Offer', offAdd:'Add offer', offAddSub:'Discount, when e go end and di things wey e cover.', offPct:'Discount', offUntil:'Offer go end', offTitleL:'Poster title', offPosterT:'Special offer', offInsert:'Put di offer for message', offMakePoster:'Make offer poster from di first picture', offPoster:'Poster', offPosterMade:'Poster don join di pictures', offHead:p=>`SPECIAL OFFER: ${p}% OFF`, offEnds:d=>`Offer go end ${d}.`, bcStatus:'Post am for your WhatsApp Status', bcStatusSub:'Share di pictures and message once for everybody.', bcPickInWa:n=>`Choose ${n} for WhatsApp`, remSubj:s=>`Payment reminder from ${s}`},
  fr:{emailL:'E-mail', bcIntro2:'Choisissez le canal, les destinataires, écrivez le message, ajoutez des photos ou une offre, puis envoyez à chacun d’un geste.', bcSkipMail:(a,b)=>`Exclus : ${a} sans e-mail${b?`, ${b} qui ont dit Non`:''}.`, bcTplPick:'Partir d’un modèle', bcSubjPh:'Objet (e-mail)', subjL:'Objet', bcSubjOffer:'une offre spéciale pour vous', bcSubjNews:'des nouvelles de la boutique', bcPhotos:'Photos', bcAddPhotos:'Ajouter des photos', bcPhWa:'Jusqu’à 4 photos de votre galerie, partagées avec le message sur WhatsApp.', bcPhSms:'Les SMS ne transportent pas de photos.', bcPhMail:'Les photos sont jointes par votre appli e-mail.', offH:'Offre', offAdd:'Ajouter une offre', offAddSub:'Une remise, la date de fin et les produits concernés.', offPct:'Remise', offUntil:'Fin de l’offre', offTitleL:'Titre de l’affiche', offPosterT:'Offre spéciale', offNoItems:'Ajoutez des produits au catalogue pour afficher leurs prix remisés.', offInsert:'Mettre l’offre dans le message', offMakePoster:'Créer une affiche à partir de la première photo', offPoster:'Affiche', offPosterMade:'Affiche ajoutée aux photos', offHead:p=>`OFFRE SPÉCIALE : -${p} %`, offEnds:d=>`Offre valable jusqu’au ${d}.`, bcStopMail:'Répondez à cet e-mail pour ne plus recevoir ces messages.', bcStatus:'Publier dans votre Statut WhatsApp', bcStatusSub:'Partagez une fois pour tous vos contacts.', bcPickInWa:n=>`Choisissez ${n} dans WhatsApp`, remSubj:s=>`Rappel de paiement de ${s}`, filterL:'Filtre', periodSold:'Vendu', sortL:'Tri'},
  ha:{emailL:'Imel', bcPhotos:'Hotuna', bcAddPhotos:'Ƙara hotuna', offH:'Tayi', offAdd:'Ƙara tayi', offPct:'Rangwame', offUntil:'Tayin zai ƙare', offHead:p=>`TAYI NA MUSAMMAN: RANGWAMEN ${p}%`},
  yo:{emailL:'Ímeèlì', bcPhotos:'Àwòrán', bcAddPhotos:'Fi àwòrán kún un', offH:'Ìpolówó', offAdd:'Fi ìpolówó kún un', offPct:'Ẹ̀dínwó', offUntil:'Ìpolówó parí', offHead:p=>`ÌPOLÓWÓ PÀTÀKÌ: Ẹ̀DÍNWÓ ${p}%`},
  ig:{emailL:'Email', bcPhotos:'Foto', bcAddPhotos:'Tinye foto', offH:'Onyinye', offAdd:'Tinye onyinye', offPct:'Mbelata', offUntil:'Onyinye ga-agwụ', offHead:p=>`ONYINYE PỤRỤ IICHE: MBELATA ${p}%`},
};
for(const k in PROMO_T) if(T[k]) Object.assign(T[k], PROMO_T[k]);
