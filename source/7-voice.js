/* =====================================================================
   Part 7: natural voice. Real people's recordings play first; the phone's
   own voice is the fallback. Clips live in Supabase Storage (bucket "voice",
   public to play, writable only by voice admins), are listed into meta.clips
   and kept in the offline cache, so they still play with no network.
   ===================================================================== */
/* Every prompt the app speaks with a fixed key, in the order a voice artist reads them */
const VOICE_KEYS = [
  'newSale','payment','moneyOut','remind',
  'whoTook','whoPaid','phoneQ','phoneSub','nameQ','nameSub','bizQ','bizSub','sameQ','sameSub',
  'whatQ','whatSub','howMuch','howMuchSub','howMuchPaid','outHowMuch',
  'payNowQ','payNowSub','sentAll','sentPart','sentNone','depAmtQ','whenQ','whenBalQ','howPaid','alertQ','alertSub','checkQ',
  'outWhatQ','outWhatSub','outNoteQ','outHowQ',
  'fullPayment','total','discountQ','discBig','discFree','depTooBig','moreThanOwe','needItem','walkInOnlyFull','blockedDebt','emptyBody',
  'dueTitle','msgSub','remindToday','backupAsk','voiceOn','linkPaid',
  'photoFromQ','takePhoto','fromGallery','shopQ','shopPhotoQ','currencyQ','vq1','vq2','vq3',
].filter((k,i,a)=>a.indexOf(k)===i && typeof T.en[k]==='string');
const VOICE_CACHE = 'paychase-voice';

function clipUrl(lang, key){ const n=((S.meta.clips||{})[lang]||{})[key]; return n ? `${CLOUD.url}/storage/v1/object/public/voice/${lang}/${n}` : null; }
const playable = mime => { try{ const a=document.createElement('audio'); return !!a.canPlayType(String(mime||'').split(';')[0]); }catch(e){ return false; } };

/* List the clips for a language (newest file per prompt wins) and keep them in the offline cache */
async function loadClips(lang){
  if(!navigator.onLine) return;
  try{
    const r=await fetch(`${CLOUD.url}/storage/v1/object/list/voice`,{method:'POST', headers:{apikey:CLOUD.key, Authorization:'Bearer '+CLOUD.key, 'Content-Type':'application/json'},
      body:JSON.stringify({prefix:lang+'/', limit:1000, offset:0, sortBy:{column:'updated_at', order:'asc'}})});
    if(!r.ok) return; const list=await r.json(); const map={};
    for(const o of list||[]){ if(!o || !o.name || !o.metadata) continue; const mime=o.metadata.mimetype||''; if(!playable(mime)) continue;
      const key=o.name.replace(/\.[a-z0-9]+$/i,''); map[key]=`${o.name}?v=${Date.parse(o.updated_at||o.created_at||0)||0}`; }
    const clips={...(S.meta.clips||{}), [lang]:map};
    if(JSON.stringify(clips)!==JSON.stringify(S.meta.clips||{})) await saveMeta({clips});
    if('caches' in window){ const c=await caches.open(VOICE_CACHE); for(const k in map){ const u=clipUrl(lang,k); if(!(await c.match(u))) c.add(u).catch(()=>{}); } }
  }catch(e){ console.warn('voice clips', e); }
}
let clipLang=null;
setInterval(()=>{ if(S.meta && S.meta.onboarded && clipLang!==S.meta.lang){ clipLang=S.meta.lang; loadClips(clipLang); } }, 2000);
window.addEventListener('online', ()=>{ if(S.meta) loadClips(S.meta.lang); });

/* ---------- Voice studio: record a native speaker straight from a phone ---------- */
const ST = { lang:null, rec:null, key:null, takes:{}, busy:null };
async function isVoiceAdmin(){ if(!linked()) return false; try{ const v=await rpc('is_voice_admin'); if(v!==S.meta.voiceAdmin) await saveMeta({voiceAdmin:!!v}); return !!v; }catch(e){ return !!S.meta.voiceAdmin; } }
function studioMime(){ const opts=['audio/mp4','audio/mp4;codecs=mp4a.40.2','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus']; for(const m of opts){ try{ if(window.MediaRecorder && MediaRecorder.isTypeSupported(m)) return m; }catch(e){} } return ''; }
const extOf = m => /mp4|aac|m4a/.test(m)?'m4a':/webm/.test(m)?'webm':/ogg/.test(m)?'ogg':'mp3';
function viewStudio(){
  const lang=ST.lang||S.meta.lang||'en'; ST.lang=lang; const have=(S.meta.clips||{})[lang]||{};
  const done=VOICE_KEYS.filter(k=>have[k]).length;
  const row=k=>{ const tx=(T[lang]&&typeof T[lang][k]==='string')?T[lang][k]:T.en[k]; const take=ST.takes[lang+'/'+k]; const recNow=ST.rec&&ST.key===k;
    return `<div class="vrow ${have[k]?'ok':''}"><div class="vtx"><b>${esc(tx)}</b><small>${esc(k)}${have[k]?' · ✓':''}</small></div>
      <div class="vbtns">${have[k]||take?`<button class="vb" data-act="stPlay" data-k="${k}" aria-label="Play">${svg('speaker')}</button>`:''}
      <button class="vb rec ${recNow?'on':''}" data-act="${recNow?'stStop':'stRec'}" data-k="${k}" aria-label="${recNow?'Stop':'Record'}">${recNow?'■':'●'}</button>
      ${take?`<button class="vb save" data-act="stSave" data-k="${k}" ${ST.busy===k?'disabled':''}>${ST.busy===k?'…':'Save'}</button>`:''}</div></div>`; };
  return proPage('Voice studio', `<p class="gsub">Record each line in a quiet room, holding the phone about a hand's width from the mouth. Speak warmly and a little slower than normal. Tap ● to start and ■ to stop, ▶ to listen, then Save. Saved lines play for every Paychase user in that language.</p>
    <div class="wtools"><div class="seg">${LANGS.map(([c,n])=>`<button class="${lang===c?'on':''}" data-act="stLang" data-v="${c}">${esc(n)}</button>`).join('')}</div></div>
    <p class="gsub"><b>${done} / ${VOICE_KEYS.length}</b> recorded in ${esc((LANGS.find(x=>x[0]===lang)||[])[1]||lang)}${studioMime()?'':' · this browser cannot record audio'}</p>
    <div class="vlist">${VOICE_KEYS.map(row).join('')}</div>`, {back:'tab', backLabel:t('myShop')}).replace('data-act="tab"','data-act="tab" data-v="shop"');
}
Object.assign(A, {
  stLang:(d)=>{ ST.lang=d.v; loadClips(d.v).then(()=>render()); render(); },
  stRec:async(d)=>{
    if(ST.rec) return; const mime=studioMime(); if(!mime){ toast('This browser cannot record audio'); return; }
    try{
      const stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true, noiseSuppression:true, autoGainControl:true}});
      const rec=new MediaRecorder(stream,{mimeType:mime, audioBitsPerSecond:64000}); const chunks=[];
      rec.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); };
      rec.onstop=()=>{ stream.getTracks().forEach(x=>x.stop()); const blob=new Blob(chunks,{type:mime.split(';')[0]}); ST.takes[ST.lang+'/'+d.k]={blob, url:URL.createObjectURL(blob), mime:mime.split(';')[0]}; ST.rec=null; ST.key=null; render(); };
      ST.rec=rec; ST.key=d.k; rec.start(); render();
      setTimeout(()=>{ if(ST.rec===rec) rec.stop(); }, 15000);   // a prompt never needs more than 15 seconds
    }catch(e){ toast('Microphone not allowed'); }
  },
  stStop:()=>{ if(ST.rec) ST.rec.stop(); },
  stPlay:(d)=>{ const take=ST.takes[ST.lang+'/'+d.k]; const src=take?take.url:clipUrl(ST.lang,d.k); if(!src) return; stopSpeak(); const a=new Audio(src); curAudio=a; a.play().catch(()=>toast('Cannot play this clip here')); },
  stSave:async(d)=>{
    const take=ST.takes[ST.lang+'/'+d.k]; if(!take || ST.busy) return; ST.busy=d.k; render();
    try{
      await ensureToken();
      const r=await fetch(`${CLOUD.url}/storage/v1/object/voice/${ST.lang}/${d.k}.${extOf(take.mime)}`,{method:'POST', headers:{apikey:CLOUD.key, Authorization:'Bearer '+acct().access, 'Content-Type':take.mime, 'x-upsert':'true', 'cache-control':'3600'}, body:take.blob});
      if(!r.ok){ const j=await r.json().catch(()=>({})); throw new Error(j.message||j.error||('HTTP '+r.status)); }
      delete ST.takes[ST.lang+'/'+d.k]; await loadClips(ST.lang); toast('Saved');
    }catch(e){ toast(String(e.message||e)); }
    finally{ ST.busy=null; render(); }
  },
  goStudio:async()=>{ if(!(await isVoiceAdmin())){ toast('Voice studio is for Paychase voice admins'); return; } go({v:'studio'}); },
});
if(location.hash==='#studio') setTimeout(()=>A.goStudio(), 3000);

/* Start the app only after every part has loaded */
boot().then(authFromLink);
setTimeout(()=>{ if(linked()) syncNow(); }, 2500);
