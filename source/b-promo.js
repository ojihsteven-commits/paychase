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
  const ph=S.meta.shopPhone||'', has=ph && digits(body).includes(digits(ph).slice(-10)) && digits(ph).length>=10;
  const sign=`— ${S.meta.shopName||'Paychase'}${ph&&!has?' · '+ph:''}`;
  return `${body}\n\n${sign}\n${t(ch==='email'?'bcStopMail':'bcStop')}`;
}
function bcSubject(B){ return (B.subject||'').trim() || `${S.meta.shopName||'Paychase'}: ${t(B.off&&B.off.on?'bcSubjOffer':'bcSubjNews')}`; }

/* ---------- Offer: any % off, end date, products with old and new price ---------- */
const offPrice = (kobo,pct) => Math.round(kobo*(100-pct)/100/100)*100;
const pctOf = o => Math.max(1,Math.min(90,parseInt(o.pct,10)||0));
function offItems(B){ const out=[], seen=new Set(), put=(n,k)=>{ n=(n||'').trim(); const key=n.toLowerCase(); if(n&&k>0&&!seen.has(key)){ seen.add(key); out.push({name:n,price:k}); } };
  for(const x of ownPhotos(B)) put(x.name,x.price); for(const x of B.off.lines||[]) put(x.name,x.price);
  for(const id of B.off.items||[]){ const i=L.items&&L.items[id]; if(i) put(i.name,i.price); } return out.slice(0,8); }
function offerText(B){
  const o=B.off; const pct=pctOf(o), its=offItems(B);
  const lines=[t('offHead',pct)];
  for(const i of its) lines.push(`• ${i.name}: ${fmt(i.price)} → ${fmt(offPrice(i.price,pct))}`);
  if(o.until) lines.push(t('offEnds', fmtDate(o.until,true)));
  const ph=offPhone(o), pay=payOf(B);
  if(pay && pay.bank) lines.push(t('offPayTo', pay.bank));
  if(pay && !(pay.bank && B.ch==='sms')) lines.push(t('offPayAt', pay.url));
  if(ph){ lines.push(t('offCall', ph)); if((B.ch||'wa')!=='wa') lines.push('https://wa.me/'+waNum({phone:ph})); }
  return lines.join('\n');
}
/* What goes out: the owner's own words, then the offer. Built fresh each time, so prices are never stale. */
function fullMsg(B){ const m=(B.msg||'').trim(); return B.off&&B.off.on ? [m,offerText(B)].filter(Boolean).join('\n\n') : m; }
function offPhone(o){ if(o.contact===false) return ''; const v=(o.phone==null?S.meta.shopPhone||'':o.phone).trim(); return digits(v).length>=7?v:''; }
/* Only a real https address goes out */
function cleanLink(v){ v=(v||'').trim(); if(!v || /\s/.test(v)) return ''; if(!/^[a-z][a-z0-9+.-]*:/i.test(v)) v='https://'+v;
  try{ const u=new URL(v); if(u.protocol!=='https:' || u.username || u.password || !/\.[a-z]{2,}$/i.test(u.hostname)) return ''; return u.href.length<=300 ? u.href.replace(/\/$/,'') : ''; }catch(e){ return ''; } }
const ownLink = o => (o.link==null?S.meta.payLink||'':o.link).trim();
/* Is this just the address of Paychase itself? Then it is not a payment link. */
function isAppLink(v){ try{ const u=new URL(/^[a-z][a-z0-9+.-]*:/i.test(v)?v:'https://'+v); return /(^|\.)github\.io$/i.test(u.hostname) && /^\/paychase\/?/i.test(u.pathname) || u.host===location.host; }catch(e){ return false; } }
function offLink(o){ const v=ownLink(o); return o.pay===false || isAppLink(v) ? '' : cleanLink(v); }
/* The shop's own bank account, from Settings > Payment details */
function bankOk(){ const m=S.meta, n=digits(m.acctNo||''); return !!((m.bankName||'').trim() && (S.meta.currency==='₦'||!S.meta.currency ? n.length===10 : n.length>=6)); }
const PAY_BASE='https://ojihsteven-commits.github.io/paychase/';
/* A page the customer opens: the shop's account to copy, and "tell the shop". Nothing is stored online: it is all in the link.
   Kept short, so the message stays tidy and the printed code is easy to scan. */
function payPage(B){ const m=S.meta, q=new URLSearchParams(), c=v=>String(v||'').trim();
  q.set('s',c(m.shopName).slice(0,40)); q.set('b',c(m.bankName).slice(0,30)); q.set('n',digits(m.acctNo)); if(m.acctName) q.set('a',c(m.acctName).slice(0,40));
  const ph=offPhone(B.off); if(ph) q.set('p',waNum({phone:ph}));
  return (location.protocol==='https:' && !window.__REMI_PREVIEW ? location.origin+location.pathname.replace(/[^/]*$/,'') : PAY_BASE)+'pay.html#'+q; }
function payOf(B){ const o=B.off; if(o.pay===false) return null; const own=offLink(o); if(own) return {url:own, note:new URL(own).hostname.replace(/^www\./,'')};
  if(ownLink(o) || !bankOk()) return null; const m=S.meta; return {url:payPage(B), bank:[m.bankName.trim(), digits(m.acctNo), (m.acctName||'').trim()].filter(Boolean).join(' · '), note:`${m.bankName.trim()} · ${digits(m.acctNo)}`, note2:(m.acctName||'').trim()}; }
const ownPhotos = B => (B.photos||[]).filter(x=>!x.poster);
/* With a poster, the poster goes alone unless the owner asks for the single photos too */
function outPhotos(B){ const ps=B.photos||[], po=ps.find(x=>x.poster); return po && !B.sendAll ? [po] : ps; }
/* Where each photo sits on the poster, for 1 to 6 photos */
function collage(n,W,H){ const g=8, h2=(H-g)/2, w2=(W-g)/2, w3=(W-2*g)/3;
  if(n<=1) return [[0,0,W,H]];
  if(n===2) return [[0,0,w2,H],[w2+g,0,w2,H]];
  if(n===3){ const a=W*.6; return [[0,0,a,H],[a+g,0,W-a-g,h2],[a+g,h2+g,W-a-g,h2]]; }
  if(n===4) return [0,1,2,3].map(i=>[(i%2)*(w2+g),(i>>1)*(h2+g),w2,h2]);
  if(n===5){ const a=H*.56, b=H-a-g; return [[0,0,w2,a],[w2+g,0,w2,a],...[0,1,2].map(i=>[i*(w3+g),a+g,w3,b])]; }
  return [0,1,2,3,4,5].map(i=>[(i%3)*(w3+g),(i/3|0)*(h2+g),w3,h2]); }
const posterImg = src => new Promise(r=>{ const i=new Image(); i.onload=()=>r(i); i.onerror=()=>r(null); i.src=src; });
/* Any change to the offer or the photos redraws a poster that was already made */
let posterRun=0;
const wantPoster = B => B.off.on && B.poster!==false && (B.ch||'wa')!=='sms' && (ownPhotos(B).length>0 || offItems(B).length>0);
async function posterSync(){ const B=S.B; if(!B||!B.off) return; const run=++posterRun;
  if(!wantPoster(B)){ B.drawing=false; if((B.photos||[]).some(x=>x.poster) && (B.ch||'wa')!=='sms') B.photos=ownPhotos(B); keepRender(); return; }
  B.drawing=true; bcPaint(); try{ const d=await makePoster(B); if(run!==posterRun) return; if(wantPoster(B)) B.photos=[{data:d,poster:true},...ownPhotos(B)]; }catch(e){ console.error(e); }
  if(run===posterRun){ B.drawing=false; keepRender(); } }
function keepRender(){ if(S.view.v!=='bcast' || !S.B || S.B.step==='send') return; const a=document.activeElement; if(a && a.matches && a.matches('.bcast input,.bcast textarea')){ bcPaint(); return; } const y=window.scrollY; render(); window.scrollTo(0,y); }
/* Refresh the preview without redrawing the page under the owner's fingers */
function bcPaint(){ const B=S.B; if(!B) return; const ch=B.ch||'wa', xs=bcAudience(B.aud,ch), pv=$('#bcpv'); if(pv) pv.innerHTML=esc(bcText(fullMsg(B)||t('bcPh'), xs[0]||{name:'Ada'}, ch)).replace(/\n/g,'<br>');
  const im=$('#bcim'); if(im) im.innerHTML=bcImgs(B,ch); const th=$('#bcpo'), po=(B.photos||[]).find(x=>x.poster); if(th&&po) th.src=po.data; const b=document.querySelector('[data-act="bcStart"]'); if(b) b.disabled=!(fullMsg(B) && xs.length && !B.drawing); }
function bcImgs(B,ch){ const ps=ch==='sms'?[]:outPhotos(B); return ps.length?`<div class="bimgs n${ps.length}">${ps.map(p=>`<img src="${p.data}" alt="" class="${p.poster?'po':''}">`).join('')}</div>`:''; }
/* Branded poster (1080×1350): photo on top, % badge, products and prices, shop name and phone */
async function makePoster(B){
  const o=B.off, pct=Math.max(1,Math.min(90,parseInt(o.pct,10)||0));
  const its=offItems(B), gap=its.length>4?68:its.length>2?74:92, ph=offPhone(o), pay=payOf(B), link=pay&&pay.url;
  let q=null, qn=0, box=0; if(link){ q=qrcode(0,link.length>150?'L':'M'); q.addData(link); q.make(); qn=q.getModuleCount(); box=Math.max(300,Math.min(420,6*(qn+6))); }
  const top=780, foot=link?box+44:150, W=1080, H=Math.max(1350, top+130+its.length*gap+(o.until?72:0)+50+foot);
  const c=document.createElement('canvas'); c.width=W; c.height=H; const g=c.getContext('2d');
  const font=(w,s)=>`${w} ${s}px -apple-system, "SF Pro Display", "Segoe UI", Roboto, "Noto Sans", sans-serif`;
  const fit=(x,max,w,sz)=>{ g.font=font(w,sz); while(sz>24 && g.measureText(x).width>max){ sz-=2; g.font=font(w,sz); } return x; };
  g.fillStyle='#FFFFFF'; g.fillRect(0,0,W,H);
  const imgs=(await Promise.all(ownPhotos(B).slice(0,6).map(x=>posterImg(x.data)))).filter(Boolean);
  if(imgs.length) collage(imgs.length,W,top).forEach(([x,y,w,h],i)=>{ const im=imgs[i], k=Math.max(w/im.width,h/im.height), iw=im.width*k, ih=im.height*k; g.save(); g.beginPath(); g.rect(x,y,w,h); g.clip(); g.drawImage(im,x+(w-iw)/2,y+(h-ih)/2,iw,ih); g.restore(); });
  else { const gr=g.createLinearGradient(0,0,W,top); gr.addColorStop(0,'#F7BC5E'); gr.addColorStop(1,'#E07A12'); g.fillStyle=gr; g.fillRect(0,0,W,top);
    g.fillStyle='rgba(255,255,255,.95)'; g.textAlign='center'; fit(S.meta.shopName||'Paychase',W-120,'800',120); g.fillText(S.meta.shopName||'Paychase', W/2, top/2+40); }
  /* badge: round on one photo; beside the title when there are several, so no product is hidden */
  let bw=0; const many=imgs.length>1, off=`${pct}% ${t('offOff')}`;
  if(many){ g.font=font('800',58); bw=g.measureText(off).width+64; g.fillStyle='#FF3B30'; g.beginPath(); if(g.roundRect) g.roundRect(W-48-bw,top+34,bw,92,46); else g.rect(W-48-bw,top+34,bw,92); g.fill(); g.fillStyle='#FFFFFF'; g.textAlign='center'; g.fillText(off,W-48-bw/2,top+100); }
  else { g.fillStyle='#FF3B30'; g.beginPath(); g.arc(W-190, 190, 150, 0, Math.PI*2); g.fill(); g.fillStyle='#FFFFFF'; g.textAlign='center'; g.font=font('800',112); g.fillText(`${pct}%`, W-190, 205); g.font=font('700',46); g.fillText(t('offOff'), W-190, 262); }
  /* panel */
  g.textAlign='left'; let y=top+100; g.fillStyle='#1D1D1F'; g.font=font('800',78);
  fit(o.title||t('offPosterT'),W-128-(bw?bw+10:0),'800',78); g.fillText(o.title||t('offPosterT'), 64, y); y+=30;
  g.font=font('500',50);
  for(const i of its){ y+=gap; g.fillStyle='#1D1D1F'; g.font=font('800',56); let room=W-128-g.measureText(fmt(offPrice(i.price,pct))).width-24; g.font=font('500',38); room-=g.measureText(fmt(i.price)).width+30; let nm=i.name; g.font=font('500',50); while(nm.length>4&&g.measureText(nm).width>room) nm=nm.slice(0,nm.endsWith('…')?-2:-1).trimEnd()+'…'; g.fillText(nm, 64, y);
    const np=fmt(offPrice(i.price,pct)), op=fmt(i.price); g.textAlign='right'; g.font=font('800',56); g.fillStyle='#C93400'; g.fillText(np, W-64, y);
    const npw=g.measureText(np).width; g.font=font('500',38); g.fillStyle='#8E8E93'; const ox=W-64-npw-24; g.fillText(op, ox, y); const ow=g.measureText(op).width;
    g.strokeStyle='#8E8E93'; g.lineWidth=3; g.beginPath(); g.moveTo(ox-ow, y-12); g.lineTo(ox, y-12); g.stroke(); g.textAlign='left'; g.font=font('500',50); }
  if(o.until){ y+=72; g.fillStyle='#6E6E73'; g.font=font('600',40); g.fillText(t('offEnds', fmtDate(o.until,true)), 64, y); }
  /* foot: shop, contact, and the payment link as a code to scan */
  const f0=H-foot, tw=link?W-64-box-70:W-128; g.fillStyle='#F2F2F7'; g.fillRect(0,f0,W,foot); g.textAlign='left';
  let fy=f0+(link?86:ph?64:88); g.fillStyle='#1D1D1F'; const shop=S.meta.shopName||'Paychase'; fit(shop,tw,'700',46); g.fillText(shop,64,fy);
  if(ph){ fy+=56; g.fillStyle='#3A3A3C'; const x=t('offCall',ph); fit(x,tw,'600',38); g.fillText(x,64,fy); }
  if(link){ fy+=70; g.fillStyle='#C93400'; const x=t('offScan'); fit(x,tw,'700',40); g.fillText(x,64,fy); for(const x of [pay.note,pay.note2].filter(Boolean)){ fy+=48; g.fillStyle='#3A3A3C'; fit(x,tw,'600',36); g.fillText(x,64,fy); }
    const m=Math.max(2,Math.floor(box/(qn+6))), sz=m*qn, bx=W-40-box, by=f0+22; g.fillStyle='#FFFFFF'; g.fillRect(bx,by,box,box); g.fillStyle='#000000';
    const ox=bx+Math.floor((box-sz)/2), oy=by+Math.floor((box-sz)/2); for(let i=0;i<qn;i++) for(let j=0;j<qn;j++) if(q.isDark(i,j)) g.fillRect(ox+j*m,oy+i*m,m,m); }
  return c.toDataURL('image/jpeg', .9);
}

/* One product on offer: its photo if it has one, name, normal price, and the offer price worked out */
function offRow(B,x,k){ const n=x.price>0?'→ '+fmt(offPrice(x.price,pctOf(B.off))):''; return `<div class="ofr">${x.data?`<img src="${x.data}" alt="">`:`<button class="ofx" data-act="offLineDel" data-i="${k.slice(1)}" aria-label="${esc(t('removeL'))}">${svg('x')}</button>`}
    <input class="inp" maxlength="40" list="offcat" placeholder="${esc(t('offName'))}" aria-label="${esc(t('offName'))}" value="${esc(x.name||'')}" data-in="ofname" data-k="${k}"><input class="inp num" inputmode="numeric" maxlength="13" placeholder="${esc(t('offPrice'))}" aria-label="${esc(t('offPrice'))}" value="${x.price>0?(x.price/100).toLocaleString('en-NG'):''}" data-in="ofprice" data-k="${k}"><b class="offnew num" id="ofn-${k}">${esc(n)}</b></div>`; }
const offRef=(B,k)=>k[0]==='p'?ownPhotos(B)[+k.slice(1)]:(B.off.lines||[])[+k.slice(1)];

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
    <div class="bcphotos">${B.photos.map((p,i)=>`<div class="bcph">${p.poster?`<img id="bcpo" src="${p.data}" alt="">`:`<button class="phb" data-act="bcPhotoTop" data-i="${i}" aria-label="${esc(t('phFirst'))}"><img src="${p.data}" alt=""></button>`}${p.poster?`<span class="phtag">${esc(t('offPoster'))}</span>`:''}<button class="phx" data-act="bcPhotoDel" data-i="${i}" aria-label="${esc(t('removeL'))}">${svg('x')}</button></div>`).join('')}
      ${ownPhotos(B).length<6?`<button class="bcph add" data-act="bcPhotoAdd">${svg('image')}<span>${esc(t('bcAddPhotos'))}</span></button>`:''}</div>
    <p class="gfoot">${esc(t(ch==='sms'?'bcPhSms':ch==='email'?'bcPhMail':'bcPhWa'))}${ownPhotos(B).length>1?' '+esc(t('phFirst')):''}</p>

    <p class="ghead">${esc(t('offH'))}</p>
    <div class="sgroup">
      <button class="srow2" data-act="offToggle"><span class="sic" style="background:#FF3B30">${svg('tag')}</span><span class="sl2">${esc(t('offAdd'))}<small>${esc(t('offAddSub'))}</small></span><span class="tgl ${o.on?'on':''}" role="switch" aria-checked="${o.on}"><i></i></span></button>
      ${o.on?`<div class="srow2 static col"><span class="sl2">${esc(t('offPct'))}</span>
          <div class="pctrow"><button class="stp" data-act="offStep" data-v="-5" aria-label="−5">−</button><label class="pctbox"><input type="number" inputmode="numeric" min="1" max="90" value="${esc(String(o.pct))}" data-in="offpct" aria-label="${esc(t('offPct'))}"><span>%</span></label><button class="stp" data-act="offStep" data-v="5" aria-label="+5">+</button></div>
          <div class="pctchips">${[5,10,15,20,25,30,40,50].map(v=>`<button class="${pct===v?'on':''}" data-act="offPct" data-v="${v}">${v}%</button>`).join('')}</div></div>
        <div class="srow2 static"><label class="sl2" for="offu">${esc(t('offUntil'))}</label><input id="offu" class="inp offdate" type="date" min="${today()}" value="${esc(o.until||'')}" data-in="offuntil"></div>
        <div class="srow2 static"><label class="sl2" for="offt">${esc(t('offTitleL'))}</label><input id="offt" class="inp offdate" maxlength="28" placeholder="${esc(t('offPosterT'))}" value="${esc(o.title||'')}" data-in="offtitle"></div>
        <div class="srow2 static col offpr"><span class="sl2">${esc(t('offProds'))}<small>${esc(t('offProdsSub'))}</small></span>
          ${ownPhotos(B).map((x,i)=>offRow(B,x,'p'+i)).join('')}${(o.lines||[]).map((x,i)=>offRow(B,x,'x'+i)).join('')}
          <button class="cline cbtn" data-act="offLine">${svg('plus2')}${esc(t('offLineAdd'))}</button>${items.length?`<datalist id="offcat">${items.map(i=>`<option value="${esc(i.name)}">`).join('')}</datalist>`:''}</div>
        ${items.map(i=>{ const on=(o.items||[]).includes(i.id); return `<button class="srow2" data-act="offItem" data-id="${i.id}"><span class="sl2">${esc(i.name)}<small>${esc(fmt(i.price))} → <b class="offnew">${esc(fmt(offPrice(i.price,pctOf(o))))}</b></small></span>${on?svg('check','bcchk'):svg('plus2','bcchk')}</button>`; }).join('')}
        <button class="srow2" data-act="offContact"><span class="sl2">${esc(t('offContact'))}<small>${esc(t('offContactSub'))}</small></span><span class="tgl ${o.contact!==false?'on':''}" role="switch" aria-checked="${o.contact!==false}"><i></i></span></button>
        ${o.contact!==false?`<div class="srow2 static col"><input class="inp offin" type="tel" inputmode="tel" maxlength="20" placeholder="0803 000 0000" value="${esc(o.phone==null?S.meta.shopPhone||'':o.phone)}" data-in="offphone" aria-label="${esc(t('offContact'))}"></div>`:''}
        <button class="srow2" data-act="offPay"><span class="sl2">${esc(t('offPay'))}<small>${esc(t('offPaySub'))}</small></span><span class="tgl ${o.pay!==false?'on':''}" role="switch" aria-checked="${o.pay!==false}"><i></i></span></button>
        ${o.pay!==false?`<div class="srow2 static col offpay"><span class="sl2"><small>${esc(t('offBankSub'))}</small></span>
          <div class="ofb"><input class="inp" maxlength="40" placeholder="${esc(t('bankName'))}" aria-label="${esc(t('bankName'))}" value="${esc(S.meta.bankName||'')}" data-meta="bankName" data-in="ofbank"><input class="inp" inputmode="numeric" maxlength="20" placeholder="${esc(t('acctNo'))}" aria-label="${esc(t('acctNo'))}" value="${esc(S.meta.acctNo||'')}" data-meta="acctNo" data-in="ofbank"><input class="inp" maxlength="60" placeholder="${esc(t('acctName'))}" aria-label="${esc(t('acctName'))}" value="${esc(S.meta.acctName||'')}" data-meta="acctName" data-in="ofbank"></div>
          <span class="sl2"><small>${esc(t('offOwnLink'))}</small></span><input class="inp offin" type="url" inputmode="url" autocapitalize="off" autocomplete="off" spellcheck="false" maxlength="300" placeholder="https://…" value="${esc(ownLink(o))}" data-in="offlink" aria-label="${esc(t('offOwnLink'))}">
          <small id="offlk" class="${payOf(B)?'':'bad'}">${esc(offLinkNote(o))}</small><button class="cline cbtn" id="offchk" data-act="offCheck" ${payOf(B)?'':'hidden'}>${svg('check')}${esc(t('offCheck'))}</button></div>`:''}
        ${B.ch==='sms'?'':`${B.photos.some(x=>x.poster)?'':`<button class="srow2" data-act="offPoster"><span class="sl2 tint">${esc(t('offMakePoster'))}</span></button>`}
        ${B.photos.some(x=>x.poster)&&ownPhotos(B).length?`<button class="srow2" data-act="offAll"><span class="sl2">${esc(t('offAll'))}</span><span class="tgl ${B.sendAll?'on':''}" role="switch" aria-checked="${!!B.sendAll}"><i></i></span></button>`:''}`}`:''}
    </div>

    </div><div class="bcr"><p class="ghead">${esc(t('bcPreview'))}</p>
    <div class="bcprev ${ch}">${ch==='email'?`<div class="mailprev"><small>${esc(t('subjL'))}</small><b id="bcsj">${esc(bcSubject(B))}</b></div>`:''}
      <div class="bubble" id="bcpvw"><div id="bcim">${bcImgs(B,ch)}</div><div id="bcpv">${esc(bcText(fullMsg(B)||t('bcPh'), sample, ch)).replace(/\n/g,'<br>')}</div></div></div>

    <div class="bcgo"><button class="btn block ${ch}" data-act="bcStart" ${list.length&&fullMsg(B)&&!B.drawing?'':'disabled'}>${sfIcon('bcast')}${esc(t('bcStart',list.length))}</button>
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
  bcCh:(d)=>{ S.B.ch=d.v; render(); posterSync(); },
  bcTplSel:(d)=>{ if(d.v){ S.B.msg=t(d.v); render(); } },
  bcTpl:(d)=>{ S.B.msg=t(d.k); render(); },
  bcPhotoAdd:()=>{ const i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.multiple=true; i.style.display='none'; document.body.appendChild(i);
    i.onchange=async()=>{ const fs=[...(i.files||[])].slice(0, 6-ownPhotos(S.B).length); i.remove();
      for(const f of fs){ try{ S.B.photos.push({data:await compressImage(f,1280,.82)}); }catch(e){ toast(t('errPhoto')); } } render(); posterSync(); };
    i.click(); },
  bcPhotoDel:(d)=>{ const gone=S.B.photos.splice(+d.i,1)[0]; if(gone&&gone.poster) S.B.poster=false; render(); posterSync(); },
  bcPhotoTop:(d)=>{ const B=S.B, x=B.photos[+d.i]; if(!x) return; B.photos=[...B.photos.filter(p=>p.poster), x, ...ownPhotos(B).filter(p=>p!==x)]; keepRender(); posterSync(); },
  offContact:()=>{ const o=S.B.off; o.contact=o.contact===false; keepRender(); posterSync(); },
  offLine:()=>{ const o=S.B.off; o.lines=[...(o.lines||[]),{name:'',price:0}]; const y=window.scrollY; render(); window.scrollTo(0,y); const f=document.querySelector(`[data-in="ofname"][data-k="x${o.lines.length-1}"]`); if(f) f.focus({preventScroll:true}); },
  offLineDel:(d)=>{ S.B.off.lines.splice(+d.i,1); const y=window.scrollY; render(); window.scrollTo(0,y); posterSync(); },
  offCheck:()=>{ const p=payOf(S.B); if(p) openUrl(p.url); },
  offPay:()=>{ const o=S.B.off; o.pay=o.pay===false; keepRender(); posterSync(); },
  offAll:()=>{ S.B.sendAll=!S.B.sendAll; keepRender(); },
  offToggle:()=>{ S.B.off.on=!S.B.off.on; render(); posterSync(); },
  offPct:(d)=>{ S.B.off.pct=+d.v; keepRender(); posterSync(); },
  offStep:(d)=>{ S.B.off.pct=Math.max(1,Math.min(90,(parseInt(S.B.off.pct,10)||0)+(+d.v))); keepRender(); posterSync(); },
  offItem:(d)=>{ const a=new Set(S.B.off.items||[]); a.has(d.id)?a.delete(d.id):a.add(d.id); S.B.off.items=[...a]; keepRender(); posterSync(); },
  offPoster:()=>{ S.B.poster=true; if(!wantPoster(S.B)){ toast(t('offNeed')); return; } posterSync(); },
  bcStart:async()=>{ const B=S.B; const ch=B.ch||'wa'; const ids=bcAudience(B.aud,ch).map(p=>p.id); const msg=fullMsg(B); if(!ids.length||!msg||B.drawing) return;
    if(B.off.on&&B.off.pay!==false&&ownLink(B.off)&&!offLink(B.off)){ toast(offLinkNote(B.off)); const f=document.querySelector('[data-in="offlink"]'); if(f) f.focus(); return; }
    const media=(ch==='sms'?[]:outPhotos(B)).map(p=>({id:uid('img'), data:p.data}));
    const id=uid('bc'); await commit([{id,t:'bcast',msg,subject:ch==='email'?bcSubject(B):'',aud:B.aud,ch,ids,sent:[],photos:media.map(m=>m.id),offer:B.off.on?{pct:B.off.pct,until:B.off.until,items:B.off.items,lines:offItems(B),link:(payOf(B)||{}).url}:null,upd:Date.now(),at:Date.now(),day:today()}], media);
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
  else if(k==='offpct'){ S.B.off.pct=el.value; bcPaint(); }
  else if(k==='offuntil'){ S.B.off.until=el.value; bcPaint(); }
  else if(k==='offtitle'){ S.B.off.title=el.value; }
  else if(k==='ofname'||k==='ofprice'){ const x=offRef(S.B,el.dataset.k); if(!x) return; if(k==='ofname'){ x.name=el.value; const c=Object.values(L.items||{}).find(i=>i.price>0&&i.name.toLowerCase()===el.value.trim().toLowerCase()); if(c&&!x.price){ x.price=c.price; const pr=document.querySelector(`[data-in="ofprice"][data-k="${el.dataset.k}"]`); if(pr) pr.value=(c.price/100).toLocaleString('en-NG'); } }
    else { x.price=(parseInt(digits(el.value.split('.')[0]),10)||0)*100; } const n=document.getElementById('ofn-'+el.dataset.k); if(n) n.textContent=x.price>0?'→ '+fmt(offPrice(x.price,pctOf(S.B.off))):''; bcPaint(); }
  else if(k==='offphone'){ S.B.off.phone=el.value; bcPaint(); }
  else if(k==='offlink'){ S.B.off.link=el.value; const n=$('#offlk'); if(n){ n.textContent=offLinkNote(S.B.off); n.className=payOf(S.B)?'':'bad'; const c=$('#offchk'); if(c) c.hidden=!payOf(S.B); } bcPaint(); }
  else if(k==='bcm'){ S.B.msg=el.value; bcPaint(); }
});
document.addEventListener('change', e=>{ if(e.target.dataset && e.target.dataset.in==='offpct' && S.B){ S.B.off.pct=Math.max(1,Math.min(90,parseInt(e.target.value,10)||1)); render(); posterSync(); } });
document.addEventListener('change', async e=>{ const k=e.target.dataset && e.target.dataset.in; if(!S.B||!S.B.off||!['offuntil','offtitle','offphone','offlink','ofname','ofprice','ofbank'].includes(k)) return; const o=S.B.off;
  if(k==='ofprice'){ const x=offRef(S.B,e.target.dataset.k); if(x&&x.price) e.target.value=(x.price/100).toLocaleString('en-NG'); }
  if(k==='ofbank'){ await saveMeta({[e.target.dataset.meta]:e.target.value.trim()}); const n=$('#offlk'); if(n){ n.textContent=offLinkNote(o); n.className=payOf(S.B)?'':'bad'; } const c=$('#offchk'); if(c) c.hidden=!payOf(S.B); bcPaint(); }
  if(k==='offlink' && !ownLink(o) && S.meta.payLink) await saveMeta({payLink:''});
  if(k==='offlink' && offLink(o)){ o.link=cleanLink(o.link); e.target.value=o.link; if(S.meta.payLink!==o.link) await saveMeta({payLink:o.link}); }  /* remembered for the next offer */
  if(k==='offphone' && !S.meta.shopPhone && offPhone(o)) await saveMeta({shopPhone:o.phone.trim(), bizUpd:Date.now()});
  posterSync(); });
function offLinkNote(o){ const v=ownLink(o); return v ? (isAppLink(v)?t('offLinkApp'):offLink(o)?t('offLinkOk'):t('offLinkBad')) : bankOk()?t('offBankOk'):t('offBankNeed'); }

/* ---------- Email in reminders and on the customer card ---------- */
Object.assign(A, {
  sendMail:()=>{ const c=S.compose; const p=c&&L.P[c.personId]; const to=p&&emailOf(p); if(!to) return;
    openUrl(`mailto:${encodeURIComponent(to)}?subject=${encodeURIComponent(t('remSubj', S.meta.shopName||'Paychase'))}&body=${encodeURIComponent(c.msg)}`);
    S.modal={kind:'didSend',personId:c.personId,channel:'Email'}; setTimeout(render,400); },
  custMail:(d)=>{ const p=L.P[d.id]; const to=p&&emailOf(p); if(to) openUrl(`mailto:${encodeURIComponent(to)}`); },
});

/* ---------- Strings ---------- */
const PROMO_T = {
  en:{offOff:'OFF', offContact:'Contact', offContactSub:'Your number, so customers can call or chat.', offCall:p=>`Call or WhatsApp: ${p}`, offPay:'Payment link', offPaySub:'Customers tap it, or scan it on the poster, to pay.', offPayAt:l=>`Pay here: ${l}`, offScan:'Scan to pay', offLinkHow:'Paste the link from Paystack, OPay, Moniepoint or your bank.', offLinkOk:'Open the link once to check it is yours. Payments made here do not enter Paychase by themselves: record each one when you see the money.', offLinkBad:'This is not a full web link. It should look like https://…', phFirst:'Tap a photo to put it first.', offAll:'Send the single photos too', emailL:'Email', bcIntro2:'Choose how to send, who gets it, write your message, add photos or an offer, then send to each person with one tap from your own WhatsApp, SMS or email.',
    bcSkipMail:(a,b)=>`Left out: ${a} without an email address${b?`, ${b} who said No to offers`:''}.`, bcTplPick:'Start from a template', bcSubjPh:'Subject (for email)', subjL:'Subject', bcSubjOffer:'a special offer for you', bcSubjNews:'news from our shop',
    bcPhotos:'Photos', bcAddPhotos:'Add photos', bcPhWa:'Up to 6 photos from your gallery. They are shared with the message to WhatsApp.', bcPhSms:'SMS cannot carry photos. Choose WhatsApp or Email to send them.', bcPhMail:'Photos are attached through your email app.',
    offH:'Offer', offAdd:'Add an offer', offAddSub:'A discount, end date, products, your contact and a payment link.', offPct:'Discount', offUntil:'Offer ends', offTitleL:'Poster title', offPosterT:'Special offer', offNoItems:'Add products to your catalogue to list their offer prices here.', offInsert:'Put the offer in the message', offMakePoster:'Make an offer poster from the first photo', offPoster:'Poster', offPosterMade:'Poster added to the photos',
    offHead:p=>`SPECIAL OFFER: ${p}% OFF`, offEnds:d=>`Offer ends ${d}.`,
    bcStopMail:'Reply to this email if you don’t want these messages.', nPhotos:n=>n===1?'1 photo':`${n} photos`,
    bcHowWaPh:'Each tap opens your share sheet with the photos and message. Choose WhatsApp, then the customer’s chat, and press send.', bcHowSms:'Each tap opens your SMS app with the message ready. Press send, then come back for the next person.', bcHowMail:'Each tap opens your email app with the message ready. Press send, then come back.', bcHowMailPh:'Each tap copies the customer’s email and opens your share sheet with the photos. Choose your email app, paste the address in “To”, and send.',
    bcStatus:'Post to your WhatsApp Status', bcStatusSub:'Share the photos and message once, for everyone who has your number.', bcPickInWa:n=>`Choose ${n} in WhatsApp`, bcNoShare:'This phone cannot share photos straight to WhatsApp. The message opened without the photos.', bcMailCopied:e=>`Email copied: ${e}`,
    remSubj:s=>`Payment reminder from ${s}`, filterL:'Filter', periodSold:'Sold', sortL:'Sort'},
  pcm:{offOff:'OFF', offContact:'Contact', offContactSub:'Your number, make customer fit call or chat.', offCall:p=>`Call or WhatsApp: ${p}`, offPay:'Payment link', offPaySub:'Customer go tap am, or scan am for poster, to pay.', offPayAt:l=>`Pay here: ${l}`, offScan:'Scan to pay', offLinkHow:'Paste di link from Paystack, OPay, Moniepoint or your bank.', offLinkOk:'Open di link once to check say na your own. Money wey dem pay here no dey enter Paychase by itself: record am when you see di money.', offLinkBad:'Dis no be complete web link. E suppose look like https://…', phFirst:'Touch picture to put am first.', offAll:'Send di single pictures too', emailL:'Email', bcIntro2:'Choose how to send, who go get am, write your message, add picture or offer, then send to each person with one touch.', bcTplPick:'Start from template', bcPhotos:'Pictures', bcAddPhotos:'Add pictures', bcPhWa:'Reach 6 pictures from your gallery. Dem go go with di message for WhatsApp.', bcPhSms:'SMS no fit carry picture. Choose WhatsApp or Email.', offH:'Offer', offAdd:'Add offer', offAddSub:'Discount, when e go end and di things wey e cover.', offPct:'Discount', offUntil:'Offer go end', offTitleL:'Poster title', offPosterT:'Special offer', offInsert:'Put di offer for message', offMakePoster:'Make offer poster from di first picture', offPoster:'Poster', offPosterMade:'Poster don join di pictures', offHead:p=>`SPECIAL OFFER: ${p}% OFF`, offEnds:d=>`Offer go end ${d}.`, bcStatus:'Post am for your WhatsApp Status', bcStatusSub:'Share di pictures and message once for everybody.', bcPickInWa:n=>`Choose ${n} for WhatsApp`, remSubj:s=>`Payment reminder from ${s}`},
  fr:{offOff:'DE REMISE', offContact:'Contact', offContactSub:'Votre numéro, pour appeler ou écrire.', offCall:p=>`Appel ou WhatsApp : ${p}`, offPay:'Lien de paiement', offPaySub:'Le client le touche, ou le scanne sur l’affiche, pour payer.', offPayAt:l=>`Payer ici : ${l}`, offScan:'Scannez pour payer', offLinkHow:'Collez le lien fourni par votre service de paiement ou votre banque.', offLinkOk:'Ouvrez le lien une fois pour vérifier que c’est le vôtre. Ces paiements n’entrent pas seuls dans Paychase : notez chacun quand vous voyez l’argent.', offLinkBad:'Ce n’est pas un lien complet. Il doit ressembler à https://…', phFirst:'Touchez une photo pour la mettre en premier.', offAll:'Envoyer aussi les photos seules', emailL:'E-mail', bcIntro2:'Choisissez le canal, les destinataires, écrivez le message, ajoutez des photos ou une offre, puis envoyez à chacun d’un geste.', bcSkipMail:(a,b)=>`Exclus : ${a} sans e-mail${b?`, ${b} qui ont dit Non`:''}.`, bcTplPick:'Partir d’un modèle', bcSubjPh:'Objet (e-mail)', subjL:'Objet', bcSubjOffer:'une offre spéciale pour vous', bcSubjNews:'des nouvelles de la boutique', bcPhotos:'Photos', bcAddPhotos:'Ajouter des photos', bcPhWa:'Jusqu’à 6 photos de votre galerie, partagées avec le message sur WhatsApp.', bcPhSms:'Les SMS ne transportent pas de photos.', bcPhMail:'Les photos sont jointes par votre appli e-mail.', offH:'Offre', offAdd:'Ajouter une offre', offAddSub:'Une remise, la date de fin et les produits concernés.', offPct:'Remise', offUntil:'Fin de l’offre', offTitleL:'Titre de l’affiche', offPosterT:'Offre spéciale', offNoItems:'Ajoutez des produits au catalogue pour afficher leurs prix remisés.', offInsert:'Mettre l’offre dans le message', offMakePoster:'Créer une affiche à partir de la première photo', offPoster:'Affiche', offPosterMade:'Affiche ajoutée aux photos', offHead:p=>`OFFRE SPÉCIALE : -${p} %`, offEnds:d=>`Offre valable jusqu’au ${d}.`, bcStopMail:'Répondez à cet e-mail pour ne plus recevoir ces messages.', bcStatus:'Publier dans votre Statut WhatsApp', bcStatusSub:'Partagez une fois pour tous vos contacts.', bcPickInWa:n=>`Choisissez ${n} dans WhatsApp`, remSubj:s=>`Rappel de paiement de ${s}`, filterL:'Filtre', periodSold:'Vendu', sortL:'Tri'},
  ha:{offOff:'RANGWAME', offContact:'Lamba', offContactSub:'Lambarka, don abokan ciniki su kira ko su rubuto.', offCall:p=>`Kira ko WhatsApp: ${p}`, offPay:'Hanyar biyan kuɗi (link)', offPaySub:'Abokin ciniki zai taɓa ko ya duba shi a hoto don biya.', offPayAt:l=>`Biya a nan: ${l}`, offScan:'Duba don biya', offLinkHow:'Manna link daga Paystack, OPay, Moniepoint ko bankinka.', offLinkOk:'Buɗe link sau ɗaya ka tabbata naka ne. Kuɗin da aka biya a nan ba ya shiga Paychase da kansa: rubuta shi idan ka ga kuɗin.', offLinkBad:'Wannan ba cikakken link ba ne. Ya kamata ya fara da https://…', phFirst:'Taɓa hoto don ya zo na farko.', offAll:'Aika hotunan ɗaya-ɗaya ma', emailL:'Imel', bcPhotos:'Hotuna', bcAddPhotos:'Ƙara hotuna', offH:'Tayi', offAdd:'Ƙara tayi', offPct:'Rangwame', offUntil:'Tayin zai ƙare', offHead:p=>`TAYI NA MUSAMMAN: RANGWAMEN ${p}%`},
  yo:{offOff:'Ẹ̀DÍNWÓ', offContact:'Nọ́ńbà', offContactSub:'Nọ́ńbà rẹ, kí oníbàárà lè pè tàbí kọ̀wé.', offCall:p=>`Pè tàbí WhatsApp: ${p}`, offPay:'Línkì ìsanwó', offPaySub:'Oníbàárà yóò tẹ̀ ẹ́, tàbí kí ó skáànù rẹ̀, láti sanwó.', offPayAt:l=>`Sanwó níbí: ${l}`, offScan:'Skáànù láti sanwó', offLinkHow:'Lẹ línkì láti Paystack, OPay, Moniepoint tàbí báńkì rẹ.', offLinkOk:'Ṣí línkì náà lẹ́ẹ̀kan láti rí i pé tìrẹ ni. Owó tí wọ́n san níbí kì í wọ Paychase fúnra rẹ̀: kọ ọ́ sílẹ̀ nígbà tí o bá rí owó náà.', offLinkBad:'Èyí kì í ṣe línkì pípé. Ó yẹ kó dà bí https://…', phFirst:'Tẹ àwòrán kan kí ó wá sí iwájú.', offAll:'Fi àwọn àwòrán náà ránṣẹ́ lọ́tọ̀ọ̀tọ̀ pẹ̀lú', emailL:'Ímeèlì', bcPhotos:'Àwòrán', bcAddPhotos:'Fi àwòrán kún un', offH:'Ìpolówó', offAdd:'Fi ìpolówó kún un', offPct:'Ẹ̀dínwó', offUntil:'Ìpolówó parí', offHead:p=>`ÌPOLÓWÓ PÀTÀKÌ: Ẹ̀DÍNWÓ ${p}%`},
  ig:{offOff:'MBELATA', offContact:'Nọmba', offContactSub:'Nọmba gị, ka ndị ahịa kpọọ ma ọ bụ dee.', offCall:p=>`Kpọọ ma ọ bụ WhatsApp: ${p}`, offPay:'Njikọ ịkwụ ụgwọ', offPaySub:'Onye ahịa ga-emetụ ya, ma ọ bụ skaan ya, iji kwụọ.', offPayAt:l=>`Kwụọ ebe a: ${l}`, offScan:'Skaan ka ị kwụọ', offLinkHow:'Mado njikọ sitere na Paystack, OPay, Moniepoint ma ọ bụ ụlọ akụ gị.', offLinkOk:'Mepee njikọ ahụ otu ugboro hụ na ọ bụ nke gị. Ego akwụrụ ebe a anaghị abanye Paychase n’onwe ya: dee ya mgbe ị hụrụ ego ahụ.', offLinkBad:'Nke a abụghị njikọ zuru ezu. O kwesịrị ịdị ka https://…', phFirst:'Metụ foto ka ọ bụrụ nke mbụ.', offAll:'Zipụkwa foto ndị ahụ otu otu', emailL:'Email', bcPhotos:'Foto', bcAddPhotos:'Tinye foto', offH:'Onyinye', offAdd:'Tinye onyinye', offPct:'Mbelata', offUntil:'Onyinye ga-agwụ', offHead:p=>`ONYINYE PỤRỤ IICHE: MBELATA ${p}%`},
};
for(const k in PROMO_T) if(T[k]) Object.assign(T[k], PROMO_T[k]);
/* Offers: products with prices, payment link by itself */
const OFF_T={
  en:{offProds:'Products on offer', offProdsSub:'Write the name and normal price. Paychase works out the offer price and puts it on the poster.', offName:'Product name', offPrice:'Price now', offLineAdd:'Add another product', offPayTo:b=>`Pay to: ${b}`, offBankSub:'Your bank account. Write it once and every offer carries a payment link by itself.', offOwnLink:'Or use your own link from Paystack, OPay or Moniepoint', offBankOk:'The payment link is attached by itself. It opens a page with your account to copy. The money goes straight to your bank, so record each payment when you see it.', offBankNeed:'No payment link yet. Write your bank, your 10-digit account number and the account name.', offLinkApp:'This link opens Paychase, not a payment page. Clear it to use your bank account instead.', offCheck:'Open the payment page to check it', offNeed:'Add a photo or a product first.', offMakePoster:'Make the offer poster'},
  pcm:{offProds:'Things wey dey for offer', offProdsSub:'Write di name and normal price. Paychase go calculate di offer price put for poster.', offName:'Name of di thing', offPrice:'Price now', offLineAdd:'Add another one', offPayTo:b=>`Pay to: ${b}`, offBankSub:'Your bank account. Write am once, every offer go carry payment link by itself.', offOwnLink:'Or use your own link from Paystack, OPay or Moniepoint', offBankOk:'Payment link don join by itself. E dey open page wey show your account to copy. Di money dey go straight to your bank, so record am when you see am.', offBankNeed:'Payment link never dey. Write your bank, your 10-digit account number and di account name.', offLinkApp:'Dis link dey open Paychase, no be payment page. Clear am make we use your bank account.', offCheck:'Open di payment page check am', offNeed:'Add picture or something to sell first.', offMakePoster:'Make di offer poster'},
  fr:{offProds:'Produits en offre', offProdsSub:'Écrivez le nom et le prix normal. Paychase calcule le prix de l’offre et le met sur l’affiche.', offName:'Nom du produit', offPrice:'Prix', offLineAdd:'Ajouter un produit', offPayTo:b=>`Payer à : ${b}`, offBankSub:'Votre compte bancaire. Écrivez-le une fois : chaque offre portera un lien de paiement.', offOwnLink:'Ou utilisez votre propre lien de paiement', offBankOk:'Le lien de paiement est joint tout seul. Il ouvre une page avec votre compte à copier. L’argent va directement à votre banque : notez chaque paiement quand vous le voyez.', offBankNeed:'Pas encore de lien. Écrivez la banque, le numéro et le nom du compte.', offLinkApp:'Ce lien ouvre Paychase, pas une page de paiement. Effacez-le pour utiliser votre compte.', offCheck:'Ouvrir la page de paiement pour vérifier', offNeed:'Ajoutez d’abord une photo ou un produit.', offMakePoster:'Créer l’affiche'},
  ha:{offProds:'Kayan da ke cikin tayi', offProdsSub:'Rubuta suna da farashin yau da kullum. Paychase zai lissafa farashin tayi.', offName:'Sunan kaya', offPrice:'Farashi', offLineAdd:'Ƙara wani kaya', offPayTo:b=>`Biya zuwa: ${b}`, offBankSub:'Asusun bankinka. Rubuta sau ɗaya, kowane tayi zai ɗauki link na biya da kansa.', offOwnLink:'Ko ka yi amfani da link naka daga Paystack, OPay ko Moniepoint', offBankOk:'An haɗa link na biya. Yana buɗe shafi mai asusunka. Kuɗin yana zuwa bankinka kai tsaye, don haka rubuta kowane biya idan ka gani.', offBankNeed:'Babu link tukuna. Rubuta banki, lambar asusu mai lambobi 10 da sunan asusu.', offLinkApp:'Wannan link yana buɗe Paychase, ba shafin biya ba. Goge shi.', offCheck:'Buɗe shafin biya ka duba', offNeed:'Ƙara hoto ko kaya tukuna.', offMakePoster:'Yi poster na tayi'},
  yo:{offProds:'Ọjà tó wà nínú ìpolówó', offProdsSub:'Kọ orúkọ àti iye rẹ̀. Paychase yóò ṣírò iye ẹ̀dínwó.', offName:'Orúkọ ọjà', offPrice:'Iye rẹ̀', offLineAdd:'Fi ọjà mìíràn kún un', offPayTo:b=>`Sanwó sí: ${b}`, offBankSub:'Àkáǹtì báńkì rẹ. Kọ ọ́ lẹ́ẹ̀kan, gbogbo ìpolówó yóò ní línkì ìsanwó.', offOwnLink:'Tàbí lo línkì tìrẹ láti Paystack, OPay tàbí Moniepoint', offBankOk:'Línkì ìsanwó ti wà níbẹ̀. Ó ń ṣí ojú-ìwé tó ní àkáǹtì rẹ. Owó náà ń lọ tààrà sí báńkì rẹ, nítorí náà kọ ọ́ sílẹ̀ nígbà tí o bá rí i.', offBankNeed:'Kò tíì sí línkì. Kọ báńkì, nọ́ńbà àkáǹtì oní-10 àti orúkọ àkáǹtì.', offLinkApp:'Línkì yìí ń ṣí Paychase, kì í ṣe ojú-ìwé ìsanwó. Pa á rẹ́.', offCheck:'Ṣí ojú-ìwé ìsanwó láti yẹ̀ ẹ́ wò', offNeed:'Kọ́kọ́ fi àwòrán tàbí ọjà kún un.', offMakePoster:'Ṣe pósítà ìpolówó'},
  ig:{offProds:'Ngwa ahịa nọ n’onyinye', offProdsSub:'Dee aha na ọnụahịa ya. Paychase ga-agbakọ ọnụahịa mbelata.', offName:'Aha ngwa ahịa', offPrice:'Ọnụahịa', offLineAdd:'Tinye ngwa ọzọ', offPayTo:b=>`Kwụọ na: ${b}`, offBankSub:'Akaụntụ ụlọ akụ gị. Dee ya otu ugboro, onyinye ọ bụla ga-enwe njikọ ịkwụ ụgwọ.', offOwnLink:'Ma ọ bụ jiri njikọ nke gị sitere na Paystack, OPay ma ọ bụ Moniepoint', offBankOk:'Etinyela njikọ ịkwụ ụgwọ. Ọ na-emepe ibe nwere akaụntụ gị. Ego na-aga ozugbo n’ụlọ akụ gị, ya mere dee ya mgbe ị hụrụ ya.', offBankNeed:'Enwebeghị njikọ. Dee ụlọ akụ, nọmba akaụntụ nwere ọnụọgụ 10 na aha akaụntụ.', offLinkApp:'Njikọ a na-emepe Paychase, ọ bụghị ibe ịkwụ ụgwọ. Hichapụ ya.', offCheck:'Mepee ibe ịkwụ ụgwọ lelee ya', offNeed:'Buru ụzọ tinye foto ma ọ bụ ngwa ahịa.', offMakePoster:'Mee posta onyinye'},
};
for(const k in OFF_T) if(T[k]) Object.assign(T[k], OFF_T[k]);
