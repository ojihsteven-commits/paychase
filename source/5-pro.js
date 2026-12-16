/* =====================================================================
   Part 5: the platform layer — plans, business type, catalogue, quotations,
   sales history, stock, workspace hub and the desktop/tablet sidebar.
   Free stays exactly the notebook in Parts 1–4; everything here unlocks by plan.
   Records added here are append-only or versioned by id, so they sync later
   without migration: item, stk, quote, qstate.
   ===================================================================== */

/* ---------- Plans and feature entitlements (PRD §11) ---------- */
const PLAN_ORDER = ['free','pro','business'];
const PLAN_PRICE = {free:0, pro:300000, business:1000000};   // kobo per month — proposal, change here only
const TRIAL_DAYS = 30;
const FEAT = {catalogue:'pro', multi:'pro', quotes:'pro', sales:'free', export:'pro', desk:'pro',
  stock:'business', staff:'business', commission:'business', branches:'business', audit:'business',
  qr:'pro', links:'pro', sync:'pro', bcast:'pro'};
const SOON = new Set(['branches','audit']);   // need Paychase accounts (Supabase + Paystack)
const PLAN_FEATS = {
  free:['fNotebook','fRemind','fReceipts','fMoneyOut','fVat','fLang'],
  pro:['fCatalogue','fQuotes','fSales','fExport','fDesk','fLinks','fSync','fQr','fBcast'],
  business:['fStock','fStaff','fCommission','fBranches','fAudit'],
};
const SOON_FEATS = new Set(['fBranches','fAudit']);
function trialInfo(){ if(typeof linked==='function' && linked()){ const a=acct(); return a.trialPlan?{plan:a.trialPlan, until:a.trialUntil}:null; } return S.meta.trial; }
const trialUsed = () => (typeof linked==='function' && linked()) ? !!acct().trialUsed : !!S.meta.trialUsed;
function trialOn(){ const tr=trialInfo(); return !!(tr && tr.until>=today()); }
function trialDays(){ const tr=trialInfo(); if(!trialOn()) return 0; return Math.max(1, Math.round((new Date(tr.until+'T12:00:00Z')-new Date(today()+'T12:00:00Z'))/864e5)+1); }
function plan(){
  if(typeof linked==='function' && linked()) return acct().plan||'free';
  const base=S.meta.plan||'free', tr=S.meta.trial;
  if(trialOn() && PLAN_ORDER.indexOf(tr.plan)>PLAN_ORDER.indexOf(base)) return tr.plan;
  return base;
}
const planRank = p => PLAN_ORDER.indexOf(p);
function can(f){ return !SOON.has(f) && planRank(plan())>=planRank(FEAT[f]||'free'); }
/* Locked features open the upgrade sheet; nothing is ever hidden from records already made (PRD §11) */
function gate(f){ if(can(f)) return true; S.modal={kind:'upsell', f}; render(); return false; }
const proOn = () => plan()!=='free';


/* Filled icons for the menu blocks added by this part */
SF.chart='<path d="M4 20.5a1 1 0 0 1 0-2h16a1 1 0 1 1 0 2Z"/><rect x="5" y="11" width="3.4" height="6" rx="1"/><rect x="10.3" y="6" width="3.4" height="11" rx="1"/><rect x="15.6" y="3.5" width="3.4" height="13.5" rx="1"/>';
SF.doc='<path fill-rule="evenodd" d="M6.5 2.5h7.2L19 7.8v11.7A2 2 0 0 1 17 21.5H6.5a2 2 0 0 1-2-2v-15a2 2 0 0 1 2-2Zm7 1.6V8h3.9ZM8 12a1 1 0 0 0 0 2h7.5a1 1 0 1 0 0-2Zm0 3.6a1 1 0 0 0 0 2h5a1 1 0 1 0 0-2Z"/>';

/* ---------- Business type (PRD §2.2) ---------- */
const BIZ_TYPES = [['retail','shop'],['services','people'],['creative','camera'],['professional','doc'],['general','goods']];
const bizType = () => S.meta.bizType || 'general';
const sellsGoods = () => ['retail','general'].includes(bizType());
const catLabel = () => ({retail:t('products'), services:t('services'), creative:t('packages'), professional:t('services')})[bizType()] || t('prodServ');
const defaultKind = () => sellsGoods() ? 'product' : 'service';

/* ---------- Derived platform data (runs after the ledger) ---------- */
function derivePro(){
  const items={}, quotes={}, stk=[], qst={};
  const recs=[...S.recs.values()].sort((a,b)=>a.at-b.at);
  for(const r of recs){
    if(r.t==='item') items[r.id]={...r, sold:0, added:0, moves:[]};
    else if(r.t==='stk') stk.push(r);
    else if(r.t==='quote') quotes[r.id]={...r};
    else if(r.t==='qstate') qst[r.quoteId]=r;
  }
  for(const s of stk){ const it=items[s.itemId]; if(it){ it.added+=s.qty; it.moves.push({at:s.at, day:s.day, qty:s.qty, why:s.why}); } }
  for(const d of Object.values(L.debts)){
    if(d.rev || !d.items) continue;
    for(const x of d.items) if(x.itemId && items[x.itemId]){ items[x.itemId].sold+=x.qty; items[x.itemId].moves.push({at:d.at, day:d.day, qty:-x.qty, why:'sale', ref:d.ref}); }
  }
  for(const it of Object.values(items)){ it.onHand=it.added-it.sold; it.low = it.stockOn && it.active!==false && it.onHand<=(+it.lowAt||0); it.moves.sort((a,b)=>b.at-a.at); }
  /* Quote status: converted only while its sale stands (a cancelled sale puts the quote back) */
  const td=today();
  for(const q of Object.values(quotes)){
    const sale=Object.values(L.debts).find(d=>d.quoteId===q.id && !d.rev);
    const st=qst[q.id];
    q.debtId=sale?sale.id:null;
    q.status = sale ? 'converted' : st ? st.state : (q.valid && q.valid<td ? 'expired' : 'open');
  }
  L.items=items; L.quotes=quotes;
}
const activeItems = () => Object.values(L.items||{}).filter(i=>i.active!==false).sort((a,b)=>String(a.cat||'').localeCompare(String(b.cat||''))||a.name.localeCompare(b.name));
const nextQuoteRef = () => 'QT-'+refTag()+String(Object.values(L.quotes||{}).filter(q=>mine(q)).length+1).padStart(4,'0');
const kn = v => Math.max(0, Math.round((parseFloat(String(v||'').replace(/,/g,''))||0)*100));   // naira text → kobo

/* ---------- Strings: English for the workspace; free-facing lines in all six languages ---------- */
Object.assign(T.en, {
  plansT:'Plans', planCard:'Your plan', seePlans:'See plans', planFree:'Free', planPro:'Pro', planBusiness:'Business',
  planFreeSub:'The debt notebook. Free forever.', planProSub:'For owners who want a full workspace.', planBusinessSub:'For shops with stock and a team.',
  perMonth:'/month', currentPlan:'Current plan', tryFree:(n)=>`Try free for ${n} days`, trialLeft:(n)=>`Trial · ${n} ${n===1?'day':'days'} left`,
  subscribe:'Subscribe', soonTag:'Soon', proTag:'PRO', bizTag:'BUSINESS', everythingIn:(p)=>`Everything in ${p}, plus:`,
  fNotebook:'Who owes you and how much', fRemind:'WhatsApp and SMS reminders', fReceipts:'Receipts and invoices', fMoneyOut:'Money out and money at hand', fVat:'Discounts and VAT', fLang:'Six languages and voice',
  fCatalogue:'Product and service catalogue', fQuotes:'Quotations that turn into invoices', fSales:'Sales history and top sellers', fExport:'Export to Excel (CSV)', fDesk:'Desktop and tablet workspace', fLinks:'Paystack payment links, confirmed automatically', fQr:'QR code at the counter', fSync:'Same records on every device',
  fStock:'Stock: sales reduce it, low-stock alerts', fStaff:'Staff logins and roles', fCommission:'Staff commissions', fBranches:'More than one branch', fAudit:'Full audit trail',
  upsellT:(p)=>`Part of Paychase ${p}`, upsellB:'Try it free. Everything you already recorded stays yours on every plan.', soonT:'Coming with Paychase accounts', soonB:'This needs Paychase accounts (sign-in and sync), which are being built now. Your records will move over automatically.',
  subSoonT:'Paying for a plan opens soon', subSoonB:'You will pay with Paystack (card, transfer or USSD) when Paychase accounts launch. Your trial keeps everything you add.',
  trialStarted:(p,n)=>`${p} trial started · ${n} days`, trialEnded:'Trial ended. Your records are safe and still visible.', endTrial:'End trial', backToFree:'Back to Free',
  bizTypeQ:'What kind of business is this?', bizTypeSub:'Paychase shows the tools that fit. You can change it later.', bizTypeL:'Business type',
  bt_retail:'Shop or retail', bt_retailSub:'Sell goods from stock', bt_services:'Services', bt_servicesSub:'Salon, barber, spa, car wash', bt_creative:'Creative studio', bt_creativeSub:'Photography, video, printing, design', bt_professional:'Professional', bt_professionalSub:'Consultant, freelancer', bt_general:'General business', bt_generalSub:'Goods and services',
  workspace:'Workspace', workspaceSub:'Catalogue, quotations, sales and stock',
  products:'Products', services:'Services', packages:'Packages', prodServ:'Products and services', catalogue:'Catalogue',
  addItemT:'Add to catalogue', editItemT:'Edit item', itemName:'Name', itemKind:'Type', kProduct:'Product', kService:'Service', itemPriceL:'Price', itemCat:'Category', itemCatPh:'e.g. Drinks, Haircut', itemSku:'Code (SKU)', itemDur:'Takes (minutes)',
  trackStock:'Track stock', lowAt:'Warn me when stock is at', openStock:'Stock you have now', inStock:(n)=>`${n} in stock`, lowStock:'Low stock', outStock:'Out of stock',
  hideItem:'Hide from sales', showItem:'Show in sales', hiddenTag:'Hidden', noItems:'Nothing in your catalogue yet', noItemsSub:'Add what you sell once. Then a sale is one tap per item.', needName:'Add a name', needPrice:'Add a price',
  fromCatalogue:'Tap what they bought', allL:'All', itemSaved:'Saved to catalogue', moreThanStock:(n)=>`Only ${n} in stock. Saving anyway.`,
  quotes:'Quotations', quote:'Quotation', quotation:'Quotation', newQuote:'New quotation', noQuotes:'No quotations yet', noQuotesSub:'Send a price before the job. When the customer agrees, it becomes a sale in one tap.',
  qCustomer:'Customer', qPick:'Search your customers', qNewName:'Or a new customer: name', qNewPhone:'Phone', qChange:'Change', qItems:'What it covers', qValid:'Valid until', qNote:'Note for the customer', qNotePh:'e.g. 50% deposit to book the date',
  qSave:'Save quotation', qNeedCust:'Choose or add a customer', qShare:'Share quotation', qAccept:'Customer agreed — make it a sale', qDecline:'Customer said no', qReopen:'Reopen',
  qs_open:'Waiting', qs_accepted:'Agreed', qs_converted:'Made into a sale', qs_declined:'Declined', qs_expired:'Expired', qSaleRef:(r)=>`Sale ${r}`, quoteNote:'Prices are valid until the date shown.', validUntil:(d)=>`Valid until ${d}`,
  salesT:'Sales', salesSub:'Every sale, what was paid on it and what is still owed.', colDate:'Date', colRef:'Ref', colCust:'Customer', colItems:'Items', colTotal:'Total', colPaid:'Paid', colBal:'Still owing', colStatus:'Status',
  stPaid:'Paid', stPart:'Part paid', stOwing:'Owing', stCancelled:'Cancelled', salesTot:'Sales', paidOnThese:'Paid on these sales', exportCsv:'Export CSV', topSellers:'Top sellers', qtyL:'Qty', valueL:'Value', noSales:'No sales in this period',
  stockT:'Stock', stockSub:'Sales take stock out on their own. Add stock when goods arrive.', addStock:'Add stock', addStockQ:(n)=>`How many ${n} came in?`, adjustStock:'Correct the count', countNow:'Count on the shelf now', stockAdded:(n)=>`Stock updated · ${n}`, movesT:'Stock history', whyAdd:'Goods arrived', whyAdjust:'Count corrected', whySale:'Sold',
  noteLow:(n)=>`${n} ${n===1?'item is':'items are'} low on stock`, noteLowSub:'Order before it runs out.', noStockItems:'No items with stock tracking', noStockItemsSub:'Turn on "Track stock" for a product in the catalogue.',
  otherCat:'Other', searchL:'Search', soldN:(n)=>`Sold ${n}`, lowAtN:(n)=>`Low at ${n}`, todayL:'Today', salesToday:'Sales today', collectedToday:'Money in today', spentToday:'Money out today', latestSales:'Latest sales', openQuotes:(n)=>`${n} ${n===1?'quotation':'quotations'} waiting`, quickActions:'Quick actions',
  sideRecord:'Record', sideBiz:'Business', sideSettings:'Settings', lockedL:'Locked',
});
const PRO_TR = {
  pcm:{plansT:'Plan dem', planCard:'Your plan', seePlans:'See plan dem', planFree:'Free', workspace:'Workspace', workspaceSub:'Catalogue, quotation, sales and stock'},
  ha:{plansT:'Tsare-tsare', planCard:'Tsarinka', seePlans:'Duba tsare-tsare', planFree:'Kyauta', workspace:'Wurin aiki', workspaceSub:'Kaya, ƙiyasin farashi, tallace-tallace da ajiya'},
  yo:{plansT:'Àwọn ètò', planCard:'Ètò rẹ', seePlans:'Wo àwọn ètò', planFree:'Ọ̀fẹ́', workspace:'Ibi iṣẹ́', workspaceSub:'Àkójọ ọjà, ìdíyelé, ọjà tí a tà àti ọjà ní ìpamọ́'},
  ig:{plansT:'Atụmatụ', planCard:'Atụmatụ gị', seePlans:'Hụ atụmatụ', planFree:'Efu', workspace:'Ebe ọrụ', workspaceSub:'Ndepụta ngwaahịa, nkọwa ọnụahịa, ahịa na ngwaahịa dị'},
  fr:{plansT:'Formules', planCard:'Votre formule', seePlans:'Voir les formules', planFree:'Gratuit', workspace:'Espace de travail', workspaceSub:'Catalogue, devis, ventes et stock'},
};
for(const k in PRO_TR) if(T[k]) Object.assign(T[k], PRO_TR[k]);

/* Camera or gallery, in every language */
Object.assign(A, { photoCam:()=>openPicker(true), photoGal:()=>openPicker(false) });
for(const [L,v] of Object.entries({en:{photoFromQ:'Add a photo',takePhoto:'Take a photo',fromGallery:'Choose from gallery'},
  pcm:{photoFromQ:'Add picture',takePhoto:'Snap picture',fromGallery:'Pick from gallery'},
  ha:{photoFromQ:'Saka hoto',takePhoto:'Ɗauki hoto',fromGallery:'Zaɓi daga hotuna'},
  yo:{photoFromQ:'Fi fọ́tò kún un',takePhoto:'Ya fọ́tò',fromGallery:'Mú láti inú àwòrán'},
  ig:{photoFromQ:'Tinye foto',takePhoto:'See foto',fromGallery:'Họrọ site na foto gị'},
  fr:{photoFromQ:'Ajouter une photo',takePhoto:'Prendre une photo',fromGallery:'Choisir dans la galerie'}})) if(T[L]) Object.assign(T[L], v, {addPhoto:v.photoFromQ});
/* Sales list is free: its words in every language */
if(T.en) Object.assign(T.en, {"seeAllSales": "See every sale"});
if(T.pcm) Object.assign(T.pcm, {"salesT": "Sales", "seeAllSales": "See all di sales", "salesSub": "Every sale, wetin dem don pay and wetin remain.", "salesTot": "Sales", "paidOnThese": "Dem don pay", "stPaid": "Don pay finish", "stPart": "Pay small", "stOwing": "Still owe", "stCancelled": "Cancel", "noSales": "No sale for this time", "allL": "All", "colDate": "Date", "colCust": "Customer", "colItems": "Wetin dem buy", "colTotal": "Total", "colPaid": "Paid", "colBal": "Still owe", "colStatus": "Status", "topSellers": "Wetin sell pass"});
if(T.ha) Object.assign(T.ha, {"salesT": "Tallace-tallace", "seeAllSales": "Duba duk tallace-tallace", "salesSub": "Kowace siyarwa, abin da aka biya da abin da ya rage.", "salesTot": "Tallace-tallace", "paidOnThese": "An biya", "stPaid": "An biya duka", "stPart": "An biya wani", "stOwing": "Ana bi bashi", "stCancelled": "An soke", "noSales": "Babu siyarwa a wannan lokaci", "allL": "Duka", "colDate": "Kwanan wata", "colCust": "Abokin ciniki", "colItems": "Abin da aka saya", "colTotal": "Jimilla", "colPaid": "An biya", "colBal": "Ya rage", "colStatus": "Matsayi", "topSellers": "Mafi saye"});
if(T.yo) Object.assign(T.yo, {"salesT": "Ọjà tí a tà", "seeAllSales": "Wo gbogbo ọjà tí a tà", "salesSub": "Gbogbo ọjà tí a tà, ohun tí wọ́n ti san àti ohun tó kù.", "salesTot": "Ọjà tí a tà", "paidOnThese": "Wọ́n ti san", "stPaid": "Wọ́n ti san tán", "stPart": "Wọ́n san díẹ̀", "stOwing": "Wọ́n ṣì jẹ", "stCancelled": "A ti fagilé", "noSales": "Kò sí ọjà tí a tà ní àsìkò yìí", "allL": "Gbogbo", "colDate": "Ọjọ́", "colCust": "Oníbàárà", "colItems": "Ohun tí wọ́n rà", "colTotal": "Àpapọ̀", "colPaid": "Wọ́n san", "colBal": "Ó kù", "colStatus": "Ipò", "topSellers": "Èyí tó tà jù"});
if(T.ig) Object.assign(T.ig, {"salesT": "Ahịa e rere", "seeAllSales": "Hụ ahịa niile", "salesSub": "Ahịa ọ bụla, ihe a kwụrụ na ihe fọdụrụ.", "salesTot": "Ahịa", "paidOnThese": "A kwụrụ", "stPaid": "A kwụchara", "stPart": "A kwụrụ ụfọdụ", "stOwing": "Ka ji", "stCancelled": "A kagburu", "noSales": "Enweghị ahịa n’oge a", "allL": "Niile", "colDate": "Ụbọchị", "colCust": "Onye ahịa", "colItems": "Ihe ha zụrụ", "colTotal": "Ngụkọta", "colPaid": "A kwụrụ", "colBal": "Fọdụrụ", "colStatus": "Ọnọdụ", "topSellers": "Ndị kachasị ree"});
if(T.fr) Object.assign(T.fr, {"salesT": "Ventes", "seeAllSales": "Voir toutes les ventes", "salesSub": "Chaque vente, ce qui a été payé et ce qui reste dû.", "salesTot": "Ventes", "paidOnThese": "Payé sur ces ventes", "stPaid": "Payé", "stPart": "Payé en partie", "stOwing": "Dû", "stCancelled": "Annulé", "noSales": "Aucune vente sur cette période", "allL": "Tout", "colDate": "Date", "colCust": "Client", "colItems": "Articles", "colTotal": "Total", "colPaid": "Payé", "colBal": "Reste dû", "colStatus": "Statut", "topSellers": "Meilleures ventes"});
const planName = p => t('plan'+p[0].toUpperCase()+p.slice(1));
const lockTag = f => can(f) ? '' : `<i class="ptag ${FEAT[f]}">${esc(SOON.has(f)?t('soonTag'):FEAT[f]==='business'?t('bizTag'):t('proTag'))}</i>`;

/* ---------- Page frame shared by workspace pages ---------- */
function proPage(title, body, {back='goHome', backLabel, right='', say=''}={}){
  if(back==='wback' && ((window.matchMedia && matchMedia('(min-width:768px)').matches) || !proOn())) backLabel=t('home');
  return `<section class="page wpage">
    ${navBar({back, backLabel:backLabel||t('home'), title, hide:true, right})}
    ${largeTitle(title, say)}${body}</section>`;
}

/* ---------- Plans ---------- */
function viewPlans(){
  const cur=plan(), base=linked()?(acct().plan||'free'):(S.meta.plan||'free'), tr=trialInfo();
  const card=p=>{
    const on=cur===p, price=PLAN_PRICE[p];
    const feats=PLAN_FEATS[p].map(k=>`<li class="${SOON_FEATS.has(k)?'soon':''}">${svg('check')}<span>${esc(t(k))}${SOON_FEATS.has(k)?` <i class="ptag soon">${esc(t('soonTag'))}</i>`:''}</span></li>`).join('');
    let act='';
    if(p==='free') act = on ? `<span class="pcur">${esc(t('currentPlan'))}</span>` : (trialOn()&&base==='free'&&!linked() ? `<button class="btn ghost block" data-act="endTrial">${esc(t('endTrial'))}</button>` : '');
    else if(on && trialOn() && tr.plan===p) act=`<span class="pcur">${esc(t('trialLeft',trialDays()))}</span><button class="btn block" data-act="subscribe" data-p="${p}">${esc(t('subscribe'))} · ${esc(fmt(price))}${esc(t('perMonth'))}</button>`;
    else if(on) act=`<span class="pcur">${esc(t('currentPlan'))}</span>`;
    else act=`${!trialUsed()?`<button class="btn block" data-act="startTrial" data-p="${p}">${esc(t('tryFree',TRIAL_DAYS))}</button>`:''}<button class="btn ${trialUsed()?'':'ghost'} block" data-act="subscribe" data-p="${p}">${esc(t('subscribe'))} · ${esc(fmt(price))}${esc(t('perMonth'))}</button>`;
    return `<div class="pcard ${p} ${on?'on':''}">
      <div class="ph"><b>${esc(planName(p))}</b><span class="pprice">${esc(fmt(price))}${price?`<small>${esc(t('perMonth'))}</small>`:''}</span></div>
      <p class="psub">${esc(t('plan'+p[0].toUpperCase()+p.slice(1)+'Sub'))}</p>
      ${p!=='free'?`<p class="pevery">${esc(t('everythingIn', planName(PLAN_ORDER[planRank(p)-1])))}</p>`:''}
      <ul class="pfeat">${feats}</ul><div class="pact">${act}</div></div>`;
  };
  return proPage(t('plansT'), `<div class="plans">${PLAN_ORDER.map(card).join('')}</div>
    ${proOn()?`<div class="card"><div class="set"><span class="l">${esc(t('bizTypeL'))}<small>${esc(t('bt_'+bizType()))}</small></span><button class="btn ghost sm" data-act="bizTypeOpen">${esc(t('change'))}</button></div></div>`:''}`,
    {back:'tab', backLabel:t('myShop')}).replace('data-act="tab"','data-act="tab" data-v="shop"');
}
/* Settings entry: one card, so the free notebook gains nothing to read but this */
function planCard(){
  const p=plan();
  return `<div class="card plancard"><h2>${esc(t('planCard'))}</h2>
    <div class="set"><span class="l">${esc(planName(p))}${trialOn()?`<small>${esc(t('trialLeft',trialDays()))}</small>`:''}</span><button class="btn ghost sm" data-act="go" data-v="plans">${esc(t('seePlans'))}${svg('chev')}</button></div>
    ${proOn()?`<div class="set"><span class="l">${esc(t('workspace'))}<small>${esc(t('workspaceSub'))}</small></span><button class="btn ghost sm" data-act="go" data-v="hub">${svg('chev')}</button></div>`:''}</div>`;
}

/* ---------- Workspace hub (phones): one page instead of more drawer blocks ---------- */
function hubTiles(){
  return [
    {v:'catalogue', f:'catalogue', icon:'goods', label:catLabel(), cls:'c1'},
    {v:'quotes', f:'quotes', icon:'doc', label:t('quotes'), cls:'c2'},
    {v:'sales', f:'sales', icon:'chart', label:t('salesT'), cls:'c3'},
    ...(sellsGoods()?[{v:'stock', f:'stock', icon:'ledger', label:t('stockT'), cls:'c4', badge:Object.values(L.items||{}).filter(i=>i.low).length}]:[]),
    ...(linked()&&isBoss()?[{v:'team', f:'staff', icon:'people', label:t('teamT'), cls:'c6'},{v:'staff', f:'commission', icon:'chart', label:t('staffT'), cls:'c7'}]:[]),
    ...(allowed('plans')?[{v:'plans', f:null, icon:'gear', label:t('plansT'), cls:'c5'}]:[]),
  ].filter(x=>!(x.v==='sales'&&!allowed('sales'))&&!(x.v==='stock'&&!allowed('stock')));
}
function viewHub(){
  return proPage(t('workspace'), `<p class="gsub">${esc(t('workspaceSub'))}</p><div class="hubgrid">${hubTiles().map(x=>`<button class="hubt ${x.cls}" data-act="wgo" data-v="${x.v}" data-f="${x.f||''}">
    <span class="hic">${svg(x.icon)}</span><b>${esc(x.label)}</b>${x.f?lockTag(x.f):''}${x.badge?`<i class="badge">${x.badge}</i>`:''}</button>`).join('')}</div>`);
}

/* ---------- Catalogue ---------- */
function viewCatalogue(){
  const all=Object.values(L.items||{}); const f=S.catF||'all', q=(S.catQ||'').toLowerCase();
  let list=all.filter(i=>(f==='all'||i.kind===f) && (!q || (i.name+' '+(i.cat||'')+' '+(i.sku||'')).toLowerCase().includes(q)));
  list.sort((a,b)=>((a.active===false)-(b.active===false))||String(a.cat||'').localeCompare(String(b.cat||''))||a.name.localeCompare(b.name));
  const groups={}; for(const i of list){ const k=i.cat||''; (groups[k]=groups[k]||[]).push(i); }
  const canEdit=can('catalogue'), showStock=can('stock');
  const row=i=>`<button class="crow ${i.active===false?'off':''}" data-act="itemOpen" data-id="${i.id}">
      <span class="cic ${i.kind}">${svg(i.kind==='service'?'people':'goods')}</span>
      <span class="cn"><b>${esc(i.name)}</b><small>${esc([i.kind==='service'?t('kService'):t('kProduct'), i.sku, i.dur?i.dur+' min':''].filter(Boolean).join(' · '))}</small></span>
      ${i.stockOn&&showStock?`<span class="cst ${i.onHand<=0?'out':i.low?'low':''}">${esc(i.onHand<=0?t('outStock'):t('inStock',i.onHand))}</span>`:''}
      ${i.active===false?`<span class="cst">${esc(t('hiddenTag'))}</span>`:''}
      <span class="num">${esc(fmt(i.price))}</span></button>`;
  const body = all.length ? `
    <div class="wtools"><label class="gsearch wsearch">${svg('search')}<input type="search" placeholder="${esc(t('searchL'))}" value="${esc(S.catQ||'')}" data-in="catQ"></label>
      <div class="seg">${[['all',t('allL')],['product',t('products')],['service',t('services')]].map(([k,l])=>`<button class="${f===k?'on':''}" data-act="catF" data-v="${k}">${esc(l)}</button>`).join('')}</div></div>
    <div id="clist">${Object.entries(groups).map(([g,xs])=>`<div class="cgroup">${g||Object.keys(groups).length>1?`<h3>${esc(g||t('otherCat'))}</h3>`:''}${xs.map(row).join('')}</div>`).join('')||`<p class="hint" style="padding:0 16px">${esc(t('noMatch'))}</p>`}</div>`
    : `<div class="empty"><div class="eic">${svg('goods')}</div><h2>${esc(t('noItems'))}</h2><p>${esc(t('noItemsSub'))}</p></div>`;
  return proPage(catLabel(), `${body}<div class="wfoot"><button class="btn block" data-act="itemNew">${svg('goods')}${esc(t('addItemT'))}${canEdit?'':lockTag('catalogue')}</button></div>`,
    {back:'wback', backLabel:t('workspace')});
}
function itemForm(id){
  const i=id&&L.items[id];
  S.IF = i ? {id, kind:i.kind, name:i.name, price:String(i.price/100), cat:i.cat||'', sku:i.sku||'', dur:i.dur||'', stockOn:!!i.stockOn, lowAt:String(i.lowAt??''), open:'', active:i.active!==false}
           : {id:null, kind:defaultKind(), name:'', price:'', cat:'', sku:'', dur:'', stockOn:sellsGoods()&&can('stock'), lowAt:'5', open:'', active:true};
  S.view={v:'item', back:S.view.v==='item'?'catalogue':S.view.v}; pushNav(); render(); window.scrollTo(0,0);
}
function viewItem(){
  const F=S.IF; if(!F) return viewCatalogue(); const i=F.id&&L.items[F.id]; const prod=F.kind==='product';
  const inp=(k,l,attrs='')=>`<div class="set"><label for="if-${k}">${esc(l)}</label><input id="if-${k}" class="inp" value="${esc(F[k])}" data-if="${k}" ${attrs}></div>`;
  const cats=[...new Set(Object.values(L.items||{}).map(x=>x.cat).filter(Boolean))];
  return proPage(F.id?t('editItemT'):t('addItemT'), `<div class="card wform">
      ${inp('name',t('itemName'),'maxlength="60" data-autofocus')}
      <div class="set"><span class="l">${esc(t('itemKind'))}</span><div class="seg"><button class="${prod?'on':''}" data-act="ifKind" data-v="product">${esc(t('kProduct'))}</button><button class="${prod?'':'on'}" data-act="ifKind" data-v="service">${esc(t('kService'))}</button></div></div>
      ${inp('price',t('itemPriceL')+' ('+(S.meta.currency||'₦')+')','inputmode="decimal" maxlength="12"')}
      ${inp('cat',t('itemCat'),`maxlength="30" list="catlist" placeholder="${esc(t('itemCatPh'))}"`)}<datalist id="catlist">${cats.map(c=>`<option value="${esc(c)}">`).join('')}</datalist>
      ${prod?inp('sku',t('itemSku'),'maxlength="30"'):inp('dur',t('itemDur'),'inputmode="numeric" maxlength="4"')}
      ${prod?`<div class="set"><span class="l">${esc(t('trackStock'))}${lockTag('stock')}</span><div class="seg"><button class="${F.stockOn?'on':''}" data-act="ifStock" data-v="1">${esc(t('yes'))}</button><button class="${F.stockOn?'':'on'}" data-act="ifStock" data-v="0">${esc(t('no'))}</button></div></div>
        ${F.stockOn?`${inp('lowAt',t('lowAt'),'inputmode="numeric" maxlength="6"')}${F.id?'':inp('open',t('openStock'),'inputmode="numeric" maxlength="7"')}`:''}`:''}
    </div>
    ${i&&i.stockOn&&can('stock')?`<div class="card"><h2>${esc(t('movesT'))}</h2><p class="hint" style="margin:0 0 6px">${esc(t('inStock',i.onHand))}</p>${moveRows(i)}</div>`:''}
    <div class="wfoot">${F.id?`<button class="btn ghost" data-act="itemActive">${esc(F.active?t('hideItem'):t('showItem'))}</button>`:''}<button class="btn grow" data-act="itemSave">${svg('check')}${esc(t('save'))}</button></div>`,
    {back:'wgo', backLabel:catLabel()}).replace('data-act="wgo"','data-act="wgo" data-v="catalogue"');
}
function moveRows(i){
  return `<div class="moves">${i.moves.slice(0,12).map(m=>`<div class="mv"><span>${esc(fmtDate(m.day))}</span><span>${esc(m.why==='sale'?t('whySale')+(m.ref?' · '+m.ref:''):m.why==='adjust'?t('whyAdjust'):t('whyAdd'))}</span><b class="${m.qty<0?'neg':'pos'}">${m.qty>0?'+':''}${m.qty}</b></div>`).join('')}</div>`;
}
async function itemSave(){
  const F=S.IF; if(!F || S.busy) return; if(!gate('catalogue')) return;
  const name=F.name.trim(), price=kn(F.price);
  if(!name){ toast(t('needName')); return; } if(price<=0){ toast(t('needPrice')); return; }
  S.busy=true;
  try{
    const old=F.id&&L.items[F.id]; const at=Date.now(), day=today();
    const rec={...(old?S.recs.get(F.id):{}), id:F.id||uid('itm'), t:'item', kind:F.kind, name, price, cat:F.cat.trim(), sku:F.kind==='product'?F.sku.trim():'', dur:F.kind==='service'?(parseInt(F.dur,10)||''):'',
      stockOn:F.kind==='product' && F.stockOn && can('stock'), lowAt:Math.max(0,parseInt(F.lowAt,10)||0), active:F.active, at:old?old.at:at, upd:at};
    const recs=[rec]; const open=parseInt(F.open,10)||0;
    if(!old && rec.stockOn && open>0) recs.push({id:uid('stk'),t:'stk',itemId:rec.id,qty:open,why:'add',day,at:at+1});
    await commit(recs); S.IF=null; toast(t('itemSaved')); go({v:'catalogue'});
  }catch(e){ console.error(e); toast(t('errSave')); } finally{ S.busy=false; }
}
/* The catalogue inside a sale or quotation: big tap targets, each tap adds one */
function catPicker(act, rows){
  if(!can('catalogue')) return '';
  const xs=activeItems(); if(!xs.length) return '';
  const inCart=id=>(rows||[]).filter(r=>r.itemId===id).reduce((s,r)=>s+(parseInt(r.qty,10)||0),0);
  return `<p class="hint" style="margin:0 0 8px;font-weight:600">${esc(t('fromCatalogue'))}</p><div class="cpick">${xs.map(i=>{ const n=inCart(i.id);
    return `<button class="cp ${n?'on':''}" data-act="${act}" data-id="${i.id}"><b>${esc(i.name)}</b><span class="num">${esc(fmt(i.price))}</span>${n?`<i>${n}</i>`:''}${i.stockOn&&can('stock')&&i.onHand<=0?`<small class="out">${esc(t('outStock'))}</small>`:''}</button>`; }).join('')}</div>`;
}
function addCatRow(rows, id){
  const i=L.items[id]; if(!i) return rows;
  rows=rows||[]; const r=rows.find(x=>x.itemId===id);
  if(r) r.qty=String((parseInt(r.qty,10)||0)+1);
  else { const blank=rows.findIndex(x=>!x.itemId && !String(x.desc||'').trim() && !x.price); const row={itemId:id, desc:i.name, qty:'1', price:String(i.price/100)}; if(blank>=0) rows[blank]=row; else rows.push(row); }
  if(i.stockOn && can('stock')){ const want=rows.filter(x=>x.itemId===id).reduce((s,x)=>s+(parseInt(x.qty,10)||0),0); if(want>i.onHand) toast(t('moreThanStock',Math.max(0,i.onHand))); }
  return rows;
}

/* ---------- Quotations → sale (PRD §4.7, §6.2) ---------- */
function viewQuotes(){
  const qs=Object.values(L.quotes||{}).sort((a,b)=>b.at-a.at); const f=S.qF||'all';
  const list=qs.filter(q=>f==='all'||q.status===f);
  const row=q=>{ const p=L.P[q.personId]; return `<button class="crow" data-act="quoteOpen" data-id="${q.id}">
    <span class="cic q-${q.status}">${svg('doc')}</span><span class="cn"><b>${esc(p?personLabel(p):'—')}</b><small>${esc(q.ref)} · ${esc(fmtDate(q.day))}${q.valid?' · '+esc(t('validUntil',fmtDate(q.valid))):''}</small></span>
    <span class="qst ${q.status}">${esc(t('qs_'+q.status))}</span><span class="num">${esc(fmt(q.total))}</span></button>`; };
  const body = qs.length ? `<div class="wtools"><div class="seg">${['all','open','converted','declined','expired'].map(k=>`<button class="${f===k?'on':''}" data-act="qF" data-v="${k}">${esc(k==='all'?t('allL'):t('qs_'+k))}</button>`).join('')}</div></div>
    <div>${list.map(row).join('')||`<p class="hint" style="padding:0 16px">${esc(t('noMatch'))}</p>`}</div>`
    : `<div class="empty"><div class="eic">${svg('doc')}</div><h2>${esc(t('noQuotes'))}</h2><p>${esc(t('noQuotesSub'))}</p></div>`;
  return proPage(t('quotes'), `${body}<div class="wfoot"><button class="btn block" data-act="quoteNew">${svg('doc')}${esc(t('newQuote'))}${lockTag('quotes')}</button></div>`, {back:'wback', backLabel:t('workspace')});
}
function quoteForm(){
  S.QF={personId:null, q:'', np:{name:'',phone:''}, items:[{itemId:null,desc:'',qty:'1',price:''}], valid:addDays(today(),14), note:''};
  S.view={v:'quoteNew'}; pushNav(); render(); window.scrollTo(0,0);
}
const qfTotal = () => (S.QF?.items||[]).reduce((s,r)=>s+Math.max(0,parseInt(r.qty,10)||0)*kn(r.price),0);
function qCustList(){
  const F=S.QF; const q=F.q.trim(); if(!q) return '';
  const xs=L.all.filter(p=>!p.walkin && matches(p,q)).slice(0,6);
  return xs.map(p=>`<button class="chip" data-act="qPickP" data-id="${p.id}">${esc(personLabel(p))}</button>`).join('');
}
function viewQuoteNew(){
  const F=S.QF; if(!F) return viewQuotes(); const p=F.personId&&L.P[F.personId];
  const cust = p ? `<div class="pc" style="min-height:64px">${avatar(p)}<span class="nm"><b>${esc(personLabel(p))}</b><small>${esc(personSub(p))}</small></span><button class="mini" data-act="qPickP" data-id="">${esc(t('qChange'))}</button></div>`
    : `<input class="inp" type="search" placeholder="${esc(t('qPick'))}" value="${esc(F.q)}" data-qf="q"><div class="chips" id="qcust" style="margin-top:8px">${qCustList()}</div>
       <div class="set"><label for="qn">${esc(t('qNewName'))}</label><input id="qn" class="inp" maxlength="50" value="${esc(F.np.name)}" data-qf="np.name"></div>
       <div class="set"><label for="qp">${esc(t('qNewPhone'))}</label><input id="qp" class="inp" type="tel" inputmode="tel" maxlength="20" value="${esc(F.np.phone)}" data-qf="np.phone"></div>`;
  return proPage(t('newQuote'), `
    <div class="card wform"><h2>${esc(t('qCustomer'))}</h2>${cust}</div>
    <div class="card wform"><h2>${esc(t('qItems'))}</h2>${catPicker('qAddItem',F.items)}
      <div class="items">${F.items.map((r,i)=>`<div class="itrow">
        <input class="inp idesc" maxlength="60" placeholder="${esc(t('itemDesc'))}" value="${esc(r.desc)}" data-qi="${i}.desc">
        <input class="inp iqty" type="number" inputmode="numeric" min="1" value="${esc(r.qty)}" data-qi="${i}.qty">
        <input class="inp iprice" inputmode="decimal" placeholder="${esc(t('itemPrice'))}" value="${esc(r.price)}" data-qi="${i}.price">
        <button class="ibx" data-act="qDelItem" data-i="${i}" aria-label="${esc(t('removeL'))}">${svg('x')}</button></div>`).join('')}</div>
      <button class="photo-btn" data-act="qAddRow">${svg('goods')}${esc(t('addRow'))}</button>
      <div class="itot"><span>${esc(t('total'))}</span><b class="num" id="qtot">${esc(fmt(qfTotal()))}</b></div></div>
    <div class="card wform">
      <div class="set"><label for="qv">${esc(t('qValid'))}</label><input id="qv" class="inp" type="date" min="${today()}" value="${esc(F.valid)}" data-qf="valid"></div>
      <div class="set col"><label for="qnote">${esc(t('qNote'))}</label><input id="qnote" class="inp" maxlength="120" placeholder="${esc(t('qNotePh'))}" value="${esc(F.note)}" data-qf="note"></div></div>
    <div class="wfoot"><button class="btn grow" data-act="quoteSave">${svg('check')}${esc(t('qSave'))}</button></div>`,
    {back:'wgo', backLabel:t('quotes')}).replace('data-act="wgo"','data-act="wgo" data-v="quotes"');
}
async function quoteSave(){
  const F=S.QF; if(!F || S.busy) return; if(!gate('quotes')) return;
  const items=F.items.filter(r=>String(r.desc).trim() && kn(r.price)>0).map(r=>({...(r.itemId?{itemId:r.itemId}:{}), desc:String(r.desc).trim(), qty:Math.max(1,parseInt(r.qty,10)||1), price:kn(r.price)}));
  if(!items.length){ toast(t('needItem')); return; }
  if(!F.personId && !F.np.name.trim() && !digits(F.np.phone)){ toast(t('qNeedCust')); return; }
  S.busy=true;
  try{
    const at=Date.now(), day=today(), recs=[]; let pid=F.personId;
    if(!pid){ pid=uid('per'); recs.push({id:pid,t:'person',name:F.np.name.trim(),biz:'',desc:'',photoId:null,at,day}); if(digits(F.np.phone)) recs.push({id:uid('ph'),t:'phone',personId:pid,number:F.np.phone.trim(),at,day}); }
    const q={id:uid('qt'),t:'quote',ref:nextQuoteRef(),personId:pid,items,total:items.reduce((s,x)=>s+x.qty*x.price,0),valid:F.valid||null,note:F.note.trim(),day,at:at+1};
    recs.push(q); await commit(recs); S.QF=null; S.view={v:'quote', id:q.id}; render(); window.scrollTo(0,0);
  }catch(e){ console.error(e); toast(t('errSave')); } finally{ S.busy=false; }
}
function viewQuote(){
  const q=L.quotes&&L.quotes[S.view.id]; if(!q) return viewQuotes(); const p=L.P[q.personId]; const d=q.debtId&&L.debts[q.debtId];
  return proPage(q.ref, `<div class="card qcard">
      <div class="qhd">${p?avatar(p):''}<div><b>${esc(p?personLabel(p):'—')}</b><small>${esc(fmtDate(q.day,true))}${q.valid?' · '+esc(t('validUntil',fmtDate(q.valid,true))):''}</small></div><span class="qst ${q.status}">${esc(t('qs_'+q.status))}</span></div>
      <table class="ptable slim"><tbody>${q.items.map(x=>`<tr><td>${esc(x.qty>1?x.qty+' × '+x.desc:x.desc)}</td><td class="num">${esc(fmt(x.qty*x.price))}</td></tr>`).join('')}
        <tr class="tot"><td>${esc(t('total'))}</td><td class="num">${esc(fmt(q.total))}</td></tr></tbody></table>
      ${q.note?`<p class="hint">${esc(q.note)}</p>`:''}
      ${d?`<button class="mini" style="margin-top:12px" data-act="person" data-id="${d.personId}">${svg('goods')}${esc(t('qSaleRef',d.ref))} · ${esc(t('stillOwing'))} ${esc(fmt(d.bal))}</button>`:''}</div>
    <div class="wfoot col">
      <button class="btn wa block" data-act="shareDoc" data-id="${q.id}">${svg('chat')}${esc(t('qShare'))}</button>
      ${['open','expired','accepted'].includes(q.status)?`<button class="btn owe block" data-act="quoteConvert" data-id="${q.id}">${svg('check')}${esc(t('qAccept'))}</button>
        <button class="btn ghost block" data-act="quoteState" data-id="${q.id}" data-s="declined">${esc(t('qDecline'))}</button>`:''}
      ${q.status==='declined'?`<button class="btn ghost block" data-act="quoteState" data-id="${q.id}" data-s="open">${esc(t('qReopen'))}</button>`:''}</div>`,
    {back:'wgo', backLabel:t('quotes')}).replace('data-act="wgo"','data-act="wgo" data-v="quotes"');
}
/* Agreed quotation → the normal New sale flow at "How much did they pay now?", so deposits,
   part payments, pay-by dates, receipts and FIN-9 all work exactly as for any sale. */
function quoteConvert(id){
  const q=L.quotes[id]; if(!q || !gate('quotes')) return;
  startFlow('credit', q.personId);
  const F=S.F; F.quoteId=q.id; F.ret={v:'quote', id:q.id};
  F.items=q.items.map(x=>({...(x.itemId?{itemId:x.itemId}:{}), desc:x.desc, qty:String(x.qty), price:String(x.price/100)}));
  F.hist=[]; F.step='what'; A.whatNext();
}

/* ---------- Sales history (PRD §4.3, §4.14) ---------- */
function periodFrom(p){ const td=today(); return p==='today'?td : p==='week'?startOfWeek(td) : p==='month'?td.slice(0,8)+'01' : p==='year'?td.slice(0,5)+'01-01' : '0000'; }
function salesRows(){
  const from=periodFrom(S.salesP||'month'), q=(S.salesQ||'').toLowerCase(), st=S.salesS||'all';
  return Object.values(L.debts).filter(d=>d.day>=from).map(d=>{ const p=L.P[d.personId];
    const status=d.rev?'cancelled':d.bal<=0?'paid':d.paidAmt>0?'part':'owing';
    return {d, p, status, cust:p?personLabel(p):'—', items:d.items&&d.items.length?d.items.map(x=>x.qty>1?`${x.qty} × ${x.desc}`:x.desc).join(', '):(d.desc||'')}; })
    .filter(r=>(st==='all'||r.status===st) && (!q || (r.cust+' '+r.items+' '+r.d.ref).toLowerCase().includes(q)))
    .sort((a,b)=>b.d.at-a.d.at);
}
function viewSales(){
  const rows=salesRows(); const live=rows.filter(r=>r.status!=='cancelled');
  const sum=live.reduce((s,r)=>s+r.d.amount,0), paid=live.reduce((s,r)=>s+r.d.paidAmt,0), owe=live.reduce((s,r)=>s+r.d.bal,0);
  const top={}; for(const r of live){ const its=r.d.items&&r.d.items.length?r.d.items:[{desc:r.d.desc||'—',qty:1,price:r.d.price?r.d.price.gross:r.d.amount}];
    for(const x of its){ const k=x.itemId||x.desc; const o=top[k]=top[k]||{name:x.itemId&&L.items[x.itemId]?L.items[x.itemId].name:x.desc, qty:0, val:0}; o.qty+=x.qty; o.val+=x.qty*x.price; } }
  const tops=Object.values(top).sort((a,b)=>b.val-a.val).slice(0,5);
  const P=S.salesP||'month', st=S.salesS||'all';
  const stLbl={paid:t('stPaid'),part:t('stPart'),owing:t('stOwing'),cancelled:t('stCancelled')};
  return proPage(t('salesT'), `<p class="gsub">${esc(t('salesSub'))}</p>
    <div class="wtools"><div class="seg">${['today','week','month','year','all'].map(k=>`<button class="${P===k?'on':''}" data-act="salesP" data-v="${k}">${esc({today:t('today_p'),week:t('thisWeek'),month:t('thisMonth'),year:t('thisYear'),all:t('allTime')}[k])}</button>`).join('')}</div>
      <label class="gsearch wsearch">${svg('search')}<input type="search" placeholder="${esc(t('searchL'))}" value="${esc(S.salesQ||'')}" data-in="salesQ"></label>
      <div class="seg">${['all','owing','part','paid','cancelled'].map(k=>`<button class="${st===k?'on':''}" data-act="salesS" data-v="${k}">${esc(k==='all'?t('allL'):stLbl[k])}</button>`).join('')}</div></div>
    <div class="statgrid"><div class="stat"><small>${esc(t('salesTot'))} · ${live.length}</small><b class="num">${esc(fmt(sum))}</b></div>
      <div class="stat in"><small>${esc(t('paidOnThese'))}</small><b class="num">${esc(fmt(paid))}</b></div>
      <div class="stat owe"><small>${esc(t('toRecover'))}</small><b class="num">${esc(fmt(owe))}</b></div></div>
    ${rows.length?`<div class="tblwrap"><table class="ptable"><thead><tr><th>${esc(t('colDate'))}</th><th>${esc(t('colRef'))}</th><th>${esc(t('colCust'))}</th><th>${esc(t('colItems'))}</th><th class="r">${esc(t('colTotal'))}</th><th class="r">${esc(t('colPaid'))}</th><th class="r">${esc(t('colBal'))}</th><th>${esc(t('colStatus'))}</th></tr></thead><tbody>
      ${rows.slice(0,300).map(r=>`<tr class="${r.status}" data-act="${r.p&&!r.p.walkin?'person':'noop'}" data-id="${r.p?r.p.id:''}"><td data-l="${esc(t('colDate'))}">${esc(fmtDate(r.d.day))}</td><td data-l="${esc(t('colRef'))}">${esc(r.d.ref||'')}</td><td data-l="${esc(t('colCust'))}" class="cust">${esc(r.cust)}</td><td data-l="${esc(t('colItems'))}" class="its">${esc(r.items)}</td>
        <td data-l="${esc(t('colTotal'))}" class="r num">${esc(fmt(r.d.amount))}</td><td data-l="${esc(t('colPaid'))}" class="r num in">${esc(fmt(r.d.paidAmt))}</td><td data-l="${esc(t('colBal'))}" class="r num owe">${esc(fmt(r.d.rev?0:r.d.bal))}</td><td data-l="${esc(t('colStatus'))}"><span class="sst ${r.status}">${esc(stLbl[r.status])}</span></td></tr>`).join('')}</tbody></table></div>`
      :`<div class="empty"><div class="eic">${svg('chart')}</div><h2>${esc(t('noSales'))}</h2></div>`}
    ${tops.length?`<div class="card"><h2>${esc(t('topSellers'))}</h2><table class="ptable slim"><thead><tr><th></th><th class="r">${esc(t('qtyL'))}</th><th class="r">${esc(t('valueL'))}</th></tr></thead><tbody>${tops.map(x=>`<tr><td>${esc(x.name)}</td><td class="r">${x.qty}</td><td class="r num">${esc(fmt(x.val))}</td></tr>`).join('')}</tbody></table></div>`:''}
    <div class="wfoot"><button class="btn ghost block" data-act="salesCsv">${svg('download')}${esc(t('exportCsv'))}${lockTag('export')}</button></div>`,
    {back:'wback', backLabel:t('workspace')});
}
function salesCsv(){
  if(!gate('export')) return;
  const q=v=>`"${String(v??'').replace(/"/g,'""')}"`; const n=k=>(k/100).toFixed(2);
  const lines=[['Date','Ref','Customer','Items','Total','Paid','Balance','Status','Quotation'].join(',')];
  for(const r of salesRows()) lines.push([r.d.day, r.d.ref, r.cust, r.items, n(r.d.amount), n(r.d.paidAmt), n(r.d.rev?0:r.d.bal), r.status, r.d.quoteId&&L.quotes[r.d.quoteId]?L.quotes[r.d.quoteId].ref:''].map(q).join(','));
  const blob=new Blob(['﻿'+lines.join('\r\n')],{type:'text/csv'}); const u=URL.createObjectURL(blob);
  const a=document.createElement('a'); a.href=u; a.download=`paychase-sales-${S.salesP||'month'}-${today()}.csv`; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(u),4000);
}

/* ---------- Stock (Business; PRD §4.6) — on hand = added − sold, never typed over ---------- */
function viewStock(){
  const xs=Object.values(L.items||{}).filter(i=>i.stockOn && i.active!==false).sort((a,b)=>(b.low-a.low)||a.name.localeCompare(b.name));
  const body = xs.length ? `<div>${xs.map(i=>`<div class="crow stk ${i.onHand<=0?'out':i.low?'low':''}">
      <span class="cic product">${svg('goods')}</span><span class="cn"><b>${esc(i.name)}</b><small>${esc(t('soldN',i.sold))} · ${esc(t('lowAtN',i.lowAt||0))}</small></span>
      <span class="onh num">${i.onHand}</span><button class="mini" data-act="stockOpen" data-id="${i.id}">${esc(t('addStock'))}</button></div>`).join('')}</div>`
    : `<div class="empty"><div class="eic">${svg('ledger')}</div><h2>${esc(t('noStockItems'))}</h2><p>${esc(t('noStockItemsSub'))}</p><button class="linkbtn" data-act="wgo" data-v="catalogue">${esc(catLabel())}</button></div>`;
  return proPage(t('stockT'), `<p class="gsub">${esc(t('stockSub'))}</p>${body}`, {back:'wback', backLabel:t('workspace')});
}
async function stockSave(){
  const m=S.modal; if(!m || S.busy) return; if(!gate('stock')) return; const i=L.items[m.id]; const v=parseInt(m.v,10);
  if(!i || isNaN(v)) return; const qty = m.mode==='count' ? v-i.onHand : v; if(!qty){ S.modal=null; render(); return; }
  S.busy=true;
  try{ await commit([{id:uid('stk'),t:'stk',itemId:i.id,qty,why:m.mode==='count'?'adjust':'add',day:today(),at:Date.now()}]); S.modal=null; toast(t('stockAdded',L.items[i.id].onHand)); render(); }
  catch(e){ console.error(e); toast(t('errSave')); } finally{ S.busy=false; }
}

/* ---------- Sheets for this part ---------- */
function proModal(m){
  switch(m.kind){
    case 'upsell': { const soon=SOON.has(m.f); const p=FEAT[m.f]||'pro';
      return `<div class="vres"><span class="tic rem">${svg(soon?'clock':'lock')}</span><h2>${esc(soon?t('soonT'):t('upsellT',planName(p)))}</h2><p>${esc(soon?t('soonB'):t('upsellB'))}</p></div>
        <div class="stack">${soon?'':`<button class="btn block" data-act="go" data-v="plans">${esc(t('seePlans'))}</button>`}<button class="btn ghost block" data-act="closeModal">${esc(t('notNow'))}</button></div>`; }
    case 'photoSrc': return `<h2>${esc(t('photoFromQ'))}</h2>
      <div class="phsrc"><button class="phbtn" data-act="photoCam"><span class="phic">${svg('camera')}</span><span>${esc(t('takePhoto'))}</span></button>
      <button class="phbtn" data-act="photoGal"><span class="phic gal">${svg('upload')}</span><span>${esc(t('fromGallery'))}</span></button></div>
      <button class="linkbtn" data-act="closeModal">${esc(t('cancel'))}</button>`;
    case 'subSoon': return `<div class="vres"><span class="tic in">${svg('bank')}</span><h2>${esc(t('subSoonT'))}</h2><p>${esc(t('subSoonB'))}</p></div><div class="stack"><button class="btn block" data-act="closeModal">${esc(t('done'))}</button></div>`;
    case 'bizType': return `<h2>${esc(t('bizTypeQ'))}</h2><p>${esc(t('bizTypeSub'))}</p><div class="tiles" style="margin:0">${BIZ_TYPES.map(([k,ic])=>`<button class="tile ${bizType()===k&&S.meta.bizType?'on':''}" data-act="setBizType" data-v="${k}"><span class="tic rem">${svg(ic)}</span><span>${esc(t('bt_'+k))}<small>${esc(t('bt_'+k+'Sub'))}</small></span></button>`).join('')}</div>
      <button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button>`;
    case 'stock': { const i=L.items[m.id];
      return `<h2>${esc(m.mode==='count'?t('countNow'):t('addStockQ',i.name))}</h2><p>${esc(t('inStock',i.onHand))}</p>
        <div class="seg" style="margin:0 0 12px"><button class="${m.mode==='add'?'on':''}" data-act="stockMode" data-v="add">${esc(t('addStock'))}</button><button class="${m.mode==='count'?'on':''}" data-act="stockMode" data-v="count">${esc(t('adjustStock'))}</button></div>
        <input class="field" type="number" inputmode="numeric" min="0" value="${esc(m.v)}" data-sm="v" data-autofocus>
        <div class="stack"><button class="btn block" data-act="stockSave">${svg('check')}${esc(t('save'))}</button><button class="linkbtn" data-act="closeModal">${esc(t('close'))}</button></div>`; }
  }
  return cloudModal(m);
}

/* ---------- Desktop and tablet: a sidebar replaces the tab bar and the drawer ---------- */
const WIDE = new Set(['catalogue','item','quotes','quoteNew','quote','sales','stock','plans','hub','account','team','staff','studio']);
function viewSide(){
  if(!S.meta.onboarded || S.locked) return '';
  const v=S.view.v, n=notes().items.length;
  const it=(act,data,icon,label,on,extra='')=>`<button class="sitem ${on?'on':''}" data-act="${act}" ${data}>${svg(icon)}<span>${esc(label)}</span>${extra}</button>`;
  const badge=x=>x?`<i class="sbadge">${x>99?'99+':x}</i>`:'';
  const w=(view,f,icon,label,b)=>it('wgo',`data-v="${view}" data-f="${f}"`,icon,label,v===view||(view==='catalogue'&&v==='item')||(view==='quotes'&&(v==='quote'||v==='quoteNew')),lockTag(f)+badge(b));
  return `<aside class="side" aria-label="${esc(t('menu'))}">
    <div class="sbrand">${S.meta.shopPhoto?`<span class="av"><img src="${S.meta.shopPhoto}" alt=""></span>`:`<span class="av shopico">${svg('shop')}</span>`}<b>${esc(S.meta.shopName||'Paychase')}</b></div>
    <nav>
      ${it('tab','data-v="home"','home',t('home'),v==='home'||v==='person')}
      ${it('tab','data-v="owing"','ledger',t('toRecover'),v==='owing',badge(L.owing.length))}
      ${it('tab','data-v="inbox"','bell',t('notes'),v==='inbox',badge(n))}
      ${allowed('money')?it('tab','data-v="money"','chart',t('myMoney'),v==='money'):''}
      <h4>${esc(t('sideRecord'))}</h4>
      ${allowed('sale')?it('startCredit','','goods',t('newSale'),S.F&&S.F.kind==='credit')+it('startPay','','cashIn',t('payment'),S.F&&S.F.kind==='pay'):''}
      ${allowed('out')?it('startOut','','wallOut',t('moneyOut'),S.F&&S.F.kind==='out'):''}
      ${it('openRemind','','remind',t('remind'),v==='remind'||v==='compose',badge(L.due.length))}
      ${it('go','data-v="customers"','contacts',t('customersT'),v==='customers'||v==='cust'||v==='bcast')}
      <h4>${esc(t('workspace'))}</h4>
      ${w('catalogue','catalogue','goods',catLabel())}
      ${w('quotes','quotes','doc',t('quotes'))}
      ${allowed('sales')?w('sales','sales','chart',t('salesT')):''}
      ${linked()&&isBoss()?w('team','staff','people',t('teamT'))+w('staff','commission','chart',t('staffT')):''}
      ${sellsGoods()&&allowed('stock')?w('stock','stock','ledger',t('stockT'),can('stock')?Object.values(L.items||{}).filter(i=>i.low).length:0):''}
      <h4>${esc(t('sideSettings'))}</h4>
      ${allowed('plans')?it('go','data-v="plans"','seal',t('plansT'),v==='plans',`<i class="ptag cur">${esc(planName(plan()))}</i>`):''}
      ${it('tab','data-v="shop"','gear',t('myShop'),v==='shop')}
      ${it('go','data-v="guide"','map',t('guide'),v==='guide')}
    </nav></aside>`;
}

/* ---------- Desktop home: the phone home on the left, a today panel on the right ---------- */
function homePanel(){
  const td=today(); let sales=0, inn=0, out=0;
  for(const d of Object.values(L.debts)) if(!d.rev && d.day===td) sales+=d.amount;
  for(const y of Object.values(L.pays)) if(!y.rev && y.state==='Confirmed' && (y.stateAt?dayOf(y.stateAt):y.day)===td) inn+=y.amount;
  for(const e of Object.values(L.exps||{})) if(!e.rev && e.day===td) out+=e.amount;
  const latest=Object.values(L.debts).filter(d=>!d.rev).sort((a,b)=>b.at-a.at).slice(0,6);
  const low=can('stock')?Object.values(L.items||{}).filter(i=>i.low):[]; const oq=Object.values(L.quotes||{}).filter(q=>q.status==='open').length;
  const qa=(act,icon,label,cls)=>`<button class="qa ${cls}" data-act="${act}">${svg(icon)}<span>${esc(label)}</span></button>`;
  return `<aside class="hpanel">
    <h2 class="hp-h">${esc(t('todayL'))} · ${esc(fmtDate(td,true))}</h2>
    <div class="statgrid hp"><div class="stat"><small>${esc(t('salesToday'))}</small><b class="num">${esc(fmt(sales))}</b></div>
      <div class="stat in"><small>${esc(t('collectedToday'))}</small><b class="num">${esc(fmt(inn))}</b></div>
      <div class="stat out"><small>${esc(t('spentToday'))}</small><b class="num">${esc(fmt(out))}</b></div></div>
    <div class="qas">${qa('startCredit','goods',t('newSale'),'owe')}${qa('startPay','cashIn',t('payment'),'in')}${qa('startOut','wallOut',t('moneyOut'),'outq')}${qa('openRemind','remind',t('remind'),'rem')}</div>
    ${low.length||oq?`<div class="card hpc">${low.length?`<button class="hpl" data-act="wgo" data-v="stock" data-f="stock">${svg('warn')}<span>${esc(t('noteLow',low.length))}: ${esc(low.slice(0,3).map(i=>i.name).join(', '))}</span>${svg('chev')}</button>`:''}
      ${oq?`<button class="hpl" data-act="wgo" data-v="quotes" data-f="quotes">${svg('doc')}<span>${esc(t('openQuotes',oq))}</span>${svg('chev')}</button>`:''}</div>`:''}
    ${latest.length?`<div class="card hpc"><h2>${esc(t('latestSales'))}</h2><table class="ptable slim"><tbody>${latest.map(d=>{ const p=L.P[d.personId]; return `<tr data-act="${p&&!p.walkin?'person':'noop'}" data-id="${p?p.id:''}"><td>${esc(p?personLabel(p):'')}<small class="hps">${esc(fmtDate(d.day))} · ${esc(d.ref||'')}</small></td><td class="num">${esc(fmt(d.amount))}${d.bal>0?`<small class="hps owe">${esc(fmt(d.bal))}</small>`:''}</td></tr>`; }).join('')}</tbody></table>
      ${can('sales')?`<button class="linkbtn" data-act="wgo" data-v="sales" data-f="sales">${esc(t('salesT'))} ›</button>`:''}</div>`:''}
  </aside>`;
}

/* ---------- Actions ---------- */
Object.assign(A, {
  wgo:(d)=>{ if(d.f && !can(d.f) && !['catalogue','quotes','sales','stock'].includes(d.v)) return gate(d.f); S.F=null; S.IF=null; S.modal=null; go({v:d.v}); },
  wback:()=>{ go({v: (window.matchMedia('(min-width:768px)').matches || !proOn()) ? 'home' : 'hub'}); },
  startTrial:async(d)=>{ if(trialUsed()) return; const p=d.p; const until=addDays(today(),TRIAL_DAYS-1);
    if(linked()){ try{ await rpc('start_trial',{p_business:acct().bid, p_plan:p}); await refreshMembership(); }catch(e){ toast(e.message); return; } }
    await saveMeta({trial:{plan:p, start:today(), until}, trialUsed:true}); toast(t('trialStarted',planName(p),TRIAL_DAYS));
    if(!S.meta.bizType){ S.modal={kind:'bizType', next:'hub'}; } render(); },
  endTrial:async()=>{ await saveMeta({trial:null}); toast(t('trialEnded')); render(); },
  subscribe:async(d)=>{ if(!linked() || myRole()!=='owner'){ S.modal={kind:'subSoon'}; render(); return; }
    try{ toast(t('subOpen')); const r=await api('/functions/v1/subscribe',{method:'POST', body:{business_id:acct().bid, plan:d.p}}); window.open(r.url,'_blank','noopener'); }
    catch(e){ S.modal={kind:'msg', title:t('planNotReady'), body:String(e.message||'')}; render(); } },
  bizTypeOpen:()=>{ S.modal={kind:'bizType'}; render(); },
  setBizType:async(d)=>{ const next=S.modal&&S.modal.next; await saveMeta({bizType:d.v}); S.modal=null; if(next) go({v:next}); else render(); },
  catF:(d)=>{ S.catF=d.v; render(); },
  itemNew:()=>{ if(!allowed('catEdit')) return; if(gate('catalogue')) itemForm(null); },
  itemOpen:(d)=>itemForm(d.id),
  ifKind:(d)=>{ S.IF.kind=d.v; render(); },
  ifStock:(d)=>{ if(d.v==='1' && !gate('stock')) return; S.IF.stockOn=d.v==='1'; render(); },
  itemActive:()=>{ S.IF.active=!S.IF.active; itemSave(); },
  itemSave:()=>itemSave(),
  flowAddItem:(d)=>{ const F=S.F; F.items=addCatRow(F.items&&F.items.length?F.items:[], d.id); render(); },
  qF:(d)=>{ S.qF=d.v; render(); },
  quoteNew:()=>{ if(gate('quotes')) quoteForm(); },
  quoteOpen:(d)=>{ go({v:'quote', id:d.id}); },
  qPickP:(d)=>{ S.QF.personId=d.id||null; S.QF.q=''; render(); },
  qAddItem:(d)=>{ S.QF.items=addCatRow(S.QF.items, d.id); render(); },
  qAddRow:()=>{ S.QF.items.push({itemId:null,desc:'',qty:'1',price:''}); render(); },
  qDelItem:(d)=>{ S.QF.items.splice(+d.i,1); if(!S.QF.items.length) S.QF.items.push({itemId:null,desc:'',qty:'1',price:''}); render(); },
  quoteSave:()=>quoteSave(),
  quoteConvert:(d)=>quoteConvert(d.id),
  quoteState:async(d)=>{ await commit([{id:uid('qs'),t:'qstate',quoteId:d.id,state:d.s,day:today(),at:Date.now()}]); render(); },
  salesP:(d)=>{ S.salesP=d.v; render(); }, salesS:(d)=>{ S.salesS=d.v; render(); },
  salesCsv:()=>salesCsv(),
  stockOpen:(d)=>{ if(gate('stock')){ S.modal={kind:'stock', id:d.id, mode:'add', v:''}; render(); } },
  stockMode:(d)=>{ S.modal.mode=d.v; S.modal.v=d.v==='count'?String(L.items[S.modal.id].onHand):''; render(); },
  stockSave:()=>stockSave(),
});
/* Form inputs for this part (kept out of the core input handler) */
document.addEventListener('input', e=>{
  const el=e.target, ds=el.dataset;
  if(ds.if && S.IF) S.IF[ds.if]=el.value;
  else if(ds.qf && S.QF){ if(ds.qf.startsWith('np.')) S.QF.np[ds.qf.slice(3)]=el.value; else S.QF[ds.qf]=el.value; if(ds.qf==='q'){ const c=$('#qcust'); if(c) c.innerHTML=qCustList(); } }
  else if(ds.qi && S.QF){ const [i,f]=ds.qi.split('.'); if(S.QF.items[i]){ S.QF.items[i][f]=el.value; const o=$('#qtot'); if(o) o.textContent=fmt(qfTotal()); } }
  else if(ds.sm && S.modal) S.modal[ds.sm]=el.value;
  else if(ds.in==='catQ'){ S.catQ=el.value; clearTimeout(S._ct); S._ct=setTimeout(()=>{ const pos=el.selectionStart; render(); const n=document.querySelector('[data-in="catQ"]'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} } },250); }
  else if(ds.in==='salesQ'){ S.salesQ=el.value; clearTimeout(S._st); S._st=setTimeout(()=>{ const pos=el.selectionStart; render(); const n=document.querySelector('[data-in="salesQ"]'); if(n){ n.focus(); try{ n.setSelectionRange(pos,pos); }catch(x){} } },250); }
});

if(!I.seal) I.seal='<circle cx="12" cy="10" r="6"/><path d="m9 15-1.5 6L12 19l4.5 2L15 15"/>';
if(!I.map) I.map='<path d="m3 6 6-3 6 3 6-3v15l-6 3-6-3-6 3Z"/><path d="M9 3v15M15 6v15"/>';
