/* ---------- Quick tour: coach marks shown once after set-up or sign-in ----------
   One idea per screen, big text, tap-to-hear, Next / Skip. It never blocks the app for long:
   it lives in its own layer (#tour) so re-renders underneath do not break it. */
function tourSteps(){
  const st=[
    {sel:'.h4card.c1', k:'tr1'},
    {sel:'#hqa', k:'trQA'},
    {sel:'.h4av', k:'tr2', alt:'.side'},
    {sel:'.tabbar [data-v="owing"]', k:'tr3', alt:'.side [data-v="owing"]'},
    {sel:'.tabbar [data-v="inbox"]', k:'tr4', alt:'.side [data-v="inbox"]'},
  ];
  if(allowed('money')) st.push({sel:'.tabbar [data-v="money"]', k:'tr5', alt:'.side [data-v="money"]'});
  st.push({sel:'.tabbar [data-v="shop"]', k:'tr6', alt:'.side [data-v="shop"]'});
  st.push({sel:'', k:'tr7', end:true});
  return st;
}
function tourTarget(s){
  const vis=el=>{ if(!el) return null; const r=el.getBoundingClientRect(); return (r.width&&r.height)?el:null; };
  return vis(s.sel&&document.querySelector(s.sel)) || vis(s.alt&&document.querySelector(s.alt));
}
function tourOpen(){
  if(S.tour) return;
  S.tour={i:0}; stopSpeak();
  if(S.view.v!=='home'){ S.view={v:'home'}; render(); }
  window.scrollTo(0,0);
  tourDraw();
}
function tourClose(done){
  if(!S.tour) return; S.tour=null; stopSpeak();
  const el=document.getElementById('tour'); if(el){ el.classList.add('out'); setTimeout(()=>el.remove(),220); }
  saveMeta({tourDone:true});
  if(done && allowed('sale') && !L.owing.length) speak(t('emptyBody'),'emptyBody');
}
function tourDraw(){
  if(!S.tour) return;
  const steps=tourSteps(); const i=Math.min(S.tour.i, steps.length-1); const s=steps[i];
  let el=document.getElementById('tour');
  if(!el){ el=document.createElement('div'); el.id='tour'; el.setAttribute('role','dialog'); el.setAttribute('aria-modal','true'); document.body.appendChild(el); }
  const tg=s.end?null:tourTarget(s);
  const r=tg?tg.getBoundingClientRect():null; const pad=8;
  const hole=r?`left:${r.left-pad}px;top:${r.top-pad}px;width:${r.width+pad*2}px;height:${r.height+pad*2}px;border-radius:${Math.min(22,(r.height+pad*2)/2)}px`:'';
  const below = r ? (r.top + r.height/2) < window.innerHeight/2 : true;
  const cardPos = !r ? 'center' : below ? `top:${Math.min(window.innerHeight-260, r.bottom+pad+14)}px` : `bottom:${Math.max(12, window.innerHeight-r.top+pad+14)}px`;
  const txt=t(s.k+'b');
  el.className=`tour ${r?'':'nohole'}`;
  el.setAttribute('aria-label', t(s.k+'t'));
  el.innerHTML=`${r?`<div class="thole" style="${hole}"></div>`:'<div class="tdim"></div>'}
    <div class="tcard ${cardPos==='center'?'mid':''}" style="${cardPos==='center'?'':cardPos}">
      ${s.end?`<div class="tlogo">${logoSvg(52)}</div>`:''}
      <div class="tc-top"><span class="tstep">${esc(t('stepOf',i+1,steps.length))}</span>${sayBtn(`${t(s.k+'t')}. ${txt}`,'tour'+(i+1))}</div>
      <h2>${esc(t(s.k+'t'))}</h2><p>${esc(txt)}</p>
      <div class="tdots">${steps.map((_,j)=>`<i class="${j===i?'on':''}"></i>`).join('')}</div>
      <div class="tacts">${s.end
        ? `<button class="btn ghost" data-act="tourEnd">${esc(t('tourLater'))}</button>${allowed('sale')?`<button class="btn" data-act="tourSale">${sfIcon('goods')}${esc(t('introGo'))}</button>`:`<button class="btn" data-act="tourEnd">${esc(t('tourDoneB'))}</button>`}`
        : `<button class="btn ghost" data-act="tourEnd">${esc(t('skip'))}</button><button class="btn" data-act="tourNext">${esc(t('next'))}${svg('chev')}</button>`}</div>
    </div>`;
  const b=el.querySelector('[data-act="tourNext"],[data-act="tourSale"]'); if(b) try{ b.focus({preventScroll:true}); }catch(e){}
}
Object.assign(A, {
  tourStart:()=>{ buzz(6); if(document.querySelector('.drawer.open')) toggleDrawer(false); S.tour=null; tourOpen(); },
  tourNext:()=>{ if(!S.tour) return; buzz(6); stopSpeak(); S.tour.i++; tourDraw(); },
  tourEnd:()=>tourClose(false),
  tourSale:()=>{ tourClose(true); A.startCredit({}); },
});
/* Re-place the spotlight after every render, rotation or resize */
function tourAuto(){
  if(S.tour){ tourDraw(); return; }
  if(S.meta.tourDone || !S.meta.onboarded || S.locked || S.modal || S.view.v!=='home') return;
  if(navigator.webdriver) return; /* automated test runs start the tour themselves */
  if(S._tourTimer) return;
  S._tourTimer=setTimeout(()=>{ S._tourTimer=null; if(!S.meta.tourDone && S.view.v==='home' && !S.modal && !S.locked) tourOpen(); }, 900);
}
window.addEventListener('resize', ()=>{ if(S.tour) tourDraw(); });
document.addEventListener('keydown', e=>{ if(!S.tour) return; if(e.key==='Escape') tourClose(false); if(e.key==='ArrowRight') A.tourNext(); });

/* ---------- Strings for this release (all six languages; Hausa, Yoruba and Igbo are drafts) ---------- */
const TOUR_T = {
  en:{cItemBought:'Item bought', cPaymentsMade:'Payments', cNoPayYet:'No payment yet', cOfPay:a=>`part of ${a}`, cItemsCount:n=>n===1?'1 item bought':`${n} items bought`, cExtraPaid:'Extra money paid', cExtraSub:'Not linked to any item. It will count towards their next purchase.', cShowAllItems:n=>`Show all ${n} items`, cLeft:'left', cPaidFor:'Paid for', cTxN:n=>`Transaction ${n}`, cTxCount:n=>n===1?'1 transaction':`${n} transactions`, cSale:'Sale', cFor:r=>`For ${r}`, cBought:'Bought', cBalance:'Balance', cMore:'More', cShowAll:n=>`Show all ${n} transactions`, cNoTx:'No sales or payments yet.', cSearch:'Search customer name or phone', cResults:'Search results', cNoPaid:'Nobody has paid in full yet.', fPaidUp:'Paid up', sRecent:'Most recent', sAZ:'Name A–Z', moneyToRecover:'Money yet to recover', toRecover:'To recover', homeBg:'Home background', homeBgSub:'Colourful blur, or a plain clean background.', bgColour:'Colourful', bgPlain:'Plain', tagline:'The debt notebook that helps you get paid.', introT:'Get back the money people owe you', introB:'Write down every credit sale, record each payment, and send a polite reminder when pay day comes.',
    i1t:'Record a sale on credit', i1b:'Who bought, what, and how much is still owed.', i2t:'Record each payment', i2b:'The balance updates by itself, always correct.', i3t:'Send a polite reminder', i3b:'By WhatsApp or SMS. Nothing is sent without you.',
    introGo:'Record my first sale', tourRow:'Take the quick tour', tourLater:'Later', tourDoneB:'Done',
    tr1t:'Money yet to recover', tr1b:'This is the money customers still owe you. Tap it to see who owes and how much.',
    tr2t:'The menu', tr2b:'Open the menu to record a New sale or a Payment. Sales, Money out and Reminders are here too.',
    tr3t:'To recover', tr3b:'Everyone who still owes you, with late payers first. Tap Remind to send a polite message.',
    tr4t:'Notifications', tr4b:'Pay days, transfer alerts to check, and anything that needs you today.',
    tr5t:'My money', tr5b:'Money in, money out and the money at hand, for today, this week or this month.',
    tr6t:'Settings', tr6b:'Your business details, bank account, language, backup and PIN.',
    tr7t:'You are ready', tr7b:'Start by recording a sale on credit. You can replay this tour from Settings.',
    gMorning:'Good morning', gAfternoon:'Good afternoon', gEvening:'Good evening', totalOwed:'Total yet to recover',
    langVoice:'Language & voice', display:'Text & appearance', payDetails:'Payment details', payToSub:'Shown on receipts and reminders so customers know where to pay.',
    bizSect:'Business', appSect:'App', dataSect:'Data & security', helpSect:'Help'},
  pcm:{cItemBought:'Wetin dem buy', cPaymentsMade:'Payments', cNoPayYet:'Dem never pay', cOfPay:a=>`part of ${a}`, cItemsCount:n=>`${n} tins wey dem buy`, cExtraPaid:'Extra money wey dem pay', cExtraSub:'E no join any item. E go count for di next one.', cShowAllItems:n=>`Show all ${n}`, cLeft:'remain', cPaidFor:'Pay for', cTxN:n=>`Transaction ${n}`, cTxCount:n=>n===1?'1 transaction':`${n} transactions`, cSale:'Sale', cFor:r=>`For ${r}`, cBought:'Wetin dem buy', cBalance:'Wetin remain', cMore:'More', cShowAll:n=>`Show all ${n}`, cNoTx:'No sale or payment yet.', cSearch:'Find customer name or phone', cResults:'Wetin I find', cNoPaid:'Nobody don pay finish yet.', fPaidUp:'Don pay finish', sRecent:'Di latest', sAZ:'Name A–Z', moneyToRecover:'Money wey I never collect back', toRecover:'To collect back', homeBg:'Home background', homeBgSub:'Colour wey blur, or plain clean background.', bgColour:'Colour', bgPlain:'Plain', tagline:'Di debt book wey dey help you collect your money.', introT:'Collect di money wey people owe you', introB:'Write every credit sale, record every payment, and send correct reminder when pay day reach.',
    i1t:'Write sale wey dem never pay', i1b:'Who buy, wetin dem buy, and how much remain.', i2t:'Record every payment', i2b:'Di balance go change by itself, e no go ever wrong.', i3t:'Send reminder wey get respect', i3b:'For WhatsApp or SMS. Nothing go send without you.',
    introGo:'Write my first sale', tourRow:'See quick tour', tourLater:'Later', tourDoneB:'Finish',
    tr1t:'Money wey people owe you', tr1b:'Na di total wey people still owe you. Touch am to see who owe and how much.',
    tr2t:'Di menu', tr2b:'Open di menu to write New sale or Payment. Sales, Money out and Reminders dey there too.',
    tr3t:'Dem still dey owe', tr3b:'Everybody wey still owe you, di late ones first. Touch Remind to send message.',
    tr4t:'Notifications', tr4b:'Pay day, transfer alert wey you go check, and anything wey need you today.',
    tr5t:'My money', tr5b:'Money wey enter, money wey comot, and money for hand.',
    tr6t:'Settings', tr6b:'Your business details, bank account, language, backup and PIN.',
    tr7t:'You don ready', tr7b:'Start with one credit sale. You fit see dis tour again for Settings.',
    gMorning:'Good morning', gAfternoon:'Good afternoon', gEvening:'Good evening', totalOwed:'All di money wey remain',
    langVoice:'Language and voice', display:'Text and how e be', payDetails:'Payment details', payToSub:'E go show for receipt and reminder so customer go know where to pay.',
    bizSect:'Business', appSect:'App', dataSect:'Data and security', helpSect:'Help'},
  ha:{cItemBought:'Abin da aka saya', cPaymentsMade:'Biyan kuɗi', cNoPayYet:'Ba a biya ba tukuna', cOfPay:a=>`wani ɓangare na ${a}`, cItemsCount:n=>`Abubuwa ${n} da aka saya`, cExtraPaid:'Ƙarin kuɗin da aka biya', cExtraSub:'Ba a haɗa shi da wani abu ba.', cShowAllItems:n=>`Nuna duka ${n}`, cLeft:'ya rage', cPaidFor:'An biya don', cTxN:n=>`Ciniki na ${n}`, cTxCount:n=>`Ciniki ${n}`, cSale:'Siyarwa', cFor:r=>`Don ${r}`, cBought:'An saya', cBalance:'Ragowa', cMore:'Ƙari', cShowAll:n=>`Nuna duka ${n}`, cNoTx:'Babu siyarwa ko biya tukuna.', cSearch:'Nemi suna ko lambar waya', cResults:'Sakamakon nema', cNoPaid:'Babu wanda ya biya duka tukuna.', fPaidUp:'An biya duka', sRecent:'Na baya-bayan nan', sAZ:'Suna A–Z', moneyToRecover:'Kuɗin da ban karɓo ba tukuna', toRecover:'Don karɓowa', homeBg:'Bango na gida', homeBgSub:'Launuka masu dushewa, ko bango mai tsabta.', bgColour:'Mai launi', bgPlain:'Fari', tagline:'Littafin bashi da ke taimaka maka ka karɓi kuɗinka.', introT:'Karɓi kuɗin da mutane ke binka', introB:'Rubuta kowace siyarwa ta bashi, rubuta kowane biya, kuma aika tunatarwa mai ladabi a ranar biya.',
    i1t:'Rubuta siyarwa ta bashi', i1b:'Wa ya saya, me, da nawa ya rage.', i2t:'Rubuta kowane biya', i2b:'Ragowar yana gyara kansa, koyaushe daidai.', i3t:'Aika tunatarwa mai ladabi', i3b:'Ta WhatsApp ko SMS. Ba abin da za a aika ba tare da kai ba.',
    introGo:'Rubuta siyarwata ta farko', tourRow:'Duba gajeren rangadi', tourLater:'Daga baya', tourDoneB:'Gama',
    tr1t:'Kuɗin da ake binka', tr1b:'Wannan jimillar abin da ake binka ne. Taɓa shi don ganin waye ke bi.',
    tr2t:'Menu', tr2b:'Buɗe menu don rubuta Sabuwar siyarwa ko Biya.',
    tr3t:'Sauran bashi', tr3b:'Duk wanda ke binka, waɗanda suka makara a farko.',
    tr4t:'Sanarwa', tr4b:'Ranakun biya, sanarwar canja kuɗi, da abin da ke buƙatarka yau.',
    tr5t:'Kuɗina', tr5b:'Kuɗin da ya shigo, wanda ya fita, da wanda ke hannu.',
    tr6t:'Saituna', tr6b:'Bayanan kasuwancinka, asusun banki, harshe, ajiya da PIN.',
    tr7t:'Ka shirya', tr7b:'Fara da rubuta siyarwa ta bashi. Zaka iya sake kallon rangadin a Saituna.',
    gMorning:'Barka da safiya', gAfternoon:'Barka da rana', gEvening:'Barka da yamma', totalOwed:'Jimillar bashi',
    langVoice:'Harshe da murya', display:'Rubutu da kamanni', payDetails:'Bayanan biya', payToSub:'Ana nuna su a rasit da tunatarwa.',
    bizSect:'Kasuwanci', appSect:'Manhaja', dataSect:'Bayanai da tsaro', helpSect:'Taimako'},
  fr:{cItemBought:'Article acheté', cPaymentsMade:'Paiements', cNoPayYet:'Aucun paiement', cOfPay:a=>`partie de ${a}`, cItemsCount:n=>n===1?'1 article acheté':`${n} articles achetés`, cExtraPaid:'Montant payé en plus', cExtraSub:'Lié à aucun article. Il comptera pour le prochain achat.', cShowAllItems:n=>`Voir les ${n} articles`, cLeft:'restant', cPaidFor:'Payé pour', cTxN:n=>`Opération ${n}`, cTxCount:n=>n===1?'1 opération':`${n} opérations`, cSale:'Vente', cFor:r=>`Pour ${r}`, cBought:'Acheté', cBalance:'Solde', cMore:'Plus', cShowAll:n=>`Voir les ${n} opérations`, cNoTx:'Aucune vente ni paiement.', cSearch:'Chercher un nom ou un numéro', cResults:'Résultats', cNoPaid:'Personne n’a encore tout payé.', fPaidUp:'Soldé', sRecent:'Plus récent', sAZ:'Nom A–Z', moneyToRecover:'Argent à récupérer', toRecover:'À récupérer', homeBg:'Fond de l’accueil', homeBgSub:'Flou coloré, ou fond simple et net.', bgColour:'Coloré', bgPlain:'Simple', tagline:'Le carnet de crédits qui vous aide à vous faire payer.', introT:'Récupérez l’argent qu’on vous doit', introB:'Notez chaque vente à crédit, chaque paiement, et envoyez une relance polie le jour prévu.',
    i1t:'Noter une vente à crédit', i1b:'Qui a acheté, quoi, et ce qui reste dû.', i2t:'Noter chaque paiement', i2b:'Le solde se met à jour tout seul, toujours juste.', i3t:'Envoyer une relance polie', i3b:'Par WhatsApp ou SMS. Rien ne part sans vous.',
    introGo:'Noter ma première vente', tourRow:'Voir la visite guidée', tourLater:'Plus tard', tourDoneB:'Terminé',
    tr1t:'L’argent qu’on vous doit', tr1b:'Le total qui vous est encore dû. Touchez pour voir qui doit combien.',
    tr2t:'Le menu', tr2b:'Ouvrez le menu pour noter une Vente ou un Paiement. Ventes, Dépenses et Relances y sont aussi.',
    tr3t:'À récupérer', tr3b:'Tous ceux qui vous doivent, les retards en premier. Touchez Relancer pour envoyer un message.',
    tr4t:'Notifications', tr4b:'Jours de paiement, virements à vérifier et tout ce qui vous attend aujourd’hui.',
    tr5t:'Mon argent', tr5b:'Entrées, sorties et argent en main, aujourd’hui, cette semaine ou ce mois.',
    tr6t:'Réglages', tr6b:'Infos de l’entreprise, compte bancaire, langue, sauvegarde et code PIN.',
    tr7t:'C’est parti', tr7b:'Commencez par noter une vente à crédit. Revoyez cette visite dans Réglages.',
    gMorning:'Bonjour', gAfternoon:'Bon après-midi', gEvening:'Bonsoir', totalOwed:'Total à récupérer',
    langVoice:'Langue et voix', display:'Texte et apparence', payDetails:'Coordonnées de paiement', payToSub:'Affichées sur les reçus et relances pour indiquer où payer.',
    bizSect:'Entreprise', appSect:'Appli', dataSect:'Données et sécurité', helpSect:'Aide'},
  yo:{cItemBought:'Ohun tí wọ́n rà', cPaymentsMade:'Ìsanwó', cNoPayYet:'Kò tíì sí ìsanwó', cOfPay:a=>`apá kan ${a}`, cItemsCount:n=>`Ohun ${n} tí wọ́n rà`, cExtraPaid:'Owó àfikún tí wọ́n san', cExtraSub:'Kò so mọ́ ohunkóhun.', cShowAllItems:n=>`Wo gbogbo ${n}`, cLeft:'ló kù', cPaidFor:'Wọ́n san fún', cTxN:n=>`Ìdúnàádúrà ${n}`, cTxCount:n=>`Ìdúnàádúrà ${n}`, cSale:'Ọjà tí a tà', cFor:r=>`Fún ${r}`, cBought:'Ohun tí wọ́n rà', cBalance:'Ó kù', cMore:'Síi', cShowAll:n=>`Wo gbogbo ${n}`, cNoTx:'Kò sí ọjà tàbí ìsanwó síbẹ̀.', cSearch:'Wá orúkọ tàbí nọ́mbà', cResults:'Èsì ìwádìí', cNoPaid:'Kò sí ẹni tó ti san tán síbẹ̀.', fPaidUp:'Wọ́n ti san tán', sRecent:'Tuntun jù', sAZ:'Orúkọ A–Z', moneyToRecover:'Owó tí mi ò tíì gbà padà', toRecover:'Láti gbà padà', homeBg:'Ẹ̀yìn ojú ilé', homeBgSub:'Àwọ̀ tó rọ̀, tàbí ẹ̀yìn tó mọ́.', bgColour:'Aláwọ̀', bgPlain:'Mímọ́', tagline:'Ìwé gbèsè tó ń ràn ọ́ lọ́wọ́ láti gba owó rẹ.', introT:'Gba owó tí àwọn ènìyàn jẹ ọ́', introB:'Kọ gbogbo ọjà àwìn, kọ gbogbo ìsanwó, kí o sì fi ìránnilétí tó bọ̀wọ̀ ránṣẹ́ ní ọjọ́ ìsanwó.',
    i1t:'Kọ ọjà àwìn sílẹ̀', i1b:'Ẹni tó rà, ohun tó rà, àti iye tó kù.', i2t:'Kọ gbogbo ìsanwó', i2b:'Iye tó kù yóò yí padà fúnra rẹ̀, ó máa ń tọ̀nà.', i3t:'Fi ìránnilétí ránṣẹ́', i3b:'Lórí WhatsApp tàbí SMS. Kò sí ohun tí yóò lọ láìsí ọ.',
    introGo:'Kọ ọjà mi àkọ́kọ́', tourRow:'Wo ìrìnàjò kúkúrú', tourLater:'Nígbà míì', tourDoneB:'Ó parí',
    tr1t:'Owó tí wọ́n jẹ ọ́', tr1b:'Èyí ni àpapọ̀ owó tí wọ́n ṣì jẹ ọ́. Fọwọ́ kàn án láti rí ẹni tó jẹ.',
    tr2t:'Àkójọ', tr2b:'Ṣí àkójọ láti kọ Ọjà tuntun tàbí Ìsanwó.',
    tr3t:'Owó tó ṣì kù', tr3b:'Gbogbo ẹni tó ṣì jẹ ọ́, àwọn tó pẹ́ ní àkọ́kọ́.',
    tr4t:'Ìfitónilétí', tr4b:'Ọjọ́ ìsanwó, ìkìlọ̀ ìfiránṣẹ́ owó, àti ohun tó nílò rẹ lónìí.',
    tr5t:'Iṣẹ́ mi', tr5b:'Owó tó wọlé, owó tó jáde, àti owó lọ́wọ́.',
    tr6t:'Ètò', tr6b:'Àlàyé iṣẹ́ rẹ, àkáǹtì báńkì, èdè, ẹ̀dà ìpamọ́ àti PIN.',
    tr7t:'O ti ṣetán', tr7b:'Bẹ̀rẹ̀ nípa kíkọ ọjà àwìn kan. O lè tún wo ìrìnàjò yìí nínú Ètò.',
    gMorning:'Ẹ káàárọ̀', gAfternoon:'Ẹ káàsán', gEvening:'Ẹ kúrọ̀lẹ́', totalOwed:'Àpapọ̀ owó tó kù',
    langVoice:'Èdè àti ohùn', display:'Ọ̀rọ̀ àti ìrísí', payDetails:'Àlàyé ìsanwó', payToSub:'Yóò hàn lórí rìsíìtì àti ìránnilétí.',
    bizSect:'Iṣẹ́', appSect:'Áàpù', dataSect:'Dátà àti ààbò', helpSect:'Ìrànlọ́wọ́'},
  ig:{cItemBought:'Ihe ha zụrụ', cPaymentsMade:'Ịkwụ ụgwọ', cNoPayYet:'A kwụbeghị ụgwọ', cOfPay:a=>`akụkụ nke ${a}`, cItemsCount:n=>`Ihe ${n} ha zụrụ`, cExtraPaid:'Ego ọzọ ha kwụrụ', cExtraSub:'Ejikọtaghị ya na ihe ọ bụla.', cShowAllItems:n=>`Gosi ha niile ${n}`, cLeft:'fọdụrụ', cPaidFor:'A kwụrụ maka', cTxN:n=>`Azụmahịa ${n}`, cTxCount:n=>`Azụmahịa ${n}`, cSale:'Ahịa', cFor:r=>`Maka ${r}`, cBought:'Ihe ha zụrụ', cBalance:'Fọdụrụ', cMore:'Ọzọ', cShowAll:n=>`Gosi ha niile ${n}`, cNoTx:'Enweghị ahịa ma ọ bụ ịkwụ ụgwọ.', cSearch:'Chọọ aha ma ọ bụ nọmba', cResults:'Ihe a chọtara', cNoPaid:'Ọ dịbeghị onye kwụchara.', fPaidUp:'Akwụchaala', sRecent:'Nke ọhụrụ', sAZ:'Aha A–Z', moneyToRecover:'Ego m ka ga-anata', toRecover:'Ka anata', homeBg:'Azụ ihuenyo ụlọ', homeBgSub:'Agba na-agbaghasị, ma ọ bụ azụ dị ọcha.', bgColour:'Nwere agba', bgPlain:'Dị ọcha', tagline:'Akwụkwọ ụgwọ na-enyere gị aka ịnata ego gị.', introT:'Nweta ego ndị mmadụ ji gị', introB:'Dee ahịa mbinye ọ bụla, dee ịkwụ ụgwọ ọ bụla, ma zipu ncheta nwere nsọpụrụ n’ụbọchị ịkwụ ụgwọ.',
    i1t:'Dee ahịa mbinye', i1b:'Onye zụrụ, ihe ọ zụrụ, na ego fọdụrụ.', i2t:'Dee ịkwụ ụgwọ ọ bụla', i2b:'Ego fọdụrụ na-agbanwe onwe ya, ọ na-adị mma mgbe niile.', i3t:'Zipu ncheta', i3b:'Site na WhatsApp ma ọ bụ SMS. Ọ dịghị ihe a ga-ezipu na-enweghị gị.',
    introGo:'Dee ahịa m mbụ', tourRow:'Lee njem nkenke', tourLater:'Ma emechaa', tourDoneB:'Emechaala',
    tr1t:'Ego ndị mmadụ ji gị', tr1b:'Nke a bụ ngụkọta ego a ka ji gị. Pịa ya ịhụ onye ji.',
    tr2t:'Menu', tr2b:'Mepee menu iji dee Ahịa ọhụrụ ma ọ bụ Ịkwụ ụgwọ.',
    tr3t:'Ego fọdụrụ', tr3b:'Onye ọ bụla ka ji gị, ndị gafere oge na mbụ.',
    tr4t:'Ọkwa', tr4b:'Ụbọchị ịkwụ ụgwọ, ọkwa nnyefe ego, na ihe chọrọ gị taa.',
    tr5t:'Azụmahịa m', tr5b:'Ego batara, ego pụrụ, na ego dị n’aka.',
    tr6t:'Ntọala', tr6b:'Nkọwa azụmahịa gị, akaụntụ ụlọ akụ, asụsụ, ndabere na PIN.',
    tr7t:'Ị dịla njikere', tr7b:'Bido site n’ide ahịa mbinye. Ị nwere ike ilegharị njem a na Ntọala.',
    gMorning:'Ụtụtụ ọma', gAfternoon:'Ehihie ọma', gEvening:'Mgbede ọma', totalOwed:'Ngụkọta ego fọdụrụ',
    langVoice:'Asụsụ na olu', display:'Ederede na ọdịdị', payDetails:'Nkọwa ịkwụ ụgwọ', payToSub:'A na-egosi ya na nnata na ncheta.',
    bizSect:'Azụmahịa', appSect:'Ngwa', dataSect:'Data na nchekwa', helpSect:'Enyemaka'},
};
for(const k in TOUR_T) if(T[k]) Object.assign(T[k], TOUR_T[k]);
/* Quick guide v2 strings */
Object.assign(T.en,{trQAt:'Start here', trQAb:'New sale, Say it and Payment are always on Home. Tap Say it and just tell Paychase what happened.', tr2b:'Everything else is in the menu: Customers, Broadcast, Money out, Ready for you and more.'});
if(T.pcm) Object.assign(T.pcm,{trQAt:'Start from here', trQAb:'New sale, Talk am and Payment dey for Home every time. Touch Talk am and tell Paychase wetin happen.'});
if(T.fr) Object.assign(T.fr,{trQAt:'Commencez ici', trQAb:'Nouvelle vente, Dites-le et Paiement sont toujours sur l’accueil.'});
Object.assign(T.en,{g1b:'Open the menu and tap New sale. Choose the customer, what they bought and the full price.', g3b:'On pay day, Notifications and a pop-up show you who to remind.', g5b:'When money comes, open the menu and tap Payment. For a transfer, check the alert entered first.', periodL:'Period'});
if(T.pcm) T.pcm.periodL='Time'; if(T.fr) T.fr.periodL='Période'; if(T.ha) T.ha.periodL='Lokaci'; if(T.yo) T.yo.periodL='Àkókò'; if(T.ig) T.ig.periodL='Oge';
if(T.en) Object.assign(T.en, {"gHero": "Paychase in two minutes", "gHeroB": "Learn these steps once. After that, Paychase remembers who owes you and when.", "gSecBasics": "The everyday steps", "gSecFind": "Find your way", "gSecMore": "Get paid faster", "gSecSafe": "Keep your records safe", "gShow": "Show me", "gFoot": "You can replay the quick tour any time from Settings → Help.", "f1t": "To recover", "f1b": "Everyone who owes you. Search a name, then tap it to see each item bought and the payments made for it.", "f4t": "Share invoices and receipts", "f4b": "Open a customer, then tap Share invoice under an item, or the share button beside a payment.", "f2t": "Notifications", "f2b": "Pay days, transfer alerts to check, and anything that needs you today.", "f3t": "My business", "f3b": "Money in, money out and the money at hand, for today, this week or this month.", "m1t": "Paystack payment link", "m1b": "When you record a payment, choose Paystack to send a link or QR code. It is marked paid by itself when the money arrives.", "m2t": "Money out", "m2b": "Record what you spend, so the money at hand is always right.", "m3t": "Every sale", "m3b": "See all sales, what was paid on each one and what is still owed.", "s1t": "Back up your records", "s1b": "Settings → Backup. Save a copy often, or sign in so your records stay safe on every device.", "s2t": "Lock with a PIN", "s2b": "Settings → PIN lock keeps your records private if someone else picks up your phone.", "s3t": "Nothing happens without you", "s3b": "Paychase never messages a customer by itself and never says money arrived unless you confirm it."});
if(T.pcm) Object.assign(T.pcm, {"gHero": "Paychase for two minutes", "gHeroB": "Learn dis steps once. After dat, Paychase go remember who owe you and when.", "gSecBasics": "Wetin you go dey do every day", "gSecFind": "How to find things", "gSecMore": "Collect your money fast", "gSecSafe": "Keep your records safe", "gShow": "Show me", "gFoot": "You fit see di quick tour again for Settings → Help.", "f1t": "To collect back", "f1b": "Everybody wey owe you. Search name, then touch am to see each thing wey dem buy and di payments.", "f4t": "Share invoice and receipt", "f4b": "Open customer, then touch Share invoice under di item, or di share button near di payment.", "f2t": "Notifications", "f2b": "Pay day, transfer alert wey you go check, and anything wey need you today.", "f3t": "My money", "f3b": "Money wey enter, money wey comot, and money for hand.", "m1t": "Paystack payment link", "m1b": "When you dey write payment, choose Paystack to send link or QR code. E go mark paid by itself when money enter.", "m2t": "Money out", "m2b": "Write wetin you spend so di money for hand go always correct.", "m3t": "All di sales", "m3b": "See all di sales, wetin dem pay and wetin remain.", "s1t": "Backup your records", "s1b": "Settings → Backup. Save copy well-well, or sign in make your records safe.", "s2t": "Lock am with PIN", "s2b": "Settings → PIN lock go keep your records private.", "s3t": "Nothing go happen without you", "s3b": "Paychase no go message customer by itself and e no go talk say money don enter unless you confirm."});
if(T.ha) Object.assign(T.ha, {"gHero": "Paychase cikin minti biyu", "gHeroB": "Koyi waɗannan matakai sau ɗaya. Bayan haka, Paychase zai tuna maka.", "gSecBasics": "Matakan yau da kullum", "gSecFind": "Yadda ake samun abubuwa", "gSecMore": "Karɓi kuɗi da sauri", "gSecSafe": "Kare bayananka", "gShow": "Nuna min", "gFoot": "Za ka iya sake kallon rangadin a Saituna → Taimako.", "f1t": "Don karɓowa", "f1b": "Duk wanda ke binka. Nemi suna, sai ka taɓa shi don ganin abin da ya saya da biyan kuɗi.", "f4t": "Raba takardar kuɗi da rasit", "f4b": "Buɗe abokin ciniki, sai ka taɓa Raba takardar kuɗi.", "f2t": "Sanarwa", "f2b": "Ranakun biya, sanarwar canja kuɗi, da abin da ke buƙatarka yau.", "f3t": "Kuɗina", "f3b": "Kuɗin da ya shigo, wanda ya fita, da wanda ke hannu.", "m1t": "Hanyar biyan Paystack", "m1b": "Zaɓi Paystack don aika hanya ko lambar QR. Za a yi alama an biya idan kuɗi ya iso.", "m2t": "Kuɗin da ya fita", "m2b": "Rubuta abin da ka kashe.", "m3t": "Duk tallace-tallace", "m3b": "Duba duk tallace-tallace da abin da ya rage.", "s1t": "Ajiye bayananka", "s1b": "Saituna → Ajiya. Ajiye kwafi akai-akai.", "s2t": "Kulle da PIN", "s2b": "Saituna → Kulle PIN yana kare bayananka.", "s3t": "Babu abin da zai faru ba tare da kai ba", "s3b": "Paychase ba ya aika saƙo da kansa."});
if(T.fr) Object.assign(T.fr, {"gHero": "Paychase en deux minutes", "gHeroB": "Apprenez ces étapes une fois. Ensuite, Paychase se souvient de qui vous doit et quand.", "gSecBasics": "Les gestes du quotidien", "gSecFind": "Se repérer", "gSecMore": "Être payé plus vite", "gSecSafe": "Protéger vos données", "gShow": "Me montrer", "gFoot": "Revoyez la visite guidée à tout moment dans Réglages → Aide.", "f1t": "À récupérer", "f1b": "Tous ceux qui vous doivent. Cherchez un nom, puis touchez-le pour voir chaque article et ses paiements.", "f4t": "Partager factures et reçus", "f4b": "Ouvrez un client, puis touchez Partager la facture sous un article, ou le bouton de partage d’un paiement.", "f2t": "Notifications", "f2b": "Jours de paiement, virements à vérifier et tout ce qui vous attend aujourd’hui.", "f3t": "Mon argent", "f3b": "Entrées, sorties et argent en main.", "m1t": "Lien de paiement Paystack", "m1b": "En notant un paiement, choisissez Paystack pour envoyer un lien ou un QR code. Il est marqué payé tout seul.", "m2t": "Dépenses", "m2b": "Notez vos dépenses pour que l’argent en main soit juste.", "m3t": "Toutes les ventes", "m3b": "Toutes les ventes, ce qui a été payé et ce qui reste dû.", "s1t": "Sauvegarder", "s1b": "Réglages → Sauvegarde. Faites une copie souvent, ou connectez-vous.", "s2t": "Verrouiller avec un code", "s2b": "Réglages → Code PIN protège vos données.", "s3t": "Rien ne se fait sans vous", "s3b": "Paychase n’écrit jamais seul à un client et n’annonce jamais un paiement sans votre confirmation."});
if(T.yo) Object.assign(T.yo, {"gHero": "Paychase ní ìṣẹ́jú méjì", "gHeroB": "Kọ́ àwọn ìgbésẹ̀ yìí lẹ́ẹ̀kan. Lẹ́yìn náà, Paychase máa rántí fún ọ.", "gSecBasics": "Àwọn ìgbésẹ̀ ojoojúmọ́", "gSecFind": "Bí o ṣe lè rí nǹkan", "gSecMore": "Gba owó kíákíá", "gSecSafe": "Dáàbò bo àkọsílẹ̀ rẹ", "gShow": "Fi hàn mí", "gFoot": "O lè tún wo ìrìnàjò náà nínú Ètò → Ìrànlọ́wọ́.", "f1t": "Láti gbà padà", "f1b": "Gbogbo ẹni tó jẹ ọ́. Wá orúkọ, kí o fọwọ́ kàn án láti rí ohun tí wọ́n rà àti ìsanwó.", "f4t": "Pín ìwé owó àti rìsíìtì", "f4b": "Ṣí oníbàárà, kí o tẹ Pín ìwé owó.", "f2t": "Ìfitónilétí", "f2b": "Ọjọ́ ìsanwó àti ohun tó nílò rẹ lónìí.", "f3t": "Iṣẹ́ mi", "f3b": "Owó tó wọlé, tó jáde, àti owó lọ́wọ́.", "m1t": "Ọ̀nà ìsanwó Paystack", "m1b": "Yan Paystack láti fi ọ̀nà tàbí QR ránṣẹ́.", "m2t": "Owó tó jáde", "m2b": "Kọ ohun tí o ná sílẹ̀.", "m3t": "Gbogbo ọjà tí a tà", "m3b": "Wo gbogbo ọjà àti ohun tó kù.", "s1t": "Ṣe ẹ̀dà ìpamọ́", "s1b": "Ètò → Ẹ̀dà ìpamọ́.", "s2t": "Tì pẹ̀lú PIN", "s2b": "Ètò → PIN ń dáàbò bo àkọsílẹ̀ rẹ.", "s3t": "Kò sí ohun tó ń ṣẹlẹ̀ láìsí ọ", "s3b": "Paychase kò ní fi ìránṣẹ́ ránṣẹ́ fúnra rẹ̀."});
if(T.ig) Object.assign(T.ig, {"gHero": "Paychase n’ime nkeji abụọ", "gHeroB": "Mụta usoro ndị a otu ugboro. Mgbe ahụ, Paychase ga-echeta maka gị.", "gSecBasics": "Usoro kwa ụbọchị", "gSecFind": "Otu esi achọta ihe", "gSecMore": "Nweta ego ngwa ngwa", "gSecSafe": "Chekwaa ndekọ gị", "gShow": "Gosi m", "gFoot": "Ị nwere ike ilegharị njem ahụ na Ntọala → Enyemaka.", "f1t": "Ka anata", "f1b": "Onye ọ bụla ji gị. Chọọ aha, wee pịa ya ịhụ ihe ha zụrụ na ụgwọ ha kwụrụ.", "f4t": "Kesaa akwụkwọ ụgwọ na nnata", "f4b": "Mepee onye ahịa, wee pịa Kesaa akwụkwọ ụgwọ.", "f2t": "Ọkwa", "f2b": "Ụbọchị ịkwụ ụgwọ na ihe chọrọ gị taa.", "f3t": "Azụmahịa m", "f3b": "Ego batara, ego pụrụ, na ego dị n’aka.", "m1t": "Njikọ ịkwụ ụgwọ Paystack", "m1b": "Họrọ Paystack iji zipu njikọ ma ọ bụ QR.", "m2t": "Ego pụrụ", "m2b": "Dee ihe ị mefuru.", "m3t": "Ahịa niile", "m3b": "Hụ ahịa niile na ihe fọdụrụ.", "s1t": "Chekwaa ndekọ gị", "s1b": "Ntọala → Ndabere.", "s2t": "Kpọchie na PIN", "s2b": "Ntọala → PIN na-echekwa ndekọ gị.", "s3t": "Ọ dịghị ihe na-eme na-enweghị gị", "s3b": "Paychase anaghị ezipu ozi n’onwe ya."});

