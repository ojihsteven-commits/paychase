/* =====================================================================
   Part 10: Legal — Privacy Policy, Terms of Use, Customer data &
   messaging policy, Subscriptions & refunds, Data deletion & retention.
   Written for the Nigeria Data Protection Act 2023 and the NDPC General
   Application and Implementation Directive (GAID) 2025. English only:
   legal text is not machine-translated (each screen says so).
   ===================================================================== */
const LEGAL = {
  v:'1.0', eff:'16 December 2026',
  entity:'GTSEEN Technology Solutions and Systems', short:'GTSEEN',
  email:'ojihsteven@gmail.com', city:'Abuja, Federal Capital Territory, Nigeria',
  site:'gtseenxsys.com/paychase',
};
const L_ = s => s.replace(/\{E\}/g, LEGAL.entity).replace(/\{S\}/g, LEGAL.short).replace(/\{M\}/g, LEGAL.email).replace(/\{C\}/g, LEGAL.city);

const POLICIES = [
 {id:'privacy', icon:'lock', c:'#007AFF', title:'Privacy Policy',
  short:['Your records stay on your phone unless you sign in to a Paychase account.','We never sell your data or your customers’ data, and we never message your customers.','You can see, export, correct or delete your data at any time.'],
  sections:[
   {h:'Who we are', p:['Paychase is made and run by {E} ("{S}", "we", "us"), {C}. {S} is the data controller for the personal data of people who use Paychase (the "owner"). For the details owners keep about their own customers, the owner is the data controller and {S} only processes those details on the owner’s instructions (see the Customer Data & Messaging Policy).','Contact for any privacy question or request: {M}.']},
   {h:'What we collect', p:['• Records you type in: sales, payments, money out, pay days, reminders, notes, photos you attach, and your business profile (shop name, phone, email, address, bank details, logo, signature and stamp).','• Customer details you add: names, phone or WhatsApp numbers, email, notes and whether they agreed to receive offers.','• Account details, only if you sign in: your email or phone number, your business name, the role of each team member and your plan.','• Payment details, only when you use Paystack links or pay for a plan: the amount, reference and status that Paystack sends us. Card and bank details are handled by Paystack and never reach Paychase.','• Basic technical data needed to run the service: app version, error messages and the time of each sync. We do not use advertising trackers or sell analytics.']},
   {h:'Where your data is kept', p:['Without an account, everything is stored only on your device, in the app’s own storage (IndexedDB). Uninstalling the app or clearing site data deletes it, so make backups.','With an account, your records are also copied to our cloud database (Supabase) so they sync between devices and team members. Those servers are in the United Kingdom (London region). The UK is recognised as having adequate data protection; we also rely on the provider’s contractual safeguards, as allowed by sections 41–43 of the Nigeria Data Protection Act 2023 (NDPA).','Voice clips that read the app aloud are stored publicly because they contain no personal data.']},
   {h:'Why we use it (lawful basis)', p:['• To provide the app you asked for (contract): keeping your records, working out balances, receipts, reminders and sync.','• To take payments and run subscriptions (contract and legal obligation).','• To keep the service safe and fix problems (legitimate interest).','• To tell you about important changes to the app or these policies (legitimate interest). Marketing from us to you only with your consent, and you can stop it at any time.']},
   {h:'Who we share it with', p:['We share only what each service needs to work:','• Supabase (database, sign-in and storage) — only when you have an account.','• Paystack (payments) — when you send a payment link or buy a plan.','• Email or SMS providers used to send your sign-in code.','• WhatsApp or your phone’s SMS app — only when you press send on a reminder or broadcast; the message goes from your own account.','We do not sell or rent personal data. We disclose data to authorities only when the law requires it.']},
   {h:'How long we keep it', p:['On your device: until you delete it. In the cloud: while your account is active. After you ask us to delete your account we erase it within 30 days, except records we must keep by law (such as payment and tax records for up to 6 years). Backups are overwritten within 90 days. Full details are in the Data Deletion & Retention policy.']},
   {h:'Your rights', p:['Under the NDPA you can: know what data we hold about you; get a copy; correct it; ask us to delete it; restrict or object to how we use it; withdraw consent; and move your data to another service (Settings → Backup gives you a full copy you can keep).','Send requests to {M}. We reply within 30 days and may ask you to confirm who you are. If you are not satisfied, you can complain to the Nigeria Data Protection Commission (ndpc.gov.ng).']},
   {h:'Security', p:['Data in the cloud is encrypted in transit (HTTPS) and at rest, and each business can only read its own records (row-level security). You can lock the app with a PIN. If a breach is likely to put your rights at risk we will notify the Nigeria Data Protection Commission within 72 hours, as section 40 of the NDPA requires, and tell you without undue delay where the risk is high.']},
   {h:'Children', p:['Paychase is for business owners and is not meant for anyone under 18. We do not knowingly collect data from children.']},
   {h:'Storage on your device', p:['Paychase does not use advertising cookies. It uses your browser’s storage only to keep your records and settings, to work offline, and to keep you signed in.']},
   {h:'Changes', p:['When we change this policy we update the date above and show a notice in the app before the change applies to you.']},
  ]},
 {id:'terms', icon:'doc', c:'#5856D6', title:'Terms of Use',
  short:['Paychase is a record-keeping tool for small businesses, not a bank, lender or payment service.','You are responsible for the records you keep and the messages you send.','Free features stay free; paid plans renew monthly until you cancel.'],
  sections:[
   {h:'Agreement', p:['These terms are between you and {E}, {C}. By using Paychase you agree to them and to the Privacy Policy. If you use Paychase for a business, you confirm you may accept these terms for it. You must be 18 or older.']},
   {h:'What Paychase is — and is not', p:['Paychase helps you record sales on credit, payments and spending, see who owes you, issue receipts and send reminders. It is not accounting, tax, legal or financial advice; it is not a loan app, a bank or a payment service. Payments made through Paystack links are processed by Paystack under its own terms.','VAT and other tax figures are aids only. Check them with a qualified adviser.']},
   {h:'Your records', p:['You own the records you create. You are responsible for their accuracy and for keeping backups. Paychase never marks money as received unless you confirm it or Paystack confirms a payment made through a Paychase link.']},
   {h:'Your account and team', p:['Keep your sign-in codes and PIN private. You are responsible for what happens under your account, including the actions of team members you invite. You can remove a team member at any time.']},
   {h:'Acceptable use', p:['You must not use Paychase to: harass, threaten or shame anyone; send spam or messages to people who asked you to stop; record false debts; commit fraud; collect data you have no right to; break any law; or try to break, copy or overload the service. See the Customer Data & Messaging Policy.']},
   {h:'Plans and payments', p:['Some features need a Pro or Business plan. Prices are shown in the app before you pay. See the Subscriptions, Payments & Refunds policy.']},
   {h:'Availability', p:['We work hard to keep Paychase running but cannot promise it will always be available or error-free. The app keeps working offline; sync resumes when you are back online. We may change or stop features, and will give notice of important changes.']},
   {h:'Liability', p:['To the extent the law allows, {S} is not liable for indirect or consequential losses, lost profits, or losses caused by records you entered, messages you sent, or third-party services (such as WhatsApp, SMS networks or Paystack). Our total liability for any claim is limited to the amount you paid us in the 12 months before the claim. Nothing in these terms limits liability that cannot be limited by law.']},
   {h:'Ending', p:['You can stop using Paychase at any time and ask us to delete your account. We may suspend accounts that break these terms, after notice where reasonable.']},
   {h:'Intellectual property', p:['Paychase, its name, logo and software belong to {E}. You may not copy or resell the app.']},
   {h:'Law and disputes', p:['These terms are governed by the laws of the Federal Republic of Nigeria. We will first try to settle any dispute by talking ({M}); if that fails, the courts of the Federal Capital Territory, Abuja have jurisdiction.']},
   {h:'Changes', p:['We may update these terms. The date above shows the latest version; important changes are announced in the app.']},
  ]},
 {id:'messaging', icon:'bcast', c:'#34C759', title:'Customer Data & Messaging Policy',
  short:['Your customers’ details belong to your business; you must look after them.','Only send offers to customers who have not said No. Stop at once when someone replies STOP.','Paychase never sends a message by itself. Every message goes from your own WhatsApp or SMS.'],
  sections:[
   {h:'Your role', p:['When you save customers in Paychase you are the data controller for their details. {S} processes them only to provide the app to you and never uses them for its own purposes, never sells them and never contacts your customers.']},
   {h:'Collecting customer details', p:['Only save details your customers gave you for your business. Tell them you keep a record of what they owe and their contact number. Keep the details correct and remove customers who ask you to.']},
   {h:'Reminders about money owed', p:['Reminders must be polite and true. Never threaten, shame, insult or contact a customer’s family, employer or friends about a debt. Do not send reminders at unreasonable hours.']},
   {h:'Broadcasts and offers', p:['Marketing messages (offers, new stock, price updates) need your customer’s permission under the Nigeria Data Protection Act 2023. Ask them, and record the answer on their card (Offers: Yes / No). Customers marked No are always left out of broadcasts.','Every broadcast ends with “Reply STOP if you don’t want these messages.” When someone replies STOP, mark them No straight away.','Follow WhatsApp’s Business and Commerce policies and your network’s SMS rules. Too many unwanted messages can get your WhatsApp number blocked.']},
   {h:'Sharing and exporting', p:['If you export your customer list, keep the file safe and do not share or sell it.']},
   {h:'Breaches', p:['If you lose a phone that holds customer records, change your PIN, sign out of the account from another device if you can, and tell us at {M}.']},
  ]},
 {id:'billing', icon:'bank', c:'#FF9500', title:'Subscriptions, Payments & Refunds',
  short:['The Free plan stays free. Pro and Business are monthly subscriptions paid through Paystack.','A one-time 30-day free trial is available; you are not charged unless you subscribe.','Cancel any time; you keep paid features until the end of the month you paid for.'],
  sections:[
   {h:'Plans and prices', p:['Prices are shown in naira in the app (Settings → Your plan) before you pay and include any applicable taxes shown at checkout. We give at least 30 days’ notice before a price change applies to you.']},
   {h:'Payment', p:['Payments are processed by Paystack. Your card or bank details go directly to Paystack; Paychase never sees or stores them. Subscriptions renew automatically each month until cancelled.']},
   {h:'Cancelling', p:['You can cancel at any time from Settings → Your plan, or by writing to {M}. Paid features stay on until the end of the period you paid for; then your account returns to the Free plan. Records you made are never deleted when a plan ends.']},
   {h:'Refunds', p:['If you were charged in error, charged twice, or could not use a paid feature because of a fault on our side, write to {M} within 14 days and we will refund you. Other monthly payments are not refundable once the month has started, except where the law requires.']},
   {h:'Customer payments through Paystack links', p:['When your customer pays you through a Paychase payment link, the payment is between you and your customer and is processed by Paystack under its terms. Refunds of those payments are your responsibility.']},
  ]},
 {id:'deletion', icon:'download', c:'#30B0C7', title:'Data Deletion & Retention',
  short:['Export a full copy of your data any time from Settings → Backup.','Without an account, deleting the app’s data from your phone removes everything.','With an account, ask us to delete it and we erase it within 30 days.'],
  sections:[
   {h:'Get a copy of your data', p:['Settings → Backup → Save a backup gives you one file with all your records and photos. Customers can also be exported as a spreadsheet (Customers → Export).']},
   {h:'Delete data on this phone', p:['Remove the app, or clear the site data for Paychase in your browser settings. This cannot be undone, so save a backup first.']},
   {h:'Delete your Paychase account', p:['Write to {M} from the email or phone number you sign in with, saying “Delete my Paychase account”. We confirm it is you, then erase your account and the business records stored in the cloud within 30 days. If you are a team member, the business owner keeps the records you made for their business.']},
   {h:'What we keep, and for how long', p:['• Payment and subscription records: up to 6 years, for tax and accounting law.','• Security logs: up to 12 months.','• Backups: overwritten within 90 days.','Everything else is deleted when you delete it or close your account.']},
   {h:'Your customers’ requests', p:['If one of your customers asks you to delete their details, open their card, remove what you do not need to keep, and mark Offers as No. Records of money they still owe you may be kept until the debt is settled.']},
  ]},
];

/* ---------- Views ---------- */
function viewLegal(){
  const id=S.view.doc; const d=POLICIES.find(x=>x.id===id);
  if(!d) return `<section class="page nodock legal ssec">
    ${navBar({back:'goBack', backLabel:t('myShop'), title:t('legalT'), hide:true})}${largeTitle(t('legalT'))}
    <p class="csub">${esc(t('legalIntro'))}</p>
    <div class="sgroup">${POLICIES.map(p=>setRow({act:'legalOpen', data:`data-v="${p.id}"`, icon:p.icon, sf:p.icon==='bcast'?1:0, c:p.c, label:p.title})).join('')}</div>
    <p class="gfoot">${esc(t('legalEnOnly'))}</p>
    <div class="aboutcard" style="margin-top:22px">${logoSvg(44)}<b>Paychase</b><small>${esc(t('madeBy'))}</small><small>Version ${esc(LEGAL.v)} · ${esc(LEGAL.eff)}</small></div>
  </section>`;
  return `<section class="page nodock legal ldoc">
    ${navBar({back:'goBack', backLabel:t('legalT'), title:d.title, hide:true})}${largeTitle(d.title)}
    <p class="leff">Effective ${esc(LEGAL.eff)} · Version ${esc(LEGAL.v)}</p>
    <div class="lshort"><b>In short</b><ul>${d.short.map(s=>`<li>${esc(L_(s))}</li>`).join('')}</ul></div>
    ${d.sections.map((s,i)=>`<h2>${i+1}. ${esc(s.h)}</h2>${lParas(s.p)}`).join('')}
    <p class="lsign">${esc(LEGAL.entity)}<br>${esc(LEGAL.city)}<br>${esc(LEGAL.email)}</p>
  </section>`;
}
function lParas(ps){
  let out='', ul=[];
  const flush=()=>{ if(ul.length){ out+=`<ul>${ul.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`; ul=[]; } };
  for(const raw of ps){ const p=L_(raw); if(p.startsWith('• ')) ul.push(p.slice(2)); else { flush(); out+=`<p>${esc(p)}</p>`; } }
  flush(); return out;
}
/* Agreement line for the first screen and the sign-in screen */
function legalLine(){ return `<p class="lagree">${esc(t('agreePre'))} <button class="linkbtn" data-act="legalOpen" data-v="terms">${esc(t('termsT'))}</button> ${esc(t('and_'))} <button class="linkbtn" data-act="legalOpen" data-v="privacy">${esc(t('privacyT'))}</button>.</p>`; }

Object.assign(A, {
  legalOpen:(d)=>{ buzz(6); S.modal=null; go({v:'legal', doc:d.v||''}); },
  legalAccept:async()=>{ S.modal=null; await saveMeta({legalV:LEGAL.v, legalAt:Date.now()}); render(); },
});
/* Existing users see one notice when the policies are first published or change */
function legalAuto(){
  if(!S.meta.onboarded || S.locked || S.tour || S.modal || S.meta.legalV===LEGAL.v || S.view.v!=='home' || !S.meta.tourDone) return;
  if(navigator.webdriver) return;
  S.modal={kind:'legalNew'}; render();
}
function legalSheet(){ return `<div class="vres"><span class="tic rem">${svg('lock')}</span><h2>${esc(t('legalNewT'))}</h2><p>${esc(t('legalNewB'))}</p></div>
  <div class="stack"><button class="btn block" data-act="legalAccept">${esc(t('legalOk'))}</button><button class="btn ghost block" data-act="legalOpen" data-v="">${esc(t('legalRead'))}</button></div>`; }

const LEGAL_T = {
  en:{legalT:'Privacy & terms', legalIntro:'How Paychase protects your data and your customers’ data, and the rules for using the app.', legalEnOnly:'These policies are in English so that the legal meaning is exact.', madeBy:'Made by GTSEEN Technology Solutions and Systems', agreePre:'By continuing you agree to the', termsT:'Terms of Use', privacyT:'Privacy Policy', and_:'and', legalNewT:'Our privacy policy and terms', legalNewB:'We have published how Paychase protects your data and your customers’ data. Your records stay yours, we never sell data and we never message your customers.', legalOk:'OK, I agree', legalRead:'Read them'},
  pcm:{legalT:'Privacy and rules', legalIntro:'How Paychase dey protect your data and your customers data, and di rules for di app.', legalEnOnly:'Dis rules dey for English so di legal meaning go correct.', madeBy:'GTSEEN Technology Solutions and Systems make am', agreePre:'If you continue, you agree to di', termsT:'Terms of Use', privacyT:'Privacy Policy', and_:'and', legalNewT:'Our privacy policy and rules', legalNewB:'We don put how Paychase dey protect your data. Your records na your own, we no dey sell data and we no dey message your customers.', legalOk:'OK, I agree', legalRead:'Read dem'},
  fr:{legalT:'Confidentialité et conditions', legalIntro:'Comment Paychase protège vos données et celles de vos clients, et les règles d’utilisation.', legalEnOnly:'Ces textes sont en anglais pour que le sens juridique soit exact.', madeBy:'Conçu par GTSEEN Technology Solutions and Systems', agreePre:'En continuant, vous acceptez les', termsT:'Conditions d’utilisation', privacyT:'Politique de confidentialité', and_:'et la', legalNewT:'Confidentialité et conditions', legalNewB:'Nous avons publié comment Paychase protège vos données. Vos données restent les vôtres, nous ne les vendons jamais et n’écrivons jamais à vos clients.', legalOk:'OK, j’accepte', legalRead:'Les lire'},
  ha:{legalT:'Sirri da sharuɗɗa', madeBy:'GTSEEN Technology Solutions and Systems ne suka yi', agreePre:'Idan ka ci gaba, ka yarda da', and_:'da', legalOk:'To, na yarda', legalRead:'Karanta'},
  yo:{legalT:'Àṣírí àti òfin', madeBy:'GTSEEN Technology Solutions and Systems ló ṣe é', agreePre:'Tí o bá tẹ̀síwájú, o gbà', and_:'àti', legalOk:'Ó dáa, mo gbà', legalRead:'Kà wọ́n'},
  ig:{legalT:'Nzuzo na usoro', madeBy:'GTSEEN Technology Solutions and Systems mere ya', agreePre:'Ọ bụrụ na ị gaa n’ihu, ị kwenyere na', and_:'na', legalOk:'Ọ dị mma, ekwere m', legalRead:'Gụọ ha'},
};
for(const k in LEGAL_T) if(T[k]) Object.assign(T[k], LEGAL_T[k]);

/* Start the app only after every part has loaded */
boot().then(authFromLink);
setTimeout(()=>{ if(linked()) syncNow(); }, 2500);
