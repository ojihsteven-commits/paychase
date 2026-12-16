'use strict';
/* =====================================================================
   Paychase — offline debt notebook (MVP, PRD v3 §10.1)
   Part 1: words, icons, storage, ledger engine
   ===================================================================== */

/* ---------- On-screen words (PRD §4.1). English is the fallback. ---------- */
/* Hausa strings are a DRAFT for layout only — replace with native-speaker wording before pilot (PRD §4.1). */
const T = {
  en: {
    langName:'English', langSub:'Tap to hear',
    greet:'Welcome to Paychase. I will help you remember who owes you, and get your money back.',
    credit:'Credit', payment:'Payment', remind:'Remind',
    stillOwing:'Still owing', creditGiven:'Credit given', paid:'Paid', myMoney:'My money', myShop:'Settings',
    peopleOwe:n=> n===1?'1 person owes you':`${n} people owe you`, lateN:n=>`${n} late`, late:'Late',
    search:'Search name, shop, phone or goods',
    emptyTitle:'Nobody owes you yet', emptyBody:'When someone owes you — goods on credit, or the balance after a deposit — press Credit.',
    noMatch:'Nobody matches that search.',
    whoTook:'Who is the customer?', whoPaid:'Who paid?', recent:'Recent people', owingPeople:'People who owe',
    newPerson:'New person', phoneQ:'Their phone number', nameQ:'Their name', bizQ:'Their business name',
    phoneSub:'Numbers are easiest. You can skip.', nameSub:'The name you call them.', bizSub:'Shop or business, if they have one.',
    moreDetails:'More details', descQ:'Something to remember them by', descPh:'e.g. tall man, blue kiosk',
    skip:'Skip', next:'Next', back:'Back', fromContacts:'Pick from contacts',
    needOne:'Add a phone number or a name first.',
    sameQ:'Is this the same person?', sameSub:'Someone with this name or number is already in your book.',
    yesSame:'Yes, same person', noNew:'No, a new person',
    whatQ:'What are they paying for?', whatSub:'Goods, a job or a service.', whatPh:'e.g. Wedding photos, 2 bags of rice', addPhoto:'Take a photo', changePhoto:'Change photo', removePhoto:'Remove photo',
    needWhat:'Pick, type or take a photo of what it is for.',
    howMuch:'What is the full price?', howMuchSub:'The whole amount, before any deposit.', howMuchPaid:'How much did they pay?',
    depositQ:'Did they pay anything now?', depositSub:'A deposit or part payment.', depNo:'No, nothing yet', depNoSub:'They owe the full price', depYes:'Yes, they paid part', depYesSub:'Record the deposit now',
    depAmtQ:'How much did they pay?', fullPriceIs:x=>`Full price: ${x}`, depTooBig:'That is the full price or more. Nothing would be owed. Change the amount?',
    whenBalQ:'When will they pay the balance?', fullPrice:'Full price', paidNow:'Paid now', deposit:'Part payment', half:'Half', owesNow:'Owes now',
    whenQ:'When will they pay?', today:'Today', nextWeek:'Next week', endMonth:'End of month', noDate:'No date',
    checkQ:'Is this correct?', save:'Save', saved:'Saved', cancel:'Cancel', cancelled:'Cancelled',
    fullPayment:'Full payment', howPaid:'How did they pay?', cash:'Cash', transfer:'Transfer', other:'Other',
    alertQ:'Did the alert enter?', alertSub:'Check your bank app or SMS first. Fake alerts are common.',
    yesEntered:'Yes, it entered', notYet:'Not yet', itArrived:'It arrived', itDidNot:'It did not come',
    waiting:'Waiting', rejected:'Did not come', addProof:'Photo of the alert (optional)',
    moreThanOwe:'This is more than they owe. Change the amount?', changeAmount:'Change amount',
    moreThanOweNow:'This is now more than they owe. Cancel it and record the right amount.',
    paidSentence:(p,x,y)=>`${p} paid <em>${x}</em>. Still owing <strong>${y}</strong>.`,
    waitSentence:(p,x,y)=>`${p} says they sent <em>${x}</em>. Still owing stays <strong>${y}</strong> until the alert enters.`,
    givenOn:'Given', payBy:'Pay by', noDateShort:'No date', ref:'Ref',
    remindToday:'To remind today', everyoneOwing:'Everyone who owes', nobodyToday:'Nobody is late or due today.',
    remindNow:'Remind now', later:'Later', skipToday:'Skip today', in4h:'In 4 hours', tomorrowAm:'Tomorrow morning', laterQ:'Remind them when?',
    addNumber:'Add a number to remind', sendTo:'Send to', change:'Change', message:'Message', whatsapp:'WhatsApp', sms:'SMS',
    msgSub:'You can change the words. Nothing is sent until you press Send.',
    didSend:'Did you send it?', yes:'Yes', no:'No', lastReminded:'Last reminded', neverReminded:'Not reminded yet',
    changeNumber:'Change number', newNumberQ:'New phone number', numberChanged:(a,b)=>`Number changed: ${a} → ${b}`, numberAdded:n=>`Number added: ${n}`,
    shareInvoice:'Share invoice', shareReceipt:'Share receipt', cancelThis:'Cancel this',
    whyCancel:'Why cancel this?', rWrongAmount:'Wrong amount', rWrongPerson:'Wrong person', rMistake:'Mistake', rUndo:'Cancelled right after saving',
    blockedDebt:'Payments are on this credit. Cancel those payments first.',
    reminderVia:c=>`Reminder sent by ${c}`, cancelledRec:r=>`Cancelled · ${r}`,
    thisWeek:'This week', thisMonth:'This month', thisYear:'This year', allTime:'All time',
    owedTodayNote:'Still owing is always today’s figure.', equation:'Credit given = Paid + Still owing',
    shopDetails:'Shop details', shopName:'Shop name', shopPhoto:'Shop photo or logo', shopPhone:'Your phone number', currency:'Money',
    appLang:'App language', remLang:'Reminder language', voice:'Speak when I tap', on:'On', off:'Off',
    dailyTime:'Daily reminder time', dailySub:'The list shows when you open Paychase after this time.',
    backup:'Backup', backupSub:'Save one file with all records and photos. Keep it in WhatsApp, Google Drive or iCloud.',
    saveBackup:'Save backup file', restore:'Restore from file', lastBackup:'Last backup',
    pin:'PIN lock', pinSub:'Ask for 4 numbers when Paychase opens.', setPin:'Set PIN', removePin:'Remove PIN',
    enterPin:'Enter your PIN', newPin:'Choose 4 numbers', confirmPin:'Enter the same 4 numbers', pinWrong:'Wrong PIN. Try again.',
    pinMismatch:'The numbers did not match. Start again.', forgotPin:'Forgot PIN', forgotSub:'Type the phone number saved in Settings.',
    needShopPhone:'Add your phone number in Shop details first. You need it if you forget the PIN.',
    backupAsk:'Keep your records safe', backupAskBody:'You have 10 records now. Save a backup file to WhatsApp, Google Drive or iCloud. If this phone is lost, you can bring everything back.',
    notNow:'Not now', restoreCheck:'This backup has', replaceAll:'Replace my records', badFile:'This file is not a Paychase backup.',
    restored:'Records restored', peopleL:'people', creditsL:'credits', paymentsL:'payments', photosL:'photos',
    shopQ:'What is your shop called?', shopSub:'Customers see this on invoices and reminders.', shopPh:'Shop name',
    shopPhotoQ:'Add a shop photo or logo', currencyQ:'Which money do you use?', currencySub:'You choose this once.', start:'Start',
    invoice:'INVOICE', receipt:'RECEIPT', customer:'Customer', date:'Date', amount:'Amount', amountPaid:'Amount paid', balance:'Balance', paidSoFar:'Paid so far',
    shareImg:'Share', saveImg:'Save image', savePdf:'Save PDF',
    about:'About', aboutSub:'Test version. All features unlocked. Records stay on this phone.',
    demo:'See sample customers', demoSub:'Fill the book with sample records to practise.', demoRemove:'Remove sample customers',
    today_:'Today', yesterday:'Yesterday', close:'Close', done:'Done',
    remindDue:n=> n===1?'1 person to remind today':`${n} people to remind today`, openRemind:'Open the list',
    hearHome:(tot,n,l)=>`People owe you ${tot}. ${n} people. ${l} late. Press orange Credit when you give on credit. Press green Payment when money comes in. Press blue Remind to send a polite message.`,
    noPhone:'No number', installHint:'Add Paychase to your Home Screen so your records are kept safe.',
    cantShare:'Sharing is not available here. Use Save image.',
    tooMany:'Too many digits.',
    goodMorning:'Good morning', goodAfternoon:'Good afternoon', goodEvening:'Good evening', whoOwes:'Who owes you',
    tipTotal:'Total money people still owe you. Tap to open My money.', tipPerson:'What this customer still owes you.',
    tipCredit:'Record what someone owes you: goods on credit, or the balance after a deposit.',
    tipPay:'Record money a customer paid you. It comes off what they owe.',
    tipRemind:'Send a polite WhatsApp or SMS reminder. The number shows who is due today.',
    tipMoney:'See credit given, money paid and what is still owed.',
    tipShop:'Shop details, language, voice, look, backup and PIN.',
    tipNumber:'Add or change this customer’s phone number. The old number stays in the history.',
    pickDay:'Pick a day', pickDaySub:'The day they promised', useDay:'Use this day', tomorrow:'Tomorrow',
    dueTitle:'Pay day', dueSub:'These customers promised to pay. Check each message, then send it yourself.',
    promisedToday:'Promised today', promisedLate:d=>`Promised ${d} · late`, reviewSend:'Review and send', notNowAll:'Not now',
    newPromiseQ:'Did they give a new pay day?', newPromiseSub:'Paychase will remind you on that day.', noNewDay:'No new day',
    changePayDay:'Change pay day', promised:d=>`Promised to pay: ${d}`, promiseSaved:d=>`Pay day set: ${d}`,
    notif:'Pay day notifications', notifSub:'A pop-up on the day a customer promised to pay. Messages are never sent without you.',
    turnOn:'Turn on', notifOnTxt:'On', notifBlocked:'Blocked. Allow notifications for Paychase in your phone settings.', notifNA:'This phone cannot show them from a web app. Paychase shows the pay-day list when you open it.',
    notifAskTitle:'Get a reminder on pay day?', notifAskBody:'On the day they promised to pay, Paychase will pop up with a polite message ready. Nothing is sent until you say so.',
    notifBody:'Pay day: you have customers to remind today.',
    notes:'Notifications', notesTip:'Things waiting for you: pay days, transfer alerts and backup.',
    needsAction:'Needs your action', doneToday:'Done today', upToDate:'You are up to date', upToDateSub:'Nothing needs your action now. New pay days and alerts will show here.',
    noteNew:'New', notePayDay:p=>`Pay day: ${p}`, noteAlert:p=>`Did the alert enter? ${p}`,
    noteBackup:'Save a backup of your records', noteBackupSub:d=> d?`Last backup: ${d}. Save one every week.`:'You have never saved a backup. If this phone is lost, records are lost.',
    doneRem:(p,c)=>`Reminded ${p} by ${c}`, donePaid:(p,x)=>`${p} paid ${x}`, doneSkip:p=>`Skipped ${p} for today`, doneLater:p=>`${p}: remind later`,
    hear:'Tap to hear', stop:'Stop', voiceOn:'Voice on', voiceOff:'Voice off', theme:'Look', auto:'Auto', light:'Light', dark:'Dark', storageOff:'This browser is not saving records. Open Paychase from your Home Screen.',
    errPhoto:'Photo could not be read.', errSave:'Could not save. Try again.', errDoc:'Could not make the document.',
    invThanks:'Thank you for your business.', rcptThanks:'Payment received. Thank you.', madeWith:'Made with Paychase', yourShop:'your shop', ariaActions:'Actions',
    resetLang:'Reset to English', resetSub:'Go back to the default language.', resetDone:'Language reset to English',
    curNaira:'Naira', curCedi:'Cedi', curShilling:'Shilling', curCFA:'CFA franc', curDollar:'Dollar',
    sayNaira:'naira', sayCedi:'cedis', sayShilling:'shillings', sayCFA:'francs', sayDollar:'dollars',
    lnEn:'English', lnPcm:'Pidgin', lnHa:'Hausa', lnFr:'French', lnYo:'Yoruba', lnIg:'Igbo', draftNote:'Draft wording, being checked by a native speaker.',
    easy:'Easy to use', textSize:'Text size', sizeNormal:'Normal', sizeLarge:'Large', hand:'Hand you use', handRight:'Right', handLeft:'Left', handSub:'Back and Next sit on the side your thumb reaches.', swipeHint:'Tip: swipe from the left edge to go back.', guide:'Quick guide', guideSub:'How Paychase gets your money back, step by step.', tipGuide:'A picture guide to the main steps of Paychase.', g1t:'Write what they owe', g1b:'Tap Credit. Choose the person, what it is for, the full price and any deposit.', g2t:'Set the pay day', g2b:'Pick the day they promised to pay. Paychase remembers it for you.', g3t:'Paychase reminds you', g3b:'On pay day, the bell and a pop-up show you who to remind.', g4t:'Send a polite reminder', g4b:'Check the ready message, then send it by WhatsApp or SMS. Nothing is sent without you.', g5t:'Record the payment', g5b:'When money comes, tap Payment. For a transfer, check that the alert entered first.', g6t:'Recover what’s yours', g6b:'The balance updates by itself. When it reaches zero, they have paid everything.', tryIt:'Try it', loopNote:'Repeat for every customer who owes you.', guideStart:'Start with Credit', stepN:n=>`Step ${n}`, menu:'Menu', closeMenu:'Close menu', owesYou:'Owes you', seeAll:'See all', spotDue:'Remind today', spotNew:'Newest', seeWho:'See who owes', tipOwing:'Everyone who still owes you, and how much.', fAll:'All', fLate:'Late', fSoon:'Due this week', fLater:'Later', fNoDate:'No date', sortBy:'Sort', sBig:'Biggest', sLate:'Most late', sOld:'Oldest', daysLate:n=> n===1?'1 day late':`${n} days late`, dueOn:d=>`Due ${d}`, paidOf:(a,b)=>`${a} paid of ${b}`, moreItems:n=>`+${n} more`, owingSum:(n,l)=>`${n} people · ${l} late`, oldestDebt:'Oldest debt', nobodyHere:'Nobody in this group.', allPaidUp:'Everyone has paid. Nobody owes you.', home:'Home', stepOf:(a,b)=>`Step ${a} of ${b}`, leaveQ:'Leave without saving?', leaveSub:'What you entered on these steps will not be kept.', leave:'Leave', keepGoing:'Keep going',
    /* v15: New sale */
    newSale:'New sale', tipCredit:'Start a new sale: record what it is for and the full price. If they pay all, share a receipt; if not, Paychase tracks the balance.',
    creditGiven:'Total sales', equation:'Total sales = Paid + Still owing',
    emptyBody:'Press New sale when you sell or finish a job — paid in full, part paid, or on credit.',
    hearHome:(tot,n,l)=>`People owe you ${tot}. ${n} people. ${l} late. Open the menu and press New sale when you sell. Press Payment when money comes in. Press Remind to send a polite message.`,
    g1t:'Start a new sale', g1b:'Tap New sale. Choose the customer, what it is for and the full price.', guideStart:'Start a new sale',
    payNowQ:'The customer made…', payNowSub:'', payAll:'Full payment', payAllSub:(a)=>`${a}, nothing owed`, payPart:'Part payment', payPartSub:(a)=>`Some of ${a}, the rest is owed`, payNone:'No payment yet', payNoneSub:(a)=>`${a} owed`, sentAll:'The customer made full payment.', sentPart:'The customer made part payment.', sentNone:'The customer has made no payment yet.', chkAll:(n,a)=>`${n} made full payment: ${a}.`, chkPart:(n,a,b)=>`${n} made part payment: ${a}. Balance: ${b}.`, chkNone:(n,b)=>`${n} has made no payment yet. Balance: ${b}.`,
    walkIn:'Walk-in customer', walkInSub:'Paid in full now — no name needed', walkInOnlyFull:'A walk-in customer must pay in full. To sell on credit, go back and add their name or number.',
    paidFull:'Full payment', saleSaved:'Sale saved', docsSub:'Share it with the customer now, or later from their page.', shareWa:'Share on WhatsApp', docReceipt:'Receipt', docInvoice:'Invoice for the balance',
    bizProfile:'Business profile', bizProfileSub:'Shown on every receipt and invoice.', bizAddress:'Address', bizReg:'CAC number (RC or BN)', bankName:'Bank', acctNo:'Account number', acctName:'Account name', receiptNote:'Note on receipts', receiptNotePh:'Thank you for your patronage.', payTo:'Pay to', logo:'Logo',
    addItems:'List items instead', itemsHint:'Add each item, how many and the price for one.', itemDesc:'Item', itemQty:'Qty', itemPrice:'Price', addRow:'Add another item', itemsTotal:'Total', needItem:'Add at least one item with a price.', itemCol:'Item', qtyCol:'Qty', priceCol:'Price', totalCol:'Total', paidStamp:'PAID', regNo:'Reg. no.',
    /* v16: brand files */
    brandFiles:'Logo, signature and stamp', brandFilesSub:'Printed on every receipt and invoice. A PNG with a clear background looks best. A photo on plain white paper also works: Paychase removes the white.',
    signature:'Signature', stamp:'Stamp', signName:'Name under signature', signNamePh:'e.g. Ada Okafor, CEO', authSign:'Authorised signature', upload:'Upload', removeImg:'Remove', imgCleaned:'White background removed', imgTooSmall:'This picture is too small. Use a clearer one.',
    bizEmail:'Email', bizSocial:'Social media', bizSocialPh:'@yourshop on Instagram, TikTok', bizWebsite:'Website', shopPic:'Shop picture (Home screen)', contactUs:'Contact', previewDoc:'Preview a receipt', sampleCustomer:'Sample customer', sampleItem:'Sample item',
    /* v21: today, discount, VAT, VAT check, My business */
    myMoney:'My business', today_p:'Today',
    giveDiscount:'Give a discount', discount:'Discount', discountQ:'How much discount?', pctTab:'% off', amtTab:'₦ off', otherPct:'Other %', applyDisc:'Apply', removeDisc:'No discount', discBig:'That is more than half off. Are you sure?', discYes:'Yes, apply it', discFree:'A discount cannot be the full price.', subtotal:'Subtotal', total:'Total', discountsGiven:'Discounts given',
    vatLbl:(r)=>`VAT ${r}%`, vatIncl:(r)=>`VAT ${r}% included`, vatAdd:(r)=>`+ VAT ${r}%`, vatOff:'No VAT on this sale', vatOfWhich:(r)=>`of which VAT ${r}%`, taxInvoice:'TAX INVOICE', tin:'TIN',
    tax:'Tax', vatReg:'I am registered for VAT', vatTin:'Tax ID (TIN)', vatRate:'VAT rate (%)', vatPrices:'My prices', vatInclOpt:'Already include VAT', vatAddOpt:'Add VAT on top', vatNotOn:'VAT is off. Most small businesses do not charge VAT.',
    vatCheck:'Check if VAT applies to me', vatCheckAgain:'Check again', sales12:'Sales recorded in the last 12 months', vatLimitNote:(l)=>`Businesses under ${l} a year are exempt from VAT.`,
    vq1:'How much does your business sell in one year?', vq1sub:'Choose the closest. A guess is fine.', vb1:'Under ₦50 million', vb2:'₦50 million to ₦100 million', vb3:'Over ₦100 million', vb4:'I am not sure',
    vq2:'Are you a lawyer, accountant, doctor, consultant or similar professional?', vq3:'Are you already registered for VAT?', yes:'Yes', no:'No',
    vrExempt:'Your business does not need to charge VAT.', vrExemptSub:(l)=>`Small businesses with sales under ${l} a year are exempt under the Nigeria Tax Act 2025. Do not add VAT to your receipts.`,
    vrClose:'You do not need to charge VAT yet.', vrCloseSub:(l)=>`You are still under ${l} a year. Paychase will tell you if your recorded sales get close.`,
    vrMust:'You probably need to register for VAT.', vrMustSub:'Register with the Nigeria Revenue Service. When you have your Tax ID, come back and switch VAT on.',
    vrUnsure:'Keep VAT off for now.', vrUnsureSub:(l)=>`Ask an accountant or the tax office if you think your sales are over ${l} a year.`,
    vrReg:'VAT is ready to switch on.', vrRegSub:'Enter your Tax ID below. Receipts will show VAT.', notAdvice:'This is a guide, not tax advice.', turnOnVat:'Switch VAT on',
    vatCard:'VAT', vatOnSales:'VAT on sales', vatUnpaid:'VAT in money customers still owe', vatFile:(m,d)=>`File ${m} VAT by ${d}`, vatSummary:'Download VAT summary', thisMonthS:'This month', lastMonthS:'Last month', vatOnlySales:'VAT on your sales only. VAT you paid on purchases is not taken off.',
    noteVatClose:'Your sales are close to the VAT limit', noteVatCloseSub:(a,l)=>`${a} recorded in 12 months. Over ${l} you may need to register for VAT.`, noteVatOver:'Your sales are over the VAT limit', noteVatOverSub:(a)=>`${a} recorded in 12 months. You may need to register for VAT.`, noteVatFile:(m,a,d)=>`${m} VAT: ${a}. File by ${d}.`, open_:'Open',
    /* v22: Money out */
    moneyOut:'Money out', tipOut:'Record money you spent: stock, transport, rent, food. Paychase shows what is left in your hand.',
    outHowMuch:'How much did you spend?', outWhatQ:'What was it for?', outWhatSub:'Tap one.', outNoteQ:'What was it? (optional)', outHowQ:'How did you pay?', outNotePh:'e.g. Generator fuel',
    cGoods:'Goods to sell', cTransport:'Transport', cRent:'Shop rent / levy', cWorkers:'Workers', cFood:'Food', cPhone:'Phone / data', cHome:'Home / family', cOther:'Other',
    yesterdayS:'Yesterday', spentSaved:(a)=>`Saved · ${a} spent`,
    moneyIn:'Money in', moneyAtHand:'Money at hand', cashL:'Cash', bankL:'In bank', restockNote:(a)=>`${a} went on goods to sell. That money is now in your stock, not lost.`, spentOn:'Where the money went', noSpendYet:'No money out recorded for this period.', moneyAtHandSay:(i,o,h)=>`Money in ${i}. Money out ${o}. Money at hand ${h}.`, salesSect:'Sales',
    noteSpend:'Did you spend any money today?', noteSpendSub:'Record it so your money at hand stays correct.', noSpendToday:'No spending today',
    descCol:'Description', amtCol:'Amount',
    contactL:'Contact', onWa:'This number is on WhatsApp', callWa:'Call / WhatsApp', socialAccts:'Social media accounts', addSocial:'Add another account', handlePh:'@yourshop', platform:'Platform', removeL:'Remove',
    toneL:'Tone', toneGentle:'Gentle', toneFirm:'Firm', smsShort:'SMS sends a shorter version of this message.',
  },
  pcm: {
    langName:'Naijá Pidgin', langSub:'Touch am make you hear',
    greet:'Welcome to Paychase. I go help you remember who dey owe you, and help you collect your money.',
    credit:'Credit', payment:'Dem pay me', remind:'Remind dem',
    stillOwing:'Dem still dey owe', creditGiven:'Credit wey I give', paid:'Dem don pay', myMoney:'My money', myShop:'Settings',
    peopleOwe:n=> n===1?'1 person dey owe you':`${n} people dey owe you`, lateN:n=>`${n} don pass time`, late:'Don pass time',
    search:'Find name, shop, number or wetin dem take',
    emptyTitle:'Nobody dey owe you yet', emptyBody:'When person dey owe you — market for credit, or balance after deposit — press Credit.',
    noMatch:'Nobody match wetin you find.',
    whoTook:'Who be the customer?', whoPaid:'Who pay?', recent:'People wey you see last', owingPeople:'People wey dey owe',
    newPerson:'New person', phoneQ:'Their phone number', nameQ:'Wetin be their name?', bizQ:'Their shop name',
    phoneSub:'Number easy pass. You fit skip.', nameSub:'The name wey you dey call am.', bizSub:'If e get shop or business.',
    moreDetails:'More details', descQ:'Something wey go make you remember am', descPh:'Like tall man, blue kiosk',
    skip:'Skip', next:'Next', back:'Back', fromContacts:'Choose from contacts',
    needOne:'Put number or name first.',
    sameQ:'Na the same person?', sameSub:'Person wey get this name or number dey your book already.',
    yesSame:'Yes, na am', noNew:'No, na new person',
    whatQ:'Wetin dem dey pay for?', whatSub:'Market, work or service.', whatPh:'Like wedding pictures, 2 bags of rice', addPhoto:'Snap am', changePhoto:'Change picture', removePhoto:'Remove picture',
    needWhat:'Choose, write or snap wetin e be for.',
    howMuch:'How much be the full price?', howMuchSub:'The whole money, before any deposit.', howMuchPaid:'How much dem pay?',
    depositQ:'Dem pay anything now?', depositSub:'Deposit or part payment.', depNo:'No, dem never pay', depNoSub:'Dem dey owe the full price', depYes:'Yes, dem pay part', depYesSub:'Write the deposit now',
    depAmtQ:'How much dem pay?', fullPriceIs:x=>`Full price: ${x}`, depTooBig:'This one reach the full price or pass am. Nothing go remain to owe. Change the amount?',
    whenBalQ:'When dem go pay the balance?', fullPrice:'Full price', paidNow:'Wetin dem pay now', deposit:'Part payment', half:'Half', owesNow:'Wetin dem dey owe now',
    whenQ:'When dem go pay?', today:'Today', nextWeek:'Next week', endMonth:'Month end', noDate:'No date',
    checkQ:'E correct?', save:'Save am', saved:'E don save', cancel:'Cancel am', cancelled:'E don cancel',
    fullPayment:'Pay all', howPaid:'How dem take pay?', cash:'Cash', transfer:'Transfer', other:'Other one',
    alertQ:'Alert don enter?', alertSub:'Check your bank app or SMS first. Fake alert plenty.',
    yesEntered:'Yes, e don enter', notYet:'E never enter', itArrived:'E don enter', itDidNot:'E no enter',
    waiting:'We dey wait', rejected:'E no enter', addProof:'Picture of the alert (if you wan)',
    moreThanOwe:'This one pass wetin dem owe. Change the amount?', changeAmount:'Change amount',
    moreThanOweNow:'This one don pass wetin dem owe now. Cancel am and write the correct amount.',
    paidSentence:(p,x,y)=>`${p} don pay <em>${x}</em>. Dem still dey owe <strong>${y}</strong>.`,
    waitSentence:(p,x,y)=>`${p} talk say dem send <em>${x}</em>. Dem still dey owe <strong>${y}</strong> until alert enter.`,
    givenOn:'Day wey you give', payBy:'Pay before', noDateShort:'No date', ref:'Ref',
    remindToday:'Remind dem today', everyoneOwing:'Everybody wey dey owe', nobodyToday:'Nobody don pass time today.',
    remindNow:'Remind am now', later:'Later', skipToday:'Leave am today', in4h:'After 4 hours', tomorrowAm:'Tomorrow morning', laterQ:'When you wan remind dem?',
    addNumber:'Put number make you fit remind am', sendTo:'Send am to', change:'Change', message:'Message', whatsapp:'WhatsApp', sms:'SMS',
    msgSub:'You fit change the words. Nothing go send until you press Send.',
    didSend:'You don send am?', yes:'Yes', no:'No', lastReminded:'Last time you remind', neverReminded:'You never remind am',
    changeNumber:'Change number', newNumberQ:'New phone number', numberChanged:(a,b)=>`Number don change: ${a} → ${b}`, numberAdded:n=>`Number don enter: ${n}`,
    shareInvoice:'Send invoice', shareReceipt:'Send receipt', cancelThis:'Cancel am',
    whyCancel:'Why you wan cancel am?', rWrongAmount:'Wrong amount', rWrongPerson:'Wrong person', rMistake:'Mistake', rUndo:'You cancel am as you save',
    blockedDebt:'Payment dey on top this credit. Cancel the payment first.',
    reminderVia:c=>`You don remind am for ${c}`, cancelledRec:r=>`E don cancel · ${r}`,
    thisWeek:'This week', thisMonth:'This month', thisYear:'This year', allTime:'From beginning',
    owedTodayNote:'Wetin dem still dey owe na today own.', equation:'Credit wey I give = Dem don pay + Dem still dey owe',
    shopDetails:'Shop details', shopName:'Shop name', shopPhoto:'Shop picture or logo', shopPhone:'Your phone number', currency:'Money',
    appLang:'App language', remLang:'Reminder language', voice:'Talk when I touch', on:'On', off:'Off',
    dailyTime:'Time to remind every day', dailySub:'The list go show when you open Paychase after this time.',
    backup:'Backup', backupSub:'Save one file wey get all your records and pictures. Keep am for WhatsApp, Google Drive or iCloud.',
    saveBackup:'Save backup file', restore:'Bring back from file', lastBackup:'Last backup',
    pin:'PIN lock', pinSub:'Ask for 4 numbers when Paychase open.', setPin:'Set PIN', removePin:'Remove PIN',
    enterPin:'Put your PIN', newPin:'Choose 4 numbers', confirmPin:'Put the same 4 numbers again', pinWrong:'PIN no correct. Try again.',
    pinMismatch:'The numbers no match. Start again.', forgotPin:'I forget PIN', forgotSub:'Type the phone number wey you save for Settings.',
    needShopPhone:'Put your phone number for Shop details first. You go need am if you forget PIN.',
    backupAsk:'Keep your records safe', backupAskBody:'You don get 10 records now. Save backup file for WhatsApp, Google Drive or iCloud. If phone lost, you fit bring everything back.',
    notNow:'No be now', restoreCheck:'This backup get', replaceAll:'Change my records to this one', badFile:'This file no be Paychase backup.',
    restored:'Records don come back', peopleL:'people', creditsL:'credits', paymentsL:'payments', photosL:'pictures',
    shopQ:'Wetin be your shop name?', shopSub:'Customers go see am for invoice and reminder.', shopPh:'Shop name',
    shopPhotoQ:'Add shop picture or logo', currencyQ:'Which money you dey use?', currencySub:'You go choose am once.', start:'Start',
    invoice:'INVOICE', receipt:'RECEIPT', customer:'Customer', date:'Date', amount:'Amount', amountPaid:'Money wey dem pay', balance:'Balance', paidSoFar:'Wetin dem don pay',
    shareImg:'Send', saveImg:'Save picture', savePdf:'Save PDF',
    about:'About', aboutSub:'Test version. Everything dey open. Records dey only for this phone.',
    demo:'See sample customers', demoSub:'Fill the book with sample records make you practise.', demoRemove:'Remove sample customers',
    today_:'Today', yesterday:'Yesterday', close:'Close', done:'Done',
    remindDue:n=> n===1?'1 person to remind today':`${n} people to remind today`, openRemind:'Open the list',
    hearHome:(tot,n,l)=>`People dey owe you ${tot}. ${n} people. ${l} don pass time. Press orange Credit when you give credit. Press green Dem pay me when money enter. Press blue Remind dem to send better message.`,
    noPhone:'No number', installHint:'Put Paychase for your Home Screen so your records go dey safe.',
    cantShare:'You no fit send from here. Use Save picture.',
    tooMany:'The numbers too many.',
    goodMorning:'Good morning o', goodAfternoon:'Good afternoon o', goodEvening:'Good evening o', whoOwes:'Who dey owe you',
    tipTotal:'All the money wey people still dey owe you. Touch am to open My money.', tipPerson:'Wetin this customer still dey owe you.',
    tipCredit:'Write wetin person dey owe you: market for credit, or balance after deposit.',
    tipPay:'Write money wey customer don pay you. E go comot from wetin dem owe.',
    tipRemind:'Send better WhatsApp or SMS reminder. The number na people wey dem time reach today.',
    tipMoney:'See credit wey you give, money wey dem don pay, and wetin remain.',
    tipShop:'Your shop details, language, voice, how e go look, backup and PIN.',
    tipNumber:'Add or change this customer number. The old number go still dey for history.',
    pickDay:'Choose the day', pickDaySub:'The day wey dem promise', useDay:'Use this day', tomorrow:'Tomorrow',
    dueTitle:'Pay day don reach', dueSub:'These people promise to pay. Check the message, then send am yourself.',
    promisedToday:'Dem promise today', promisedLate:d=>`Dem promise ${d} · e don pass`, reviewSend:'Check am, send am', notNowAll:'No be now',
    newPromiseQ:'Dem give new day to pay?', newPromiseSub:'Paychase go remind you that day.', noNewDay:'No new day',
    changePayDay:'Change pay day', promised:d=>`Dem promise to pay: ${d}`, promiseSaved:d=>`Pay day: ${d}`,
    notif:'Pay day notification', notifSub:'E go pop up the day wey customer promise to pay. Nothing go send without you.',
    turnOn:'Turn am on', notifOnTxt:'E don on', notifBlocked:'E don block. Allow notification for Paychase for your phone settings.', notifNA:'This phone no fit show am from web app. Paychase go show the pay day list when you open am.',
    notifAskTitle:'You want reminder for pay day?', notifAskBody:'The day wey dem promise to pay, Paychase go pop up with better message ready. Nothing go send until you agree.',
    notifBody:'Pay day: people dey wey you go remind today.',
    notes:'Notification', notesTip:'Things wey dey wait for you: pay day, transfer alert and backup.',
    needsAction:'E need your hand', doneToday:'Wetin you don do today', upToDate:'Everything don clear', upToDateSub:'Nothing dey wait for you now. New pay day and alert go show here.',
    noteNew:'New', notePayDay:p=>`Pay day: ${p}`, noteAlert:p=>`Alert don enter? ${p}`,
    noteBackup:'Save backup of your records', noteBackupSub:d=> d?`Last backup: ${d}. Save one every week.`:'You never save backup. If phone lost, records go lost.',
    doneRem:(p,c)=>`You don remind ${p} for ${c}`, donePaid:(p,x)=>`${p} don pay ${x}`, doneSkip:p=>`You leave ${p} for today`, doneLater:p=>`${p}: remind later`,
    hear:'Touch am make you hear', stop:'Stop am', voiceOn:'Voice don on', voiceOff:'Voice don off', theme:'How e go look', auto:'Follow phone', light:'Light', dark:'Dark', storageOff:'This browser no dey save records. Open Paychase from your Home Screen.',
    errPhoto:'Picture no open.', errSave:'E no save. Try again.', errDoc:'Invoice no fit come out.',
    invThanks:'Thank you for your patronage.', rcptThanks:'Money don enter. Thank you.', madeWith:'Na Paychase make am', yourShop:'your shop', ariaActions:'Actions',
    resetLang:'Go back to English', resetSub:'Return to the first language.', resetDone:'Language don go back to English',
    curNaira:'Naira', curCedi:'Cedi', curShilling:'Shilling', curCFA:'CFA franc', curDollar:'Dollar',
    sayNaira:'naira', sayCedi:'cedis', sayShilling:'shillings', sayCFA:'francs', sayDollar:'dollars',
    lnEn:'English', lnPcm:'Pidgin', lnHa:'Hausa', lnFr:'French', lnYo:'Yoruba', lnIg:'Igbo', draftNote:'Draft words, native speaker go check am.',
    easy:'Make am easy', textSize:'Size of writing', sizeNormal:'Normal', sizeLarge:'Big', hand:'Hand wey you dey use', handRight:'Right', handLeft:'Left', handSub:'Back and Next go dey the side wey your thumb fit reach.', swipeHint:'Tip: drag from the left side to go back.', guide:'Quick guide', guideSub:'How Paychase dey help you collect your money, step by step.', tipGuide:'Picture guide for the main steps of Paychase.', g1t:'Write wetin dem owe', g1b:'Press Credit. Choose the person, wetin e be for, the full price and any deposit.', g2t:'Set the pay day', g2b:'Choose the day wey dem promise to pay. Paychase go remember am for you.', g3t:'Paychase go remind you', g3b:'For pay day, the bell and pop-up go show you who to remind.', g4t:'Send better reminder', g4b:'Check the message wey don ready, then send am for WhatsApp or SMS. Nothing go send without you.', g5t:'Write the payment', g5b:'When money enter, press Dem pay me. For transfer, check say alert don enter first.', g6t:'Collect wetin be your own', g6b:'The balance go change by itself. When e reach zero, dem don pay everything.', tryIt:'Try am', loopNote:'Do am for every customer wey dey owe you.', guideStart:'Start with Credit', stepN:n=>`Step ${n}`, menu:'Menu', closeMenu:'Close menu', owesYou:'Dem dey owe you', seeAll:'See all', spotDue:'Remind am today', spotNew:'The newest', seeWho:'See who dey owe', tipOwing:'Everybody wey still dey owe you, and how much.', fAll:'All', fLate:'Don pass time', fSoon:'Due this week', fLater:'Later', fNoDate:'No date', sortBy:'Arrange', sBig:'Biggest', sLate:'Most late', sOld:'Oldest', daysLate:n=> n===1?'1 day don pass':`${n} days don pass`, dueOn:d=>`Pay day ${d}`, paidOf:(a,b)=>`Dem don pay ${a} out of ${b}`, moreItems:n=>`+${n} more`, owingSum:(n,l)=>`${n} people · ${l} don pass time`, oldestDebt:'Oldest debt', nobodyHere:'Nobody dey this group.', allPaidUp:'Everybody don pay. Nobody dey owe you.', home:'Home', stepOf:(a,b)=>`Step ${a} of ${b}`, leaveQ:'You wan comot without saving?', leaveSub:'Wetin you don write for these steps no go stay.', leave:'Comot', keepGoing:'Continue',
    newSale:'New sale', tipCredit:'Start new sale: write wetin e be for and the full price. If dem pay all, send receipt; if no be so, Paychase go follow the balance.',
    creditGiven:'All sales', equation:'All sales = Dem don pay + Dem still dey owe',
    emptyBody:'Press New sale when you sell or finish work — dem pay all, pay part, or na credit.',
    hearHome:(tot,n,l)=>`People dey owe you ${tot}. ${n} people. ${l} don pass time. Open menu, press New sale when you sell. Press Dem pay me when money enter. Press Remind dem to send better message.`,
    g1t:'Start new sale', g1b:'Press New sale. Choose the customer, wetin e be for and the full price.', guideStart:'Start new sale',
    payNowQ:'Customer pay…', payNowSub:'', payAll:'Full payment', payAllSub:(a)=>`${a}, nothing remain`, payPart:'Part payment', payPartSub:(a)=>`Small out of ${a}, the rest na debt`, payNone:'Nothing yet', payNoneSub:(a)=>`Dem dey owe ${a}`, sentAll:'Customer pay full payment.', sentPart:'Customer pay part payment.', sentNone:'Customer never pay anything.', chkAll:(n,a)=>`${n} pay full payment: ${a}.`, chkPart:(n,a,b)=>`${n} pay part payment: ${a}. Balance: ${b}.`, chkNone:(n,b)=>`${n} never pay anything. Balance: ${b}.`,
    walkIn:'Walk-in customer', walkInSub:'Dem pay all now — no need for name', walkInOnlyFull:'Walk-in customer must pay all. If na credit, go back put their name or number.',
    paidFull:'Full payment', saleSaved:'Sale don save', docsSub:'Send am give customer now, or later from their page.', shareWa:'Send for WhatsApp', docReceipt:'Receipt', docInvoice:'Invoice for the balance',
    bizProfile:'Business profile', bizProfileSub:'E go show for every receipt and invoice.', bizAddress:'Address', bizReg:'CAC number (RC or BN)', bankName:'Bank', acctNo:'Account number', acctName:'Account name', receiptNote:'Note for receipt', receiptNotePh:'Thank you for your patronage.', payTo:'Pay into', logo:'Logo',
    addItems:'List the items', itemsHint:'Put each item, how many and price for one.', itemDesc:'Item', itemQty:'How many', itemPrice:'Price', addRow:'Add another item', itemsTotal:'Total', needItem:'Put at least one item wey get price.', itemCol:'Item', qtyCol:'Qty', priceCol:'Price', totalCol:'Total', paidStamp:'PAID', regNo:'Reg. no.',
    brandFiles:'Logo, signature and stamp', brandFilesSub:'E go show for every receipt and invoice. PNG wey get clear background fine pass. Photo for white paper go work too: Paychase go comot the white.',
    signature:'Signature', stamp:'Stamp', signName:'Name under signature', signNamePh:'e.g. Ada Okafor, CEO', authSign:'Signature wey get power', upload:'Upload', removeImg:'Comot am', imgCleaned:'White background don comot', imgTooSmall:'This picture too small. Use better one.',
    bizEmail:'Email', bizSocial:'Social media', bizSocialPh:'@yourshop for Instagram, TikTok', bizWebsite:'Website', shopPic:'Shop picture (Home screen)', contactUs:'Contact', previewDoc:'See sample receipt', sampleCustomer:'Sample customer', sampleItem:'Sample item',
    myMoney:'My business', today_p:'Today',
    giveDiscount:'Give discount', discount:'Discount', discountQ:'How much discount?', pctTab:'% off', amtTab:'₦ off', otherPct:'Other %', applyDisc:'Use am', removeDisc:'No discount', discBig:'E pass half of the price. You sure?', discYes:'Yes, use am', discFree:'Discount no fit be the full price.', subtotal:'Subtotal', total:'Total', discountsGiven:'Discount wey you give',
    vatLbl:(r)=>`VAT ${r}%`, vatIncl:(r)=>`VAT ${r}% dey inside`, vatAdd:(r)=>`+ VAT ${r}%`, vatOff:'No VAT for this sale', vatOfWhich:(r)=>`VAT ${r}% dey inside`, taxInvoice:'TAX INVOICE', tin:'TIN',
    tax:'Tax', vatReg:'I don register for VAT', vatTin:'Tax ID (TIN)', vatRate:'VAT rate (%)', vatPrices:'My prices', vatInclOpt:'VAT don dey inside', vatAddOpt:'Add VAT on top', vatNotOn:'VAT dey off. Most small business no dey charge VAT.',
    vatCheck:'Check if VAT concern me', vatCheckAgain:'Check again', sales12:'Sales wey you record for last 12 months', vatLimitNote:(l)=>`Business wey no reach ${l} for one year no need VAT.`,
    vq1:'How much your business dey sell for one year?', vq1sub:'Choose the one wey near. Guess fit work.', vb1:'Under ₦50 million', vb2:'₦50 million to ₦100 million', vb3:'Pass ₦100 million', vb4:'I no sure',
    vq2:'You be lawyer, accountant, doctor, consultant or similar professional?', vq3:'You don register for VAT?', yes:'Yes', no:'No',
    vrExempt:'Your business no need to charge VAT.', vrExemptSub:(l)=>`Small business wey no reach ${l} for one year no need VAT under Nigeria Tax Act 2025. No add VAT for your receipt.`,
    vrClose:'You no need charge VAT yet.', vrCloseSub:(l)=>`You never reach ${l} for one year. Paychase go tell you if your sales near am.`,
    vrMust:'E be like say you need register for VAT.', vrMustSub:'Register with Nigeria Revenue Service. When you get Tax ID, come back on VAT.',
    vrUnsure:'Leave VAT off for now.', vrUnsureSub:(l)=>`Ask accountant or tax office if you think say your sales pass ${l} for one year.`,
    vrReg:'VAT ready to on.', vrRegSub:'Put your Tax ID below. Receipt go show VAT.', notAdvice:'Na guide be this, no be tax advice.', turnOnVat:'On VAT',
    vatCard:'VAT', vatOnSales:'VAT for sales', vatUnpaid:'VAT inside money wey people still owe', vatFile:(m,d)=>`File ${m} VAT before ${d}`, vatSummary:'Download VAT summary', thisMonthS:'This month', lastMonthS:'Last month', vatOnlySales:'Na VAT for your sales only. VAT wey you pay when you buy no dey removed.',
    noteVatClose:'Your sales don near VAT limit', noteVatCloseSub:(a,l)=>`${a} for 12 months. If e pass ${l} you fit need register for VAT.`, noteVatOver:'Your sales don pass VAT limit', noteVatOverSub:(a)=>`${a} for 12 months. You fit need register for VAT.`, noteVatFile:(m,a,d)=>`${m} VAT: ${a}. File before ${d}.`, open_:'Open',
    moneyOut:'Money wey comot', tipOut:'Write money wey you spend: goods, transport, rent, food. Paychase go show wetin remain for your hand.',
    outHowMuch:'How much you spend?', outWhatQ:'Wetin you spend am for?', outWhatSub:'Press one.', outNoteQ:'Wetin e be? (no must)', outHowQ:'How you pay?', outNotePh:'e.g. Gen fuel',
    cGoods:'Goods to sell', cTransport:'Transport', cRent:'Shop rent / levy', cWorkers:'Workers', cFood:'Food', cPhone:'Phone / data', cHome:'House / family', cOther:'Other',
    yesterdayS:'Yesterday', spentSaved:(a)=>`E don save · you spend ${a}`,
    moneyIn:'Money wey enter', moneyAtHand:'Money for hand', cashL:'Cash', bankL:'For bank', restockNote:(a)=>`${a} go for goods to sell. That money dey your stock now, e no lost.`, spentOn:'Where the money go', noSpendYet:'You never write money wey comot for this time.', moneyAtHandSay:(i,o,h)=>`Money wey enter ${i}. Money wey comot ${o}. Money for hand ${h}.`, salesSect:'Sales',
    noteSpend:'You spend money today?', noteSpendSub:'Write am so your money for hand go correct.', noSpendToday:'I no spend today',
    descCol:'Description', amtCol:'Amount',
    contactL:'Contact', onWa:'This number dey for WhatsApp', callWa:'Call / WhatsApp', socialAccts:'Social media accounts', addSocial:'Add another account', handlePh:'@yourshop', platform:'Platform', removeL:'Comot am',
    toneL:'How e go sound', toneGentle:'Soft', toneFirm:'Strong', smsShort:'SMS go send short version of this message.',
  },
  ha: { /* DRAFT — every string needs native-speaker review before the pilot (PRD §4.1) */
    langName:'Hausa', langSub:'Taɓa don ji',
    greet:'Barka da zuwa Paychase. Zan taimaka maka ka tuna masu bin ka bashi, ka karɓi kuɗinka.',
    credit:'Bashi', payment:'An biya', remind:'Tunatarwa',
    stillOwing:'Sauran bashi', creditGiven:'Bashin da na bayar', paid:'An biya', myMoney:'Kuɗina', myShop:'Saituna',
    peopleOwe:n=>`Kana bin mutum ${n} bashi`, lateN:n=>`${n} sun wuce lokaci`, late:'Ya wuce lokaci',
    search:'Nemi suna, shago, lamba ko kaya',
    emptyTitle:'Babu wanda kake bi bashi tukuna', emptyBody:'Idan wani yana da bashinka — kaya bashi, ko sauran kuɗi bayan kafin-alƙalami — danna Bashi.',
    noMatch:'Babu wanda ya dace da wannan nema.',
    whoTook:'Wane ne abokin ciniki?', whoPaid:'Wa ya biya?', recent:'Mutanen kwanan nan', owingPeople:'Masu bashi',
    newPerson:'Sabon mutum', phoneQ:'Lambar wayarsa', nameQ:'Sunansa', bizQ:'Sunan shagonsa',
    phoneSub:'Lamba ce mafi sauƙi. Za ka iya tsallakewa.', nameSub:'Sunan da kake kiransa da shi.', bizSub:'Shago ko kasuwanci, idan yana da shi.',
    moreDetails:'Ƙarin bayani', descQ:'Wani abu da zai tuna maka da shi', descPh:'Misali: dogon mutum, rumfa shuɗiya',
    skip:'Tsallake', next:'Gaba', back:'Baya', fromContacts:'Zaɓa daga lambobin waya',
    needOne:'Saka lambar waya ko suna da farko.',
    sameQ:'Shi ne mutumin?', sameSub:'Akwai mai wannan suna ko lamba a littafinka.',
    yesSame:'I, shi ne', noNew:'A’a, sabon mutum ne',
    whatQ:'Me suke biya a kai?', whatSub:'Kaya, aiki ko hidima.', whatPh:'Misali: hotunan aure, buhun shinkafa 2', addPhoto:'Ɗauki hoto', changePhoto:'Canza hoto', removePhoto:'Cire hoto',
    needWhat:'Zaɓi, rubuta ko ɗauki hoton abin.',
    howMuch:'Nawa ne cikakken kuɗin?', howMuchSub:'Duka kuɗin, kafin wani biya.', howMuchPaid:'Nawa ya biya?',
    depositQ:'Ya biya wani abu yanzu?', depositSub:'Kafin-alƙalami ko wani ɓangare.', depNo:'A’a, bai biya komai ba', depNoSub:'Yana bin cikakken kuɗin', depYes:'I, ya biya wani ɓangare', depYesSub:'Rubuta abin da ya biya yanzu',
    depAmtQ:'Nawa ya biya?', fullPriceIs:x=>`Cikakken kuɗi: ${x}`, depTooBig:'Wannan ya kai cikakken kuɗin ko ya wuce. Babu sauran bashi. Canza adadin?',
    whenBalQ:'Yaushe zai biya sauran?', fullPrice:'Cikakken kuɗi', paidNow:'Abin da ya biya yanzu', deposit:'Wani ɓangare na kuɗi', half:'Rabi', owesNow:'Bashin da ke kansa yanzu',
    whenQ:'Yaushe zai biya?', today:'Yau', nextWeek:'Mako mai zuwa', endMonth:'Ƙarshen wata', noDate:'Babu rana',
    checkQ:'Daidai ne?', save:'Ajiye', saved:'An ajiye', cancel:'Soke', cancelled:'An soke',
    fullPayment:'Biya duka', howPaid:'Ta yaya ya biya?', cash:'Tsabar kuɗi', transfer:'Tura kuɗi', other:'Wani',
    alertQ:'Sanarwa ta shigo?', alertSub:'Duba manhajar bankinka ko SMS da farko. Sanarwar ƙarya na da yawa.',
    yesEntered:'I, ta shigo', notYet:'Ba ta shigo ba tukuna', itArrived:'Ta shigo', itDidNot:'Ba ta shigo ba',
    waiting:'Ana jira', rejected:'Ba ta shigo ba', addProof:'Hoton sanarwa (ba dole ba)',
    moreThanOwe:'Wannan ya fi bashin da ke kansa. Canza adadin?', changeAmount:'Canza adadi',
    moreThanOweNow:'Yanzu wannan ya fi bashin da ke kansa. Soke shi ka rubuta daidai adadin.',
    paidSentence:(p,x,y)=>`${p} ya biya <em>${x}</em>. Sauran bashi <strong>${y}</strong>.`,
    waitSentence:(p,x,y)=>`${p} ya ce ya tura <em>${x}</em>. Sauran bashi zai zauna <strong>${y}</strong> har sanarwa ta shigo.`,
    givenOn:'Ranar bayarwa', payBy:'Biya kafin', noDateShort:'Babu rana', ref:'Lamba',
    remindToday:'Tunatarwar yau', everyoneOwing:'Duk masu bashi', nobodyToday:'Babu wanda lokacinsa ya yi yau.',
    remindNow:'Tunatar yanzu', later:'Daga baya', skipToday:'Bari yau', in4h:'Bayan awa 4', tomorrowAm:'Gobe da safe', laterQ:'Yaushe za a tunatar da shi?',
    addNumber:'Saka lamba don tunatarwa', sendTo:'Aika zuwa', change:'Canza', message:'Saƙo', whatsapp:'WhatsApp', sms:'SMS',
    msgSub:'Za ka iya canza kalmomin. Ba abin da za a aika sai ka danna Aika.',
    didSend:'Ka aika?', yes:'I', no:'A’a', lastReminded:'Tunatarwa ta ƙarshe', neverReminded:'Ba a tunatar ba tukuna',
    changeNumber:'Canza lamba', newNumberQ:'Sabuwar lambar waya', numberChanged:(a,b)=>`An canza lamba: ${a} → ${b}`, numberAdded:n=>`An saka lamba: ${n}`,
    shareInvoice:'Aika takardar bashi', shareReceipt:'Aika rasit', cancelThis:'Soke wannan',
    whyCancel:'Me ya sa za a soke?', rWrongAmount:'Adadi ba daidai ba', rWrongPerson:'Mutum ba daidai ba', rMistake:'Kuskure', rUndo:'An soke nan da nan bayan ajiyewa',
    blockedDebt:'Akwai biya a kan wannan bashi. Soke biyan da farko.',
    reminderVia:c=>`An tunatar ta ${c}`, cancelledRec:r=>`An soke · ${r}`,
    thisWeek:'Wannan mako', thisMonth:'Wannan wata', thisYear:'Wannan shekara', allTime:'Tun farko',
    owedTodayNote:'Sauran bashi na yau ne kawai.', equation:'Bashin da na bayar = An biya + Sauran bashi',
    shopDetails:'Bayanan shago', shopName:'Sunan shago', shopPhoto:'Hoton shago ko tambari', shopPhone:'Lambar wayarka', currency:'Kuɗi',
    appLang:'Harshen manhaja', remLang:'Harshen tunatarwa', voice:'Yi magana idan na taɓa', on:'A kunne', off:'A kashe',
    dailyTime:'Lokacin tunatarwa na kullum', dailySub:'Jerin zai bayyana idan ka buɗe Paychase bayan wannan lokaci.',
    backup:'Ajiyar bayanai', backupSub:'Ajiye fayil ɗaya mai duk bayanai da hotuna. Ajiye shi a WhatsApp, Google Drive ko iCloud.',
    saveBackup:'Ajiye fayil', restore:'Dawo da bayanai daga fayil', lastBackup:'Ajiya ta ƙarshe',
    pin:'Kulle da PIN', pinSub:'Nemi lambobi 4 idan Paychase ya buɗe.', setPin:'Saka PIN', removePin:'Cire PIN',
    enterPin:'Saka PIN ɗinka', newPin:'Zaɓi lambobi 4', confirmPin:'Sake saka lambobi 4 ɗin', pinWrong:'PIN ba daidai ba. Sake gwadawa.',
    pinMismatch:'Lambobin ba su yi daidai ba. Fara daga farko.', forgotPin:'Na manta PIN', forgotSub:'Rubuta lambar wayar da ka ajiye a Saituna.',
    needShopPhone:'Saka lambar wayarka a Bayanan shago da farko. Za ka buƙace ta idan ka manta PIN.',
    backupAsk:'Kiyaye bayananka', backupAskBody:'Kana da bayanai 10 yanzu. Ajiye fayil a WhatsApp, Google Drive ko iCloud. Idan waya ta ɓace, za ka iya dawo da komai.',
    notNow:'Ba yanzu ba', restoreCheck:'Wannan ajiya tana da', replaceAll:'Musanya bayanaina', badFile:'Wannan fayil ba ajiyar Paychase ba ne.',
    restored:'An dawo da bayanai', peopleL:'mutane', creditsL:'basussuka', paymentsL:'biyan kuɗi', photosL:'hotuna',
    shopQ:'Menene sunan shagonka?', shopSub:'Abokan ciniki za su gan shi a takardar bashi da tunatarwa.', shopPh:'Sunan shago',
    shopPhotoQ:'Saka hoton shago ko tambari', currencyQ:'Wane kuɗi kake amfani da shi?', currencySub:'Za ka zaɓa sau ɗaya kawai.', start:'Fara',
    invoice:'TAKARDAR BASHI', receipt:'RASIT', customer:'Abokin ciniki', date:'Rana', amount:'Adadi', amountPaid:'Adadin da aka biya', balance:'Sauran kuɗi', paidSoFar:'An biya zuwa yanzu',
    shareImg:'Aika', saveImg:'Ajiye hoto', savePdf:'Ajiye PDF',
    about:'Game da', aboutSub:'Sigar gwaji. Komai a buɗe yake. Bayanai suna kan wannan waya kawai.',
    demo:'Duba misalin abokan ciniki', demoSub:'Cika littafi da misalai don koyo.', demoRemove:'Cire misalin abokan ciniki',
    today_:'Yau', yesterday:'Jiya', close:'Rufe', done:'An gama',
    remindDue:n=>`Mutum ${n} da za a tunatar yau`, openRemind:'Buɗe jerin',
    hearHome:(tot,n,l)=>`Bashinka a wurin mutane: ${tot}. Mutum ${n}. ${l} sun wuce lokaci. Danna Bashi mai ruwan lemu idan ka bayar da bashi. Danna An biya mai kore idan kuɗi ya shigo. Danna Tunatarwa mai shuɗi don aika saƙo mai ladabi.`,
    noPhone:'Babu lamba', installHint:'Saka Paychase a fuskar wayarka don bayananka su zauna lafiya.',
    cantShare:'Ba za a iya aikawa daga nan ba. Yi amfani da Ajiye hoto.',
    tooMany:'Lambobi sun yi yawa.',
    goodMorning:'Barka da safiya', goodAfternoon:'Barka da rana', goodEvening:'Barka da yamma', whoOwes:'Masu bashinka',
    tipTotal:'Duk kuɗin da mutane ke bin ka. Taɓa don buɗe Kuɗina.', tipPerson:'Bashin da wannan abokin ciniki ke da shi.',
    tipCredit:'Rubuta bashin da wani ke da shi: kaya bashi, ko sauran kuɗi bayan kafin-alƙalami.',
    tipPay:'Rubuta kuɗin da abokin ciniki ya biya. Zai rage bashinsa.',
    tipRemind:'Aika tunatarwa mai ladabi ta WhatsApp ko SMS. Lambar tana nuna wanda ranarsa ta yi yau.',
    tipMoney:'Duba bashin da ka bayar, kuɗin da aka biya da sauran bashi.',
    tipShop:'Bayanan shago, harshe, murya, kamanni, ajiya da PIN.',
    tipNumber:'Saka ko canza lambar wayar wannan abokin ciniki. Tsohuwar lamba za ta zauna a tarihi.',
    pickDay:'Zaɓi rana', pickDaySub:'Ranar da ya yi alkawari', useDay:'Yi amfani da wannan rana', tomorrow:'Gobe',
    dueTitle:'Ranar biya', dueSub:'Waɗannan sun yi alkawarin biya. Duba kowane saƙo, sannan ka aika da kanka.',
    promisedToday:'Alkawarin yau', promisedLate:d=>`Alkawarin ${d} · ya wuce`, reviewSend:'Duba ka aika', notNowAll:'Ba yanzu ba',
    newPromiseQ:'Ya ba da sabuwar ranar biya?', newPromiseSub:'Paychase zai tunatar da kai a wannan rana.', noNewDay:'Babu sabuwar rana',
    changePayDay:'Canza ranar biya', promised:d=>`Alkawarin biya: ${d}`, promiseSaved:d=>`An saka ranar biya: ${d}`,
    notif:'Sanarwar ranar biya', notifSub:'Sanarwa a ranar da abokin ciniki ya yi alkawarin biya. Ba a aika saƙo ba tare da kai ba.',
    turnOn:'Kunna', notifOnTxt:'A kunne', notifBlocked:'An toshe. Ba Paychase izinin sanarwa a saitin wayarka.', notifNA:'Wannan waya ba za ta iya nuna su daga manhajar yanar gizo ba. Paychase zai nuna jerin ranar biya idan ka buɗe shi.',
    notifAskTitle:'Kana son tunatarwa a ranar biya?', notifAskBody:'A ranar da ya yi alkawarin biya, Paychase zai bayyana da saƙo mai ladabi a shirye. Ba abin da za a aika sai ka yarda.',
    notifBody:'Ranar biya: akwai abokan ciniki da za ka tunatar yau.',
    notes:'Sanarwa', notesTip:'Abubuwan da ke jiran ka: ranakun biya, sanarwar tura kuɗi da ajiya.',
    needsAction:'Suna buƙatar ka', doneToday:'An yi yau', upToDate:'Komai ya kammala', upToDateSub:'Babu abin da ke jiran ka yanzu. Sabbin ranakun biya da sanarwa za su bayyana a nan.',
    noteNew:'Sabo', notePayDay:p=>`Ranar biya: ${p}`, noteAlert:p=>`Sanarwa ta shigo? ${p}`,
    noteBackup:'Ajiye bayananka', noteBackupSub:d=> d?`Ajiya ta ƙarshe: ${d}. Ajiye kowane mako.`:'Ba ka taɓa ajiyewa ba. Idan waya ta ɓace, bayanai za su ɓace.',
    doneRem:(p,c)=>`An tunatar da ${p} ta ${c}`, donePaid:(p,x)=>`${p} ya biya ${x}`, doneSkip:p=>`An bar ${p} yau`, doneLater:p=>`${p}: tunatar daga baya`,
    hear:'Taɓa don ji', stop:'Tsaya', voiceOn:'Murya a kunne', voiceOff:'Murya a kashe', theme:'Kamanni', auto:'Bi waya', light:'Haske', dark:'Duhu', storageOff:'Wannan burauza ba ta ajiye bayanai. Buɗe Paychase daga fuskar wayarka.',
    errPhoto:'Ba a iya buɗe hoton ba.', errSave:'Ba a ajiye ba. Sake gwadawa.', errDoc:'Ba a iya yin takardar ba.',
    invThanks:'Mun gode da cinikinka.', rcptThanks:'An karɓi kuɗi. Mun gode.', madeWith:'An yi da Paychase', yourShop:'shagonka', ariaActions:'Ayyuka',
    resetLang:'Koma Turanci', resetSub:'Koma harshen farko.', resetDone:'An koma Turanci',
    curNaira:'Naira', curCedi:'Cedi', curShilling:'Shilling', curCFA:'Faransa CFA', curDollar:'Dala',
    sayNaira:'naira', sayCedi:'cedi', sayShilling:'shilling', sayCFA:'faransa', sayDollar:'dala',
    lnEn:'Turanci', lnPcm:'Fijin', lnHa:'Hausa', lnFr:'Faransanci', lnYo:'Yarbanci', lnIg:'Inyamuranci', draftNote:'Daftarin kalmomi, mai jin harshe zai duba.',
    easy:'Sauƙin amfani', textSize:'Girman rubutu', sizeNormal:'Na yau da kullum', sizeLarge:'Babba', hand:'Hannun da kake amfani da shi', handRight:'Dama', handLeft:'Hagu', handSub:'Baya da Gaba za su kasance a gefen da babban yatsanka ya kai.', swipeHint:'Shawara: ja daga gefen hagu don komawa baya.', guide:'Jagora a taƙaice', guideSub:'Yadda Paychase ke dawo maka da kuɗinka, mataki-mataki.', tipGuide:'Jagora da hotuna na manyan matakan Paychase.', g1t:'Rubuta bashin', g1b:'Danna Bashi. Zaɓi mutumin, abin da bashin yake, cikakken kuɗi da kafin-alƙalami.', g2t:'Saka ranar biya', g2b:'Zaɓi ranar da ya yi alkawarin biya. Paychase zai tuna maka.', g3t:'Paychase zai tunatar da kai', g3b:'A ranar biya, ƙararrawa da sanarwa za su nuna maka wanda za ka tunatar.', g4t:'Aika tunatarwa mai ladabi', g4b:'Duba saƙon da aka shirya, sannan ka aika ta WhatsApp ko SMS. Ba a aika komai ba tare da kai ba.', g5t:'Rubuta biyan', g5b:'Idan kuɗi ya zo, danna An biya. Idan tura kuɗi ne, tabbatar sanarwa ta shigo da farko.', g6t:'Karɓi abin da ke naka', g6b:'Sauran kuɗi zai sabunta da kansa. Idan ya kai sifili, ya biya duka.', tryIt:'Gwada', loopNote:'Maimaita wa kowane abokin ciniki mai bashi.', guideStart:'Fara da Bashi', stepN:n=>`Mataki ${n}`, menu:'Menyu', closeMenu:'Rufe menyu', owesYou:'Bashin da kake bi', seeAll:'Duba duka', spotDue:'Tunatar yau', spotNew:'Mafi sabo', seeWho:'Duba masu bashi', tipOwing:'Duk masu bin ka bashi, da nawa.', fAll:'Duka', fLate:'Sun wuce lokaci', fSoon:'Wannan mako', fLater:'Daga baya', fNoDate:'Babu rana', sortBy:'Tsara', sBig:'Mafi yawa', sLate:'Mafi jinkiri', sOld:'Mafi tsufa', daysLate:n=>`Kwana ${n} da wucewa`, dueOn:d=>`Ranar biya ${d}`, paidOf:(a,b)=>`An biya ${a} cikin ${b}`, moreItems:n=>`+${n} kuma`, owingSum:(n,l)=>`Mutum ${n} · ${l} sun wuce lokaci`, oldestDebt:'Bashi mafi tsufa', nobodyHere:'Babu kowa a wannan rukuni.', allPaidUp:'Kowa ya biya. Babu mai bin ka bashi.', home:'Gida', stepOf:(a,b)=>`Mataki ${a} cikin ${b}`, leaveQ:'Fita ba tare da ajiyewa ba?', leaveSub:'Abin da ka rubuta a waɗannan matakai ba zai zauna ba.', leave:'Fita', keepGoing:'Ci gaba',
    newSale:'Sabon ciniki', tipCredit:'Fara sabon ciniki: rubuta abin da yake da cikakken kuɗi. Idan ya biya duka, aika rasit; idan bai biya ba, Paychase zai bi sauran.',
    creditGiven:'Jimillar ciniki', equation:'Jimillar ciniki = An biya + Sauran bashi',
    emptyBody:'Danna Sabon ciniki idan ka sayar ko ka gama aiki — an biya duka, wani ɓangare, ko bashi.',
    hearHome:(tot,n,l)=>`Bashinka a wurin mutane: ${tot}. Mutum ${n}. ${l} sun wuce lokaci. Buɗe menyu ka danna Sabon ciniki idan ka sayar. Danna An biya idan kuɗi ya shigo. Danna Tunatarwa don aika saƙo mai ladabi.`,
    g1t:'Fara sabon ciniki', g1b:'Danna Sabon ciniki. Zaɓi abokin ciniki, abin da yake da cikakken kuɗi.', guideStart:'Fara sabon ciniki',
    payNowQ:'Abokin ciniki ya biya…', payNowSub:'', payAll:'Duka', payAllSub:(a)=>`${a}, babu bashi`, payPart:'Wani ɓangare', payPartSub:(a)=>`Wani ɓangare na ${a}, sauran bashi ne`, payNone:'Bai biya ba tukuna', payNoneSub:(a)=>`Yana bin ${a}`, sentAll:'Abokin ciniki ya biya duka.', sentPart:'Abokin ciniki ya biya wani ɓangare.', sentNone:'Abokin ciniki bai biya ba tukuna.', chkAll:(n,a)=>`${n} ya biya duka: ${a}.`, chkPart:(n,a,b)=>`${n} ya biya wani ɓangare: ${a}. Saura: ${b}.`, chkNone:(n,b)=>`${n} bai biya ba tukuna. Saura: ${b}.`,
    walkIn:'Mai siye na wucewa', walkInSub:'Ya biya duka yanzu — ba sai suna ba', walkInOnlyFull:'Mai siye na wucewa dole ya biya duka. Don bashi, koma ka saka suna ko lamba.',
    paidFull:'An biya duka', saleSaved:'An ajiye ciniki', docsSub:'Aika wa abokin ciniki yanzu, ko daga baya a shafinsa.', shareWa:'Aika ta WhatsApp', docReceipt:'Rasit', docInvoice:'Takardar sauran bashi',
    bizProfile:'Bayanan kasuwanci', bizProfileSub:'Ana nuna su a kowane rasit da takardar bashi.', bizAddress:'Adireshi', bizReg:'Lambar CAC (RC ko BN)', bankName:'Banki', acctNo:'Lambar asusu', acctName:'Sunan asusu', receiptNote:'Rubutu a rasit', receiptNotePh:'Mun gode da cinikinka.', payTo:'Biya zuwa', logo:'Tambari',
    addItems:'Jera kayayyaki', itemsHint:'Saka kowane kaya, adadi da farashin ɗaya.', itemDesc:'Kaya', itemQty:'Adadi', itemPrice:'Farashi', addRow:'Ƙara wani kaya', itemsTotal:'Jimilla', needItem:'Saka aƙalla kaya ɗaya mai farashi.', itemCol:'Kaya', qtyCol:'Adadi', priceCol:'Farashi', totalCol:'Jimilla', paidStamp:'AN BIYA', regNo:'Lamba',
    brandFiles:'Tambari, sa hannu da hatimi', brandFilesSub:'Ana buga su a kowane rasit da takardar bashi. PNG mara bango ya fi kyau. Hoto a kan farar takarda ma yana aiki: Paychase zai cire farin.',
    signature:'Sa hannu', stamp:'Hatimi', signName:'Suna a ƙarƙashin sa hannu', signNamePh:'misali Ada Okafor, Shugaba', authSign:'Sa hannu na izini', upload:'Ɗora', removeImg:'Cire', imgCleaned:'An cire farin bango', imgTooSmall:'Hoton ya yi ƙanƙanta. Yi amfani da mai haske.',
    bizEmail:'Imel', bizSocial:'Kafofin sada zumunta', bizSocialPh:'@shagonka a Instagram, TikTok', bizWebsite:'Shafin yanar gizo', shopPic:'Hoton shago (Gida)', contactUs:'Tuntuɓa', previewDoc:'Duba samfurin rasit', sampleCustomer:'Samfurin abokin ciniki', sampleItem:'Samfurin kaya',
    myMoney:'Kasuwancina', today_p:'Yau',
    giveDiscount:'Ba da ragi', discount:'Ragi', discountQ:'Nawa ne ragin?', pctTab:'% ragi', amtTab:'₦ ragi', otherPct:'Wani %', applyDisc:'Yi amfani', removeDisc:'Babu ragi', discBig:'Wannan ya fi rabin farashi. Ka tabbata?', discYes:'Eh, yi amfani', discFree:'Ragi ba zai iya zama cikakken farashi ba.', subtotal:'Jimilla kafin ragi', total:'Jimilla', discountsGiven:'Ragin da aka bayar',
    vatLbl:(r)=>`VAT ${r}%`, vatIncl:(r)=>`VAT ${r}% yana ciki`, vatAdd:(r)=>`+ VAT ${r}%`, vatOff:'Babu VAT a wannan ciniki', vatOfWhich:(r)=>`ciki har da VAT ${r}%`, taxInvoice:'TAKARDAR HARAJI', tin:'TIN',
    tax:'Haraji', vatReg:'Na yi rajistar VAT', vatTin:'Lambar haraji (TIN)', vatRate:'Kashi na VAT (%)', vatPrices:'Farashina', vatInclOpt:'VAT yana ciki', vatAddOpt:'Ƙara VAT a sama', vatNotOn:'VAT a kashe yake. Yawancin ƙananan kasuwanci ba sa karɓar VAT.',
    vatCheck:'Duba ko VAT ya shafe ni', vatCheckAgain:'Sake dubawa', sales12:'Cinikin da aka rubuta a watanni 12', vatLimitNote:(l)=>`Kasuwancin da bai kai ${l} a shekara ba ba ya biyan VAT.`,
    vq1:'Nawa kasuwancinka ke sayarwa a shekara?', vq1sub:'Zaɓi mafi kusa. Ƙiyasi ya isa.', vb1:'Ƙasa da ₦50 miliyan', vb2:'₦50 zuwa ₦100 miliyan', vb3:'Sama da ₦100 miliyan', vb4:'Ban tabbata ba',
    vq2:'Kai lauya ne, akanta, likita, mai ba da shawara ko makamancin haka?', vq3:'Ka riga ka yi rajistar VAT?', yes:'Eh', no:'A\'a',
    vrExempt:'Kasuwancinka ba ya buƙatar karɓar VAT.', vrExemptSub:(l)=>`Ƙananan kasuwanci da ke ƙasa da ${l} a shekara an ɗauke musu VAT a Dokar Haraji ta Najeriya 2025. Kada ka saka VAT a rasit.`,
    vrClose:'Ba ka buƙatar karɓar VAT tukuna.', vrCloseSub:(l)=>`Har yanzu kana ƙasa da ${l} a shekara. Paychase zai faɗa maka idan ka kusanta.`,
    vrMust:'Wataƙila kana buƙatar rajistar VAT.', vrMustSub:'Yi rajista da Hukumar Haraji ta Najeriya. Idan ka sami lambar haraji, dawo ka kunna VAT.',
    vrUnsure:'Bar VAT a kashe yanzu.', vrUnsureSub:(l)=>`Tambayi akanta ko ofishin haraji idan kana tsammanin cinikinka ya wuce ${l} a shekara.`,
    vrReg:'VAT a shirye yake.', vrRegSub:'Saka lambar harajinka a ƙasa. Rasit zai nuna VAT.', notAdvice:'Wannan jagora ne, ba shawarar haraji ba.', turnOnVat:'Kunna VAT',
    vatCard:'VAT', vatOnSales:'VAT a kan ciniki', vatUnpaid:'VAT a cikin bashin da ba a biya ba', vatFile:(m,d)=>`Kai VAT na ${m} kafin ${d}`, vatSummary:'Sauke taƙaitaccen VAT', thisMonthS:'Wannan wata', lastMonthS:'Watan jiya', vatOnlySales:'VAT na cinikinka kawai. Ba a cire VAT da ka biya wajen saye ba.',
    noteVatClose:'Cinikinka ya kusa iyakar VAT', noteVatCloseSub:(a,l)=>`${a} a watanni 12. Sama da ${l} kana iya buƙatar rajistar VAT.`, noteVatOver:'Cinikinka ya wuce iyakar VAT', noteVatOverSub:(a)=>`${a} a watanni 12. Kana iya buƙatar rajistar VAT.`, noteVatFile:(m,a,d)=>`VAT na ${m}: ${a}. Kai kafin ${d}.`, open_:'Buɗe',
    moneyOut:'Kuɗin da ya fita', tipOut:'Rubuta kuɗin da ka kashe: kaya, mota, haya, abinci. Paychase zai nuna abin da ya rage a hannunka.',
    outHowMuch:'Nawa ka kashe?', outWhatQ:'Me ka kashe shi a kai?', outWhatSub:'Danna ɗaya.', outNoteQ:'Mene ne? (ba dole ba)', outHowQ:'Yaya ka biya?', outNotePh:'misali Man janareta',
    cGoods:'Kayan sayarwa', cTransport:'Sufuri', cRent:'Hayar shago / haraji', cWorkers:'Ma\'aikata', cFood:'Abinci', cPhone:'Waya / data', cHome:'Gida / iyali', cOther:'Wani',
    yesterdayS:'Jiya', spentSaved:(a)=>`An ajiye · an kashe ${a}`,
    moneyIn:'Kuɗin da ya shigo', moneyAtHand:'Kuɗin hannu', cashL:'Tsabar kuɗi', bankL:'A banki', restockNote:(a)=>`An kashe ${a} a kayan sayarwa. Wannan kuɗi yana cikin kayanka yanzu, bai ɓace ba.`, spentOn:'Inda kuɗin ya tafi', noSpendYet:'Ba a rubuta kuɗin da ya fita a wannan lokaci ba.', moneyAtHandSay:(i,o,h)=>`Kuɗin da ya shigo ${i}. Kuɗin da ya fita ${o}. Kuɗin hannu ${h}.`, salesSect:'Ciniki',
    noteSpend:'Ka kashe kuɗi yau?', noteSpendSub:'Rubuta shi don kuɗin hannunka ya zama daidai.', noSpendToday:'Ban kashe ba yau',
    descCol:'Bayani', amtCol:'Adadi',
    contactL:'Tuntuɓa', onWa:'Wannan lamba tana kan WhatsApp', callWa:'Kira / WhatsApp', socialAccts:'Asusun kafofin sada zumunta', addSocial:'Ƙara wani asusu', handlePh:'@shagonka', platform:'Dandali', removeL:'Cire',
    toneL:'Salo', toneGentle:'A hankali', toneFirm:'Da ƙarfi', smsShort:'SMS zai aika gajeren saƙo.',
  },
  fr: {
    langName:'Français', langSub:'Touchez pour écouter',
    greet:'Bienvenue sur Paychase. Je vous aide à vous souvenir de qui vous doit de l’argent, et à le récupérer.',
    credit:'Crédit', payment:'Paiement', remind:'Relancer',
    stillOwing:'Reste dû', creditGiven:'Crédit accordé', paid:'Payé', myMoney:'Mon argent', myShop:'Réglages',
    peopleOwe:n=> n===1?'1 personne vous doit':`${n} personnes vous doivent`, lateN:n=>`${n} en retard`, late:'En retard',
    search:'Chercher nom, boutique, téléphone ou article',
    emptyTitle:'Personne ne vous doit rien', emptyBody:'Quand quelqu’un vous doit de l’argent — marchandise à crédit, ou solde après un acompte — appuyez sur Crédit.',
    noMatch:'Aucun résultat pour cette recherche.',
    whoTook:'Qui est le client ?', whoPaid:'Qui a payé ?', recent:'Personnes récentes', owingPeople:'Personnes qui doivent',
    newPerson:'Nouvelle personne', phoneQ:'Son numéro de téléphone', nameQ:'Son nom', bizQ:'Le nom de son commerce',
    phoneSub:'Le numéro est le plus simple. Vous pouvez passer.', nameSub:'Le nom que vous lui donnez.', bizSub:'Boutique ou commerce, s’il en a un.',
    moreDetails:'Plus de détails', descQ:'Un détail pour le reconnaître', descPh:'ex. grand homme, kiosque bleu',
    skip:'Passer', next:'Suivant', back:'Retour', fromContacts:'Choisir dans les contacts',
    needOne:'Ajoutez d’abord un numéro ou un nom.',
    sameQ:'Est-ce la même personne ?', sameSub:'Quelqu’un avec ce nom ou ce numéro est déjà dans votre carnet.',
    yesSame:'Oui, la même personne', noNew:'Non, une nouvelle personne',
    whatQ:'Il paie pour quoi ?', whatSub:'Marchandise, travail ou service.', whatPh:'ex. photos de mariage, 2 sacs de riz', addPhoto:'Prendre une photo', changePhoto:'Changer la photo', removePhoto:'Retirer la photo',
    needWhat:'Choisissez, écrivez ou photographiez ce que c’est.',
    howMuch:'Quel est le prix total ?', howMuchSub:'Le montant entier, avant tout acompte.', howMuchPaid:'Combien a-t-il payé ?',
    depositQ:'A-t-il payé quelque chose maintenant ?', depositSub:'Un acompte ou un paiement partiel.', depNo:'Non, rien pour l’instant', depNoSub:'Il doit le prix total', depYes:'Oui, il a payé une partie', depYesSub:'Enregistrer l’acompte maintenant',
    depAmtQ:'Combien a-t-il payé ?', fullPriceIs:x=>`Prix total : ${x}`, depTooBig:'C’est le prix total ou plus. Il ne devrait plus rien. Changer le montant ?',
    whenBalQ:'Quand paiera-t-il le solde ?', fullPrice:'Prix total', paidNow:'Payé maintenant', deposit:'Paiement partiel', half:'Moitié', owesNow:'Doit maintenant',
    whenQ:'Quand va-t-il payer ?', today:'Aujourd’hui', nextWeek:'Semaine prochaine', endMonth:'Fin du mois', noDate:'Pas de date',
    checkQ:'Est-ce correct ?', save:'Enregistrer', saved:'Enregistré', cancel:'Annuler', cancelled:'Annulé',
    fullPayment:'Paiement total', howPaid:'Comment a-t-il payé ?', cash:'Espèces', transfer:'Virement', other:'Autre',
    alertQ:'L’alerte est-elle arrivée ?', alertSub:'Vérifiez d’abord votre appli bancaire ou vos SMS. Les fausses alertes sont fréquentes.',
    yesEntered:'Oui, elle est arrivée', notYet:'Pas encore', itArrived:'Elle est arrivée', itDidNot:'Elle n’est pas arrivée',
    waiting:'En attente', rejected:'Pas arrivée', addProof:'Photo de l’alerte (facultatif)',
    moreThanOwe:'C’est plus que ce qu’il doit. Changer le montant ?', changeAmount:'Changer le montant',
    moreThanOweNow:'C’est maintenant plus que ce qu’il doit. Annulez et enregistrez le bon montant.',
    paidSentence:(p,x,y)=>`${p} a payé <em>${x}</em>. Reste dû <strong>${y}</strong>.`,
    waitSentence:(p,x,y)=>`${p} dit avoir envoyé <em>${x}</em>. Le reste dû reste <strong>${y}</strong> jusqu’à l’arrivée de l’alerte.`,
    givenOn:'Donné le', payBy:'À payer avant', noDateShort:'Pas de date', ref:'Réf.',
    remindToday:'À relancer aujourd’hui', everyoneOwing:'Tous ceux qui doivent', nobodyToday:'Personne n’est en retard ni attendu aujourd’hui.',
    remindNow:'Relancer maintenant', later:'Plus tard', skipToday:'Pas aujourd’hui', in4h:'Dans 4 heures', tomorrowAm:'Demain matin', laterQ:'Le relancer quand ?',
    addNumber:'Ajouter un numéro pour relancer', sendTo:'Envoyer à', change:'Changer', message:'Message', whatsapp:'WhatsApp', sms:'SMS',
    msgSub:'Vous pouvez modifier le texte. Rien n’est envoyé avant que vous appuyiez sur Envoyer.',
    didSend:'L’avez-vous envoyé ?', yes:'Oui', no:'Non', lastReminded:'Dernière relance', neverReminded:'Pas encore relancé',
    changeNumber:'Changer le numéro', newNumberQ:'Nouveau numéro de téléphone', numberChanged:(a,b)=>`Numéro changé : ${a} → ${b}`, numberAdded:n=>`Numéro ajouté : ${n}`,
    shareInvoice:'Partager la facture', shareReceipt:'Partager le reçu', cancelThis:'Annuler ceci',
    whyCancel:'Pourquoi annuler ?', rWrongAmount:'Mauvais montant', rWrongPerson:'Mauvaise personne', rMistake:'Erreur', rUndo:'Annulé juste après l’enregistrement',
    blockedDebt:'Des paiements sont liés à ce crédit. Annulez d’abord ces paiements.',
    reminderVia:c=>`Relance envoyée par ${c}`, cancelledRec:r=>`Annulé · ${r}`,
    thisWeek:'Cette semaine', thisMonth:'Ce mois-ci', thisYear:'Cette année', allTime:'Depuis le début',
    owedTodayNote:'Le reste dû est toujours le chiffre du jour.', equation:'Crédit accordé = Payé + Reste dû',
    shopDetails:'Infos de la boutique', shopName:'Nom de la boutique', shopPhoto:'Photo ou logo de la boutique', shopPhone:'Votre numéro de téléphone', currency:'Monnaie',
    appLang:'Langue de l’appli', remLang:'Langue des relances', voice:'Parler quand je touche', on:'Activé', off:'Désactivé',
    dailyTime:'Heure de rappel quotidien', dailySub:'La liste s’affiche quand vous ouvrez Paychase après cette heure.',
    backup:'Sauvegarde', backupSub:'Enregistrez un fichier avec tous vos comptes et photos. Gardez-le dans WhatsApp, Google Drive ou iCloud.',
    saveBackup:'Enregistrer la sauvegarde', restore:'Restaurer depuis un fichier', lastBackup:'Dernière sauvegarde',
    pin:'Verrouillage par code', pinSub:'Demander 4 chiffres à l’ouverture de Paychase.', setPin:'Créer un code', removePin:'Supprimer le code',
    enterPin:'Entrez votre code', newPin:'Choisissez 4 chiffres', confirmPin:'Entrez les mêmes 4 chiffres', pinWrong:'Code incorrect. Réessayez.',
    pinMismatch:'Les chiffres ne correspondent pas. Recommencez.', forgotPin:'Code oublié', forgotSub:'Tapez le numéro enregistré dans Réglages.',
    needShopPhone:'Ajoutez d’abord votre numéro dans Infos de la boutique. Il servira si vous oubliez le code.',
    backupAsk:'Protégez vos comptes', backupAskBody:'Vous avez maintenant 10 enregistrements. Enregistrez une sauvegarde dans WhatsApp, Google Drive ou iCloud. Si ce téléphone est perdu, vous pourrez tout récupérer.',
    notNow:'Pas maintenant', restoreCheck:'Cette sauvegarde contient', replaceAll:'Remplacer mes comptes', badFile:'Ce fichier n’est pas une sauvegarde Paychase.',
    restored:'Comptes restaurés', peopleL:'personnes', creditsL:'crédits', paymentsL:'paiements', photosL:'photos',
    shopQ:'Comment s’appelle votre boutique ?', shopSub:'Vos clients le verront sur les factures et les relances.', shopPh:'Nom de la boutique',
    shopPhotoQ:'Ajoutez une photo ou un logo', currencyQ:'Quelle monnaie utilisez-vous ?', currencySub:'Vous ne la choisissez qu’une fois.', start:'Commencer',
    invoice:'FACTURE', receipt:'REÇU', customer:'Client', date:'Date', amount:'Montant', amountPaid:'Montant payé', balance:'Solde', paidSoFar:'Déjà payé',
    shareImg:'Partager', saveImg:'Enregistrer l’image', savePdf:'Enregistrer en PDF',
    about:'À propos', aboutSub:'Version de test. Toutes les fonctions sont ouvertes. Les comptes restent sur ce téléphone.',
    demo:'Voir des clients exemples', demoSub:'Remplir le carnet d’exemples pour s’entraîner.', demoRemove:'Retirer les clients exemples',
    today_:'Aujourd’hui', yesterday:'Hier', close:'Fermer', done:'Terminé',
    remindDue:n=> n===1?'1 personne à relancer aujourd’hui':`${n} personnes à relancer aujourd’hui`, openRemind:'Ouvrir la liste',
    hearHome:(tot,n,l)=>`On vous doit ${tot}. ${n} personnes. ${l} en retard. Appuyez sur Crédit, en orange, quand vous vendez à crédit. Appuyez sur Paiement, en vert, quand l’argent arrive. Appuyez sur Relancer, en bleu, pour envoyer un message poli.`,
    noPhone:'Pas de numéro', installHint:'Ajoutez Paychase à l’écran d’accueil pour protéger vos comptes.',
    cantShare:'Le partage n’est pas disponible ici. Utilisez Enregistrer l’image.',
    tooMany:'Trop de chiffres.',
    goodMorning:'Bonjour', goodAfternoon:'Bon après-midi', goodEvening:'Bonsoir', whoOwes:'Qui vous doit',
    tipTotal:'Total de l’argent qu’on vous doit encore. Touchez pour ouvrir Mon argent.', tipPerson:'Ce que ce client vous doit encore.',
    tipCredit:'Enregistrez ce qu’on vous doit : marchandise à crédit, ou solde après un acompte.',
    tipPay:'Enregistrez l’argent qu’un client vous a payé. Il est déduit de ce qu’il doit.',
    tipRemind:'Envoyez une relance polie par WhatsApp ou SMS. Le chiffre indique qui doit payer aujourd’hui.',
    tipMoney:'Voir le crédit accordé, l’argent reçu et le reste dû.',
    tipShop:'Infos de la boutique, langue, voix, apparence, sauvegarde et code.',
    tipNumber:'Ajouter ou changer le numéro de ce client. L’ancien numéro reste dans l’historique.',
    pickDay:'Choisir un jour', pickDaySub:'Le jour promis', useDay:'Utiliser ce jour', tomorrow:'Demain',
    dueTitle:'Jour de paiement', dueSub:'Ces clients ont promis de payer. Vérifiez chaque message, puis envoyez-le vous-même.',
    promisedToday:'Promis pour aujourd’hui', promisedLate:d=>`Promis le ${d} · en retard`, reviewSend:'Vérifier et envoyer', notNowAll:'Pas maintenant',
    newPromiseQ:'A-t-il donné un nouveau jour de paiement ?', newPromiseSub:'Paychase vous le rappellera ce jour-là.', noNewDay:'Pas de nouveau jour',
    changePayDay:'Changer le jour de paiement', promised:d=>`Promis de payer : ${d}`, promiseSaved:d=>`Jour de paiement : ${d}`,
    notif:'Notifications du jour de paiement', notifSub:'Une alerte le jour où un client a promis de payer. Aucun message n’est envoyé sans vous.',
    turnOn:'Activer', notifOnTxt:'Activé', notifBlocked:'Bloqué. Autorisez les notifications de Paychase dans les réglages du téléphone.', notifNA:'Ce téléphone ne peut pas les afficher depuis une appli web. Paychase montre la liste à l’ouverture.',
    notifAskTitle:'Recevoir un rappel le jour de paiement ?', notifAskBody:'Le jour promis, Paychase s’affichera avec un message poli prêt. Rien n’est envoyé sans votre accord.',
    notifBody:'Jour de paiement : vous avez des clients à relancer aujourd’hui.',
    notes:'Notifications', notesTip:'Ce qui vous attend : jours de paiement, alertes de virement et sauvegarde.',
    needsAction:'À traiter', doneToday:'Fait aujourd’hui', upToDate:'Vous êtes à jour', upToDateSub:'Rien à traiter pour l’instant. Les nouveaux jours de paiement et alertes apparaîtront ici.',
    noteNew:'Nouveau', notePayDay:p=>`Jour de paiement : ${p}`, noteAlert:p=>`L’alerte est-elle arrivée ? ${p}`,
    noteBackup:'Sauvegardez vos comptes', noteBackupSub:d=> d?`Dernière sauvegarde : ${d}. Sauvegardez chaque semaine.`:'Vous n’avez jamais fait de sauvegarde. Si ce téléphone est perdu, les comptes sont perdus.',
    doneRem:(p,c)=>`${p} relancé par ${c}`, donePaid:(p,x)=>`${p} a payé ${x}`, doneSkip:p=>`${p} : pas aujourd’hui`, doneLater:p=>`${p} : relancer plus tard`,
    hear:'Touchez pour écouter', stop:'Arrêter', voiceOn:'Voix activée', voiceOff:'Voix désactivée', theme:'Apparence', auto:'Auto', light:'Clair', dark:'Sombre', storageOff:'Ce navigateur n’enregistre pas les comptes. Ouvrez Paychase depuis l’écran d’accueil.',
    errPhoto:'Impossible de lire la photo.', errSave:'Échec de l’enregistrement. Réessayez.', errDoc:'Impossible de créer le document.',
    invThanks:'Merci pour votre confiance.', rcptThanks:'Paiement reçu. Merci.', madeWith:'Créé avec Paychase', yourShop:'votre boutique', ariaActions:'Actions',
    resetLang:'Revenir à l’anglais', resetSub:'Remettre la langue par défaut.', resetDone:'Langue remise en anglais',
    curNaira:'Naira', curCedi:'Cedi', curShilling:'Shilling', curCFA:'Franc CFA', curDollar:'Dollar',
    sayNaira:'nairas', sayCedi:'cedis', sayShilling:'shillings', sayCFA:'francs CFA', sayDollar:'dollars',
    lnEn:'Anglais', lnPcm:'Pidgin', lnHa:'Haoussa', lnFr:'Français', lnYo:'Yoruba', lnIg:'Igbo', draftNote:'Texte provisoire, en cours de vérification.',
    easy:'Facilité d’utilisation', textSize:'Taille du texte', sizeNormal:'Normale', sizeLarge:'Grande', hand:'Main utilisée', handRight:'Droite', handLeft:'Gauche', handSub:'Retour et Suivant se placent du côté de votre pouce.', swipeHint:'Astuce : glissez depuis le bord gauche pour revenir.', guide:'Guide rapide', guideSub:'Comment Paychase vous fait récupérer votre argent, étape par étape.', tipGuide:'Un guide illustré des étapes principales de Paychase.', g1t:'Notez ce qu’on vous doit', g1b:'Touchez Crédit. Choisissez la personne, l’objet, le prix total et l’éventuel acompte.', g2t:'Fixez le jour de paiement', g2b:'Choisissez le jour promis. Paychase s’en souvient pour vous.', g3t:'Paychase vous le rappelle', g3b:'Le jour venu, la cloche et une alerte vous montrent qui relancer.', g4t:'Envoyez une relance polie', g4b:'Vérifiez le message prêt, puis envoyez-le par WhatsApp ou SMS. Rien n’est envoyé sans vous.', g5t:'Enregistrez le paiement', g5b:'Quand l’argent arrive, touchez Paiement. Pour un virement, vérifiez d’abord que l’alerte est arrivée.', g6t:'Récupérez votre dû', g6b:'Le solde se met à jour tout seul. À zéro, tout est payé.', tryIt:'Essayer', loopNote:'À répéter pour chaque client qui vous doit.', guideStart:'Commencer par Crédit', stepN:n=>`Étape ${n}`, menu:'Menu', closeMenu:'Fermer le menu', owesYou:'Vous doit', seeAll:'Tout voir', spotDue:'À relancer aujourd’hui', spotNew:'Le plus récent', seeWho:'Voir qui doit', tipOwing:'Tous ceux qui vous doivent encore, et combien.', fAll:'Tous', fLate:'En retard', fSoon:'Cette semaine', fLater:'Plus tard', fNoDate:'Sans date', sortBy:'Trier', sBig:'Plus gros', sLate:'Plus en retard', sOld:'Plus ancien', daysLate:n=> n===1?'1 jour de retard':`${n} jours de retard`, dueOn:d=>`À payer le ${d}`, paidOf:(a,b)=>`${a} payé sur ${b}`, moreItems:n=>`+${n} autre${n>1?'s':''}`, owingSum:(n,l)=>`${n} personne${n>1?'s':''} · ${l} en retard`, oldestDebt:'Dette la plus ancienne', nobodyHere:'Personne dans ce groupe.', allPaidUp:'Tout le monde a payé. Personne ne vous doit rien.', home:'Accueil', stepOf:(a,b)=>`Étape ${a} sur ${b}`, leaveQ:'Quitter sans enregistrer ?', leaveSub:'Ce que vous avez saisi dans ces étapes ne sera pas gardé.', leave:'Quitter', keepGoing:'Continuer',
    newSale:'Nouvelle vente', tipCredit:'Commencez une vente : indiquez l’objet et le prix total. S’il paie tout, partagez un reçu ; sinon, Paychase suit le solde.',
    creditGiven:'Ventes totales', equation:'Ventes totales = Payé + Reste dû',
    emptyBody:'Touchez Nouvelle vente quand vous vendez ou terminez un travail — payé en entier, en partie ou à crédit.',
    hearHome:(tot,n,l)=>`On vous doit ${tot}. ${n} personnes. ${l} en retard. Ouvrez le menu et touchez Nouvelle vente quand vous vendez. Touchez Paiement quand l’argent arrive. Touchez Relancer pour envoyer un message poli.`,
    g1t:'Commencez une vente', g1b:'Touchez Nouvelle vente. Choisissez le client, l’objet et le prix total.', guideStart:'Nouvelle vente',
    payNowQ:'Le client a payé…', payNowSub:'', payAll:'Tout', payAllSub:(a)=>`${a}, plus rien à devoir`, payPart:'Une partie', payPartSub:(a)=>`Une partie de ${a}, le reste est dû`, payNone:'Rien pour l’instant', payNoneSub:(a)=>`${a} dus`, sentAll:'Le client a tout payé.', sentPart:'Le client a payé une partie.', sentNone:'Le client n’a encore rien payé.', chkAll:(n,a)=>`${n} a tout payé : ${a}.`, chkPart:(n,a,b)=>`${n} a payé une partie : ${a}. Reste : ${b}.`, chkNone:(n,b)=>`${n} n’a encore rien payé. Reste : ${b}.`,
    walkIn:'Client de passage', walkInSub:'Paie tout maintenant — pas besoin de nom', walkInOnlyFull:'Un client de passage doit tout payer. Pour vendre à crédit, revenez et ajoutez son nom ou numéro.',
    paidFull:'Paiement complet', saleSaved:'Vente enregistrée', docsSub:'Partagez-le maintenant, ou plus tard depuis sa page.', shareWa:'Partager sur WhatsApp', docReceipt:'Reçu', docInvoice:'Facture du solde',
    bizProfile:'Profil de l’entreprise', bizProfileSub:'Affiché sur chaque reçu et facture.', bizAddress:'Adresse', bizReg:'Numéro d’immatriculation (RC ou BN)', bankName:'Banque', acctNo:'Numéro de compte', acctName:'Titulaire du compte', receiptNote:'Note sur les reçus', receiptNotePh:'Merci pour votre confiance.', payTo:'Payer à', logo:'Logo',
    addItems:'Lister les articles', itemsHint:'Ajoutez chaque article, la quantité et le prix unitaire.', itemDesc:'Article', itemQty:'Qté', itemPrice:'Prix', addRow:'Ajouter un article', itemsTotal:'Total', needItem:'Ajoutez au moins un article avec un prix.', itemCol:'Article', qtyCol:'Qté', priceCol:'Prix', totalCol:'Total', paidStamp:'PAYÉ', regNo:'Immat.',
    brandFiles:'Logo, signature et cachet', brandFilesSub:'Imprimés sur chaque reçu et facture. Un PNG à fond transparent rend le mieux. Une photo sur papier blanc marche aussi : Paychase retire le blanc.',
    signature:'Signature', stamp:'Cachet', signName:'Nom sous la signature', signNamePh:'ex. Ada Okafor, Directrice', authSign:'Signature autorisée', upload:'Importer', removeImg:'Retirer', imgCleaned:'Fond blanc retiré', imgTooSmall:'Image trop petite. Utilisez-en une plus nette.',
    bizEmail:'E-mail', bizSocial:'Réseaux sociaux', bizSocialPh:'@votreboutique sur Instagram, TikTok', bizWebsite:'Site web', shopPic:'Photo de la boutique (accueil)', contactUs:'Contact', previewDoc:'Aperçu d’un reçu', sampleCustomer:'Client exemple', sampleItem:'Article exemple',
    myMoney:'Mon commerce', today_p:'Aujourd’hui',
    giveDiscount:'Faire une remise', discount:'Remise', discountQ:'Quelle remise ?', pctTab:'% de remise', amtTab:'₦ de remise', otherPct:'Autre %', applyDisc:'Appliquer', removeDisc:'Pas de remise', discBig:'C’est plus de la moitié du prix. Êtes-vous sûr ?', discYes:'Oui, appliquer', discFree:'La remise ne peut pas être le prix total.', subtotal:'Sous-total', total:'Total', discountsGiven:'Remises accordées',
    vatLbl:(r)=>`TVA ${r} %`, vatIncl:(r)=>`TVA ${r} % incluse`, vatAdd:(r)=>`+ TVA ${r} %`, vatOff:'Pas de TVA sur cette vente', vatOfWhich:(r)=>`dont TVA ${r} %`, taxInvoice:'FACTURE AVEC TVA', tin:'NIF',
    tax:'Taxes', vatReg:'Je suis assujetti à la TVA', vatTin:'Numéro fiscal (TIN)', vatRate:'Taux de TVA (%)', vatPrices:'Mes prix', vatInclOpt:'TVA déjà incluse', vatAddOpt:'Ajouter la TVA', vatNotOn:'TVA désactivée. La plupart des petits commerces ne facturent pas la TVA.',
    vatCheck:'Vérifier si la TVA me concerne', vatCheckAgain:'Vérifier à nouveau', sales12:'Ventes enregistrées sur 12 mois', vatLimitNote:(l)=>`Les entreprises sous ${l} par an sont exonérées de TVA.`,
    vq1:'Combien votre commerce vend-il en un an ?', vq1sub:'Choisissez le plus proche. Une estimation suffit.', vb1:'Moins de ₦50 millions', vb2:'₦50 à ₦100 millions', vb3:'Plus de ₦100 millions', vb4:'Je ne sais pas',
    vq2:'Êtes-vous avocat, comptable, médecin, consultant ou profession similaire ?', vq3:'Êtes-vous déjà enregistré pour la TVA ?', yes:'Oui', no:'Non',
    vrExempt:'Votre commerce n’a pas à facturer la TVA.', vrExemptSub:(l)=>`Les petites entreprises sous ${l} par an sont exonérées (Nigeria Tax Act 2025). N’ajoutez pas de TVA à vos reçus.`,
    vrClose:'Pas encore de TVA à facturer.', vrCloseSub:(l)=>`Vous êtes encore sous ${l} par an. Paychase vous préviendra si vos ventes s’en approchent.`,
    vrMust:'Vous devez probablement vous enregistrer pour la TVA.', vrMustSub:'Enregistrez-vous auprès de la Nigeria Revenue Service. Avec votre numéro fiscal, revenez activer la TVA.',
    vrUnsure:'Laissez la TVA désactivée pour l’instant.', vrUnsureSub:(l)=>`Demandez à un comptable ou au fisc si vos ventes dépassent ${l} par an.`,
    vrReg:'La TVA est prête à être activée.', vrRegSub:'Saisissez votre numéro fiscal ci-dessous. Les reçus afficheront la TVA.', notAdvice:'Ceci est un guide, pas un conseil fiscal.', turnOnVat:'Activer la TVA',
    vatCard:'TVA', vatOnSales:'TVA sur les ventes', vatUnpaid:'TVA dans les montants encore dus', vatFile:(m,d)=>`Déclarer la TVA de ${m} avant le ${d}`, vatSummary:'Télécharger le récapitulatif TVA', thisMonthS:'Ce mois', lastMonthS:'Mois dernier', vatOnlySales:'TVA sur vos ventes uniquement. La TVA payée sur vos achats n’est pas déduite.',
    noteVatClose:'Vos ventes approchent du seuil de TVA', noteVatCloseSub:(a,l)=>`${a} sur 12 mois. Au-delà de ${l}, vous devrez peut-être vous enregistrer.`, noteVatOver:'Vos ventes dépassent le seuil de TVA', noteVatOverSub:(a)=>`${a} sur 12 mois. Vous devrez peut-être vous enregistrer pour la TVA.`, noteVatFile:(m,a,d)=>`TVA de ${m} : ${a}. À déclarer avant le ${d}.`, open_:'Ouvrir',
    moneyOut:'Dépenses', tipOut:'Notez l’argent dépensé : marchandise, transport, loyer, nourriture. Paychase montre ce qui vous reste en main.',
    outHowMuch:'Combien avez-vous dépensé ?', outWhatQ:'Pour quoi ?', outWhatSub:'Touchez un choix.', outNoteQ:'Qu’est-ce que c’était ? (facultatif)', outHowQ:'Comment avez-vous payé ?', outNotePh:'ex. Carburant du groupe',
    cGoods:'Marchandise à vendre', cTransport:'Transport', cRent:'Loyer / taxe du marché', cWorkers:'Employés', cFood:'Nourriture', cPhone:'Téléphone / data', cHome:'Maison / famille', cOther:'Autre',
    yesterdayS:'Hier', spentSaved:(a)=>`Enregistré · ${a} dépensés`,
    moneyIn:'Entrées', moneyAtHand:'Argent en main', cashL:'Espèces', bankL:'En banque', restockNote:(a)=>`${a} ont servi à acheter de la marchandise. Cet argent est dans votre stock, il n’est pas perdu.`, spentOn:'Où est allé l’argent', noSpendYet:'Aucune dépense enregistrée sur cette période.', moneyAtHandSay:(i,o,h)=>`Entrées ${i}. Dépenses ${o}. Argent en main ${h}.`, salesSect:'Ventes',
    noteSpend:'Avez-vous dépensé de l’argent aujourd’hui ?', noteSpendSub:'Notez-le pour que votre argent en main reste juste.', noSpendToday:'Aucune dépense aujourd’hui',
    descCol:'Description', amtCol:'Montant',
    contactL:'Contact', onWa:'Ce numéro est sur WhatsApp', callWa:'Appel / WhatsApp', socialAccts:'Comptes de réseaux sociaux', addSocial:'Ajouter un compte', handlePh:'@votreboutique', platform:'Plateforme', removeL:'Retirer',
    toneL:'Ton', toneGentle:'Doux', toneFirm:'Ferme', smsShort:'Le SMS envoie une version plus courte de ce message.',
  },
  yo: {

    langName:'Yorùbá', langSub:'Tẹ̀ láti gbọ́',
    greet:'Ẹ kú àbọ̀ sí Paychase. Màá ràn ọ́ lọ́wọ́ láti rántí àwọn tó jẹ ọ́ lówó, kí owó rẹ lè padà dé.',
    credit:'Àwìn', payment:'Owó tí wọ́n san', remind:'Ránnilétí',
    stillOwing:'Owó tó ṣì kù', creditGiven:'Gbogbo ọjà tí a tà', paid:'Wọ́n ti san', myMoney:'Iṣẹ́ mi', myShop:'Ètò',
    peopleOwe:n=> n===1?'Ènìyàn kan ló jẹ ọ́ lówó':`Ènìyàn ${n} ló jẹ ọ́ lówó`, lateN:n=>`${n} ti pẹ́`, late:'Ó ti pẹ́',
    search:'Wá orúkọ, ṣọ́ọ̀bù, nọ́ńbà fóònù tàbí ọjà',
    emptyTitle:'Kò sí ẹni tó jẹ ọ́ lówó síbẹ̀',
    emptyBody:'Tẹ Ọjà tuntun nígbà tí o bá tà tàbí parí iṣẹ́ — wọ́n san gbogbo rẹ̀, wọ́n san díẹ̀, tàbí àwìn.',
    noMatch:'Kò sí ẹni tó bá ohun tí o wá mu.',
    whoTook:'Ta ni oníbàárà náà?', whoPaid:'Ta ló san owó?', recent:'Àwọn ènìyàn àìpẹ́', owingPeople:'Àwọn tó jẹ ọ́ lówó', newPerson:'Ènìyàn tuntun',
    phoneQ:'Nọ́ńbà fóònù wọn', nameQ:'Orúkọ wọn', bizQ:'Orúkọ iṣẹ́ wọn',
    phoneSub:'Nọ́ńbà ló rọrùn jù. O lè fò ó.', nameSub:'Orúkọ tí o fi ń pè wọ́n.', bizSub:'Ṣọ́ọ̀bù tàbí iṣẹ́ wọn, tí wọ́n bá ní.',
    moreDetails:'Àlàyé síi', descQ:'Ohun tí o fi lè rántí wọn', descPh:'àpẹẹrẹ: ọkùnrin gíga, kíọ́sìkì aláwọ̀ búlúù',
    skip:'Fò ó', next:'Tẹ̀síwájú', back:'Padà', fromContacts:'Mú láti inú àwọn nọ́ńbà rẹ',
    needOne:'Kọ́kọ́ fi nọ́ńbà fóònù tàbí orúkọ kún un.',
    sameQ:'Ṣé ẹnì kan náà ni?', sameSub:'Ẹnì kan tó ní orúkọ tàbí nọ́ńbà yìí ti wà nínú ìwé rẹ.', yesSame:'Bẹ́ẹ̀ ni, ẹnì kan náà ni', noNew:'Rárá, ènìyàn tuntun ni',
    whatQ:'Kí ni wọ́n ń san owó fún?', whatSub:'Ọjà, iṣẹ́ tàbí iṣẹ́ ìrànlọ́wọ́.', whatPh:'àpẹẹrẹ: fọ́tò ìgbéyàwó, àpò ìrẹsì méjì',
    addPhoto:'Ya fọ́tò', changePhoto:'Yí fọ́tò padà', removePhoto:'Yọ fọ́tò kúrò',
    needWhat:'Yan, kọ, tàbí ya fọ́tò ohun tí ó jẹ́.',
    howMuch:'Èló ni gbogbo iye rẹ̀?', howMuchSub:'Gbogbo owó náà, kí wọ́n tó san ohunkóhun.', howMuchPaid:'Èló ni wọ́n san?',
    depositQ:'Ṣé wọ́n san ohunkóhun báyìí?', depositSub:'Owó ìbẹ̀rẹ̀ tàbí apá kan owó.', depNo:'Rárá, kò tíì sí nǹkan', depNoSub:'Wọ́n jẹ gbogbo owó náà', depYes:'Bẹ́ẹ̀ ni, wọ́n san díẹ̀', depYesSub:'Kọ owó ìbẹ̀rẹ̀ náà sílẹ̀ báyìí',
    depAmtQ:'Èló ni wọ́n san?', fullPriceIs:x=>`Gbogbo iye: ${x}`,
    depTooBig:'Ìyẹn jẹ́ gbogbo iye náà tàbí jù bẹ́ẹ̀ lọ. Kò ní sí gbèsè kankan. Ṣé o fẹ́ yí iye padà?',
    whenBalQ:'Ìgbà wo ni wọ́n máa san ìyókù?', fullPrice:'Gbogbo iye', paidNow:'Wọ́n san báyìí', deposit:'Apá kan owó', half:'Ìdajì', owesNow:'Ohun tí wọ́n jẹ báyìí',
    whenQ:'Ìgbà wo ni wọ́n máa san?', today:'Òní', nextWeek:'Ọ̀sẹ̀ tó ń bọ̀', endMonth:'Òpin oṣù', noDate:'Kò sí ọjọ́',
    checkQ:'Ṣé èyí tọ̀nà?', save:'Fi pamọ́', saved:'Ó ti wà ní ìpamọ́', cancel:'Fagilé', cancelled:'Ó ti di fífagilé',
    fullPayment:'Gbogbo owó', howPaid:'Báwo ni wọ́n ṣe san?', cash:'Owó lọ́wọ́', transfer:'Transfer', other:'Òmíràn',
    alertQ:'Ṣé alert ti wọlé?', alertSub:'Kọ́kọ́ wo àpù báńkì rẹ tàbí SMS. Alert ayédèrú pọ̀.', yesEntered:'Bẹ́ẹ̀ ni, ó ti wọlé', notYet:'Kò tíì wọlé',
    itArrived:'Ó ti dé', itDidNot:'Kò dé', waiting:'À ń dúró', rejected:'Kò dé', addProof:'Fọ́tò alert náà (kò pọn dandan)',
    moreThanOwe:'Èyí ju ohun tí wọ́n jẹ lọ. Ṣé o fẹ́ yí iye padà?', changeAmount:'Yí iye padà',
    moreThanOweNow:'Èyí ti ju ohun tí wọ́n jẹ báyìí. Fagilé e, kí o sì kọ iye tó tọ́.',
    paidSentence:(p,x,y)=>`${p} san <em>${x}</em>. Ó ṣì kù <strong>${y}</strong>.`,
    waitSentence:(p,x,y)=>`${p} sọ pé àwọn ti fi <em>${x}</em> ránṣẹ́. Ohun tó kù yóò wà ní <strong>${y}</strong> títí alert yóò fi wọlé.`,
    givenOn:'Ọjọ́ tí a fún wọn', payBy:'San ní', noDateShort:'Kò sí ọjọ́', ref:'Nọ́ńbà',
    remindToday:'Àwọn tí a ó rán létí lónìí', everyoneOwing:'Gbogbo àwọn tó jẹ ọ́ lówó', nobodyToday:'Kò sí ẹni tó pẹ́ tàbí tó yẹ kó san lónìí.',
    remindNow:'Rán létí báyìí', later:'Lẹ́yìn náà', skipToday:'Fò ó fún òní', in4h:'Ní wákàtí mẹ́rin', tomorrowAm:'Ọ̀la àárọ̀', laterQ:'Ìgbà wo ni kí a rán wọn létí?',
    addNumber:'Fi nọ́ńbà kún un láti rán létí', sendTo:'Fi ránṣẹ́ sí', change:'Yí padà', message:'Ọ̀rọ̀', whatsapp:'WhatsApp', sms:'SMS',
    msgSub:'O lè yí ọ̀rọ̀ padà. Kò sí ohun tí a ó fi ránṣẹ́ títí o fi tẹ Send.',
    didSend:'Ṣé o ti fi ránṣẹ́?', yes:'Bẹ́ẹ̀ ni', no:'Rárá',
    lastReminded:'Ìgbà tó kẹ́yìn tí a rán létí', neverReminded:'A kò tíì rán wọn létí',
    changeNumber:'Yí nọ́ńbà padà', newNumberQ:'Nọ́ńbà fóònù tuntun', numberChanged:(a,b)=>`Nọ́ńbà yí padà: ${a} → ${b}`, numberAdded:n=>`A fi nọ́ńbà kún un: ${n}`,
    shareInvoice:'Fi invoice ránṣẹ́', shareReceipt:'Fi rìsíìtì ránṣẹ́', cancelThis:'Fagilé èyí', whyCancel:'Kí ló dé tí o fẹ́ fagilé e?',
    rWrongAmount:'Iye tí kò tọ́', rWrongPerson:'Ènìyàn tí kò tọ́', rMistake:'Àṣìṣe', rUndo:'A fagilé e lẹ́sẹ̀kẹsẹ̀ lẹ́yìn fífi pamọ́',
    blockedDebt:'Owó sísan wà lórí àwìn yìí. Kọ́kọ́ fagilé àwọn owó sísan náà.',
    reminderVia:c=>`A fi ìránnilétí ránṣẹ́ nípasẹ̀ ${c}`, cancelledRec:r=>`A fagilé e · ${r}`,
    thisWeek:'Ọ̀sẹ̀ yìí', thisMonth:'Oṣù yìí', thisYear:'Ọdún yìí', allTime:'Gbogbo ìgbà',
    owedTodayNote:'Owó tó ṣì kù máa ń jẹ́ ti òní nígbà gbogbo.', equation:'Gbogbo ọjà tí a tà = Wọ́n ti san + Owó tó ṣì kù',
    shopDetails:'Àlàyé ṣọ́ọ̀bù', shopName:'Orúkọ ṣọ́ọ̀bù', shopPhoto:'Fọ́tò tàbí lógò ṣọ́ọ̀bù', shopPhone:'Nọ́ńbà fóònù rẹ', currency:'Owó',
    appLang:'Èdè àpù', remLang:'Èdè ìránnilétí', voice:'Sọ̀rọ̀ nígbà tí mo bá tẹ̀', on:'Tàn', off:'Pa',
    dailyTime:'Àkókò ìránnilétí ojoojúmọ́', dailySub:'Àtòjọ náà yóò hàn nígbà tí o bá ṣí Paychase lẹ́yìn àkókò yìí.',
    backup:'Ẹ̀dà ìpamọ́', backupSub:'Fi fáìlì kan pamọ́ pẹ̀lú gbogbo àkọsílẹ̀ àti fọ́tò. Fi pamọ́ sí WhatsApp, Google Drive tàbí iCloud.',
    saveBackup:'Fi fáìlì ìpamọ́ pamọ́', restore:'Mú padà láti fáìlì', lastBackup:'Ìpamọ́ tó kẹ́yìn',
    pin:'Títì PIN', pinSub:'Béèrè nọ́ńbà mẹ́rin nígbà tí Paychase bá ṣí.', setPin:'Ṣètò PIN', removePin:'Yọ PIN kúrò', enterPin:'Tẹ PIN rẹ',
    newPin:'Yan nọ́ńbà mẹ́rin', confirmPin:'Tẹ nọ́ńbà mẹ́rin kan náà', pinWrong:'PIN kò tọ́. Gbìyànjú lẹ́ẹ̀kan sí i.', pinMismatch:'Àwọn nọ́ńbà náà kò bára mu. Bẹ̀rẹ̀ lẹ́ẹ̀kan sí i.',
    forgotPin:'Mo gbàgbé PIN', forgotSub:'Tẹ nọ́ńbà fóònù tí o fi pamọ́ sínú Ètò.',
    needShopPhone:'Kọ́kọ́ fi nọ́ńbà fóònù rẹ kún Àlàyé ṣọ́ọ̀bù. O máa nílò rẹ̀ tí o bá gbàgbé PIN.',
    backupAsk:'Pa àkọsílẹ̀ rẹ mọ́ láìléwu', backupAskBody:'O ti ní àkọsílẹ̀ mẹ́wàá báyìí. Fi fáìlì ìpamọ́ pamọ́ sí WhatsApp, Google Drive tàbí iCloud. Tí fóònù yìí bá sọnù, o lè mú gbogbo rẹ̀ padà.',
    notNow:'Kì í ṣe báyìí', restoreCheck:'Ìpamọ́ yìí ní', replaceAll:'Fi rọ́pò àkọsílẹ̀ mi', badFile:'Fáìlì yìí kì í ṣe ìpamọ́ Paychase.', restored:'A ti mú àkọsílẹ̀ padà',
    peopleL:'ènìyàn', creditsL:'àwìn', paymentsL:'owó sísan', photosL:'fọ́tò',
    shopQ:'Kí ni orúkọ ṣọ́ọ̀bù rẹ?', shopSub:'Àwọn oníbàárà máa rí èyí lórí invoice àti ìránnilétí.', shopPh:'Orúkọ ṣọ́ọ̀bù',
    shopPhotoQ:'Fi fọ́tò tàbí lógò ṣọ́ọ̀bù kún un', currencyQ:'Owó wo ni o ń ná?', currencySub:'Ẹ̀ẹ̀kan ṣoṣo ni o máa yan èyí.', start:'Bẹ̀rẹ̀',
    invoice:'INVOICE', receipt:'RÌSÍÌTÌ', customer:'Oníbàárà', date:'Ọjọ́', amount:'Iye', amountPaid:'Iye tí wọ́n san', balance:'Ìyókù', paidSoFar:'Ohun tí wọ́n ti san',
    shareImg:'Fi ránṣẹ́', saveImg:'Fi àwòrán pamọ́', savePdf:'Fi PDF pamọ́',
    about:'Nípa', aboutSub:'Ẹ̀yà ìdánwò. Gbogbo ẹ̀yà ti ṣí. Àkọsílẹ̀ wà lórí fóònù yìí nìkan.',
    demo:'Wo àwọn oníbàárà àpẹẹrẹ', demoSub:'Kún ìwé náà pẹ̀lú àkọsílẹ̀ àpẹẹrẹ láti fi kọ́ṣẹ́.', demoRemove:'Yọ àwọn oníbàárà àpẹẹrẹ kúrò',
    today_:'Òní', yesterday:'Àná', close:'Pa á dé', done:'Ó ti parí',
    remindDue:n=> n===1?'Ènìyàn kan láti rán létí lónìí':`Ènìyàn ${n} láti rán létí lónìí`, openRemind:'Ṣí àtòjọ náà',
    hearHome:(tot,n,l)=>`Àwọn ènìyàn jẹ ọ́ ní ${tot}. Ènìyàn ${n}. ${l} ti pẹ́. Ṣí mẹ́nù kí o sì tẹ Ọjà tuntun nígbà tí o bá tà. Tẹ Owó tí wọ́n san nígbà tí owó bá wọlé. Tẹ Ránnilétí láti fi ọ̀rọ̀ ọ̀wọ̀ ránṣẹ́.`,
    noPhone:'Kò sí nọ́ńbà', installHint:'Fi Paychase sí ojú fóònù rẹ kí àkọsílẹ̀ rẹ lè wà láìléwu.',
    cantShare:'A kò lè fi ránṣẹ́ níbí. Lo Fi àwòrán pamọ́.', tooMany:'Nọ́ńbà ti pọ̀ jù.',
    goodMorning:'Ẹ káàárọ̀', goodAfternoon:'Ẹ káàsán', goodEvening:'Ẹ kúrọ̀lẹ́',
    whoOwes:'Àwọn tó jẹ ọ́ lówó', tipTotal:'Gbogbo owó tí àwọn ènìyàn ṣì jẹ ọ́. Tẹ̀ láti ṣí Iṣẹ́ mi.', tipPerson:'Ohun tí oníbàárà yìí ṣì jẹ ọ́.',
    tipCredit:'Bẹ̀rẹ̀ ọjà tuntun: kọ ohun tí ó jẹ́ àti gbogbo iye. Tí wọ́n bá san gbogbo rẹ̀, fi rìsíìtì ránṣẹ́; bí bẹ́ẹ̀ kọ́, Paychase máa tẹ̀lé ìyókù.',
    tipPay:'Kọ owó tí oníbàárà san fún ọ. Ó máa yọ kúrò nínú ohun tí wọ́n jẹ.', tipRemind:'Fi ìránnilétí ọ̀wọ̀ ránṣẹ́ lórí WhatsApp tàbí SMS. Nọ́ńbà náà fi ẹni tó yẹ kó san lónìí hàn.',
    tipMoney:'Wo àwìn tí a fún, owó tí wọ́n san àti ohun tó ṣì kù.', tipShop:'Àlàyé ṣọ́ọ̀bù, èdè, ohùn, ìrísí, ìpamọ́ àti PIN.',
    tipNumber:'Fi nọ́ńbà fóònù oníbàárà yìí kún un tàbí yí i padà. Nọ́ńbà àtijọ́ máa wà nínú ìtàn.',
    pickDay:'Yan ọjọ́ kan', pickDaySub:'Ọjọ́ tí wọ́n ṣèlérí', useDay:'Lo ọjọ́ yìí', tomorrow:'Ọ̀la', dueTitle:'Ọjọ́ ìsanwó',
    dueSub:'Àwọn oníbàárà yìí ṣèlérí láti san. Ṣàyẹ̀wò ọ̀rọ̀ kọ̀ọ̀kan, lẹ́yìn náà fi ránṣẹ́ fúnra rẹ.',
    promisedToday:'Wọ́n ṣèlérí fún òní', promisedLate:d=>`Wọ́n ṣèlérí ${d} · ó ti pẹ́`, reviewSend:'Ṣàyẹ̀wò kí o sì fi ránṣẹ́', notNowAll:'Kì í ṣe báyìí',
    newPromiseQ:'Ṣé wọ́n fún ọ ní ọjọ́ ìsanwó tuntun?', newPromiseSub:'Paychase máa rán ọ létí ní ọjọ́ náà.', noNewDay:'Kò sí ọjọ́ tuntun', changePayDay:'Yí ọjọ́ ìsanwó padà',
    promised:d=>`Wọ́n ṣèlérí láti san: ${d}`, promiseSaved:d=>`A ti ṣètò ọjọ́ ìsanwó: ${d}`,
    notif:'Ìfitónilétí ọjọ́ ìsanwó', notifSub:'Ìfitónilétí máa yọ ní ọjọ́ tí oníbàárà ṣèlérí láti san. A kò ní fi ọ̀rọ̀ ránṣẹ́ láìsí ìwọ.', turnOn:'Tàn án', notifOnTxt:'Ó ti tàn',
    notifBlocked:'A ti dí i. Gba ìfitónilétí láàyè fún Paychase nínú ètò fóònù rẹ.', notifNA:'Fóònù yìí kò lè fi wọ́n hàn láti inú àpù wẹ́ẹ̀bù. Paychase máa fi àtòjọ ọjọ́ ìsanwó hàn nígbà tí o bá ṣí i.',
    notifAskTitle:'Ṣé o fẹ́ ìránnilétí ní ọjọ́ ìsanwó?', notifAskBody:'Ní ọjọ́ tí wọ́n ṣèlérí láti san, Paychase máa yọ pẹ̀lú ọ̀rọ̀ ọ̀wọ̀ tó ti ṣetán. Kò sí ohun tí a ó fi ránṣẹ́ títí o fi sọ bẹ́ẹ̀.',
    notifBody:'Ọjọ́ ìsanwó: o ní àwọn oníbàárà láti rán létí lónìí.',
    notes:'Ìfitónilétí', notesTip:'Àwọn nǹkan tó ń dúró dè ọ́: ọjọ́ ìsanwó, alert transfer àti ìpamọ́.', needsAction:'Ó nílò ìgbésẹ̀ rẹ', doneToday:'Ohun tí a ṣe lónìí',
    upToDate:'Gbogbo nǹkan wà létòlétò', upToDateSub:'Kò sí ohun tó nílò ìgbésẹ̀ rẹ báyìí. Ọjọ́ ìsanwó tuntun àti alert máa hàn níbí.', noteNew:'Tuntun',
    notePayDay:p=>`Ọjọ́ ìsanwó: ${p}`, noteAlert:p=>`Ṣé alert ti wọlé? ${p}`, noteBackup:'Fi ẹ̀dà ìpamọ́ àkọsílẹ̀ rẹ pamọ́',
    noteBackupSub:d=> d?`Ìpamọ́ tó kẹ́yìn: ${d}. Ṣe ọ̀kan ní gbogbo ọ̀sẹ̀.`:'O kò tíì ṣe ìpamọ́ rí. Tí fóònù yìí bá sọnù, àkọsílẹ̀ máa sọnù.',
    doneRem:(p,c)=>`A rán ${p} létí nípasẹ̀ ${c}`, donePaid:(p,x)=>`${p} san ${x}`, doneSkip:p=>`A fo ${p} fún òní`, doneLater:p=>`${p}: rán létí lẹ́yìn náà`,
    hear:'Tẹ̀ láti gbọ́', stop:'Dúró', voiceOn:'Ohùn tàn', voiceOff:'Ohùn pa', theme:'Ìrísí', auto:'Aládàáṣe', light:'Ìmọ́lẹ̀', dark:'Òkùnkùn',
    storageOff:'Aṣàwákiri yìí kò fi àkọsílẹ̀ pamọ́. Ṣí Paychase láti ojú fóònù rẹ.',
    errPhoto:'A kò lè ka fọ́tò náà.', errSave:'A kò lè fi pamọ́. Gbìyànjú lẹ́ẹ̀kan sí i.', errDoc:'A kò lè ṣe ìwé náà.',
    invThanks:'A dúpẹ́ fún ìbálòpọ̀ iṣẹ́ yín.', rcptThanks:'A ti gba owó. A dúpẹ́.', madeWith:'A fi Paychase ṣe é', yourShop:'ṣọ́ọ̀bù rẹ', ariaActions:'Àwọn ìgbésẹ̀',
    resetLang:'Padà sí Gẹ̀ẹ́sì', resetSub:'Padà sí èdè àkọ́kọ́.', resetDone:'Èdè ti padà sí Gẹ̀ẹ́sì',
    curNaira:'Náírà', curCedi:'Cedi', curShilling:'Shilling', curCFA:'CFA franc', curDollar:'Dọ́là',
    sayNaira:'náírà', sayCedi:'cedi', sayShilling:'shilling', sayCFA:'franc', sayDollar:'dọ́là',
    lnEn:'Gẹ̀ẹ́sì', lnPcm:'Pidgin', lnHa:'Hausa', lnFr:'Faransé', lnYo:'Yorùbá', lnIg:'Igbo', draftNote:'Ọ̀rọ̀ àkọ́kọ́ ni, ẹni tó gbọ́ èdè dáadáa ń ṣàyẹ̀wò rẹ̀.',
    easy:'Ìrọ̀rùn lílò', textSize:'Ìwọ̀n ọ̀rọ̀', sizeNormal:'Déédé', sizeLarge:'Ńlá', hand:'Ọwọ́ tí o ń lò', handRight:'Ọ̀tún', handLeft:'Òsì',
    handSub:'Padà àti Tẹ̀síwájú máa wà ní ẹ̀gbẹ́ tí àtàǹpàkò rẹ dé.', swipeHint:'Ìmọ̀ràn: fà láti etí òsì láti padà.',
    guide:'Ìtọ́sọ́nà kíákíá', guideSub:'Bí Paychase ṣe ń mú owó rẹ padà, ìgbésẹ̀ ní ìgbésẹ̀.', tipGuide:'Ìtọ́sọ́nà pẹ̀lú àwòrán fún àwọn ìgbésẹ̀ pàtàkì Paychase.',
    g1t:'Bẹ̀rẹ̀ ọjà tuntun', g1b:'Tẹ Ọjà tuntun. Yan oníbàárà, ohun tí ó jẹ́ àti gbogbo iye.',
    g2t:'Ṣètò ọjọ́ ìsanwó', g2b:'Yan ọjọ́ tí wọ́n ṣèlérí láti san. Paychase máa rántí rẹ̀ fún ọ.',
    g3t:'Paychase máa rán ọ létí', g3b:'Ní ọjọ́ ìsanwó, agogo àti ìfitónilétí máa fi ẹni tí o máa rán létí hàn ọ́.',
    g4t:'Fi ìránnilétí ọ̀wọ̀ ránṣẹ́', g4b:'Ṣàyẹ̀wò ọ̀rọ̀ tó ti ṣetán, lẹ́yìn náà fi ránṣẹ́ lórí WhatsApp tàbí SMS. A kò ní fi ohunkóhun ránṣẹ́ láìsí ìwọ.',
    g5t:'Kọ owó tí wọ́n san', g5b:'Nígbà tí owó bá dé, tẹ Owó tí wọ́n san. Fún transfer, kọ́kọ́ rí i dájú pé alert ti wọlé.',
    g6t:'Gba ohun tí ó jẹ́ tìrẹ padà', g6b:'Ìyókù máa yí padà fúnra rẹ̀. Nígbà tí ó bá dé òdo, wọ́n ti san gbogbo rẹ̀.',
    tryIt:'Gbìyànjú rẹ̀', loopNote:'Ṣe bẹ́ẹ̀ fún gbogbo oníbàárà tó jẹ ọ́ lówó.', guideStart:'Bẹ̀rẹ̀ ọjà tuntun', stepN:n=>`Ìgbésẹ̀ ${n}`,
    menu:'Mẹ́nù', closeMenu:'Pa mẹ́nù dé', owesYou:'Ó jẹ ọ́', seeAll:'Wo gbogbo rẹ̀', spotDue:'Rán létí lónìí', spotNew:'Tuntun jù', seeWho:'Wo àwọn tó jẹ ọ́',
    tipOwing:'Gbogbo àwọn tó ṣì jẹ ọ́ lówó, àti iye rẹ̀.', fAll:'Gbogbo', fLate:'Ó ti pẹ́', fSoon:'Ọ̀sẹ̀ yìí', fLater:'Lẹ́yìn náà', fNoDate:'Kò sí ọjọ́',
    sortBy:'To lẹ́sẹẹsẹ', sBig:'Tó tóbi jù', sLate:'Tó pẹ́ jù', sOld:'Tó pẹ́ jù láti ìgbà',
    daysLate:n=> n===1?'Ó pẹ́ ní ọjọ́ kan':`Ó pẹ́ ní ọjọ́ ${n}`, dueOn:d=>`Ó yẹ kí wọ́n san ní ${d}`, paidOf:(a,b)=>`Wọ́n san ${a} nínú ${b}`, moreItems:n=>`+${n} míràn`,
    owingSum:(n,l)=>`Ènìyàn ${n} · ${l} ti pẹ́`, oldestDebt:'Gbèsè tó pẹ́ jù', nobodyHere:'Kò sí ẹnìkan nínú ẹgbẹ́ yìí.', allPaidUp:'Gbogbo ènìyàn ti san. Kò sí ẹni tó jẹ ọ́.',
    home:'Ilé', stepOf:(a,b)=>`Ìgbésẹ̀ ${a} nínú ${b}`, leaveQ:'Ṣé o fẹ́ jáde láìfi pamọ́?', leaveSub:'Ohun tí o kọ ní àwọn ìgbésẹ̀ yìí kò ní wà mọ́.', leave:'Jáde', keepGoing:'Máa bá a lọ',
    newSale:'Ọjà tuntun', payNowQ:'Oníbàárà san…', payNowSub:'',
    payAll:'Gbogbo owó', payAllSub:(a)=>`${a}, kò sí gbèsè`, payPart:'Apá kan owó', payPartSub:(a)=>`Díẹ̀ nínú ${a}, ìyókù jẹ́ gbèsè`, payNone:'Kò tíì san', payNoneSub:(a)=>`Wọ́n jẹ ${a}`,
    sentAll:'Oníbàárà san gbogbo owó.', sentPart:'Oníbàárà san apá kan owó.', sentNone:'Oníbàárà kò tíì san ohunkóhun.',
    chkAll:(n,a)=>`${n} san gbogbo owó: ${a}.`, chkPart:(n,a,b)=>`${n} san apá kan owó: ${a}. Ìyókù: ${b}.`, chkNone:(n,b)=>`${n} kò tíì san ohunkóhun. Ìyókù: ${b}.`,
    walkIn:'Oníbàárà ẹsẹ̀-kan', walkInSub:'Ó san gbogbo rẹ̀ báyìí — kò nílò orúkọ', walkInOnlyFull:'Oníbàárà ẹsẹ̀-kan gbọ́dọ̀ san gbogbo owó. Láti tà ní àwìn, padà sẹ́yìn kí o fi orúkọ tàbí nọ́ńbà wọn kún un.',
    paidFull:'Gbogbo owó', saleSaved:'A ti fi ọjà pamọ́', docsSub:'Fi ránṣẹ́ sí oníbàárà báyìí, tàbí lẹ́yìn náà láti ojú-ìwé wọn.', shareWa:'Fi ránṣẹ́ lórí WhatsApp',
    docReceipt:'Rìsíìtì', docInvoice:'Invoice fún ìyókù',
    bizProfile:'Àlàyé iṣẹ́', bizProfileSub:'Ó máa hàn lórí gbogbo rìsíìtì àti invoice.', bizAddress:'Àdírẹ́sì', bizReg:'Nọ́ńbà CAC (RC tàbí BN)',
    bankName:'Báńkì', acctNo:'Nọ́ńbà àkáǹtì', acctName:'Orúkọ àkáǹtì', receiptNote:'Ọ̀rọ̀ lórí rìsíìtì', receiptNotePh:'A dúpẹ́ fún ìbálòpọ̀ yín.', payTo:'San sí', logo:'Lógò',
    addItems:'Ka àwọn ọjà lọ́kọ̀ọ̀kan', itemsHint:'Fi ọjà kọ̀ọ̀kan kún un, iye mélòó, àti iye owó ọ̀kan.', itemDesc:'Ọjà', itemQty:'Iye', itemPrice:'Owó',
    addRow:'Fi ọjà míràn kún un', itemsTotal:'Àpapọ̀', needItem:'Fi ó kéré tán ọjà kan tó ní owó kún un.', itemCol:'Ọjà', qtyCol:'Iye', priceCol:'Owó', totalCol:'Àpapọ̀',
    paidStamp:'A TI SAN', regNo:'Nọ́ńbà ìforúkọsílẹ̀',
    brandFiles:'Lógò, ìbuwọ́lù àti èdìdì', brandFilesSub:'A máa tẹ̀ wọ́n sórí gbogbo rìsíìtì àti invoice. PNG tí kò ní àwọ̀ ẹ̀yìn ló dára jù. Fọ́tò lórí bébà funfun náà ṣiṣẹ́: Paychase máa yọ funfun náà kúrò.',
    signature:'Ìbuwọ́lù', stamp:'Èdìdì', signName:'Orúkọ lábẹ́ ìbuwọ́lù', signNamePh:'àpẹẹrẹ: Ada Okafor, CEO', authSign:'Ìbuwọ́lù tó ní àṣẹ',
    upload:'Gbé sókè', removeImg:'Yọ kúrò', imgCleaned:'A ti yọ àwọ̀ funfun ẹ̀yìn kúrò', imgTooSmall:'Àwòrán yìí kéré jù. Lo èyí tó mọ́ kedere.',
    bizEmail:'Ímeèlì', bizSocial:'Ìkànnì àjọlò', bizSocialPh:'@ṣọ́ọ̀bùrẹ lórí Instagram, TikTok', bizWebsite:'Wẹ́ẹ̀bùsáìtì', shopPic:'Àwòrán ṣọ́ọ̀bù (ojú ilé)', contactUs:'Ìkànsí',
    previewDoc:'Wo àpẹẹrẹ rìsíìtì', sampleCustomer:'Oníbàárà àpẹẹrẹ', sampleItem:'Ọjà àpẹẹrẹ', today_p:'Òní',
    giveDiscount:'Fún wọn ní ẹ̀dínwó', discount:'Ẹ̀dínwó', discountQ:'Èló ni ẹ̀dínwó náà?', pctTab:'% ẹ̀dínwó', amtTab:'₦ ẹ̀dínwó', otherPct:'% míràn',
    applyDisc:'Lò ó', removeDisc:'Kò sí ẹ̀dínwó', discBig:'Èyí ju ìdajì iye lọ. Ṣé o dá ọ lójú?', discYes:'Bẹ́ẹ̀ ni, lò ó', discFree:'Ẹ̀dínwó kò lè jẹ́ gbogbo iye.',
    subtotal:'Àpapọ̀ kékeré', total:'Àpapọ̀', discountsGiven:'Ẹ̀dínwó tí a fún',
    vatLbl:(r)=>`VAT ${r}%`, vatIncl:(r)=>`VAT ${r}% wà nínú rẹ̀`, vatAdd:(r)=>`+ VAT ${r}%`, vatOff:'Kò sí VAT lórí ọjà yìí', vatOfWhich:(r)=>`VAT ${r}% wà nínú rẹ̀`,
    taxInvoice:'INVOICE OWÓ-ORÍ', tin:'TIN', tax:'Owó-orí', vatReg:'Mo ti forúkọ sílẹ̀ fún VAT', vatTin:'Nọ́ńbà owó-orí (TIN)', vatRate:'Ìwọ̀n VAT (%)',
    vatPrices:'Iye owó mi', vatInclOpt:'VAT ti wà nínú rẹ̀', vatAddOpt:'Fi VAT kún un lókè', vatNotOn:'VAT ti pa. Ọ̀pọ̀ iṣẹ́ kékeré kì í gba VAT.',
    vatCheck:'Ṣàyẹ̀wò bóyá VAT kàn mí', vatCheckAgain:'Ṣàyẹ̀wò lẹ́ẹ̀kan sí i', sales12:'Ọjà tí a kọ sílẹ̀ ní oṣù méjìlá sẹ́yìn',
    vatLimitNote:(l)=>`Iṣẹ́ tí kò tó ${l} lọ́dún kò san VAT.`,
    vq1:'Èló ni iṣẹ́ rẹ máa ń tà lọ́dún kan?', vq1sub:'Yan èyí tó súnmọ́ jù. Ìfojúsọ́nà dára.', vb1:'Kò tó mílíọ̀nù ₦50', vb2:'Mílíọ̀nù ₦50 sí ₦100', vb3:'Ó ju mílíọ̀nù ₦100 lọ', vb4:'Kò dá mi lójú',
    vq2:'Ṣé agbẹjọ́rò, akọ̀wé-owó, dókítà, olùdámọ̀ràn tàbí oníṣẹ́ míràn bẹ́ẹ̀ ni ọ́?', vq3:'Ṣé o ti forúkọ sílẹ̀ fún VAT?',
    vrExempt:'Iṣẹ́ rẹ kò nílò láti gba VAT.', vrExemptSub:(l)=>`Iṣẹ́ kékeré tí ọjà wọn kò tó ${l} lọ́dún kò san VAT lábẹ́ Òfin Owó-orí Nàìjíríà 2025. Má ṣe fi VAT kún rìsíìtì rẹ.`,
    vrClose:'O kò tíì nílò láti gba VAT.', vrCloseSub:(l)=>`O ṣì wà lábẹ́ ${l} lọ́dún. Paychase máa sọ fún ọ tí ọjà tí o kọ sílẹ̀ bá súnmọ́ ọn.`,
    vrMust:'Ó ṣeé ṣe kí o nílò láti forúkọ sílẹ̀ fún VAT.', vrMustSub:'Forúkọ sílẹ̀ pẹ̀lú Nigeria Revenue Service. Nígbà tí o bá ní nọ́ńbà owó-orí rẹ, padà wá kí o tan VAT.',
    vrUnsure:'Jẹ́ kí VAT wà ní pípa fún báyìí.', vrUnsureSub:(l)=>`Béèrè lọ́wọ́ akọ̀wé-owó tàbí ọ́fíìsì owó-orí tí o bá rò pé ọjà rẹ ju ${l} lọ́dún.`,
    vrReg:'VAT ti ṣetán láti tàn.', vrRegSub:'Tẹ nọ́ńbà owó-orí rẹ ní ìsàlẹ̀. Rìsíìtì máa fi VAT hàn.', notAdvice:'Ìtọ́sọ́nà ni èyí, kì í ṣe ìmọ̀ràn owó-orí.', turnOnVat:'Tan VAT',
    vatCard:'VAT', vatOnSales:'VAT lórí ọjà', vatUnpaid:'VAT nínú owó tí oníbàárà ṣì jẹ', vatFile:(m,d)=>`San VAT ${m} kí ó tó di ${d}`, vatSummary:'Gba àkópọ̀ VAT sílẹ̀',
    thisMonthS:'Oṣù yìí', lastMonthS:'Oṣù tó kọjá', vatOnlySales:'VAT lórí ọjà rẹ nìkan. A kò yọ VAT tí o san nígbà tí o rà ọjà.',
    noteVatClose:'Ọjà rẹ ti súnmọ́ ààlà VAT', noteVatCloseSub:(a,l)=>`${a} ní oṣù méjìlá. Tí ó bá ju ${l} lọ, o lè nílò láti forúkọ sílẹ̀ fún VAT.`,
    noteVatOver:'Ọjà rẹ ti ju ààlà VAT lọ', noteVatOverSub:(a)=>`${a} ní oṣù méjìlá. O lè nílò láti forúkọ sílẹ̀ fún VAT.`, noteVatFile:(m,a,d)=>`VAT ${m}: ${a}. San kí ó tó di ${d}.`, open_:'Ṣí i',
    moneyOut:'Owó tó jáde', tipOut:'Kọ owó tí o ná: ọjà, ọkọ̀, owó ilé, oúnjẹ. Paychase máa fi ohun tó kù lọ́wọ́ rẹ hàn.',
    outHowMuch:'Èló ni o ná?', outWhatQ:'Kí ni o ná an sí?', outWhatSub:'Tẹ ọ̀kan.', outNoteQ:'Kí ni ó jẹ́? (kò pọn dandan)', outHowQ:'Báwo ni o ṣe san?', outNotePh:'àpẹẹrẹ: epo jẹnẹrétọ̀',
    cGoods:'Ọjà láti tà', cTransport:'Owó ọkọ̀', cRent:'Owó ṣọ́ọ̀bù / owó ọjà', cWorkers:'Òṣìṣẹ́', cFood:'Oúnjẹ', cPhone:'Fóònù / dátà', cHome:'Ilé / ẹbí', cOther:'Òmíràn',
    yesterdayS:'Àná', spentSaved:(a)=>`A ti fi pamọ́ · o ná ${a}`, moneyIn:'Owó tó wọlé', moneyAtHand:'Owó lọ́wọ́', cashL:'Owó lọ́wọ́', bankL:'Ní báńkì',
    restockNote:(a)=>`${a} lọ sórí ọjà láti tà. Owó náà wà nínú ọjà rẹ báyìí, kò sọnù.`, spentOn:'Ibi tí owó lọ', noSpendYet:'A kò kọ owó tó jáde sílẹ̀ fún àkókò yìí.',
    moneyAtHandSay:(i,o,h)=>`Owó tó wọlé ${i}. Owó tó jáde ${o}. Owó lọ́wọ́ ${h}.`, salesSect:'Ọjà tí a tà',
    noteSpend:'Ṣé o ná owó kankan lónìí?', noteSpendSub:'Kọ ọ́ sílẹ̀ kí owó lọ́wọ́ rẹ lè tọ̀nà.', noSpendToday:'Mi ò ná owó lónìí',
    descCol:'Àpèjúwe', amtCol:'Iye', contactL:'Ìkànsí', onWa:'Nọ́ńbà yìí wà lórí WhatsApp', callWa:'Pè / WhatsApp', socialAccts:'Àwọn àkáǹtì ìkànnì àjọlò', addSocial:'Fi àkáǹtì míràn kún un',
    handlePh:'@ṣọ́ọ̀bùrẹ', platform:'Ìkànnì', removeL:'Yọ kúrò', toneL:'Ohùn ọ̀rọ̀', toneGentle:'Pẹ̀lẹ́pẹ̀lẹ́', toneFirm:'Pẹ̀lú agbára', smsShort:'SMS máa fi ẹ̀dà kúkúrú ọ̀rọ̀ yìí ránṣẹ́.'
  },
  ig: {

    langName:'Igbo', langSub:'Pịa ka ị nụ',
    greet:'Nnọọ na Paychase. A ga m enyere gị aka icheta ndị ji gị ụgwọ, ka ego gị lọghachite.',
    credit:'Ụgwọ', payment:'Ego a kwụrụ', remind:'Chetara',
    stillOwing:'Ego fọdụrụ', creditGiven:'Ngụkọta ihe e rere', paid:'Akwụọla', myMoney:'Azụmahịa m', myShop:'Ntọala',
    peopleOwe:n=> n===1?'Mmadụ otu ji gị ụgwọ':`Mmadụ ${n} ji gị ụgwọ`, lateN:n=>`${n} egbuola oge`, late:'Egbuola oge',
    search:'Chọọ aha, ụlọ ahịa, nọmba ekwentị ma ọ bụ ngwa ahịa',
    emptyTitle:'O nweghị onye ji gị ụgwọ ugbu a',
    emptyBody:'Pịa Ahịa ọhụrụ mgbe ị rere ihe ma ọ bụ mechaa ọrụ — a kwụrụ ya niile, a kwụrụ ụfọdụ, ma ọ bụ ụgwọ.',
    noMatch:'O nweghị onye dabara na ihe ị chọrọ.',
    whoTook:'Onye bụ onye ahịa ahụ?', whoPaid:'Onye kwụrụ ụgwọ?', recent:'Ndị nso nso a', owingPeople:'Ndị ji gị ụgwọ', newPerson:'Onye ọhụrụ',
    phoneQ:'Nọmba ekwentị ha', nameQ:'Aha ha', bizQ:'Aha azụmahịa ha',
    phoneSub:'Nọmba kachasị dị mfe. Ị nwere ike ịwụfe ya.', nameSub:'Aha ị na-akpọ ha.', bizSub:'Ụlọ ahịa ma ọ bụ azụmahịa ha, ọ bụrụ na ha nwere.',
    moreDetails:'Nkọwa ndị ọzọ', descQ:'Ihe ị ga-eji cheta ha', descPh:'dịka: nwoke toro ogologo, kiosk na-acha anụnụ anụnụ',
    skip:'Wụfee', next:'Na-esote', back:'Laghachi', fromContacts:'Họrọ site na kọntaktị gị',
    needOne:'Buru ụzọ tinye nọmba ekwentị ma ọ bụ aha.',
    sameQ:'Ọ bụ otu onye ahụ?', sameSub:'Onye nwere aha ma ọ bụ nọmba a adịlarị n’akwụkwọ gị.', yesSame:'Ee, ọ bụ otu onye', noNew:'Mba, ọ bụ onye ọhụrụ',
    whatQ:'Gịnị ka ha na-akwụ ụgwọ maka ya?', whatSub:'Ngwa ahịa, ọrụ ma ọ bụ enyemaka.', whatPh:'dịka: foto agbamakwụkwọ, akpa osikapa abụọ',
    addPhoto:'See foto', changePhoto:'Gbanwee foto', removePhoto:'Wepụ foto',
    needWhat:'Họrọ, dee, ma ọ bụ see foto ihe ọ bụ.',
    howMuch:'Ole bụ ọnụ ahịa ya niile?', howMuchSub:'Ego niile, tupu ha akwụọ ihe ọ bụla.', howMuchPaid:'Ole ka ha kwụrụ?',
    depositQ:'Ha kwụrụ ihe ọ bụla ugbu a?', depositSub:'Ego mbido ma ọ bụ akụkụ ego.', depNo:'Mba, ọ dịbeghị ihe', depNoSub:'Ha ji ọnụ ahịa niile', depYes:'Ee, ha kwụrụ ụfọdụ', depYesSub:'Dee ego mbido ahụ ugbu a',
    depAmtQ:'Ole ka ha kwụrụ?', fullPriceIs:x=>`Ọnụ ahịa niile: ${x}`,
    depTooBig:'Nke ahụ bụ ọnụ ahịa niile ma ọ bụ karịa. Ọ gaghị enwe ụgwọ ọ bụla. Ị chọrọ ịgbanwe ego ahụ?',
    whenBalQ:'Olee mgbe ha ga-akwụ ego fọdụrụ?', fullPrice:'Ọnụ ahịa niile', paidNow:'Akwụrụ ugbu a', deposit:'Akụkụ ego', half:'Ọkara', owesNow:'Ihe ha ji ugbu a',
    whenQ:'Olee mgbe ha ga-akwụ?', today:'Taa', nextWeek:'Izu na-abịa', endMonth:'Njedebe ọnwa', noDate:'Enweghị ụbọchị',
    checkQ:'Nke a ọ ziri ezi?', save:'Chekwaa', saved:'Echekwala ya', cancel:'Kagbuo', cancelled:'Akagbuola ya',
    fullPayment:'Ego niile', howPaid:'Kedu ka ha si kwụọ?', cash:'Ego n’aka', transfer:'Transfer', other:'Ọzọ',
    alertQ:'Alert ọ batara?', alertSub:'Buru ụzọ lelee app ụlọ akụ gị ma ọ bụ SMS. Alert adịgboroja juru ebe niile.', yesEntered:'Ee, ọ batara', notYet:'Ọ batabeghị',
    itArrived:'Ọ bịarutere', itDidNot:'Ọ bịaghị', waiting:'Anyị na-eche', rejected:'Ọ bịaghị', addProof:'Foto alert ahụ (ọ bụghị iwu)',
    moreThanOwe:'Nke a karịrị ihe ha ji. Ị chọrọ ịgbanwe ego ahụ?', changeAmount:'Gbanwee ego',
    moreThanOweNow:'Nke a karịrị ihe ha ji ugbu a. Kagbuo ya, dee ego ziri ezi.',
    paidSentence:(p,x,y)=>`${p} kwụrụ <em>${x}</em>. Ego fọdụrụ <strong>${y}</strong>.`,
    waitSentence:(p,x,y)=>`${p} kwuru na ha ezitela <em>${x}</em>. Ego fọdụrụ ga-anọ na <strong>${y}</strong> ruo mgbe alert batara.`,
    givenOn:'Ụbọchị e nyere', payBy:'Kwụọ tupu', noDateShort:'Enweghị ụbọchị', ref:'Nọmba',
    remindToday:'Ndị a ga-echetara taa', everyoneOwing:'Ndị niile ji gị ụgwọ', nobodyToday:'O nweghị onye egbuola oge ma ọ bụ onye ruru ịkwụ taa.',
    remindNow:'Chetara ugbu a', later:'Emesịa', skipToday:'Wụfee ya taa', in4h:'N’ime awa anọ', tomorrowAm:'Echi ụtụtụ', laterQ:'Olee mgbe a ga-echetara ha?',
    addNumber:'Tinye nọmba iji chetara', sendTo:'Ziga na', change:'Gbanwee', message:'Ozi', whatsapp:'WhatsApp', sms:'SMS',
    msgSub:'Ị nwere ike ịgbanwe okwu ndị ahụ. Ọ dịghị ihe a ga-eziga ruo mgbe ị pịara Send.',
    didSend:'Ị zigara ya?', yes:'Ee', no:'Mba',
    lastReminded:'Oge ikpeazụ e chetaara ha', neverReminded:'E chetarabeghị ha',
    changeNumber:'Gbanwee nọmba', newNumberQ:'Nọmba ekwentị ọhụrụ', numberChanged:(a,b)=>`Agbanwere nọmba: ${a} → ${b}`, numberAdded:n=>`Etinyere nọmba: ${n}`,
    shareInvoice:'Ziga invoice', shareReceipt:'Ziga risiti', cancelThis:'Kagbuo nke a', whyCancel:'Gịnị mere ị ga-eji kagbuo ya?',
    rWrongAmount:'Ego ezighi ezi', rWrongPerson:'Onye ezighi ezi', rMistake:'Mmejọ', rUndo:'Akagbuoro ya ozugbo e chekwasịrị ya',
    blockedDebt:'Enwere ego a kwụrụ n’ụgwọ a. Buru ụzọ kagbuo ego ndị ahụ a kwụrụ.',
    reminderVia:c=>`E zigara ncheta site na ${c}`, cancelledRec:r=>`Akagbuola ya · ${r}`,
    thisWeek:'Izu a', thisMonth:'Ọnwa a', thisYear:'Afọ a', allTime:'Oge niile',
    owedTodayNote:'Ego fọdụrụ na-abụ nke taa mgbe niile.', equation:'Ngụkọta ihe e rere = Akwụọla + Ego fọdụrụ',
    shopDetails:'Nkọwa ụlọ ahịa', shopName:'Aha ụlọ ahịa', shopPhoto:'Foto ma ọ bụ logo ụlọ ahịa', shopPhone:'Nọmba ekwentị gị', currency:'Ego',
    appLang:'Asụsụ app', remLang:'Asụsụ ncheta', voice:'Kwuo okwu mgbe m pịara', on:'Gbanye', off:'Gbanyụọ',
    dailyTime:'Oge ncheta kwa ụbọchị', dailySub:'Ndepụta ahụ ga-egosi mgbe ị meghere Paychase mgbe oge a gachara.',
    backup:'Ndabere', backupSub:'Chekwaa otu faịlụ nwere ndekọ na foto niile. Debe ya na WhatsApp, Google Drive ma ọ bụ iCloud.',
    saveBackup:'Chekwaa faịlụ ndabere', restore:'Weghachite site na faịlụ', lastBackup:'Ndabere ikpeazụ',
    pin:'Mkpọchi PIN', pinSub:'Jụọ nọmba anọ mgbe Paychase meghere.', setPin:'Tọọ PIN', removePin:'Wepụ PIN', enterPin:'Tinye PIN gị',
    newPin:'Họrọ nọmba anọ', confirmPin:'Tinye otu nọmba anọ ahụ ọzọ', pinWrong:'PIN ezighi ezi. Nwaa ọzọ.', pinMismatch:'Nọmba ndị ahụ adabaghị. Malite ọzọ.',
    forgotPin:'Echefuru m PIN', forgotSub:'Dee nọmba ekwentị echekwara na Ntọala.',
    needShopPhone:'Buru ụzọ tinye nọmba ekwentị gị na Nkọwa ụlọ ahịa. Ị ga-achọ ya ma ọ bụrụ na i chefuo PIN.',
    backupAsk:'Chekwaa ndekọ gị nke ọma', backupAskBody:'Ị nwere ndekọ iri ugbu a. Chekwaa faịlụ ndabere na WhatsApp, Google Drive ma ọ bụ iCloud. Ọ bụrụ na ekwentị a efuo, ị nwere ike iweghachi ihe niile.',
    notNow:'Ọ bụghị ugbu a', restoreCheck:'Ndabere a nwere', replaceAll:'Dochie ndekọ m', badFile:'Faịlụ a abụghị ndabere Paychase.', restored:'E weghachila ndekọ',
    peopleL:'mmadụ', creditsL:'ụgwọ', paymentsL:'ego a kwụrụ', photosL:'foto',
    shopQ:'Gịnị bụ aha ụlọ ahịa gị?', shopSub:'Ndị ahịa ga-ahụ nke a na invoice na ncheta.', shopPh:'Aha ụlọ ahịa',
    shopPhotoQ:'Tinye foto ma ọ bụ logo ụlọ ahịa', currencyQ:'Kedu ego ị na-eji?', currencySub:'Ị ga-ahọrọ nke a otu ugboro.', start:'Malite',
    invoice:'INVOICE', receipt:'RISITI', customer:'Onye ahịa', date:'Ụbọchị', amount:'Ego', amountPaid:'Ego a kwụrụ', balance:'Ego fọdụrụ', paidSoFar:'Ihe a kwụrụla',
    shareImg:'Ziga', saveImg:'Chekwaa onyonyo', savePdf:'Chekwaa PDF',
    about:'Gbasara', aboutSub:'Ụdị nnwale. Atụmatụ niile emepere. Ndekọ na-anọ naanị na ekwentị a.',
    demo:'Hụ ndị ahịa ihe atụ', demoSub:'Jupụta akwụkwọ ahụ na ndekọ ihe atụ iji mụọ.', demoRemove:'Wepụ ndị ahịa ihe atụ',
    today_:'Taa', yesterday:'Ụnyaahụ', close:'Mechie', done:'Emechaala',
    remindDue:n=> n===1?'Mmadụ otu a ga-echetara taa':`Mmadụ ${n} a ga-echetara taa`, openRemind:'Mepee ndepụta',
    hearHome:(tot,n,l)=>`Ndị mmadụ ji gị ${tot}. Mmadụ ${n}. ${l} egbuola oge. Mepee menu ma pịa Ahịa ọhụrụ mgbe ị rere ihe. Pịa Ego a kwụrụ mgbe ego batara. Pịa Chetara iji ziga ozi nkwanye ùgwù.`,
    noPhone:'Enweghị nọmba', installHint:'Tinye Paychase n’ihu ekwentị gị ka ndekọ gị nọrọ n’udo.',
    cantShare:'Enweghị ike iziga ebe a. Jiri Chekwaa onyonyo.', tooMany:'Nọmba karịrị akarị.',
    goodMorning:'Ụtụtụ ọma', goodAfternoon:'Ehihie ọma', goodEvening:'Mgbede ọma',
    whoOwes:'Ndị ji gị ụgwọ', tipTotal:'Ego niile ndị mmadụ ka ji gị. Pịa iji mepee Azụmahịa m.', tipPerson:'Ihe onye ahịa a ka ji gị.',
    tipCredit:'Malite ahịa ọhụrụ: dee ihe ọ bụ na ọnụ ahịa niile. Ọ bụrụ na ha kwụrụ ya niile, ziga risiti; ma ọ bụghị, Paychase ga-eso ego fọdụrụ.',
    tipPay:'Dee ego onye ahịa kwụrụ gị. A ga-ewepụ ya n’ihe ha ji.', tipRemind:'Ziga ncheta nkwanye ùgwù na WhatsApp ma ọ bụ SMS. Nọmba ahụ na-egosi onye ruru ịkwụ taa.',
    tipMoney:'Hụ ụgwọ e nyere, ego a kwụrụ na ihe fọdụrụ.', tipShop:'Nkọwa ụlọ ahịa, asụsụ, olu, ọdịdị, ndabere na PIN.',
    tipNumber:'Tinye ma ọ bụ gbanwee nọmba ekwentị onye ahịa a. Nọmba ochie ga-anọ n’akụkọ.',
    pickDay:'Họrọ ụbọchị', pickDaySub:'Ụbọchị ha kwere nkwa', useDay:'Jiri ụbọchị a', tomorrow:'Echi', dueTitle:'Ụbọchị ịkwụ ụgwọ',
    dueSub:'Ndị ahịa a kwere nkwa ịkwụ ụgwọ. Lelee ozi ọ bụla, wee ziga ya n’onwe gị.',
    promisedToday:'Ha kwere nkwa maka taa', promisedLate:d=>`Ha kwere nkwa ${d} · egbuola oge`, reviewSend:'Lelee ma ziga', notNowAll:'Ọ bụghị ugbu a',
    newPromiseQ:'Ha nyere ụbọchị ịkwụ ụgwọ ọhụrụ?', newPromiseSub:'Paychase ga-echetara gị n’ụbọchị ahụ.', noNewDay:'Enweghị ụbọchị ọhụrụ', changePayDay:'Gbanwee ụbọchị ịkwụ ụgwọ',
    promised:d=>`Ha kwere nkwa ịkwụ: ${d}`, promiseSaved:d=>`Etọrọ ụbọchị ịkwụ ụgwọ: ${d}`,
    notif:'Ọkwa ụbọchị ịkwụ ụgwọ', notifSub:'Ọkwa ga-apụta n’ụbọchị onye ahịa kwere nkwa ịkwụ. A naghị eziga ozi na-enweghị gị.', turnOn:'Gbanye ya', notifOnTxt:'Agbanyela',
    notifBlocked:'Egbochiri ya. Kwe ka Paychase ziga ọkwa na ntọala ekwentị gị.', notifNA:'Ekwentị a enweghị ike igosi ha site na app weebụ. Paychase ga-egosi ndepụta ụbọchị ịkwụ ụgwọ mgbe ị meghere ya.',
    notifAskTitle:'Ị chọrọ ncheta n’ụbọchị ịkwụ ụgwọ?', notifAskBody:'N’ụbọchị ha kwere nkwa ịkwụ, Paychase ga-apụta na ozi nkwanye ùgwù dị njikere. Ọ dịghị ihe a ga-eziga ruo mgbe ị kwuru.',
    notifBody:'Ụbọchị ịkwụ ụgwọ: ị nwere ndị ahịa ị ga-echetara taa.',
    notes:'Ọkwa', notesTip:'Ihe na-eche gị: ụbọchị ịkwụ ụgwọ, alert transfer na ndabere.', needsAction:'Ọ chọrọ ihe ị ga-eme', doneToday:'Ihe e mere taa',
    upToDate:'Ihe niile dị n’usoro', upToDateSub:'O nweghị ihe chọrọ ihe ị ga-eme ugbu a. Ụbọchị ịkwụ ụgwọ ọhụrụ na alert ga-apụta ebe a.', noteNew:'Ọhụrụ',
    notePayDay:p=>`Ụbọchị ịkwụ ụgwọ: ${p}`, noteAlert:p=>`Alert ọ batara? ${p}`, noteBackup:'Chekwaa ndabere ndekọ gị',
    noteBackupSub:d=> d?`Ndabere ikpeazụ: ${d}. Mee otu kwa izu.`:'Ị chekwabeghị ndabere. Ọ bụrụ na ekwentị a efuo, ndekọ ga-efu.',
    doneRem:(p,c)=>`E chetaara ${p} site na ${c}`, donePaid:(p,x)=>`${p} kwụrụ ${x}`, doneSkip:p=>`A wụfere ${p} taa`, doneLater:p=>`${p}: chetara emesịa`,
    hear:'Pịa ka ị nụ', stop:'Kwụsị', voiceOn:'Olu gbanyere', voiceOff:'Olu gbanyụrụ', theme:'Ọdịdị', auto:'Akpaaka', light:'Ìhè', dark:'Ọchịchịrị',
    storageOff:'Ihe nchọgharị a anaghị echekwa ndekọ. Mepee Paychase site n’ihu ekwentị gị.',
    errPhoto:'Enweghị ike ịgụ foto ahụ.', errSave:'Enweghị ike ichekwa. Nwaa ọzọ.', errDoc:'Enweghị ike ịme akwụkwọ ahụ.',
    invThanks:'Daalụ maka azụmahịa gị.', rcptThanks:'Anatala ego. Daalụ.', madeWith:'Ejiri Paychase mee ya', yourShop:'ụlọ ahịa gị', ariaActions:'Ihe a ga-eme',
    resetLang:'Laghachi na Bekee', resetSub:'Laghachi n’asụsụ mbụ.', resetDone:'Asụsụ alaghachila na Bekee',
    curNaira:'Naịra', curCedi:'Cedi', curShilling:'Shilling', curCFA:'CFA franc', curDollar:'Dọla',
    sayNaira:'naịra', sayCedi:'cedi', sayShilling:'shilling', sayCFA:'franc', sayDollar:'dọla',
    lnEn:'Bekee', lnPcm:'Pidgin', lnHa:'Hausa', lnFr:'French', lnYo:'Yoruba', lnIg:'Igbo', draftNote:'Okwu mbụ, onye maara asụsụ ahụ nke ọma na-enyocha ya.',
    easy:'Dị mfe iji', textSize:'Nha mkpụrụ okwu', sizeNormal:'Nkịtị', sizeLarge:'Ibu', hand:'Aka ị na-eji', handRight:'Aka nri', handLeft:'Aka ekpe',
    handSub:'Laghachi na Na-esote ga-anọ n’akụkụ mkpịsị aka gị ruru.', swipeHint:'Ndụmọdụ: dọọ site n’akụkụ aka ekpe iji laghachi.',
    guide:'Nduzi ngwa ngwa', guideSub:'Otu Paychase si eweghachi ego gị, nzọụkwụ na nzọụkwụ.', tipGuide:'Nduzi nwere foto maka nzọụkwụ ndị bụ isi nke Paychase.',
    g1t:'Malite ahịa ọhụrụ', g1b:'Pịa Ahịa ọhụrụ. Họrọ onye ahịa, ihe ọ bụ na ọnụ ahịa niile.',
    g2t:'Tọọ ụbọchị ịkwụ ụgwọ', g2b:'Họrọ ụbọchị ha kwere nkwa ịkwụ. Paychase ga-echetara gị ya.',
    g3t:'Paychase na-echetara gị', g3b:'N’ụbọchị ịkwụ ụgwọ, mgbịrịgba na ọkwa ga-egosi gị onye ị ga-echetara.',
    g4t:'Ziga ncheta nkwanye ùgwù', g4b:'Lelee ozi dị njikere, wee ziga ya na WhatsApp ma ọ bụ SMS. Ọ dịghị ihe a na-eziga na-enweghị gị.',
    g5t:'Dee ego a kwụrụ', g5b:'Mgbe ego bịara, pịa Ego a kwụrụ. Maka transfer, buru ụzọ hụ na alert batara.',
    g6t:'Weghachite ihe bụ nke gị', g6b:'Ego fọdụrụ na-agbanwe n’onwe ya. Mgbe ọ ruru efu, ha akwụọla ya niile.',
    tryIt:'Nwaa ya', loopNote:'Mee otu a maka onye ahịa ọ bụla ji gị ụgwọ.', guideStart:'Malite ahịa ọhụrụ', stepN:n=>`Nzọụkwụ ${n}`,
    menu:'Menu', closeMenu:'Mechie menu', owesYou:'Ji gị', seeAll:'Hụ ha niile', spotDue:'Chetara taa', spotNew:'Nke kachasị ọhụrụ', seeWho:'Hụ ndị ji gị',
    tipOwing:'Onye ọ bụla ka ji gị ụgwọ, na ego ole.', fAll:'Niile', fLate:'Egbuola oge', fSoon:'Izu a', fLater:'Emesịa', fNoDate:'Enweghị ụbọchị',
    sortBy:'Hazie', sBig:'Nke kachasị ukwuu', sLate:'Nke kachasị egbu oge', sOld:'Nke kachasị ochie',
    daysLate:n=> n===1?'Egbuola oge ụbọchị otu':`Egbuola oge ụbọchị ${n}`, dueOn:d=>`Ọ ruru ịkwụ na ${d}`, paidOf:(a,b)=>`A kwụrụ ${a} n’ime ${b}`, moreItems:n=>`+${n} ọzọ`,
    owingSum:(n,l)=>`Mmadụ ${n} · ${l} egbuola oge`, oldestDebt:'Ụgwọ kachasị ochie', nobodyHere:'O nweghị onye nọ n’otu a.', allPaidUp:'Onye ọ bụla akwụọla. O nweghị onye ji gị ụgwọ.',
    home:'Ụlọ', stepOf:(a,b)=>`Nzọụkwụ ${a} n’ime ${b}`, leaveQ:'Ị chọrọ ịpụ na-echekwaghị?', leaveSub:'Ihe i dere na nzọụkwụ ndị a agaghị anọ.', leave:'Pụọ', keepGoing:'Gaa n’ihu',
    newSale:'Ahịa ọhụrụ', payNowQ:'Onye ahịa kwụrụ…', payNowSub:'',
    payAll:'Ego niile', payAllSub:(a)=>`${a}, enweghị ụgwọ`, payPart:'Akụkụ ego', payPartSub:(a)=>`Ụfọdụ n’ime ${a}, ndị fọdụrụ bụ ụgwọ`, payNone:'Ọ kwụbeghị', payNoneSub:(a)=>`Ha ji ${a}`,
    sentAll:'Onye ahịa kwụrụ ego niile.', sentPart:'Onye ahịa kwụrụ akụkụ ego.', sentNone:'Onye ahịa akwụbeghị ihe ọ bụla.',
    chkAll:(n,a)=>`${n} kwụrụ ego niile: ${a}.`, chkPart:(n,a,b)=>`${n} kwụrụ akụkụ ego: ${a}. Ego fọdụrụ: ${b}.`, chkNone:(n,b)=>`${n} akwụbeghị ihe ọ bụla. Ego fọdụrụ: ${b}.`,
    walkIn:'Onye ahịa na-agafe agafe', walkInSub:'Kwụrụ ya niile ugbu a — achọghị aha', walkInOnlyFull:'Onye ahịa na-agafe agafe ga-akwụ ego niile. Iji ree n’ụgwọ, laghachi ma tinye aha ma ọ bụ nọmba ha.',
    paidFull:'Ego niile', saleSaved:'Echekwala ahịa', docsSub:'Ziga ya onye ahịa ugbu a, ma ọ bụ emesịa site na peeji ha.', shareWa:'Ziga na WhatsApp',
    docReceipt:'Risiti', docInvoice:'Invoice maka ego fọdụrụ',
    bizProfile:'Nkọwa azụmahịa', bizProfileSub:'Ọ ga-apụta na risiti na invoice niile.', bizAddress:'Adreesị', bizReg:'Nọmba CAC (RC ma ọ bụ BN)',
    bankName:'Ụlọ akụ', acctNo:'Nọmba akaụntụ', acctName:'Aha akaụntụ', receiptNote:'Ozi na risiti', receiptNotePh:'Daalụ maka nkwado gị.', payTo:'Kwụọ na', logo:'Logo',
    addItems:'Depụta ngwa ahịa n’otu n’otu', itemsHint:'Tinye ngwa ahịa ọ bụla, ọnụ ọgụgụ ya na ọnụ ahịa otu.', itemDesc:'Ngwa ahịa', itemQty:'Ọnụ ọgụgụ', itemPrice:'Ọnụ ahịa',
    addRow:'Tinye ngwa ahịa ọzọ', itemsTotal:'Ngụkọta', needItem:'Tinye opekata mpe otu ngwa ahịa nwere ọnụ ahịa.', itemCol:'Ngwa ahịa', qtyCol:'Ọnụ ọgụgụ', priceCol:'Ọnụ ahịa', totalCol:'Ngụkọta',
    paidStamp:'AKWỤỌLA', regNo:'Nọmba ndebanye',
    brandFiles:'Logo, mbinye aka na stampụ', brandFilesSub:'A ga-ebipụta ha na risiti na invoice niile. PNG enweghị agba azụ kachasị mma. Foto n’akwụkwọ ọcha na-arụkwa ọrụ: Paychase ga-ewepụ ọcha ahụ.',
    signature:'Mbinye aka', stamp:'Stampụ', signName:'Aha n’okpuru mbinye aka', signNamePh:'dịka: Ada Okafor, CEO', authSign:'Mbinye aka nwere ikike',
    upload:'Bulite', removeImg:'Wepụ', imgCleaned:'Ewepụla agba ọcha azụ', imgTooSmall:'Foto a dị obere. Jiri nke doro anya.',
    bizEmail:'Email', bizSocial:'Mgbasa ozi ọha', bizSocialPh:'@ụlọahịagị na Instagram, TikTok', bizWebsite:'Weebụsaịtị', shopPic:'Foto ụlọ ahịa (ihu ụlọ)', contactUs:'Kpọtụrụ',
    previewDoc:'Hụ risiti ihe atụ', sampleCustomer:'Onye ahịa ihe atụ', sampleItem:'Ngwa ahịa ihe atụ', today_p:'Taa',
    giveDiscount:'Nye mbelata', discount:'Mbelata', discountQ:'Ole bụ mbelata ahụ?', pctTab:'% mbelata', amtTab:'₦ mbelata', otherPct:'% ọzọ',
    applyDisc:'Tinye ya', removeDisc:'Enweghị mbelata', discBig:'Nke a karịrị ọkara ọnụ ahịa. O doro gị anya?', discYes:'Ee, tinye ya', discFree:'Mbelata enweghị ike ịbụ ọnụ ahịa niile.',
    subtotal:'Ngụkọta nta', total:'Ngụkọta', discountsGiven:'Mbelata e nyere',
    vatLbl:(r)=>`VAT ${r}%`, vatIncl:(r)=>`VAT ${r}% dị n’ime ya`, vatAdd:(r)=>`+ VAT ${r}%`, vatOff:'Enweghị VAT n’ahịa a', vatOfWhich:(r)=>`VAT ${r}% dị n’ime ya`,
    taxInvoice:'INVOICE ỤTỤ ISI', tin:'TIN', tax:'Ụtụ isi', vatReg:'Edebanyela m aha maka VAT', vatTin:'Nọmba ụtụ isi (TIN)', vatRate:'Ọnụego VAT (%)',
    vatPrices:'Ọnụ ahịa m', vatInclOpt:'VAT dịlarị n’ime ya', vatAddOpt:'Tinye VAT n’elu', vatNotOn:'VAT gbanyụrụ. Ọtụtụ obere azụmahịa anaghị anara VAT.',
    vatCheck:'Lelee ma VAT metụtara m', vatCheckAgain:'Lelee ọzọ', sales12:'Ahịa e dere n’ọnwa iri na abụọ gara aga',
    vatLimitNote:(l)=>`Azụmahịa na-erughị ${l} kwa afọ anaghị akwụ VAT.`,
    vq1:'Ole ka azụmahịa gị na-ere n’otu afọ?', vq1sub:'Họrọ nke kacha nso. Nchekọ dị mma.', vb1:'Erughị nde ₦50', vb2:'Nde ₦50 ruo ₦100', vb3:'Karịrị nde ₦100', vb4:'O doghị m anya',
    vq2:'Ị bụ ọkàiwu, onye na-agụ akaụntụ, dọkịta, onye ndụmọdụ ma ọ bụ ọkachamara yiri ya?', vq3:'Ị debanyelarị aha maka VAT?',
    vrExempt:'Azụmahịa gị achọghị ịnara VAT.', vrExemptSub:(l)=>`Obere azụmahịa nwere ahịa na-erughị ${l} kwa afọ anaghị akwụ VAT n’okpuru Iwu Ụtụ Isi Naịjirịa 2025. Etinyela VAT na risiti gị.`,
    vrClose:'Ị chọbeghị ịnara VAT.', vrCloseSub:(l)=>`Ị ka nọ n’okpuru ${l} kwa afọ. Paychase ga-agwa gị ma ahịa i dere bịaruo ya nso.`,
    vrMust:'O yikarịrị ka ị ga-edebanye aha maka VAT.', vrMustSub:'Debanye aha na Nigeria Revenue Service. Mgbe i nwetara nọmba ụtụ isi gị, lọghachi gbanye VAT.',
    vrUnsure:'Hapụ VAT ka ọ gbanyụọ ugbu a.', vrUnsureSub:(l)=>`Jụọ onye na-agụ akaụntụ ma ọ bụ ụlọ ọrụ ụtụ isi ma ọ bụrụ na i chere na ahịa gị karịrị ${l} kwa afọ.`,
    vrReg:'VAT adịla njikere ịgbanye.', vrRegSub:'Tinye nọmba ụtụ isi gị n’okpuru. Risiti ga-egosi VAT.', notAdvice:'Nke a bụ nduzi, ọ bụghị ndụmọdụ ụtụ isi.', turnOnVat:'Gbanye VAT',
    vatCard:'VAT', vatOnSales:'VAT n’ahịa', vatUnpaid:'VAT n’ego ndị ahịa ka ji', vatFile:(m,d)=>`Kwụọ VAT ${m} tupu ${d}`, vatSummary:'Budata nchịkọta VAT',
    thisMonthS:'Ọnwa a', lastMonthS:'Ọnwa gara aga', vatOnlySales:'VAT n’ahịa gị naanị. Anaghị ewepụ VAT ị kwụrụ mgbe ị zụrụ ihe.',
    noteVatClose:'Ahịa gị eruola nso n’oke VAT', noteVatCloseSub:(a,l)=>`${a} n’ọnwa iri na abụọ. Ọ bụrụ na ọ karịrị ${l}, ị nwere ike ịdebanye aha maka VAT.`,
    noteVatOver:'Ahịa gị karịrị oke VAT', noteVatOverSub:(a)=>`${a} n’ọnwa iri na abụọ. Ị nwere ike ịdebanye aha maka VAT.`, noteVatFile:(m,a,d)=>`VAT ${m}: ${a}. Kwụọ tupu ${d}.`, open_:'Mepee',
    moneyOut:'Ego pụrụ', tipOut:'Dee ego i mefuru: ngwa ahịa, ụgbọ, ụlọ, nri. Paychase ga-egosi ihe fọdụrụ n’aka gị.',
    outHowMuch:'Ole ka i mefuru?', outWhatQ:'Gịnị ka i ji ya mee?', outWhatSub:'Pịa otu.', outNoteQ:'Gịnị ka ọ bụ? (ọ bụghị iwu)', outHowQ:'Kedu ka i si kwụọ?', outNotePh:'dịka: mmanụ jenereta',
    cGoods:'Ngwa ahịa iji ree', cTransport:'Ego ụgbọ', cRent:'Ego ụlọ ahịa / levi', cWorkers:'Ndị ọrụ', cFood:'Nri', cPhone:'Ekwentị / data', cHome:'Ụlọ / ezinụlọ', cOther:'Ọzọ',
    yesterdayS:'Ụnyaahụ', spentSaved:(a)=>`Echekwala · i mefuru ${a}`, moneyIn:'Ego batara', moneyAtHand:'Ego dị n’aka', cashL:'Ego n’aka', bankL:'N’ụlọ akụ',
    restockNote:(a)=>`${a} gara na ngwa ahịa iji ree. Ego ahụ dị na ngwa ahịa gị ugbu a, ọ funahụghị.`, spentOn:'Ebe ego gara', noSpendYet:'E deghị ego pụrụ maka oge a.',
    moneyAtHandSay:(i,o,h)=>`Ego batara ${i}. Ego pụrụ ${o}. Ego dị n’aka ${h}.`, salesSect:'Ahịa',
    noteSpend:'I mefuru ego ọ bụla taa?', noteSpendSub:'Dee ya ka ego dị n’aka gị zie ezi.', noSpendToday:'Emefughị m ego taa',
    descCol:'Nkọwa', amtCol:'Ego', contactL:'Kpọtụrụ', onWa:'Nọmba a dị na WhatsApp', callWa:'Kpọọ / WhatsApp', socialAccts:'Akaụntụ mgbasa ozi ọha', addSocial:'Tinye akaụntụ ọzọ',
    handlePh:'@ụlọahịagị', platform:'Ikpo okwu', removeL:'Wepụ', toneL:'Ụda okwu', toneGentle:'Nwayọọ', toneFirm:'Siri ike', smsShort:'SMS ga-eziga ụdị dị mkpụmkpụ nke ozi a.'
  }
};
const LANGS = [['en','English'],['pcm','Naijá Pidgin'],['ha','Hausa'],['yo','Yorùbá'],['ig','Igbo'],['fr','Français']];
const LANG_KEY = {en:'lnEn', pcm:'lnPcm', ha:'lnHa', fr:'lnFr', yo:'lnYo', ig:'lnIg'};
/* Reminder wording: written per language, not translated word for word.
   Each builder gets plain facts and returns full sentences. */
const REM = {
  en:{ greet:['Good morning','Good afternoon','Good evening'], me:(who,shop)=>who?`This is ${who} from ${shop}.`:`This is ${shop}.`,
    one:(desc,date)=>`A quick reminder about your balance for ${desc} from ${date}.`, many:'A quick reminder about your balance:',
    oneFirm:(desc,date)=>`I am writing about your balance for ${desc} from ${date}.`, manyFirm:'I am writing about your outstanding balance:',
    thanksPaid:(a)=>`Thank you for the ${a} you have paid.`, bal:'Balance', item:(desc,date,tot,paid,bal)=>`• ${desc} (${date}): ${tot}`+(paid?`, you paid ${paid}, balance ${bal}`:''), total:'Total balance',
    today:'You said you would pay today.', by:(d)=>`You said you would pay by ${d}.`, late:(d,n)=>`It was due on ${d}, ${n} ${n===1?'day':'days'} ago.`, lateFirm:(n)=>`Your balance is now ${n} ${n===1?'day':'days'} overdue.`, oneLate:(desc,date,n)=>`Your balance for ${desc} from ${date} is now ${n} ${n===1?'day':'days'} overdue.`, manyLate:(n)=>`Your balance is now ${n} ${n===1?'day':'days'} overdue:`, none:'Please let me know when you can pay.',
    payBank:(b)=>`You can transfer to ${b}, or pay at the shop.`, payAny:'You can pay at the shop or by transfer.', payFirm:'Please pay as soon as you can.',
    ignore:'If you have already paid, please ignore this message.', ignoreFirm:'If you have already paid, please send me the receipt.', thanks:'Thank you.',
    sms:(name,shop,amt,desc,date,bank)=>`Hi ${name}, reminder from ${shop}: you still owe ${amt}${desc?` for ${desc} (${date})`:''}.${bank?` Pay to ${bank}.`:''} Thank you.` },
  pcm:{ greet:['Good morning','Good afternoon','Good evening'], me:(who,shop)=>who?`Na ${who} from ${shop}.`:`Na ${shop}.`,
    one:(desc,date)=>`Abeg small reminder for the balance of ${desc} from ${date}.`, many:'Abeg small reminder for your balance:',
    oneFirm:(desc,date)=>`I dey message you about the balance of ${desc} from ${date}.`, manyFirm:'I dey message you about the balance wey remain:',
    thanksPaid:(a)=>`Thank you for the ${a} wey you don pay.`, bal:'Balance', item:(desc,date,tot,paid,bal)=>`• ${desc} (${date}): ${tot}`+(paid?`, you don pay ${paid}, balance ${bal}`:''), total:'All the balance',
    today:'You talk say you go pay today.', by:(d)=>`You talk say you go pay before ${d}.`, late:(d,n)=>`E suppose don pay since ${d}, ${n} ${n===1?'day':'days'} don pass.`, lateFirm:(n)=>`The balance don pass time by ${n} ${n===1?'day':'days'}.`, oneLate:(desc,date,n)=>`The balance of ${desc} from ${date} don pass time by ${n} ${n===1?'day':'days'}.`, manyLate:(n)=>`Your balance don pass time by ${n} ${n===1?'day':'days'}:`, none:'Abeg tell me when you fit pay.',
    payBank:(b)=>`You fit transfer go ${b}, or pay for shop.`, payAny:'You fit pay for shop or transfer.', payFirm:'Abeg pay as soon as you fit.',
    ignore:'If you don pay already, abeg no mind this message.', ignoreFirm:'If you don pay already, abeg send me the receipt.', thanks:'Thank you well well.',
    sms:(name,shop,amt,desc,date,bank)=>`Hi ${name}, na ${shop}: you still dey owe ${amt}${desc?` for ${desc} (${date})`:''}.${bank?` Pay to ${bank}.`:''} Thank you.` },
  ha:{ greet:['Barka da safiya','Barka da rana','Barka da yamma'], me:(who,shop)=>who?`Ni ne ${who} daga ${shop}.`:`Daga ${shop}.`,
    one:(desc,date)=>`Tunatarwa ce game da sauran kuɗin ${desc} na ${date}.`, many:'Tunatarwa ce game da sauran kuɗinka:',
    oneFirm:(desc,date)=>`Ina rubuto maka game da sauran kuɗin ${desc} na ${date}.`, manyFirm:'Ina rubuto maka game da sauran bashinka:',
    thanksPaid:(a)=>`Na gode da ${a} da ka biya.`, bal:'Saura', item:(desc,date,tot,paid,bal)=>`• ${desc} (${date}): ${tot}`+(paid?`, ka biya ${paid}, saura ${bal}`:''), total:'Jimillar saura',
    today:'Ka ce za ka biya yau.', by:(d)=>`Ka ce za ka biya kafin ${d}.`, late:(d,n)=>`Ya kamata a biya a ${d}, kwanaki ${n} da suka wuce.`, lateFirm:(n)=>`Bashin ya wuce lokaci da kwanaki ${n}.`, oneLate:(desc,date,n)=>`Sauran kuɗin ${desc} na ${date} ya wuce lokaci da kwanaki ${n}.`, manyLate:(n)=>`Bashinka ya wuce lokaci da kwanaki ${n}:`, none:'Don Allah ka faɗa min yaushe za ka iya biya.',
    payBank:(b)=>`Za ka iya tura kuɗi zuwa ${b}, ko ka biya a shago.`, payAny:'Za ka iya biya a shago ko ta tura kuɗi.', payFirm:'Don Allah ka biya da wuri.',
    ignore:'Idan ka riga ka biya, ka yi watsi da wannan saƙo.', ignoreFirm:'Idan ka riga ka biya, don Allah ka turo min rasit.', thanks:'Na gode.',
    sms:(name,shop,amt,desc,date,bank)=>`${name}, tunatarwa daga ${shop}: kana bin ${amt}${desc?` na ${desc} (${date})`:''}.${bank?` Tura zuwa ${bank}.`:''} Na gode.` },
  fr:{ greet:['Bonjour','Bonjour','Bonsoir'], me:(who,shop)=>{ const de=/^[aeiouyhâéèê]/i.test(shop)?'d’':'de '; return who?`C’est ${who}, ${de}${shop}.`:`C’est ${shop}.`; },
    one:(desc,date)=>`Petit rappel concernant le solde de ${desc} du ${date}.`, many:'Petit rappel concernant votre solde :',
    oneFirm:(desc,date)=>`Je vous écris au sujet du solde de ${desc} du ${date}.`, manyFirm:'Je vous écris au sujet de votre solde impayé :',
    thanksPaid:(a)=>`Merci pour les ${a} déjà payés.`, bal:'Reste à payer', item:(desc,date,tot,paid,bal)=>`• ${desc} (${date}) : ${tot}`+(paid?`, déjà payé ${paid}, reste ${bal}`:''), total:'Total restant',
    today:'Vous aviez prévu de payer aujourd’hui.', by:(d)=>`Vous aviez prévu de payer avant le ${d}.`, late:(d,n)=>`L’échéance était le ${d}, il y a ${n} jour${n>1?'s':''}.`, lateFirm:(n)=>`Votre solde est en retard de ${n} jour${n>1?'s':''}.`, oneLate:(desc,date,n)=>`Le solde de ${desc} du ${date} est en retard de ${n} jour${n>1?'s':''}.`, manyLate:(n)=>`Votre solde est en retard de ${n} jour${n>1?'s':''} :`, none:'Merci de me dire quand vous pourrez payer.',
    payBank:(b)=>`Vous pouvez faire un virement à ${b}, ou payer à la boutique.`, payAny:'Vous pouvez payer à la boutique ou par virement.', payFirm:'Merci de régler dès que possible.',
    ignore:'Si vous avez déjà payé, merci d’ignorer ce message.', ignoreFirm:'Si vous avez déjà payé, merci de m’envoyer le reçu.', thanks:'Merci.',
    sms:(name,shop,amt,desc,date,bank)=>`Bonjour ${name}, rappel de ${shop} : il reste ${amt}${desc?` pour ${desc} (${date})`:''}.${bank?` Virement : ${bank}.`:''} Merci.` },
  yo:{ greet:['Ẹ káàárọ̀','Ẹ káàsán','Ẹ kúrọ̀lẹ́'], me:(who,shop)=>who?`Èmi ni ${who} láti ${shop}.`:`Láti ${shop} ni.`,
    one:(desc,date)=>`Ìránnilétí kékeré nípa owó tó kù fún ${desc} ti ${date}.`, many:'Ìránnilétí kékeré nípa owó tó kù:',
    oneFirm:(desc,date)=>`Mo ń kọ̀wé sí ọ nípa owó tó kù fún ${desc} ti ${date}.`, manyFirm:'Mo ń kọ̀wé sí ọ nípa owó tí o ṣì jẹ:',
    thanksPaid:(a)=>`A dúpẹ́ fún ${a} tí o ti san.`, bal:'Owó tó kù', item:(desc,date,tot,paid,bal)=>`• ${desc} (${date}): ${tot}`+(paid?`, o ti san ${paid}, ó kù ${bal}`:''), total:'Gbogbo owó tó kù',
    today:'O sọ pé o máa san lónìí.', by:(d)=>`O sọ pé o máa san kí ó tó di ${d}.`, late:(d,n)=>`Ó yẹ kí o ti san ní ${d}, ọjọ́ ${n} sẹ́yìn.`, lateFirm:(n)=>`Owó tó kù ti pẹ́ ní ọjọ́ ${n}.`, oneLate:(desc,date,n)=>`Owó tó kù fún ${desc} ti ${date} ti pẹ́ ní ọjọ́ ${n}.`, manyLate:(n)=>`Owó tí o jẹ ti pẹ́ ní ọjọ́ ${n}:`, none:'Jọ̀wọ́ sọ fún mi ìgbà tí o lè san.',
    payBank:(b)=>`O lè fi transfer ránṣẹ́ sí ${b}, tàbí kí o san ní ṣọ́ọ̀bù.`, payAny:'O lè san ní ṣọ́ọ̀bù tàbí kí o fi transfer ránṣẹ́.', payFirm:'Jọ̀wọ́ san ní kíákíá bí o bá ti lè ṣe é.',
    ignore:'Tí o bá ti san, jọ̀wọ́ má ṣe ka ọ̀rọ̀ yìí sí.', ignoreFirm:'Tí o bá ti san, jọ̀wọ́ fi rìsíìtì ránṣẹ́ sí mi.', thanks:'A dúpẹ́.',
    sms:(name,shop,amt,desc,date,bank)=>`${name}, ìránnilétí láti ${shop}: o ṣì jẹ ${amt}${desc?` fún ${desc} (${date})`:''}.${bank?` San sí ${bank}.`:''} A dúpẹ́.` },
  ig:{ greet:['Ụtụtụ ọma','Ehihie ọma','Mgbede ọma'], me:(who,shop)=>who?`Ọ bụ ${who} si ${shop}.`:`Ọ bụ ${shop}.`,
    one:(desc,date)=>`Obere ncheta gbasara ego fọdụrụ maka ${desc} nke ${date}.`, many:'Obere ncheta gbasara ego fọdụrụ:',
    oneFirm:(desc,date)=>`Ana m edere gị gbasara ego fọdụrụ maka ${desc} nke ${date}.`, manyFirm:'Ana m edere gị gbasara ego ị ka ji:',
    thanksPaid:(a)=>`Daalụ maka ${a} ị kwụrụla.`, bal:'Ego fọdụrụ', item:(desc,date,tot,paid,bal)=>`• ${desc} (${date}): ${tot}`+(paid?`, ị kwụrụ ${paid}, fọdụrụ ${bal}`:''), total:'Ngụkọta ego fọdụrụ',
    today:'Ị kwuru na ị ga-akwụ taa.', by:(d)=>`Ị kwuru na ị ga-akwụ tupu ${d}.`, late:(d,n)=>`Ọ ruru ịkwụ na ${d}, ụbọchị ${n} gara aga.`, lateFirm:(n)=>`Ego fọdụrụ egbuola oge ụbọchị ${n}.`, oneLate:(desc,date,n)=>`Ego fọdụrụ maka ${desc} nke ${date} egbuola oge ụbọchị ${n}.`, manyLate:(n)=>`Ego ị ji egbuola oge ụbọchị ${n}:`, none:'Biko gwa m mgbe ị ga-enwe ike ịkwụ.',
    payBank:(b)=>`Ị nwere ike ime transfer na ${b}, ma ọ bụ kwụọ n’ụlọ ahịa.`, payAny:'Ị nwere ike ịkwụ n’ụlọ ahịa ma ọ bụ site na transfer.', payFirm:'Biko kwụọ ozugbo ị nwere ike.',
    ignore:'Ọ bụrụ na ị kwụọla, biko leghara ozi a anya.', ignoreFirm:'Ọ bụrụ na ị kwụọla, biko zitere m risiti.', thanks:'Daalụ.',
    sms:(name,shop,amt,desc,date,bank)=>`${name}, ncheta si ${shop}: ị ka ji ${amt}${desc?` maka ${desc} (${date})`:''}.${bank?` Kwụọ na ${bank}.`:''} Daalụ.` },
};
const CURRENCIES = [['₦','Naira'],['GH₵','Cedi'],['KSh','Shilling'],['CFA','CFA'],['$','Dollar']];
const CUR_KEY = {'₦':'Naira','GH₵':'Cedi','KSh':'Shilling','CFA':'CFA','$':'Dollar'};
const curLabel = c => t('cur'+(CUR_KEY[c]||'Naira'));
const dateLoc = () => ({fr:'fr-FR', ha:'ha-NG'})[S.meta.lang] || 'en-GB'; // Yoruba and Igbo use English month names ("20 December"): it is how dates are said in trade, and phones differ in their Yoruba/Igbo calendar data
const numLoc = () => S.meta.lang==='fr' ? 'fr-FR' : 'en-NG';

/* ---------- Icons (inline SVG, 24 grid) ---------- */
const I = {
  mail:'<rect x="3" y="5.5" width="18" height="13" rx="2"/><path d="m3.5 7 8.5 6 8.5-6"/>',
  pin:'<path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Z"/><circle cx="12" cy="10" r="2.3"/>',
  globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.8 5.7 3.8 9s-1.2 6.4-3.8 9c-2.6-2.6-3.8-5.7-3.8-9S9.4 5.6 12 3Z"/>',
  at:'<circle cx="12" cy="12" r="3.6"/><path d="M15.6 12v1.4a2.6 2.6 0 0 0 5.2 0V12A8.8 8.8 0 1 0 17 19.3"/>',
  payAll:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" fill="currentColor" stroke="none"/>',
  payPart:'<circle cx="12" cy="12" r="9"/><path d="M12 6.5a5.5 5.5 0 0 1 0 11Z" fill="currentColor" stroke="none"/><circle cx="12" cy="12" r="5.5"/>',
  payNone:'<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5.5" stroke-dasharray="2.2 2.4"/>',
  car:'<path d="M5 16.5V12l1.8-4.6A2 2 0 0 1 8.7 6h6.6a2 2 0 0 1 1.9 1.4L19 12v4.5"/><path d="M3.5 12h17v4.5h-17z"/><circle cx="7.5" cy="18" r="1.6"/><circle cx="16.5" cy="18" r="1.6"/>',
  food:'<path d="M3.5 12h17a8.5 8.5 0 0 1-17 0Z"/><path d="M12 3.5c-1 1.2-1 2.3 0 3.5s1 2.3 0 3.5M8 5c-.7.8-.7 1.6 0 2.5M16 5c-.7.8-.7 1.6 0 2.5"/>',
  people:'<circle cx="9" cy="8" r="3.2"/><path d="M3 19.5a6 6 0 0 1 12 0"/><circle cx="17" cy="9" r="2.5"/><path d="M15.5 14.2a5 5 0 0 1 5.5 5.3"/>',
  wallOut:'<path d="M20 12v6.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5v-11A1.5 1.5 0 0 1 5.5 6H12"/><path d="M15 3.5h5.5V9M20.5 3.5 13 11"/>',
  pen:'<path d="M3 20.5c2.5-.2 4-1.4 5.2-3.4"/><path d="m14.5 4.5 5 5L9.8 19.2l-5.6 1 1-5.6L14.5 4.5Z"/>',
  stampI:'<path d="M9 3.5h6l-1 7h-4l-1-7Z"/><path d="M4.5 14.5a2 2 0 0 1 2-2h11a2 2 0 0 1 2 2v3h-15v-3Z"/><path d="M5 20.5h14"/>',
  goods:'<path d="M4.5 9.5h15l-1.6 9.2a2 2 0 0 1-2 1.8H8.1a2 2 0 0 1-2-1.8L4.5 9.5Z"/><path d="M8.5 9.5 12 3.5l3.5 6"/><path d="M9.5 13.5v3M14.5 13.5v3"/>',
  cashIn:'<rect x="2.5" y="9" width="19" height="11.5" rx="2"/><circle cx="12" cy="14.75" r="2.4"/><path d="M12 2.5v4.2M9.6 4.7 12 7.1l2.4-2.4"/>',
  bell:'<path d="M6 16.5V11a6 6 0 0 1 12 0v5.5l1.5 2H4.5l1.5-2Z"/><path d="M10 20.5a2 2 0 0 0 4 0"/>',
  ledger:'<rect x="5" y="3.5" width="14" height="17" rx="2"/><path d="M8.5 3.5v17"/><path d="M11.5 8.5h4M11.5 12h4M11.5 15.5h3"/>',
  gear:'<circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 1 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 1 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 1 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 1 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/>',
  home:'<path d="M3.5 11.2 12 4l8.5 7.2"/><path d="M5.5 9.6V20h13V9.6"/><path d="M10 20v-5.5h4V20"/>',
  chevL:'<path d="M15 4.5 7.5 12 15 19.5"/>',
  remind:'<path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M12 7.5v4.2l2.6 1.6"/>',
  shop:'<path d="M3.5 9.5 5 4.5h14l1.5 5"/><path d="M4.5 9.5v10.5h15V9.5"/><path d="M3.5 9.5a2.8 2.8 0 0 0 5.6 0 2.8 2.8 0 0 0 5.8 0 2.8 2.8 0 0 0 5.6 0"/><path d="M10 20v-5h4v5"/>',
  speaker:'<path d="M11 5 6.5 9H3.5v6h3L11 19V5Z" fill="currentColor" fill-opacity=".14"/><path class="w1" d="M15.5 8.8a4.6 4.6 0 0 1 0 6.4"/><path class="w2" d="M18.4 6a8.6 8.6 0 0 1 0 12"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M4.6 4.6l1.4 1.4M18 18l1.4 1.4M2.5 12h2M19.5 12h2M4.6 19.4 6 18M18 6l1.4-1.4"/>',
  moon:'<path d="M20 14.5A8.5 8.5 0 0 1 9.5 4a8.5 8.5 0 1 0 10.5 10.5Z"/>',
  back:'<path d="M14.5 18 8.5 12l6-6"/>', chev:'<path d="M9.5 6l6 6-6 6"/>',
  search:'<circle cx="11" cy="11" r="6.5"/><path d="m20 20-4.2-4.2"/>',
  addPerson:'<circle cx="9.5" cy="8" r="3.8"/><path d="M2.8 20.5a6.8 6.8 0 0 1 13.4 0"/><path d="M19 7.5v6M16 10.5h6"/>',
  phone:'<path d="M5.5 3.5h3.3l1.8 4.6-2.3 1.4a11 11 0 0 0 6.2 6.2l1.4-2.3 4.6 1.8v3.3a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 5.7a2 2 0 0 1 2-2.2Z"/>',
  camera:'<path d="M3.5 8.5a2 2 0 0 1 2-2h2.2l1.8-2.2h5l1.8 2.2h2.2a2 2 0 0 1 2 2v9.5a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2Z"/><circle cx="12" cy="13" r="3.6"/>',
  cash:'<rect x="2.5" y="6" width="19" height="12" rx="2"/><circle cx="12" cy="12" r="2.8"/><path d="M6 12h.01M18 12h.01"/>',
  transfer:'<path d="M4 8.5h14.5L15 5M20 15.5H5.5L9 19"/>',
  other:'<circle cx="5.5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="18.5" cy="12" r="1.6"/>',
  check:'<path d="M4.5 12.5 9.5 17.5 19.5 6.5"/>', x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  share:'<circle cx="17.5" cy="5.5" r="2.6"/><circle cx="6.5" cy="12" r="2.6"/><circle cx="17.5" cy="18.5" r="2.6"/><path d="m8.8 13.3 6.4 3.9M15.2 6.8l-6.4 3.9"/>',
  chart:'<path d="M3.5 20h17M6.5 16.5V10M11.5 16.5V5.5M16.5 16.5v-4"/>',
  backspace:'<path d="M20.5 5.5H9.2L3.5 12l5.7 6.5h11.3a1 1 0 0 0 1-1v-11a1 1 0 0 0-1-1Z"/><path d="m12 9.5 5 5M17 9.5l-5 5"/>',
  chat:'<path d="M20.5 11.5a8.5 8.5 0 0 1-12.4 7.6L3.5 20.5l1.4-4.6A8.5 8.5 0 1 1 20.5 11.5Z"/><path d="M8.5 10.5h7M8.5 13.5h4"/>',
  sms:'<rect x="3" y="4" width="18" height="13.5" rx="2.5"/><path d="M8 21l3.5-3.5"/><path d="M7.5 9h9M7.5 12.5h5.5"/>',
  calendar:'<rect x="3.5" y="5" width="17" height="15.5" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  clock:'<circle cx="12" cy="12" r="8.5"/><path d="M12 7.5V12l3 2"/>',
  bank:'<path d="M3 9.5 12 4l9 5.5"/><path d="M5.5 10v7.5M9.8 10v7.5M14.2 10v7.5M18.5 10v7.5M3 20h18"/>',
  undo:'<path d="M9 14.5 4 9.5l5-5"/><path d="M4 9.5h10.5a5 5 0 0 1 0 10H11"/>',
  lock:'<rect x="4.5" y="10.5" width="15" height="10" rx="2"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/>',
  contacts:'<rect x="4.5" y="3" width="15" height="18" rx="2"/><circle cx="12" cy="10" r="2.8"/><path d="M7.5 17.5a4.5 4.5 0 0 1 9 0"/>',
  download:'<path d="M12 3.5v11M7.5 10.5 12 15l4.5-4.5"/><path d="M4 17.5v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>',
  upload:'<path d="M12 15V4M7.5 8.5 12 4l4.5 4.5"/><path d="M4 17.5v2a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-2"/>',
  doc:'<path d="M6 3h8.5L19 7.5V20a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"/><path d="M14 3v5h5M8.5 12.5h7M8.5 16h5"/>',
  skip:'<path d="M5 6l7 6-7 6V6Z"/><path d="M14 6l7 6-7 6"/>',
  warn:'<path d="M12 4 2.8 19.5h18.4L12 4Z"/><path d="M12 10v4M12 17h.01"/>',
};
/* Apple-style filled symbols for the side panel (drawn for Paychase, in the spirit of SF Symbols) */
const SF = {
  basket:'<path d="M3 9.5h18a1 1 0 0 1 .97 1.24l-1.86 7.45A2.5 2.5 0 0 1 17.68 20H6.32a2.5 2.5 0 0 1-2.43-1.81L2.03 10.74A1 1 0 0 1 3 9.5Z"/><path d="M8.3 9.5 11 4.3a1 1 0 0 1 1.77.94L10.5 9.5Zm7.4 0-2.27-4.26a1 1 0 0 1 1.77-.94l2.7 5.2Z"/>',
  banknote:'<path fill-rule="evenodd" d="M3.5 6h17A1.5 1.5 0 0 1 22 7.5v9a1.5 1.5 0 0 1-1.5 1.5h-17A1.5 1.5 0 0 1 2 16.5v-9A1.5 1.5 0 0 1 3.5 6Zm8.5 9.2a3.2 3.2 0 1 0 0-6.4 3.2 3.2 0 0 0 0 6.4ZM5.6 11a1 1 0 1 0 0 2 1 1 0 0 0 0-2Zm12.8 0a1 1 0 1 0 0 2 1 1 0 0 0 0-2Z"/>',
  bubble:'<path fill-rule="evenodd" d="M12 3c-5.5 0-9.5 3.6-9.5 8 0 2.4 1.2 4.6 3.1 6.1-.2 1.4-.9 2.7-1.9 3.6 2.1-.1 4-.8 5.4-1.9 1 .3 1.9.4 2.9.4 5.5 0 9.5-3.6 9.5-8S17.5 3 12 3ZM7.6 9.6a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm4.4 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Zm4.4 0a1.4 1.4 0 1 0 0 2.8 1.4 1.4 0 0 0 0-2.8Z"/>',
  gear:'<path fill-rule="evenodd" d="M19.27 9.80 L21.82 10.11 L21.82 13.89 L19.27 14.20 L19.02 14.91 L18.70 15.59 L20.28 17.61 L17.61 20.28 L15.59 18.70 L14.91 19.02 L14.20 19.27 L13.89 21.82 L10.11 21.82 L9.80 19.27 L9.09 19.02 L8.41 18.70 L6.39 20.28 L3.72 17.61 L5.30 15.59 L4.98 14.91 L4.73 14.20 L2.18 13.89 L2.18 10.11 L4.73 9.80 L4.98 9.09 L5.30 8.41 L3.72 6.39 L6.39 3.72 L8.41 5.30 L9.09 4.98 L9.80 4.73 L10.11 2.18 L13.89 2.18 L14.20 4.73 L14.91 4.98 L15.59 5.30 L17.61 3.72 L20.28 6.39 L18.70 8.41 L19.02 9.09Z M12 8.6a3.4 3.4 0 1 0 0 6.8 3.4 3.4 0 0 0 0-6.8Z"/>',
  phone:'<path d="M6.6 2.8c.6-.4 1.4-.2 1.8.4l2 3.2c.3.6.2 1.3-.3 1.7l-1.4 1.1a12.2 12.2 0 0 0 6.1 6.1l1.1-1.4c.4-.5 1.1-.6 1.7-.3l3.2 2c.6.4.8 1.2.4 1.8l-1.3 2.2a2.7 2.7 0 0 1-3 1.2C10.6 19.4 4.6 13.4 3.2 7.1a2.7 2.7 0 0 1 1.2-3Z"/>',
};
SF.calendar='<path fill-rule="evenodd" d="M7 2.5a1 1 0 0 1 1 1V5h8V3.5a1 1 0 1 1 2 0V5h.5A2.5 2.5 0 0 1 21 7.5v11a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 18.5v-11A2.5 2.5 0 0 1 5.5 5H6V3.5a1 1 0 0 1 1-1ZM5 10v8.5a.5.5 0 0 0 .5.5h13a.5.5 0 0 0 .5-.5V10Zm9.5 3.5a1.5 1.5 0 1 1 0 3 1.5 1.5 0 0 1 0-3Z"/>';
SF.bell='<path d="M12 2.5a1.5 1.5 0 0 1 1.5 1.5v.6A6.5 6.5 0 0 1 18.5 11v4.2l1.6 2.1a.9.9 0 0 1-.7 1.5H4.6a.9.9 0 0 1-.7-1.5l1.6-2.1V11a6.5 6.5 0 0 1 5-6.4V4A1.5 1.5 0 0 1 12 2.5ZM9.6 20.2h4.8a2.4 2.4 0 0 1-4.8 0Z"/>';
SF.seal='<path fill-rule="evenodd" d="M12 1.8l2.2 1.6 2.7-.2.8 2.6 2.3 1.4-.6 2.6 1.2 2.4-1.9 1.9-.1 2.7-2.6.6-1.5 2.2-2.5-1-2.5 1-1.5-2.2-2.6-.6-.1-2.7L3.3 12.2l1.2-2.4-.6-2.6L6.2 5.8 7 3.2l2.7.2Zm3.9 7.1a1 1 0 0 0-1.4.1l-3.4 4-1.6-1.6a1 1 0 1 0-1.4 1.4l2.4 2.4a1 1 0 0 0 1.5-.1l4-4.8a1 1 0 0 0-.1-1.4Z"/>';
SF.map='<path d="M8.2 3.3 3.6 5.1A1 1 0 0 0 3 6v13.6a.8.8 0 0 0 1.1.7l4.1-1.6Zm1.6-.1v15.5l4.4 2V5.2Zm6 2v15.5l4.6-1.8a1 1 0 0 0 .6-.9V4.4a.8.8 0 0 0-1.1-.7Z"/>';
SF.walletOut='<path fill-rule="evenodd" d="M5 5.5A2.5 2.5 0 0 0 2.5 8v10A2.5 2.5 0 0 0 5 20.5h14a2.5 2.5 0 0 0 2.5-2.5v-2h-4a3 3 0 0 1 0-6h4V8A2.5 2.5 0 0 0 19 5.5h-1.2l-2.6 2.6a1 1 0 0 1-1.4-1.4l1.2-1.2Zm12.5 6.5a1 1 0 1 0 0 2h4v-2Z"/><path d="M14 2.5h6.5V9a1 1 0 0 1-2 0V5.9l-3.8 3.8a1 1 0 0 1-1.4-1.4l3.8-3.8H14a1 1 0 0 1 0-2Z"/>';
const SF_OF = {wallOut:'walletOut', map:'map', goods:'basket', cashIn:'banknote', remind:'bubble', gear:'gear', phone:'phone'};
const sfIcon = n => `<svg viewBox="0 0 24 24" class="sf" aria-hidden="true" fill="currentColor">${SF[SF_OF[n]||n]||''}</svg>`;
/* Paychase mark: a bold P with speed lines — chasing a payment */
const logoSvg = (size=56) => `<svg class="logo" width="${size}" height="${size}" viewBox="0 0 64 64" aria-hidden="true"><defs><linearGradient id="pcg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#F7BC5E"/><stop offset="1" stop-color="#E07A12"/></linearGradient></defs><rect width="64" height="64" rx="16" fill="url(#pcg)"/><g fill="none" stroke="#fff" stroke-linecap="round" stroke-linejoin="round"><path d="M27 47V17h10a9.5 9.5 0 0 1 0 19H27" stroke-width="7"/><path d="M9 22h9M7 29.5h11M10 37h8" stroke-width="3.6" opacity=".8"/></g></svg>`;
const svg = (n, cls='') => `<svg viewBox="0 0 24 24" class="ic ${cls}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${I[n]||''}</svg>`;

/* ---------- Helpers ---------- */
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let SEQ = 0;
const uid = p => `${p}_${Date.now().toString(36)}${(SEQ++).toString(36)}${Math.random().toString(36).slice(2,7)}`;
const digits = s => String(s||'').replace(/\D/g,'');

/* ---------- App state ---------- */
const DEFAULT_META = { id:'meta', t:'meta', bizSocials:null, phoneWa:false, vatOn:false, vatRate:'7.5', vatIncl:true, vatTin:'', vatBand:'', vatProf:'', vatRegAns:'', vatCheckedAt:'', bizLogo:null, bizSign:null, bizStamp:null, signName:'', bizEmail:'', bizSocial:'', bizWebsite:'', bizAddress:'', bizReg:'', bankName:'', acctNo:'', acctName:'', receiptNote:'', onboarded:false, lang:'en', remLang:'en', shopName:'', shopPhoto:null, shopPhone:'',
  currency:'₦', tz:'Africa/Lagos', voice:true, dailyTime:'08:00', pinHash:null, theme:'dark', backupAsked:false, lastBackup:null, fupShown:null };
const S = { recs:new Map(), media:new Map(), meta:{...DEFAULT_META}, view:{v:'home'}, F:null, modal:null, undo:null,
  q:'', period:'today', locked:false, compose:null, busy:false, speaking:null, shownTotal:null, enterList:true };

function t(k, ...a){
  const L = T[S.meta.lang] || T.en;
  let v = (k in L) ? L[k] : T.en[k];
  if (v === undefined) return k;
  return typeof v === 'function' ? v(...a) : v;
}

/* ---------- Dates in the shop's timezone (FIN-8) ---------- */
function today(){
  try { return new Intl.DateTimeFormat('en-CA',{timeZone:S.meta.tz,year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date()); }
  catch(e){ return new Date().toISOString().slice(0,10); }
}
function nowHM(){
  try { return new Intl.DateTimeFormat('en-GB',{timeZone:S.meta.tz,hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date()); }
  catch(e){ return new Date().toTimeString().slice(0,5); }
}
function addDays(ds,n){ const d=new Date(ds+'T12:00:00Z'); d.setUTCDate(d.getUTCDate()+n); return d.toISOString().slice(0,10); }
function endOfMonth(ds){ const [y,m]=ds.split('-').map(Number); return new Date(Date.UTC(y,m,0,12)).toISOString().slice(0,10); }
function startOfWeek(ds){ const d=new Date(ds+'T12:00:00Z'); const w=(d.getUTCDay()+6)%7; return addDays(ds,-w); }
function fmtDate(ds, long){
  if(!ds) return t('noDateShort');
  const td=today();
  if(!long){ if(ds===td) return t('today_'); if(ds===addDays(td,-1)) return t('yesterday'); }
  const d=new Date(ds+'T12:00:00Z');
  const o={day:'numeric',month:'short',timeZone:'UTC'}; if(long || ds.slice(0,4)!==td.slice(0,4)) o.year='numeric';
  if(long) o.weekday='short';
  try{ return d.toLocaleDateString(dateLoc(),o); }catch(e){ return d.toLocaleDateString('en-GB',o); }
}

/* ---------- Money: integers in minor units only (FIN-1) ---------- */
function fmt(kobo){
  const n = Math.round(kobo)/100;
  const s = n.toLocaleString(numLoc(),{minimumFractionDigits:0,maximumFractionDigits:2}).replace(/\u202f/g,'\u00a0');
  const c = S.meta.currency||'₦';
  return c==='CFA' ? `${s} CFA` : `${c}${s}`;
}
function fmtParts(kobo){ const n=Math.round(kobo)/100; return {cur:S.meta.currency||'₦', n:n.toLocaleString(numLoc(),{maximumFractionDigits:2}).replace(/\u202f/g,'\u00a0')}; }
function sayAmount(kobo){
  const n=Math.round(kobo)/100;
  return `${n.toLocaleString(numLoc())} ${t('say'+(CUR_KEY[S.meta.currency]||'Naira'))}`;
}

/* ---------- Storage: IndexedDB, one atomic transaction per save ---------- */
const DB = {
  db:null, mem:false,
  open(){
    return new Promise(res=>{
      try{
        const r = indexedDB.open('remi', 1);
        r.onupgradeneeded = () => { const d=r.result; d.createObjectStore('rec',{keyPath:'id'}); d.createObjectStore('media',{keyPath:'id'}); };
        r.onsuccess = () => { this.db=r.result; res(true); };
        r.onerror = () => { this.mem=true; res(false); };
        r.onblocked = () => { this.mem=true; res(false); };
      }catch(e){ this.mem=true; res(false); }
    });
  },
  all(store){
    return new Promise((res)=>{
      if(this.mem) return res([]);
      try{ const q=this.db.transaction(store,'readonly').objectStore(store).getAll(); q.onsuccess=()=>res(q.result||[]); q.onerror=()=>res([]); }
      catch(e){ res([]); }
    });
  },
  put(recs, media=[]){
    return new Promise((res,rej)=>{
      if(this.mem) return res();
      try{
        const tx=this.db.transaction(['rec','media'],'readwrite');
        const rs=tx.objectStore('rec'), ms=tx.objectStore('media');
        recs.forEach(r=>rs.put(r)); media.forEach(m=>ms.put(m));
        tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error); tx.onabort=()=>rej(tx.error);
      }catch(e){ rej(e); }
    });
  },
  del(ids, mediaIds=[]){
    return new Promise((res,rej)=>{
      if(this.mem) return res();
      const tx=this.db.transaction(['rec','media'],'readwrite');
      ids.forEach(i=>tx.objectStore('rec').delete(i)); mediaIds.forEach(i=>tx.objectStore('media').delete(i));
      tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error);
    });
  },
  replaceAll(recs, media){
    return new Promise((res,rej)=>{
      if(this.mem) return res();
      const tx=this.db.transaction(['rec','media'],'readwrite');
      const rs=tx.objectStore('rec'), ms=tx.objectStore('media');
      rs.clear(); ms.clear(); recs.forEach(r=>rs.put(r)); media.forEach(m=>ms.put(m));
      tx.oncomplete=()=>res(); tx.onerror=()=>rej(tx.error); tx.onabort=()=>rej(tx.error);
    });
  }
};
/* Write to disk first, then memory: a crash mid-save loses nothing already saved (NFR Reliability). */
async function commit(recs, media=[]){
  recs.forEach(r=>beforeSave(r));   // Part 6: who recorded it, business-profile version
  await DB.put(recs, media);
  recs.forEach(r=>{ if(r.t==='meta') S.meta=r; else S.recs.set(r.id,r); });
  media.forEach(m=>S.media.set(m.id,m.data));
  derive();
  afterCommit(recs);   // Part 6: sync when signed in
}
/* Settings saves run one after another, so two quick edits can never overwrite each other */
let metaQ=Promise.resolve();
function saveMeta(patch){ const run=metaQ.then(()=>commit([{...S.meta, ...patch}])); metaQ=run.catch(()=>{}); return run; }
const usedIdem = key => { for(const r of S.recs.values()) if(r.idem===key) return true; return false; };

/* ---------- Ledger engine: balances are always derived (§8) ---------- */
let L = null;
function derive(){
  const recs=[...S.recs.values()].sort((a,b)=>(a.at-b.at)||String(a.id).localeCompare(String(b.id)));
  const P={}, debts={}, pays={}, revs={}, pstate={}, exps={}; const apps=[], rems=[], phones=[], fups=[], promises=[], cinfos=[];
  for(const r of recs){
    switch(r.t){
      case 'person': P[r.id]={...r, phones:[], phone:'', debts:[], pays:[], rems:[], balance:0, late:false, due:false, lastAct:r.at, lastRem:null, fup:null}; break;
      case 'phone': phones.push(r); break;
      case 'debt': debts[r.id]={...r, paidAmt:0, bal:r.amount, rev:null, apps:[]}; break;
      case 'pay': pays[r.id]={...r, rev:null, apps:[]}; break;
      case 'exp': exps[r.id]={...r, rev:null}; break;
      case 'pstate': pstate[r.payId]=r; break;
      case 'app': apps.push(r); break;
      case 'rev': revs[r.target]=r; break;
      case 'rem': rems.push(r); break;
      case 'fup': fups.push(r); break;
      case 'promise': promises.push(r); break;
      case 'cinfo': cinfos.push(r); break;
    }
  }
  for(const id in pstate) if(pays[id]){ pays[id].state=pstate[id].state; pays[id].stateAt=pstate[id].at; if(pstate[id].rc) pays[id].rc=pstate[id].rc; }
  for(const id in revs){ if(debts[id]) debts[id].rev=revs[id]; if(pays[id]) pays[id].rev=revs[id]; if(exps[id]) exps[id].rev=revs[id]; }
  /* A new promise replaces the pay-by day; the old one stays in the history */
  for(const pr of promises) for(const id of (pr.debtIds||[])) if(debts[id]){ debts[id].due=pr.due||null; debts[id].promised=pr; }
  /* FIN-2/3: only confirmed, non-reversed payments create live applications */
  for(const a of apps){
    const p=pays[a.payId], d=debts[a.debtId];
    if(!p||!d||p.rev||d.rev||p.state!=='Confirmed') continue;
    d.paidAmt+=a.amount; d.bal=d.amount-d.paidAmt; d.apps.push(a); p.apps.push(a);
  }
  for(const id in pays){ const y=pays[id]; if(y.rev || y.state!=='Confirmed' || y.apps.length || y.method!=='Paystack') continue;
    const ds=Object.values(debts).filter(d=>d.personId===y.personId && !d.rev && d.bal>0).sort((a,b)=>((b.id===y.forDebt)-(a.id===y.forDebt))||(a.day<b.day?-1:a.day>b.day?1:0)||(a.at-b.at));
    let left=y.amount; for(const d of ds){ if(left<=0) break; const x=Math.min(left,d.bal); const a={id:'auto_'+y.id+'_'+d.id,t:'app',payId:y.id,debtId:d.id,personId:y.personId,amount:x,at:y.stateAt||y.at,auto:true};
      d.paidAmt+=x; d.bal-=x; d.apps.push(a); y.apps.push(a); left-=x; }
    y.unapplied=left; }
  for(const ph of phones) if(P[ph.personId]) P[ph.personId].phones.push(ph);
  for(const id in P){ const p=P[id]; if(p.phones.length) p.phone=p.phones[p.phones.length-1].number; }
  /* Customer card details (versioned, one per customer): name/business edits, email, note, offers consent */
  for(const c of cinfos){ const p=P[c.personId]; if(!p) continue; p.info=c; if(c.name) p.name=c.name; if('biz' in c && c.biz!=null) p.biz=c.biz; }
  const td=today(); const T0={given:0, received:0, owed:0};
  for(const id in debts){
    const d=debts[id]; const p=P[d.personId]; if(!p) continue;
    p.debts.push(d); p.lastAct=Math.max(p.lastAct,d.at);
    if(d.rev) continue;
    T0.given+=d.amount;
    if(d.bal>0){ p.balance+=d.bal; T0.owed+=d.bal; if(d.due && d.due<td) p.late=true; if(d.due && d.due<=td) p.due=true; }
  }
  const waiting=[];
  for(const id in pays){
    const y=pays[id]; const p=P[y.personId]; if(!p) continue;
    p.pays.push(y); p.lastAct=Math.max(p.lastAct,y.at);
    if(!y.rev && y.state==='Confirmed'){ T0.received+=y.amount-(y.unapplied||0); if(y.unapplied) T0.credit=(T0.credit||0)+y.unapplied; }
    if(!y.rev && y.state==='Waiting') waiting.push(y);
  }
  for(const r of rems){ const p=P[r.personId]; if(p){ p.rems.push(r); p.lastRem=r; } }
  for(const pr of promises){ const p=P[pr.personId]; if(p){ (p.promises=p.promises||[]).push(pr); } }
  for(const f of fups){ const p=P[f.personId]; if(p) p.fup=f; }
  /* The shared walk-in customer stays out of people lists unless a transfer is still waiting */
  const walkin=Object.values(P).find(p=>p.walkin)||null;
  const all=Object.values(P).filter(p=>!p.walkin || p.balance>0);
  const owing=all.filter(p=>p.balance>0).sort((a,b)=>(b.late-a.late)||(b.balance-a.balance));
  const nowMs=Date.now();
  const due=owing.filter(p=>{
    if(!p.due) return false;
    if(p.lastRem && p.lastRem.day===td) return false;
    const f=p.fup; if(f){ if(f.action==='skip' && f.day===td) return false; if(f.action==='later' && f.until>nowMs) return false; }
    return true;
  });
  L={P, debts, pays, exps, totals:T0, waiting:waiting.sort((a,b)=>b.at-a.at), owing, due, all, walkin};
  derivePro();   // Part 5: catalogue, stock, quotations
}
/* FIN-4/5: oldest debt first, same person only, never overflow */
/* A deposit goes to the job it was paid for first; any other payment goes oldest first. */
function buildApps(personId, payId, amount, prefer){
  const p=L.P[personId]; if(!p) return null;
  const ds=p.debts.filter(d=>!d.rev && d.bal>0).sort((a,b)=>((b.id===prefer)-(a.id===prefer))||(a.day<b.day?-1:a.day>b.day?1:0)||(a.at-b.at));
  let left=amount; const out=[]; const at=Date.now();
  for(const d of ds){ if(left<=0) break; const x=Math.min(left,d.bal); out.push({id:uid('app'),t:'app',payId,debtId:d.id,personId,amount:x,at}); left-=x; }
  return left>0 ? null : out;
}
/* ---------- Price: subtotal → discount → VAT → total (all kobo, whole naira) ---------- */
const VAT_LIMIT = 100000000*100;   // Nigeria Tax Act 2025: small businesses up to ₦100m turnover are exempt from VAT
function vatRateNum(){ return Math.min(50, Math.max(0, parseFloat(String(S.meta.vatRate||'').replace(',','.'))||0)); }
function priceBreak(gross, disc, vatOn){
  let dk=0;
  if(disc && disc.v>0){ dk = disc.mode==='pct' ? Math.floor(gross*disc.v/100/100)*100 : Math.min(Math.round(disc.v)*100, gross); }
  const net=gross-dk; let vat=0, total=net; const r=vatRateNum();
  if(vatOn && r>0){ if(S.meta.vatIncl!==false){ vat=Math.round(net*r/(100+r)/100)*100; } else { vat=Math.round(net*r/100/100)*100; total=net+vat; } }
  return {gross, dk, net, vat, total, rate:r, incl:S.meta.vatIncl!==false, pct: gross? Math.round(dk/gross*1000)/10 : 0};
}
const pctTxt = v => (Math.round(v*10)/10).toLocaleString(numLoc(),{maximumFractionDigits:1});
function sales12(){ const from=addDays(today(),-365); let s=0; for(const d of Object.values(L.debts)) if(!d.rev && d.day>=from) s+=d.amount; return s; }
/* ---------- Contact details: tidy, consistent formatting for receipts ---------- */
const PLATFORMS=['Instagram','TikTok','X','Facebook','YouTube','LinkedIn','other'];
function socials(){
  const m=S.meta; if(Array.isArray(m.bizSocials)) return m.bizSocials.filter(x=>x && (x.handle||'').trim());
  return m.bizSocial ? [{plat:'other', handle:m.bizSocial}] : [];       // older single box carries over
}
function cleanHandle(h){ h=String(h||'').trim(); if(!h) return ''; if(/^https?:\/\//i.test(h)||/\.(com|net|org)\//i.test(h)){ const seg=h.replace(/[?#].*$/,'').replace(/\/+$/,'').split('/').pop(); h=seg||h; } h=h.replace(/^@+/,''); return /\s/.test(h)?h:'@'+h; }
function cleanSite(u){ return String(u||'').trim().replace(/^https?:\/\//i,'').replace(/^www\./i,'').replace(/\/+$/,''); }
function prettyPhone(n){ const raw=String(n||'').trim(); const d=raw.replace(/\D/g,''); if(d.length===11 && d[0]==='0') return d.replace(/(\d{4})(\d{3})(\d{4})/,'$1 $2 $3'); if(d.length===13 && d.startsWith('234')) return '+234 '+d.slice(3).replace(/(\d{3})(\d{3})(\d{4})/,'$1 $2 $3'); return raw; }
/* Receipt numbers run in order and are only given when money is confirmed */
function nextRC(){
  let mx=0, legacy=0;
  const tag=refTag();
  for(const r of S.recs.values()){ if(r.rc && String(r.rc).startsWith('RC-'+tag)){ const n=parseInt(String(r.rc).slice(3+tag.length),10)||0; if(n>mx) mx=n; } }
  if(!tag) for(const y of Object.values(L.pays||{})) if(!y.rc && y.state==='Confirmed') legacy++;
  return 'RC-'+tag+String(Math.max(mx,legacy)+1).padStart(4,'0');
}
/* Signed-in staff number their own papers (RM-K7Q-0001) so two phones never print the same number */
function refTag(){ try{ if(typeof linked==='function' && linked() && myRole()!=='owner') return String(acct().uid||'').replace(/[^a-z0-9]/gi,'').slice(0,3).toUpperCase()+'-'; }catch(e){} return ''; }
function mine(r){ const tag=refTag(); return !tag || r.by===acct().uid; }
function nextRef(){ let n=0; for(const r of S.recs.values()) if(r.t==='debt' && mine(r)) n++; return 'RM-'+refTag()+String(n+1).padStart(4,'0'); }
function recordCount(){ let n=0; for(const r of S.recs.values()) if(r.t==='debt'||r.t==='pay') n++; return n; }
function personLabel(p){ if(p.walkin) return t('walkIn'); return p.name || p.biz || p.phone || p.desc || '—'; }
function personSub(p){ return [p.name&&p.biz?p.biz:'', p.phone].filter(Boolean).join(' · ') || p.desc || ''; }

/* ---------- Voice: recorded file first (voice/<lang>/<key>.mp3), device voice as fallback ---------- */
let speakTimer=null, curAudio=null;
const NOVOICE=new Set();
function markSpeaking(){
  document.querySelectorAll('.say').forEach(b=>{ const on=!!S.speaking && b.dataset.sid===S.speaking;
    b.classList.toggle('on',on); b.setAttribute('aria-pressed',on); b.setAttribute('aria-label',on?t('stop'):t('hear')); });
}
/* Recorded MP3s are only tried for keys listed here (none ship yet). Trying missing files made the
   phone wait for a network error first, and by then the browser no longer counted the tap, so it stayed silent. */
const VOICE_FILES = new Set();
let voices=[];
function loadVoices(){ try{ voices=speechSynthesis.getVoices()||[]; }catch(e){ voices=[]; } }
if('speechSynthesis' in window){ loadVoices(); try{ speechSynthesis.addEventListener('voiceschanged', loadVoices); }catch(e){ speechSynthesis.onvoiceschanged=loadVoices; } }
/* Pick a real installed voice: exact language, then same language family, then English, then the default.
   Asking for a voice the phone does not have (for example en-NG) made some phones say nothing. */
/* Among voices of the right language, prefer the natural-sounding ones phones ship:
   iPhone "Enhanced"/"Premium" downloads, Android "Google" network voices, Edge "Natural/Neural". */
const voiceScore = v => (/premium/i.test(v.name)?6:0)+(/enhanced|natural|neural/i.test(v.name)?5:0)+(/google/i.test(v.name)?3:0)+(/siri/i.test(v.name)?4:0)-(/compact|eloquence|espeak/i.test(v.name)?4:0)-(/bad news|bells|boing|bubbles|cellos|jester|organ|trinoids|whisper|zarvox|albert|fred|junior|ralph|kathy|superstar|wobble|bahh/i.test(v.name)?20:0);
function pickVoice(langOverride){
  if(!voices.length) loadVoices();
  const lang=langOverride||S.meta.lang;
  const want=({ha:['ha-NG','ha'], yo:['yo-NG','yo'], ig:['ig-NG','ig'], fr:['fr-FR','fr-CA','fr'], pcm:['en-NG','en-GB','en'], en:['en-NG','en-GB','en-US','en']})[lang]||['en'];
  const norm=v=>String(v.lang||'').replace('_','-').toLowerCase();
  for(const w of want){ const lw=w.toLowerCase(); const xs=voices.filter(v=>norm(v)===lw || norm(v).startsWith(lw+'-')); if(xs.length) return xs.sort((a,b)=>voiceScore(b)-voiceScore(a))[0]; }
  if(['yo','ig','ha'].includes(lang)) return null;   // no voice for this language on the phone: speak() falls back to Pidgin
  const en=voices.filter(v=>norm(v).startsWith('en')).sort((a,b)=>voiceScore(b)-voiceScore(a));
  return en[0] || voices.find(v=>v.default) || voices[0] || null;
}
function stopSpeak(){
  try{ if('speechSynthesis' in window && (speechSynthesis.speaking || speechSynthesis.pending)){ speechSynthesis.cancel(); lastCancel=Date.now(); } }catch(e){}
  if(curAudio){ try{ curAudio.pause(); }catch(e){} curAudio=null; }
  clearTimeout(speakTimer); S.speaking=null; markSpeaking();
}
let ttsKeep=null, lastCancel=0;
function tts(text, done, langOverride){
  try{
    if(!('speechSynthesis' in window)) return done();
    const ss=speechSynthesis;
    const u=new SpeechSynthesisUtterance(String(text).replace(/<[^>]+>/g,''));
    const v=pickVoice(langOverride); u.lang=v&&v.lang ? String(v.lang).replace('_','-') : (({ha:'ha-NG', fr:'fr-FR'})[langOverride||S.meta.lang]||'en-GB'); if(v){ try{ u.voice=v; }catch(e){} }
    u.rate=/premium|enhanced|natural|neural|google|siri/i.test(v&&v.name||'')?.98:.9; u.pitch=1; u.volume=1; u.onend=done; u.onerror=done;
    ttsKeep=u;                                  // keep a reference: some browsers drop un-referenced utterances mid-sentence
    let busy=ss.speaking||ss.pending;
    if(busy){ ss.cancel(); lastCancel=Date.now(); }
    busy = Date.now()-lastCancel < 120;
    try{ ss.resume(); }catch(e){}               // Chrome can get stuck in "paused" after the tab sleeps
    if(busy) setTimeout(()=>{ try{ ss.speak(u); }catch(e){ done(); } }, 80);   // Chrome ignores speak() straight after cancel()
    else ss.speak(u);
  }catch(e){ done(); }
}
/* iPhone/Safari only allows speech that starts inside a tap: unlock it on the very first touch */
function unlockVoice(){
  try{ if('speechSynthesis' in window && !window.__voiceUnlocked){ window.__voiceUnlocked=true; const u=new SpeechSynthesisUtterance(' '); u.volume=0; speechSynthesis.speak(u); loadVoices(); } }catch(e){}
}
['pointerdown','touchstart','keydown'].forEach(ev=>document.addEventListener(ev, unlockVoice, {once:true, capture:true, passive:true}));
/* Recorded file first when one exists, otherwise the phone's own voice.
   The matching speaker button glows while speaking; tapping it again stops. */
function speak(text, key, force, sid){
  if(!force && !S.meta.voice) return;
  stopSpeak();
  const mine = sid || sayId(String(text), key); S.speaking=mine; markSpeaking();
  const done=()=>{ if(S.speaking===mine){ clearTimeout(speakTimer); S.speaking=null; curAudio=null; markSpeaking(); } };
  speakTimer=setTimeout(done, Math.min(25000, 1500+String(text).length*80));
  const lang=S.meta.lang, vk=`${lang}/${key}`;
  /* No phone voice for Yoruba, Igbo or Hausa: read the Pidgin wording instead of mangling the text */
  const say=()=>{ if(['yo','ig','ha'].includes(lang) && !pickVoice(lang)){ const p=key&&T.pcm[key]; if(typeof p==='string') return tts(p, done, 'pcm'); return tts(text, done, 'en'); } tts(text, done); };
  const src = key && typeof clipUrl==='function' ? clipUrl(lang,key) : null;   // recorded human voice (Part 7)
  if(src && !NOVOICE.has(vk)){
    try{ const a=new Audio(src); curAudio=a; let fell=false;
      const fb=()=>{ if(!fell && S.speaking===mine){ fell=true; NOVOICE.add(vk); curAudio=null; say(); } };
      a.onended=done; a.onerror=fb; a.play().catch(fb); return; }catch(e){}
  }
  say();
}
function buzz(ms=10){ try{ if(navigator.vibrate) navigator.vibrate(ms); }catch(e){} }
function applyTheme(){
  const m=S.meta.theme||'system';
  const dark = m==='dark' || (m==='system' && window.matchMedia && matchMedia('(prefers-color-scheme: dark)').matches);
  document.documentElement.dataset.theme = dark?'dark':'light';
  document.documentElement.dataset.hand = S.meta.hand==='left'?'left':'right';
  document.documentElement.dataset.size = S.meta.textSize==='large'?'large':'normal';
  const tc=document.querySelector('meta[name="theme-color"]'); if(tc) tc.content = dark?'#080D17':'#F1F3F7';
}

/* ---------- Photos: compress on device ---------- */
function compressImage(file, max=900, q=.72){
  return new Promise((res,rej)=>{
    const fr=new FileReader();
    fr.onload=()=>{ const img=new Image(); img.onload=()=>{
        const k=Math.min(1, max/Math.max(img.width,img.height)); const c=document.createElement('canvas');
        c.width=Math.round(img.width*k); c.height=Math.round(img.height*k);
        c.getContext('2d').drawImage(img,0,0,c.width,c.height); res(c.toDataURL('image/jpeg',q)); };
      img.onerror=rej; img.src=fr.result; };
    fr.onerror=rej; fr.readAsDataURL(file);
  });
}
/* Photos: ask "camera or gallery" with two big buttons, then open the right picker from that tap */
let photoCb=null;
function pickPhoto(cb){ photoCb=cb; S.modal={kind:'photoSrc', back:S.modal}; render(); speak(t('photoFromQ'),'photoFromQ'); }
function openPicker(camera){
  const cb=photoCb; const back=S.modal&&S.modal.back; S.modal=back||null; render();
  const i=document.createElement('input'); i.type='file'; i.accept='image/*'; if(camera) i.setAttribute('capture','environment');
  i.style.display='none'; document.body.appendChild(i);
  i.onchange=async()=>{ const f=i.files&&i.files[0]; i.remove(); if(!f||!cb) return; try{ cb(await compressImage(f)); }catch(e){ toast(t('errPhoto')); } };
  i.click();
}

/* Brand files keep transparency (PNG). Signatures and stamps photographed on white paper get the white keyed out and are cropped tight. */
function brandImage(file, kind){
  return new Promise((res,rej)=>{
    const fr=new FileReader();
    fr.onload=()=>{ const img=new Image(); img.onload=()=>{
        if(Math.max(img.width,img.height)<60) return rej(new Error('small'));
        const max=kind==='logo'?512:720; const k=Math.min(1, max/Math.max(img.width,img.height));
        const c=document.createElement('canvas'); c.width=Math.max(1,Math.round(img.width*k)); c.height=Math.max(1,Math.round(img.height*k));
        const g=c.getContext('2d'); g.drawImage(img,0,0,c.width,c.height);
        const id=g.getImageData(0,0,c.width,c.height), px=id.data; let opaque=true;
        for(let i=3;i<px.length;i+=16) if(px[i]<250){ opaque=false; break; }
        let cleaned=false;
        if(opaque && kind!=='logo'){
          // white and light-grey paper -> transparent, with a soft edge; ink keeps its colour
          for(let i=0;i<px.length;i+=4){ const l=0.299*px[i]+0.587*px[i+1]+0.114*px[i+2];
            if(l>=215) px[i+3]=0; else if(l>165) px[i+3]=Math.round(px[i+3]*(215-l)/50); }
          g.putImageData(id,0,0); cleaned=true;
        }
        // crop to what is visible
        const d=g.getImageData(0,0,c.width,c.height).data; let x0=c.width,y0=c.height,x1=-1,y1=-1;
        for(let y=0;y<c.height;y++) for(let x=0;x<c.width;x++) if(d[(y*c.width+x)*4+3]>24){ if(x<x0)x0=x; if(x>x1)x1=x; if(y<y0)y0=y; if(y>y1)y1=y; }
        if(x1<0) return rej(new Error('empty'));
        const pad=4; x0=Math.max(0,x0-pad); y0=Math.max(0,y0-pad); x1=Math.min(c.width-1,x1+pad); y1=Math.min(c.height-1,y1+pad);
        const o=document.createElement('canvas'); o.width=x1-x0+1; o.height=y1-y0+1; o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height);
        res({url:o.toDataURL('image/png'), cleaned}); };
      img.onerror=rej; img.src=fr.result; };
    fr.onerror=rej; fr.readAsDataURL(file);
  });
}
function pickBrand(kind, cb){
  const i=document.createElement('input'); i.type='file'; i.accept='image/png,image/*';
  i.onchange=async()=>{ const f=i.files&&i.files[0]; if(!f) return;
    try{ cb(await brandImage(f, kind)); }catch(e){ toast(e&&e.message==='small'?t('imgTooSmall'):t('errPhoto')); } };
  i.click();
}

/* ---------- PIN hash ---------- */
async function hashPin(pin){
  const s='remi:'+pin;
  try{ const b=await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s)); return [...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join(''); }
  catch(e){ let h=0; for(const c of s) h=(h*31+c.charCodeAt(0))|0; return 'w'+h; }
}
