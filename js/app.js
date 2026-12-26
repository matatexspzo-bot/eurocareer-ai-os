/* Eurocareer AI OS — App Logic, Built-in Free Agent Engine & Optional Free-AI Wiring */
const LS_KEY = 'eurocareer_ai_os_v7_real';
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const inr = n => '₹' + Number(n||0).toLocaleString('en-IN');
const pick = a => a[Math.floor(Math.random()*a.length)];
const uid = () => Date.now() + Math.floor(Math.random()*10000);

function seedState(){
  return {
    settings:{company:'Eurocareer', phone:'48729450193', email:'eurocareerhub@proton.me', city:'Mrągowo, Poland', address:'Generała Władysława Andersa 2, 11-700 Mrągowo, Poland', facebook:'https://www.facebook.com/share/1EVtU3VxWH/', instagram:'https://www.instagram.com/eurocareer2016', google:'https://share.google/J38VIJsJKNV3tMjpx', aiProvider:'builtin', aiKey:'', sbUrl:'https://pqhtqggnokmgejkvlhmb.supabase.co', sbKey:'sb_publishable_Aeg7wCX15e7KIrpVR4MY_g_N6i49NOd',secPayments:true,secLegal:true,secPublish:true,secCommit:true},
    clients:[], suppliers:[], tasks:[], transactions:[], waChats:[], inbox:[], posts:[],
    calendar:null, vacancies:[], approvals:[], commissions:[], campaigns:[],
    audit:[{id:1,action:'System started',detail:'Eurocareer AI Real OS initialised — add your first client to begin',time:'Today'}],
    activeWaId:null, activity:[],
  };
}
let S;
try{ S = JSON.parse(localStorage.getItem(LS_KEY)); }catch(e){ S=null; }
if(!S){ S=seedState(); try{ const _old=JSON.parse(localStorage.getItem('eurocareer_ai_os_v6_cloud')); if(_old && _old.settings) S.settings=Object.assign({}, S.settings, _old.settings); }catch(e){} }
/* Auto-migrate: point existing installs at the dedicated EUROCAREER HUB OS Supabase project */
try{ if(S && S.settings && (!S.settings.sbUrl || S.settings.sbUrl.includes('jqoyqczbnsqmihqpiwja'))){ S.settings.sbUrl='https://pqhtqggnokmgejkvlhmb.supabase.co'; S.settings.sbKey='sb_publishable_Aeg7wCX15e7KIrpVR4MY_g_N6i49NOd'; } }catch(e){}

if(!S.calendar) S.calendar = emptyCalendar();
/* Fill Eurocareer contact defaults on older saved data */
S.settings = Object.assign({email:'eurocareerhub@proton.me', address:'Generała Władysława Andersa 2, 11-700 Mrągowo, Poland', phone:'48729450193'}, S.settings);
if(!S.settings.email) S.settings.email='eurocareerhub@proton.me';
if(!S.settings.address) S.settings.address='Generała Władysława Andersa 2, 11-700 Mrągowo, Poland';
if(!Array.isArray(S.approvals)) S.approvals=seedState().approvals;
if(!Array.isArray(S.vacancies)) S.vacancies=[];
if(!Array.isArray(S.commissions)) S.commissions=[];
if(!Array.isArray(S.campaigns)) S.campaigns=[];
if(!Array.isArray(S.mediaItems)) S.mediaItems=[];
if(!Array.isArray(S.audit)) S.audit=[{id:1,action:'System started',detail:'Audit log enabled',time:'Today'}];
function save(){ localStorage.setItem(LS_KEY, JSON.stringify(S)); }
function toast(msg){ const t=$('#toast'); t.textContent=msg; t.classList.add('show'); clearTimeout(t._h); t._h=setTimeout(()=>t.classList.remove('show'),3400); }

function emptyCalendar(){ const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun']; return days.map(d=>({day:d,country:'—',title:'Not planned yet',platform:'—',owner:'—'})); }
function defaultCalendar(){
  const days=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
  const plans=[
    ['Poland','Poland Work Permit Myths — Reel','Instagram','Zara Khan'],
    ['Germany','Germany: APS + Blocked Account Explained','LinkedIn','Neil Fernandes'],
    ['Netherlands','Netherlands Study: IND Checklist','Instagram Carousel','Zara Khan'],
    ['Italy','Italy: Universitaly Pre-Enrolment Steps','Facebook','Tara Joshi'],
    ['Schengen Area','Schengen Tourist Visa Interview — Live Q&A','YouTube Shorts','Ananya Desai (CMO)'],
    ['Germany','Success Story: Priya\'s Blocked Account Journey','Instagram','Zara Khan'],
    ['All Europe','Free Counseling Saturday — Book Your Slot','WhatsApp Broadcast','Harsh Vora'],
  ];
  return days.map((d,i)=>({day:d, country:plans[i][0], title:plans[i][1], platform:plans[i][2], owner:plans[i][3]}));
}

function allStaff(){
  const map = new Map();
  EXECUTIVES.forEach(e=>map.set(e.name,{name:e.name, role:e.role}));
  DEPARTMENTS.forEach(d=>d.staff.forEach(([n,r])=>{ if(!map.has(n)) map.set(n,{name:n, role:`${r} • ${d.name}`}); }));
  return [...map.values()];
}
function countryObj(name){ return COUNTRIES.find(c=>c.name===name) || COUNTRIES[0]; }
function normPhone(p){ let d=String(p||'').replace(/\D/g,''); if(d.startsWith('0')) d=d.slice(1); if(d.length===10) d='91'+d; return d; }
function waLink(phone, text){ const d=normPhone(phone); return d ? `https://wa.me/${d}?text=${encodeURIComponent(text||'')}` : 'https://wa.me/'; }
function totals(){
  const income = S.transactions.filter(t=>t.type==='Income').reduce((a,t)=>a+Number(t.amount),0);
  const expense = S.transactions.filter(t=>t.type==='Expense').reduce((a,t)=>a+Number(t.amount),0);
  const collected = S.clients.reduce((a,c)=>a+Number(c.paid||0),0);
  const pending = S.clients.reduce((a,c)=>a+Math.max(0,Number(c.fee||0)-Number(c.paid||0)),0);
  return {income, expense, profit:income-expense, collected, pending};
}
const STAGES16 = ['New Enquiry','Lead Qualification','Consultation','Agreement Signed','Initial Payment','Documents Requested','Documents Received','Document Verification','Employer / Job Matching','Application Preparation','Submitted','Biometrics / Interview','Decision Pending','Approved / Rejected','Passport Collection','Completed'];
function stageProgress(stage){ const i=STAGES16.indexOf(stage); return i<0?10:Math.round(((i+1)/STAGES16.length)*100); }
function candidateId(c){ const n=Number(c.id); return 'EC-'+(n<100000?String(n).padStart(6,'0'):String(n).slice(-6)); }
function classifyMsg(txt){ const m=(txt||'').toLowerCase();
  if(/complaint|angry|refus|reject|fraud|fake/.test(m)) return '⚠️ Complaint / Risk';
  if(/fee|charge|cost|pay|pending|balance|installment/.test(m)) return 'Fees 💰';
  if(/document|upload|passport|blocked|aps|certificate/.test(m)) return 'Documents 📄';
  if(/appointment|biometric|vfs|slot|interview/.test(m)) return 'Appointment 📅';
  if(/status|decision|approved|result|track/.test(m)) return 'Status 🔍';
  if(/work|job|employer|salary|poland|croatia|romania|vacancy/.test(m)) return 'Work Lead 💼';
  return 'New Lead 🎯'; }
function pushTimeline(c, text){ if(!c) return; c.timeline=c.timeline||[]; c.timeline.unshift({text, time:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short'})}); }
function audit(action, detail){ S.audit=S.audit||[]; S.audit.unshift({id:uid(), action, detail, time:new Date().toLocaleString('en-IN',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}); S.audit=S.audit.slice(0,60); }
function createApproval(title, by, detail){ S.approvals=S.approvals||[]; S.approvals.unshift({id:uid(),title,by,detail,status:'pending',time:'Today'}); }

/* ============ AI MEDIA STUDIO — recognise / summarise / poster / video / captions ============ */
let mediaState={image:null, imageName:'', imageMeta:null, pdfText:'', pdfName:'', videoUrl:'', summary:'', keywords:[], logo:null};
const MEDIA_STOP=new Set('the a an and or of to in for on with is are was were be been being this that these those it its as at by from will would can could should have has had do does did done i you he she we they our your their my me him her us them am an the of'.split(/\s+/));
function mediaKeywords(text, n){
  n=n||8;
  const freq={};
  String(text||'').toLowerCase().replace(/[^a-z0-9\u00C0-\u024F\s]/gi,' ').split(/\s+/).forEach(w=>{
    if(w.length>3 && !MEDIA_STOP.has(w) && !/^\d+$/.test(w)) freq[w]=(freq[w]||0)+1;
  });
  return Object.entries(freq).sort((a,b)=>b[1]-a[1]).slice(0,n).map(x=>x[0]);
}
function mediaSummarise(text, topic){
  const clean=String(text||'').replace(/\s+/g,' ').trim();
  if(!clean) return '';
  const sents=clean.split(/(?<=[.!?])\s+/).map(s=>s.trim()).filter(s=>s.length>25);
  const kw=mediaKeywords(clean, 20);
  const scored=sents.map((s,i)=>{
    const words=s.toLowerCase().split(/\s+/);
    let sc=0; words.forEach(w=>{ if(kw.includes(w.replace(/[^a-z0-9]/g,''))) sc++; });
    return {s, i, sc: sc/Math.sqrt(words.length||1)};
  }).sort((a,b)=>b.sc-a.sc).slice(0,4).sort((a,b)=>a.i-b.i).map(x=>x.s);
  const body=scored.length?scored.join(' '):clean.slice(0,420);
  return (topic? topic.trim()+': ':'')+body;
}
function mediaDominantColors(img){
  try{
    const c=document.createElement('canvas'); c.width=48; c.height=48;
    const x=c.getContext('2d'); x.drawImage(img,0,0,48,48);
    const d=x.getImageData(0,0,48,48).data; const buckets={};
    for(let i=0;i<d.length;i+=16){
      const r=d[i]>>5, g=d[i+1]>>5, b=d[i+2]>>5, key=r+','+g+','+b;
      buckets[key]=(buckets[key]||0)+1;
    }
    return Object.entries(buckets).sort((a,b)=>b[1]-a[1]).slice(0,4).map(([k])=>{
      const p=k.split(',').map(Number);
      return '#'+p.map(v=>Math.min(255,v*32+16).toString(16).padStart(2,'0')).join('');
    });
  }catch(e){ return []; }
}
function mediaPlatformOf(url){
  const u=String(url||''); const l=u.toLowerCase();
  let m;
  if(l.includes('youtube.com')||l.includes('youtu.be')){ m=u.match(/(?:v=|youtu\.be\/)([\w-]{6,})/); return {platform:'YouTube', id:m?m[1]:''}; }
  if(l.includes('instagram.com')){ m=u.match(/\/(?:p|reel)\/([\w-]+)/); return {platform:'Instagram', id:m?m[1]:''}; }
  if(l.includes('facebook.com')||l.includes('fb.watch')) return {platform:'Facebook', id:''};
  if(l.includes('tiktok.com')) return {platform:'TikTok', id:''};
  if(l.includes('vimeo.com')){ m=u.match(/vimeo\.com\/(\d+)/); return {platform:'Vimeo', id:m?m[1]:''}; }
  if(/\.(mp4|webm|mov)(\?|$)/i.test(u)) return {platform:'Direct Video', id:''};
  return {platform:'Website', id:''};
}
function mediaAnalyse(){
  const type=($('#mediaSourceType')||{}).value||'image';
  const topic=impStr($('#mediaTopic')?.value);
  const notes=impStr($('#mediaNotes')?.value);
  let summary='', keywords=[];
  if(type==='image'){
    if(!mediaState.image){ toast('Upload an image first (JPG/PNG)'); return; }
    const img=mediaState.image;
    const cols=mediaState.imageMeta&&mediaState.imageMeta.colors?mediaState.imageMeta.colors.join(', '):'';
    const nameWords=mediaState.imageName.replace(/\.[^.]+$/,'').replace(/[-_]+/g,' ').trim();
    summary=`${topic||nameWords||'Image'} — ${img.naturalWidth}×${img.naturalHeight}px visual${cols?' (dominant colours: '+cols+')':''}. ${notes||'Use this visual as the hero of your post: add a clear headline, one promise, and a WhatsApp call-to-action.'}`;
    keywords=mediaKeywords(topic+' '+notes+' '+nameWords, 8);
  }
  else if(type==='pdf'){
    if(!mediaState.pdfText){ toast('Upload a text-based PDF first'); return; }
    summary=mediaSummarise(mediaState.pdfText, topic);
    keywords=mediaKeywords(mediaState.pdfText, 8);
  }
  else if(type==='video'){
    const url=impStr($('#mediaVideoUrl')?.value);
    if(!url){ toast('Paste a video link first (YouTube / Instagram / MP4…)'); return; }
    mediaState.videoUrl=url;
    const info=mediaPlatformOf(url);
    summary=`${info.platform} video${info.id?' ('+info.id+')':''}: “${topic||url}”. ${notes||'Repurpose this video: hook in the first 3 seconds, problem → pathway → proof → WhatsApp CTA.'} Suggested structure: Hook (“Want to work in Europe?”) → 3 key points → pitfalls to avoid → “DM EUROPE for free counselling”.`;
    keywords=mediaKeywords(topic+' '+notes, 8);
    if(!keywords.length) keywords=['europe','visa','work','study'];
  }
  else{
    const txt=$('#mediaText')?.value||'';
    if(!txt.trim()){ toast('Paste text first'); return; }
    summary=mediaSummarise(txt, topic);
    keywords=mediaKeywords(txt, 8);
  }
  mediaState.summary=summary; mediaState.keywords=keywords;
  const box=$('#mediaSummary'); if(box) box.value=summary;
  const kwEl=$('#mediaKeywords');
  if(kwEl) kwEl.innerHTML=keywords.length?('🏷️ Keywords: '+keywords.map(k=>`<span class="tag">${esc(k)}</span>`).join(' ')):'';
  S.mediaItems=S.mediaItems||[];
  S.mediaItems.unshift({id:uid(), title:topic||mediaState.imageName||mediaState.pdfName||mediaState.videoUrl||'Untitled content', source:type, summary, keywords, platform:($('#mediaPlatform')||{}).value||'Instagram', url:mediaState.videoUrl||'', date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})});
  save(); renderMediaLibrary();
  toast('✨ Recognised & summarised — now generate poster / video / caption below');
}
function mediaWrap(ctx, text, maxW, maxLines){
  const words=String(text||'').split(/\s+/); const lines=[]; let line='';
  for(const w of words){
    const test=line?line+' '+w:w;
    if(ctx.measureText(test).width>maxW && line){ lines.push(line); line=w; if(lines.length>=maxLines) break; }
    else line=test;
  }
  if(line && lines.length<maxLines) lines.push(line);
  if(lines.length===maxLines && words.length>0){
    let last=lines[maxLines-1];
    while(last.length>3 && ctx.measureText(last+'…').width>maxW) last=last.slice(0,-1);
    lines[maxLines-1]=last.trim()+'…';
  }
  return lines;
}
function mediaRR(ctx,x,y,w,h,r){
  ctx.beginPath();
  ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r); ctx.arcTo(x+w,y+h,x,y+h,r);
  ctx.arcTo(x,y+h,x,y,r); ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
}
function mediaCover(ctx,img,W,H,zoom){
  zoom=zoom||1;
  const sky=ctx.createLinearGradient(0,0,0,H);
  sky.addColorStop(0,'#577eb0'); sky.addColorStop(1,'#92a6c0');
  ctx.fillStyle=sky; ctx.fillRect(0,0,W,H);
  if(!img) return;
  const s=Math.max(W/img.naturalWidth,H/img.naturalHeight)*zoom;
  const dw=img.naturalWidth*s, dh=img.naturalHeight*s;
  ctx.drawImage(img,(W-dw)/2,(H-dh)/2,dw,dh);
}
function mediaPosterHeadline(){
  return impStr($('#mediaTopic')?.value)||'Work in Europe. Live in Europe.';
}
function mediaCleanSub(text,topic){
  let s=String(text||'');
  if(topic) s=s.split(topic).join(' ');
  s=s.replace(/\([^)]*dominant colours[^)]*\)/gi,'').replace(/\d+\s*[×x]\s*\d+px visual/gi,'visual').replace(/\s+/g,' ').trim().replace(/^[\s—:\-–]+/,'').replace(/^visual\s*\.\s*/i,'');
  return s;
}
function mediaDrawPoster(ctx,W,H,style){
  const topic=mediaPosterHeadline();
  const summary=mediaState.summary||($('#mediaSummary')||{}).value||'';
  const sub=mediaCleanSub(summary,topic).slice(0,240);
  const foot='WhatsApp +48 729 450 193  •  eurocareerhub@proton.me';
  ctx.textAlign='left'; ctx.textBaseline='alphabetic';
  if(style==='minimal'){
    ctx.fillStyle='#f2f2f2'; ctx.fillRect(0,0,W,H);
    ctx.fillStyle='#b5dc66'; ctx.fillRect(W/2-70,H*0.30,140,10);
    ctx.fillStyle='#111111'; ctx.textAlign='center';
    ctx.font='600 84px Georgia, serif';
    const lines=mediaWrap(ctx,topic,W*0.82,4);
    lines.forEach((l,i)=>ctx.fillText(l,W/2,H*0.38+i*98));
    ctx.font='400 36px Arial, sans-serif'; ctx.fillStyle='#555555';
    mediaWrap(ctx,sub,W*0.78,4).forEach((l,i)=>ctx.fillText(l,W/2,H*0.38+lines.length*98+70+i*48));
    ctx.font='700 32px Arial, sans-serif'; ctx.fillStyle='#111111';
    ctx.fillText('EUROCAREER',W/2,H*0.90);
    ctx.font='400 28px Arial, sans-serif'; ctx.fillStyle='#777777';
    ctx.fillText(foot,W/2,H*0.90+44);
    return;
  }
  if(style==='bold'){
    const g=ctx.createLinearGradient(0,0,W,H);
    g.addColorStop(0,'#3f6ea5'); g.addColorStop(0.55,'#577eb0'); g.addColorStop(1,'#2f4505');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    if(mediaState.image){ ctx.globalAlpha=0.35; mediaCover(ctx,mediaState.image,W,H,1); ctx.globalAlpha=1; }
    ctx.fillStyle='#ffffff';
    ctx.font='600 92px Georgia, serif';
    const lines=mediaWrap(ctx,topic,W*0.84,4);
    lines.forEach((l,i)=>ctx.fillText(l,W*0.08,H*0.30+i*106));
    ctx.font='400 38px Arial, sans-serif'; ctx.fillStyle='#eaf2fb';
    mediaWrap(ctx,sub,W*0.84,3).forEach((l,i)=>ctx.fillText(l,W*0.08,H*0.30+lines.length*106+64+i*52));
    ctx.font='700 36px Arial, sans-serif';
    const cta='Connect Now  ↗';
    const tw=ctx.measureText(cta).width+72;
    ctx.fillStyle='#b5dc66'; mediaRR(ctx,W*0.08,H*0.78,tw,84,42); ctx.fill();
    ctx.fillStyle='#111111'; ctx.fillText(cta,W*0.08+36,H*0.78+56);
    ctx.font='400 30px Arial, sans-serif'; ctx.fillStyle='#ffffff';
    ctx.fillText(foot,W*0.08,H*0.93);
    return;
  }
  /* photo / Zentro style */
  mediaCover(ctx,mediaState.image,W,H,1);
  ctx.fillStyle='#ffffff'; mediaRR(ctx,54,54,W-108,92,46); ctx.fill();
  ctx.fillStyle='#111111'; ctx.beginPath(); ctx.arc(118,100,30,0,7); ctx.fill();
  ctx.fillStyle='#ffffff'; ctx.fillRect(102,86,32,6); ctx.fillRect(102,98,32,6); ctx.fillRect(102,110,32,6);
  if(mediaState.logo && mediaState.logo.complete && mediaState.logo.naturalWidth){
    try{ ctx.drawImage(mediaState.logo,W/2-215,66,64,64); }catch(e){}
  }
  ctx.fillStyle='#111111'; ctx.font='700 34px Arial, sans-serif';
  ctx.fillText('EUROCAREER',W/2-135,112);
  const cardY=Math.round(H*0.55), cardBottom=H-40;
  ctx.fillStyle='rgba(255,255,255,0.97)'; mediaRR(ctx,54,cardY,W-108,cardBottom-cardY,44); ctx.fill();
  ctx.fillStyle='#111111';
  let hf=72, lh=84;
  ctx.font='600 '+hf+'px Georgia, serif';
  let lines=mediaWrap(ctx,topic,W*0.82,3);
  if(lines.length===3){ hf=62; lh=74; ctx.font='600 '+hf+'px Georgia, serif'; lines=mediaWrap(ctx,topic,W*0.82,3); }
  const headY=cardY+96;
  lines.forEach((l,i)=>ctx.fillText(l,96,headY+i*lh));
  const subMax=lines.length===3?1:2;
  ctx.font='400 32px Arial, sans-serif'; ctx.fillStyle='#555555';
  const subLines=mediaWrap(ctx,sub,W*0.82,subMax);
  const subY=headY+lines.length*lh+56;
  subLines.forEach((l,i)=>ctx.fillText(l,96,subY+i*42));
  const cta='Get Free Counselling';
  ctx.font='700 34px Arial, sans-serif';
  const tw=ctx.measureText(cta).width+64;
  const footerY=cardBottom-24, ctaY=footerY-44-72;
  ctx.fillStyle='#b5dc66'; mediaRR(ctx,96,ctaY,tw,72,36); ctx.fill();
  ctx.fillStyle='#111111'; ctx.fillText(cta,96+32,ctaY+48);
  ctx.font='400 28px Arial, sans-serif'; ctx.fillStyle='#333333';
  ctx.fillText(foot,96,footerY);
}

function mediaGeneratePoster(){
  const style=($('#mediaStyle')||{}).value||'photo';
  if((!mediaState.summary) && !impStr($('#mediaTopic')?.value)){ toast('First click ✨ Recognise & Summarise'); return; }
  const c=document.createElement('canvas'); c.width=1080; c.height=1354;
  const ctx=c.getContext('2d');
  const draw=()=>{ try{ mediaDrawPoster(ctx,1080,1354,style); }catch(e){} finish(); };
  const finish=()=>{
    const url=c.toDataURL('image/png');
    const img=$('#mediaPosterImg');
    if(img){ img.src=url; img.style.display='block'; }
    const a=$('#mediaPosterDownload');
    if(a){ a.href=url; a.download='eurocareer-post-'+style+'.png'; a.style.display='inline-flex'; }
    toast('🎨 Poster generated — Download PNG below');
  };
  if(mediaState.logo && !mediaState.logo.complete){ mediaState.logo.onload=draw; mediaState.logo.onerror=draw; setTimeout(draw,1200); }
  else draw();
}
function mediaDrawVideoFrame(ctx,W,H,t,style,topic,summaryLines){
  const fade=t<400?t/400:1;
  if(t<2600){
    const zoom=1+0.08*(t/2600);
    mediaCover(ctx,mediaState.image,W,H,zoom);
    const g=ctx.createLinearGradient(0,H*0.45,0,H);
    g.addColorStop(0,'rgba(0,0,0,0)'); g.addColorStop(1,'rgba(10,20,40,0.82)');
    ctx.fillStyle=g; ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=fade; ctx.fillStyle='#ffffff'; ctx.textAlign='left';
    ctx.font='600 78px Georgia, serif';
    const lines=mediaWrap(ctx,topic,W*0.86,3);
    const y0=H*0.74+(1-fade)*36;
    lines.forEach((l,i)=>ctx.fillText(l,W*0.07,y0+i*92));
    ctx.globalAlpha=1;
  }
  else if(t<5000){
    const lt=t-2600;
    if(style==='bold'){ const g=ctx.createLinearGradient(0,0,W,H); g.addColorStop(0,'#3f6ea5'); g.addColorStop(1,'#92a6c0'); ctx.fillStyle=g; }
    else ctx.fillStyle='#f2f2f2';
    ctx.fillRect(0,0,W,H);
    ctx.textAlign='left';
    ctx.font='600 64px Georgia, serif';
    ctx.fillStyle=style==='bold'?'#ffffff':'#111111';
    ctx.fillText(topic,W*0.08,H*0.24);
    ctx.font='400 40px Arial, sans-serif';
    ctx.fillStyle=style==='bold'?'#eaf2fb':'#444444';
    summaryLines.forEach((l,i)=>{
      const a=Math.max(0,Math.min(1,(lt-i*330)/300));
      ctx.globalAlpha=a;
      ctx.fillText(l,W*0.08,H*0.36+i*58);
    });
    ctx.globalAlpha=1;
  }
  else{
    const lt=t-5000; const a=Math.min(1,lt/450);
    ctx.fillStyle='#111111'; ctx.fillRect(0,0,W,H);
    ctx.globalAlpha=a; ctx.textAlign='center';
    if(mediaState.logo && mediaState.logo.complete && mediaState.logo.naturalWidth){
      try{ const lw=170; ctx.drawImage(mediaState.logo,(W-lw)/2,H*0.20,lw,lw); }catch(e){}
    }
    ctx.fillStyle='#ffffff'; ctx.font='600 66px Georgia, serif';
    ctx.fillText(topic,W/2,H*0.58);
    const cta='Connect on WhatsApp'; ctx.font='700 42px Arial, sans-serif';
    const tw=ctx.measureText(cta).width+80;
    ctx.fillStyle='#b5dc66'; mediaRR(ctx,(W-tw)/2,H*0.68,tw,96,48); ctx.fill();
    ctx.fillStyle='#111111'; ctx.fillText(cta,W/2,H*0.68+64);
    ctx.fillStyle='#dddddd'; ctx.font='400 40px Arial, sans-serif';
    ctx.fillText('+48 729 450 193',W/2,H*0.68+170);
    ctx.globalAlpha=1; ctx.textAlign='left';
  }
}
async function mediaGenerateVideo(){
  const statusEl=$('#mediaVideoStatus');
  const setStatus=s=>{ if(statusEl) statusEl.textContent=s; };
  if(!window.MediaRecorder){ toast('Video recording is not supported in this browser — use Chrome'); return; }
  const mime=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm'].find(m=>MediaRecorder.isTypeSupported(m));
  if(!mime){ toast('WebM recording not supported here — try Chrome'); return; }
  const style=($('#mediaStyle')||{}).value||'photo';
  const topic=mediaPosterHeadline();
  const W=1080,H=1080;
  const c=document.createElement('canvas'); c.width=W; c.height=H;
  const ctx=c.getContext('2d');
  ctx.font='400 40px Arial, sans-serif';
  const summaryLines=mediaWrap(ctx,mediaCleanSub(mediaState.summary,topic)||'Your Europe opportunity starts with one free counselling call.',W*0.84,6);
  const stream=c.captureStream(30);
  const rec=new MediaRecorder(stream,{mimeType:mime,videoBitsPerSecond:5000000});
  const chunks=[];
  rec.ondataavailable=e=>{ if(e.data && e.data.size) chunks.push(e.data); };
  rec.onstop=()=>{
    const blob=new Blob(chunks,{type:'video/webm'});
    const url=URL.createObjectURL(blob);
    const v=$('#mediaVideoPreview');
    if(v){ v.src=url; v.style.display='block'; }
    const a=$('#mediaVideoDownload');
    if(a){ a.href=url; a.download='eurocareer-marketing-video.webm'; a.style.display='inline-flex'; }
    setStatus('✅ Video ready ('+Math.round(blob.size/1024)+' KB) — preview / download above.');
    toast('🎬 Marketing video generated — preview & download below');
  };
  mediaDrawVideoFrame(ctx,W,H,0,style,topic,summaryLines);
  rec.start(200);
  setStatus('⏳ Recording 7-second motion video…');
  const start=performance.now();
  const frame=now=>{
    const t=now-start;
    try{ mediaDrawVideoFrame(ctx,W,H,Math.min(t,6999),style,topic,summaryLines); }catch(e){}
    if(t<7000) requestAnimationFrame(frame);
    else rec.stop();
  };
  requestAnimationFrame(frame);
}
function mediaCaptionText(){
  const topic=mediaPosterHeadline();
  const summary=(mediaState.summary||($('#mediaSummary')||{}).value||'').replace(topic+':','').trim();
  const pf=($('#mediaPlatform')||{}).value||'Instagram';
  const kw=(mediaState.keywords||[]).filter(w=>w.length>3).slice(0,6).map(w=>'#'+w.charAt(0).toUpperCase()+w.slice(1));
  const tags=[...new Set([...kw,'#WorkInEurope','#LiveInEurope','#Eurocareer2016','#Eurocareer'])].join(' ');
  const wa='💬 WhatsApp: +48 729 450 193';
  const mail='📧 eurocareerhub@proton.me';
  if(pf==='LinkedIn') return `${topic}\n\n${summary}\n\nEurocareer (Mrągowo, Poland) supports study, Ausbildung, work permits and Schengen visits across Europe with transparent fees and verified employers/institutions.\n\n${wa} • ${mail}\n\n${tags}`;
  if(pf==='YouTube') return `🎬 ${topic}\n\n${summary}\n\n⏱ 0:00 Hook • 0:30 The pathway • 3:00 Common mistakes • 5:00 Free counselling offer\n\n🔔 Subscribe for weekly Europe visa guides.\n${wa}\n${mail}\n\nTags: ${tags}`;
  if(pf==='X') return `${topic} — ${summary.slice(0,110)}${summary.length>110?'…':''}\nConnect Now: WhatsApp +48 729 450 193 #Eurocareer #WorkInEurope`;
  if(pf==='Facebook') return `🇪🇺 ${topic}\n\n${summary}\n\n👉 DM "EUROPE" for FREE counselling\n${wa}\n${mail}\n📍 Generała Władysława Andersa 2, 11-700 Mrągowo, Poland\n\n${tags}`;
  return `✨ ${topic}\n\n${summary}\n\n👉 DM "EUROPE" for FREE counselling\n${wa}\n${mail}\n📍 Mrągowo, Poland\n\n${tags}`;
}
function mediaGenerateCaption(){
  const cap=mediaCaptionText();
  const box=$('#mediaCaption'); if(box) box.value=cap;
  toast('📣 Caption generated for '+($('#mediaPlatform')||{}).value+' — copy or add to queue');
}
function mediaQueueCaption(){
  const cap=impStr($('#mediaCaption')?.value)||mediaCaptionText();
  const pf=($('#mediaPlatform')||{}).value||'Instagram';
  S.posts=S.posts||[];
  S.posts.unshift({id:uid(),platform:pf,title:mediaPosterHeadline()+' — Media Studio',text:cap,status:'Approved • '+new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})});
  save(); try{ renderCalendar(); renderKPIs(); }catch(e){}
  toast('✅ Added to Marketing Post Queue');
}
function mediaLoadItem(id){
  const it=(S.mediaItems||[]).find(x=>x.id===id);
  if(!it) return;
  const t=$('#mediaTopic'); if(t) t.value=it.title.replace(/^Untitled content$/,'');
  const s=$('#mediaSummary'); if(s) s.value=it.summary;
  mediaState.summary=it.summary; mediaState.keywords=it.keywords||[];
  toast('Loaded: '+it.title);
}
function mediaDeleteItem(id){
  S.mediaItems=(S.mediaItems||[]).filter(x=>x.id!==id);
  save(); renderMediaLibrary();
  toast('Deleted from Media Library');
}
function renderMediaLibrary(){
  const el=$('#mediaLibrary'); if(!el) return;
  const items=S.mediaItems||[];
  const icons={image:'🖼️',video:'🎬',pdf:'📄',text:'📝'};
  el.innerHTML=items.length?items.slice(0,12).map(it=>`
    <div class="fin-row"><div><b>${icons[it.source]||'📄'} ${esc(it.title)}</b><br><small>${esc(it.summary.slice(0,140))}${it.summary.length>140?'…':''}</small><br><small style="color:var(--muted)">${esc(it.date||'')} • ${esc(it.platform||'')}</small></div>
    <div style="white-space:nowrap"><button class="chip" onclick="mediaLoadItem(${it.id})">Load</button> <button class="chip" onclick="mediaDeleteItem(${it.id})">Delete</button></div></div>`).join('')
    :'<div class="empty">No media analysed yet — upload an image, PDF, video link or paste text above, then ✨ Recognise &amp; Summarise.</div>';
}
async function mediaOnImageFile(file){
  if(!file) return;
  const meta=$('#mediaImageMeta');
  const url=URL.createObjectURL(file);
  const img=new Image();
  await new Promise((res,rej)=>{ img.onload=res; img.onerror=rej; img.src=url; });
  mediaState.image=img; mediaState.imageName=file.name;
  const cols=mediaDominantColors(img);
  mediaState.imageMeta={colors:cols};
  const prev=$('#mediaImagePreview');
  if(prev){ prev.src=url; prev.style.display='block'; }
  if(meta) meta.innerHTML=`<b>${esc(file.name)}</b> • ${img.naturalWidth}×${img.naturalHeight}px • Palette: ${cols.map(c=>`<span title="${c}" style="display:inline-block;width:18px;height:18px;border-radius:5px;background:${c};margin:0 2px;vertical-align:middle;border:1px solid #ddd"></span>`).join('')} ${cols.join(' ')}`;
  toast('🖼️ Image recognised: '+img.naturalWidth+'×'+img.naturalHeight);
}
async function mediaOnPdfFile(file){
  if(!file) return;
  const meta=$('#mediaPdfMeta');
  if(meta) meta.textContent='⏳ Extracting text from PDF…';
  try{
    const buf=await file.arrayBuffer();
    const text=await impPdfDecodedStreams(buf);
    const tok=impPdfTokens(text);
    mediaState.pdfText=tok.lines.join('\n');
    mediaState.pdfName=file.name;
    const words=mediaState.pdfText.split(/\s+/).filter(Boolean).length;
    if(meta) meta.innerHTML=`<b>${esc(file.name)}</b> • ${mediaState.pdfText.length.toLocaleString('en-IN')} chars • ${words.toLocaleString('en-IN')} words extracted ${words?'✅':'⚠️ no text found — scanned PDF?'}`;
    toast('📄 PDF text extracted: '+words+' words');
  }catch(e){
    if(meta) meta.textContent='⚠️ Could not read this PDF.';
  }
}
function mediaTogglePanels(){
  const t=($('#mediaSourceType')||{}).value||'image';
  ['image','video','pdf','text'].forEach(k=>{
    const el=$('#mediaPanel'+k.charAt(0).toUpperCase()+k.slice(1));
    if(el) el.style.display=(k===t)?'block':'none';
  });
  if(t==='video'){
    const u=impStr($('#mediaVideoUrl')?.value);
    const d=$('#mediaVideoDetected');
    if(d && u){ const i=mediaPlatformOf(u); d.innerHTML=`Detected: <b>${esc(i.platform)}</b>${i.id?' • ID '+esc(i.id):''}`; }
  }
}

/* ============ IMPORT CENTER — Excel (.xlsx) / CSV / PDF bulk upload ============ */
const IMPORT_DEFS={
  clients:{label:'Clients (CRM)', view:'clients',
    columns:['name','phone','email','country','visaType','stage','fee','paid','source','agent','education','experience','priority'],
    headers:['Name','Phone','Email','Country','Visa Type','Stage','Fee','Paid','Source','Agent','Education','Experience','Priority'],
    preview:['name','phone','country','visaType','fee','paid'],
    hint:'Required: Name. Recommended: Phone (auto-creates WhatsApp chat), Country, Visa Type, Fee, Paid. Stage must match a pipeline stage or it defaults to New Enquiry.',
    fields:{name:['name','client','candidate','fullname','clientname','student','customer','lead'],phone:['phone','mobile','whatsapp','contactnumber','phonenumber','tel'],email:['email','emailaddress'],country:['country','destination'],visaType:['visatype','visa','course','service','program'],stage:['stage','status','pipeline','currentstage'],fee:['fee','totalfee','fees','amount','price','package','total'],paid:['paid','received','paidamount','advance','collected'],source:['source','leadsource','referral'],agent:['agent','counselor','counsellor','assignedto','assigned'],education:['education','qualification','degree','study'],experience:['experience','workexperience','jobexperience'],priority:['priority']}},
  suppliers:{label:'Suppliers / Employers', view:'suppliers',
    columns:['name','type','contact','phone','commission','note','country','score','expiry'],
    headers:['Name','Type','Contact Person','Phone','Commission','Note','Country','Score','Expiry'],
    preview:['name','type','country','phone','commission'],
    hint:'Required: Name. Type examples: University Partner, Employer, VFS, Forex Provider, Medical Center, Exam Center.',
    fields:{name:['name','supplier','employer','partner','company','university','vendor'],type:['type','category','partnertype'],contact:['contact','contactperson','person'],phone:['phone','mobile','whatsapp','contactnumber'],commission:['commission','commissionterms','terms'],note:['note','notes','description','details'],country:['country','location'],score:['score','rating','performance'],expiry:['expiry','expirydate','contractexpiry','validtill']}},
  agents:{label:'Agents (Referral / Recruitment)', view:'suppliers',
    columns:['name','company','contact','phone','email','pct','commission','country','note'],
    headers:['Agent Name','Company','Contact Person','Phone','Email','Commission %','Commission Terms','Country','Note'],
    preview:['name','company','phone','commission','country'],
    hint:'Required: Agent Name. Agents appear under Employers & Suppliers with type “Agent / Referral Partner” and are used for commission tracking.',
    fields:{name:['name','agent','agentname','partner','referral'],company:['company','agency','firm','organisation','organization'],contact:['contact','contactperson','person'],phone:['phone','mobile','whatsapp','contactnumber'],email:['email','emailaddress'],pct:['pct','percentage','commissionpct','percent','commissionpercent'],commission:['commission','commissionterms','terms'],country:['country','location','city'],note:['note','notes','description','details'],score:['score','rating'],expiry:['expiry','expirydate']}},
  vacancies:{label:'Vacancies / Job Demands', view:'suppliers',
    columns:['employer','country','role','openings','salary','status'],
    headers:['Employer','Country','Role','Openings','Salary','Status'],
    preview:['employer','country','role','openings','salary'],
    hint:'Required: Role (and Employer recommended). Status defaults to Open.',
    fields:{employer:['employer','company','client','name'],country:['country','location'],role:['role','job','jobtitle','position','title'],openings:['openings','positions','vacancies','quantity','qty','count'],salary:['salary','pay','stipend'],status:['status','state']}},
  transactions:{label:'Finance Transactions', view:'finance',
    columns:['type','title','amount','category','date'],
    headers:['Type','Title','Amount','Category','Date'],
    preview:['type','title','amount','category','date'],
    hint:'Type = Income or Expense. Amount numbers only (₹ and commas OK). Date optional (YYYY-MM-DD).',
    fields:{type:['type','kind','transactiontype'],title:['title','description','particulars','name','transaction'],amount:['amount','value','sum','total'],category:['category','head','account'],date:['date','datetime','dated']}},
  tasks:{label:'Tasks', view:'tasks',
    columns:['title','assignee','priority','due','status','note'],
    headers:['Title','Assignee','Priority','Due','Status','Note'],
    preview:['title','assignee','priority','due','status'],
    hint:'Required: Title. Priority = High/Medium/Low. Status = todo/doing/review/done (defaults to todo).',
    fields:{title:['title','task','tasktitle'],assignee:['assignee','assignedto','assigned','owner','employee'],priority:['priority'],due:['due','duedate','deadline'],status:['status','state','stage'],note:['note','notes','description','details','desc']}},
};
function impNorm(s){ return String(s||'').toLowerCase().replace(/[^a-z0-9]/g,''); }
function impStr(v){ return String(v??'').trim(); }
function impNum(v){ if(v==null||v==='') return 0; const n=parseFloat(String(v).replace(/[^0-9.\-]/g,'')); return isNaN(n)?0:n; }
function impFieldForHeader(h,def){
  const n=impNorm(h); if(!n) return null;
  if(def.fields[n]) return n;
  for(const f of Object.keys(def.fields)){ if(def.fields[f].includes(n)) return f; }
  return null;
}
function impParseCSV(text){
  text=String(text||'').replace(/^\uFEFF/,'');
  const first=text.split(/\r?\n/).find(l=>l.trim())||'';
  const counts={',':0,';':0,'\t':0,'|':0};
  for(const d of Object.keys(counts)) counts[d]=first.split(d).length-1;
  let delim=',', best=-1;
  for(const d of Object.keys(counts)) if(counts[d]>best){ best=counts[d]; delim=d; }
  const rows=[]; let row=[], val='', q=false;
  for(let i=0;i<text.length;i++){
    const c=text[i];
    if(q){ if(c==='"'){ if(text[i+1]==='"'){ val+='"'; i++; } else q=false; } else val+=c; }
    else if(c==='"') q=true;
    else if(c===delim){ row.push(val); val=''; }
    else if(c==='\r') continue;
    else if(c==='\n'){ row.push(val); rows.push(row); row=[]; val=''; }
    else val+=c;
  }
  if(val!==''||row.length){ row.push(val); rows.push(row); }
  return rows;
}
function impGridToRecords(def, grid){
  const rows=(grid||[]).filter(r=>r && r.some(c=>String(c??'').trim()!==''));
  if(!rows.length) return {records:[], mapping:{}, headers:[]};
  let headers=rows[0].map(x=>String(x??'').trim());
  let mapping={}, mapped=0;
  headers.forEach((h,i)=>{ const f=impFieldForHeader(h,def); if(f && !Object.values(mapping).includes(f)){ mapping[i]=f; mapped++; } });
  let dataRows;
  if(mapped>=2){ dataRows=rows.slice(1); }
  else { headers=def.columns.slice(); mapping={}; def.columns.forEach((f,i)=>mapping[i]=f); dataRows=rows; }
  const records=dataRows.map(row=>{
    const rec={};
    Object.entries(mapping).forEach(([i,f])=>{ const v=row[Number(i)]; if(v!==undefined && !(f in rec)) rec[f]=(typeof v==='string'?v.trim():v); });
    return rec;
  });
  return {records, mapping, headers};
}
async function impDecompress(bytes, rawFirst){
  const modes=rawFirst?['deflate-raw','deflate']:['deflate','deflate-raw'];
  for(const m of modes){
    try{
      const stream=new Blob([bytes]).stream().pipeThrough(new DecompressionStream(m));
      const buf=await new Response(stream).arrayBuffer();
      return new Uint8Array(buf);
    }catch(e){}
  }
  return null;
}
async function impUnzip(buf){
  const bytes=new Uint8Array(buf), dv=new DataView(buf);
  let eocd=-1;
  for(let i=bytes.length-22;i>=0 && i>bytes.length-66000;i--){ if(dv.getUint32(i,true)===0x06054b50){ eocd=i; break; } }
  if(eocd<0) throw new Error('Not a valid Excel file (ZIP structure not found)');
  const count=dv.getUint16(eocd+10,true), cdOff=dv.getUint32(eocd+16,true);
  const out={}; let p=cdOff;
  for(let n=0;n<count;n++){
    if(dv.getUint32(p,true)!==0x02014b50) break;
    const method=dv.getUint16(p+10,true), compSize=dv.getUint32(p+20,true);
    const nameLen=dv.getUint16(p+28,true), extraLen=dv.getUint16(p+30,true), comLen=dv.getUint16(p+32,true);
    const localOff=dv.getUint32(p+42,true);
    const name=new TextDecoder().decode(bytes.slice(p+46,p+46+nameLen));
    const lName=dv.getUint16(localOff+26,true), lExtra=dv.getUint16(localOff+28,true);
    const dataStart=localOff+30+lName+lExtra;
    const comp=bytes.slice(dataStart,dataStart+compSize);
    let data=comp;
    if(method===8){ data=await impDecompress(comp,true); if(!data) throw new Error('Could not unzip Excel sheet data'); }
    out[name]=data;
    p+=46+nameLen+extraLen+comLen;
  }
  return out;
}
async function impParseXLSX(buf){
  const map=await impUnzip(buf);
  const shared=[];
  if(map['xl/sharedStrings.xml']){
    const doc=new DOMParser().parseFromString(new TextDecoder('utf-8').decode(map['xl/sharedStrings.xml']),'text/xml');
    const sis=doc.getElementsByTagName('si');
    for(let i=0;i<sis.length;i++) shared.push(sis[i].textContent||'');
  }
  const sheetName=Object.keys(map).filter(k=>/xl\/worksheets\/sheet\d+\.xml$/.test(k)).sort()[0];
  if(!sheetName) throw new Error('No worksheet found in Excel file (only .xlsx supported — save .xls as .xlsx first)');
  const doc=new DOMParser().parseFromString(new TextDecoder('utf-8').decode(map[sheetName]),'text/xml');
  const rowEls=doc.getElementsByTagName('row'); const grid=[];
  const colIdx=r=>{ let n=0; for(const ch of r) n=n*26+(ch.charCodeAt(0)-64); return n-1; };
  for(let i=0;i<rowEls.length;i++){
    const row=[]; const cells=rowEls[i].getElementsByTagName('c');
    for(let j=0;j<cells.length;j++){
      const c=cells[j]; const ref=c.getAttribute('r')||''; const m=ref.match(/^([A-Z]+)/);
      const idx=m?colIdx(m[1]):row.length;
      while(row.length<idx) row.push('');
      const t=c.getAttribute('t'); let v='';
      if(t==='inlineStr'){ v=c.textContent||''; }
      else{
        const vEls=c.getElementsByTagName('v');
        const raw=vEls.length?(vEls[0].textContent||''):'';
        v=(t==='s')?(shared[Number(raw)]??''):raw;
      }
      row[idx]=v;
    }
    grid.push(row);
  }
  return grid;
}
async function impPdfDecodedStreams(buf){
  const bytes=new Uint8Array(buf);
  const latin=new TextDecoder('iso-8859-1').decode(bytes);
  const texts=[]; let pos=0;
  while(true){
    const si=latin.indexOf('stream',pos); if(si<0) break;
    let start=si+6;
    if(bytes[start]===13) start++;
    if(bytes[start]===10) start++;
    const ei=latin.indexOf('endstream',start); if(ei<0) break;
    let end=ei; while(end>start && (bytes[end-1]===10||bytes[end-1]===13)) end--;
    const slice=bytes.slice(start,end);
    let txt='';
    const dec=await impDecompress(slice,false);
    if(dec) txt=new TextDecoder('iso-8859-1').decode(dec);
    else{ const raw=new TextDecoder('iso-8859-1').decode(slice); if(/BT|Tj|TJ/.test(raw)) txt=raw; }
    if(txt) texts.push(txt);
    pos=ei+9;
  }
  return texts.join('\n');
}
function impPdfTokens(text){
  const lines=[], strings=[]; let cur='';
  const flush=()=>{ if(cur.trim()) lines.push(cur.trim().replace(/\s+/g,' ')); cur=''; };
  let i=0;
  while(i<text.length){
    const ch=text[i];
    if(ch==='('){
      let depth=1, val='', j=i+1;
      while(j<text.length && depth>0){
        const c=text[j];
        if(c==='\\'){
          const n=text[j+1]||'';
          if(n>='0'&&n<='7'){ let oct=n, k=j+2; while(k<text.length && oct.length<3 && text[k]>='0'&&text[k]<='7'){ oct+=text[k]; k++; } val+=String.fromCharCode(parseInt(oct,8)); j=k; continue; }
          if(n==='\n'){ j+=2; continue; }
          val+=(n==='n'?'\n':n==='r'?'\r':n==='t'?'\t':n);
          j+=2; continue;
        }
        if(c==='('){ depth++; val+=c; }
        else if(c===')'){ depth--; if(depth>0) val+=c; }
        else val+=c;
        j++;
      }
      const clean=val.replace(/\s+/g,' ').trim();
      if(clean){ strings.push(clean); cur+=clean+' '; }
      i=j; continue;
    }
    if(ch==='<'){
      const end=text.indexOf('>',i);
      if(end<0){ i++; continue; }
      const hex=text.slice(i+1,end).replace(/\s/g,'');
      if(hex.length>=2 && hex.length%2===0 && /^[0-9A-Fa-f]+$/.test(hex)){
        try{
          const bs=new Uint8Array(hex.match(/.{1,2}/g).map(h=>parseInt(h,16)));
          let s='';
          if(bs.length>1 && bs[0]===0xFE && bs[1]===0xFF) s=new TextDecoder('utf-16be').decode(bs.slice(2));
          else s=new TextDecoder('iso-8859-1').decode(bs);
          s=s.replace(/\s+/g,' ').trim();
          if(s && /[ -~]/.test(s)){ strings.push(s); cur+=s+' '; }
        }catch(e){}
      }
      i=end+1; continue;
    }
    if(/[A-Za-z\*]/.test(ch)){
      let j=i;
      while(j<text.length && /[A-Za-z\*]/.test(text[j])) j++;
      const w=text.slice(i,j);
      if(w==='Td'||w==='TD'||w==='Tm'||w==='T*'||w==='ET') flush();
      i=j; continue;
    }
    i++;
  }
  flush();
  return {lines, strings};
}
async function impPdfRecords(def, buf){
  const text=await impPdfDecodedStreams(buf);
  if(!text) throw new Error('No readable text found in PDF (scanned/image PDFs need OCR — use Excel/CSV instead)');
  const tok=impPdfTokens(text);
  const flat=tok.strings.filter(s=>s && s.trim());
  for(let start=0; start<Math.min(40,flat.length); start++){
    const seq=[], used=new Set();
    for(let k=start;k<flat.length;k++){
      const f=impFieldForHeader(flat[k],def);
      if(f && !used.has(f) && seq.length<def.columns.length){ seq.push(f); used.add(f); }
      else break;
    }
    if(seq.length>=3){
      const rest=flat.slice(start+seq.length); const recs=[];
      for(let i=0;i+seq.length<=rest.length;i+=seq.length){
        const rec={};
        seq.forEach((f,idx)=>rec[f]=rest[i+idx]);
        recs.push(rec);
      }
      if(recs.length) return {records:recs, mapping:Object.fromEntries(seq.map((f,i)=>[start+i,f])), headers:seq, pdfMethod:'table'};
    }
  }
  const grid=tok.lines.map(l=>l.split(/[,;|\t]+|\s{2,}/).map(x=>x.trim()));
  const out=impGridToRecords(def,grid);
  if(out.records.length) return Object.assign(out,{pdfMethod:'text lines'});
  throw new Error('Could not find a table in this PDF. Tip: export from Excel as CSV/XLSX for perfect results, or use a text-based PDF table with a header row and no empty cells.');
}
const IMPORT_BUILDERS={
  clients(r){
    const name=impStr(r.name); if(!name) return null;
    const stage=STAGES16.find(s=>s.toLowerCase()===impStr(r.stage).toLowerCase())||'New Enquiry';
    const paid=impNum(r.paid);
    return {id:uid(),name,phone:normPhone(r.phone)||impStr(r.phone),email:impStr(r.email),country:impStr(r.country)||'Germany',visaType:impStr(r.visaType)||'Work Permit',stage,fee:impNum(r.fee),paid,docs:'Imported — checklist to send',joined:new Date().toLocaleDateString('en-IN',{month:'short',year:'numeric'}),source:impStr(r.source)||'Import',agent:impStr(r.agent),priority:Array.isArray(['High','Normal','Low'])&&['High','Normal','Low'].includes(impStr(r.priority))?impStr(r.priority):'Normal',education:impStr(r.education),experience:impStr(r.experience),installments:paid>0?[{amount:paid,label:'Imported opening payment',remarks:'',receipt:''}]:[],timeline:[{text:'Imported via Import Center',time:'Today'}]};
  },
  suppliers(r){
    const name=impStr(r.name); if(!name) return null;
    return {id:uid(),name,type:impStr(r.type)||'Partner',contact:impStr(r.contact),phone:normPhone(r.phone)||impStr(r.phone),commission:impStr(r.commission),note:impStr(r.note),country:impStr(r.country),score:impNum(r.score),expiry:impStr(r.expiry)};
  },
  agents(r){
    const name=impStr(r.name); if(!name) return null;
    const commission=impStr(r.commission)||(r.pct?impStr(r.pct)+'% commission':'Referral commission');
    const notes=[impStr(r.note), r.company?'Company: '+impStr(r.company):'', r.email?'Email: '+impStr(r.email):''].filter(Boolean).join(' • ');
    return {id:uid(),name,type:'Agent / Referral Partner',contact:impStr(r.contact),phone:normPhone(r.phone)||impStr(r.phone),commission,note:notes,country:impStr(r.country),score:impNum(r.score),expiry:impStr(r.expiry)};
  },
  vacancies(r){
    const role=impStr(r.role); const employer=impStr(r.employer);
    if(!role && !employer) return null;
    return {id:uid(),employer:employer||'—',country:impStr(r.country)||'Poland',role:role||'—',openings:impNum(r.openings)||1,salary:impStr(r.salary)||'As per contract',status:impStr(r.status)||'Open'};
  },
  transactions(r){
    const amt=impNum(r.amount); const title=impStr(r.title)||impStr(r.category);
    if(!title && !amt) return null;
    let date=new Date().toISOString();
    if(r.date){ const d=new Date(r.date); if(!isNaN(d)) date=d.toISOString(); }
    return {id:uid(),type:/expense|out/i.test(impStr(r.type))?'Expense':'Income',title,amount:amt,category:impStr(r.category)||'Imported',date};
  },
  tasks(r){
    const title=impStr(r.title);
    if(!title) return null;
    const pr=['High','Medium','Low'].includes(impStr(r.priority))?impStr(r.priority):'Medium';
    const stMap={todo:'todo',doing:'doing',inprogress:'doing',review:'review',done:'done',completed:'done'};
    const status=stMap[impNorm(r.status)]||'todo';
    return {id:uid(),title,assignee:impStr(r.assignee)||'Unassigned',priority:pr,due:impStr(r.due)||'Today',status,note:impStr(r.note)||'Imported task'};
  },
};
let pendingImport=null;
function impBuildItems(entity, records){
  const built=[]; let skipped=0;
  for(const r of (records||[])){ const it=IMPORT_BUILDERS[entity](r); if(it) built.push(it); else skipped++; }
  return {built, skipped};
}
function impApplyImport(){
  if(!pendingImport || !pendingImport.built.length) return;
  const entity=pendingImport.entity, built=pendingImport.built, skipped=pendingImport.skipped, fileName=pendingImport.fileName;
  if(entity==='clients'){
    S.clients.unshift(...built);
    S.waChats=S.waChats||[];
    built.slice().reverse().forEach(c=>{
      if(c.phone && !S.waChats.some(w=>w.clientId===c.id)) S.waChats.unshift({id:uid(),clientId:c.id,name:c.name,phone:c.phone,preview:'Imported candidate',unread:0,messages:[]});
    });
    if(S.waChats.length) S.activeWaId=S.waChats[0].id;
    const sel=$('#emailClient');
    if(sel) sel.innerHTML=S.clients.map(x=>`<option value="${x.id}">${esc(x.name)} — ${esc(x.country)}</option>`).join('');
  }
  else if(entity==='suppliers'||entity==='agents') S.suppliers.unshift(...built);
  else if(entity==='vacancies') S.vacancies.unshift(...built);
  else if(entity==='transactions') S.transactions.unshift(...built);
  else if(entity==='tasks') S.tasks.unshift(...built);
  audit('Bulk import', IMPORT_DEFS[entity].label+': '+built.length+' row(s) from '+fileName);
  save();
  try{ renderClients(); renderSuppliers(); renderVacancies(); renderTasks(); renderFinance(); renderAllDash(); renderWA(); renderKPIs(); }catch(e){}
  $('#importPreview').innerHTML=`<div class="empty" style="border:2px solid #b5dc66">✅ Imported <b>${built.length}</b> ${esc(IMPORT_DEFS[entity].label)} row(s) from “${esc(fileName)}”.${skipped?` Skipped ${skipped} invalid row(s).`:''} <button class="btn btn-green btn-small" onclick="switchView('${IMPORT_DEFS[entity].view}')">View ${esc(IMPORT_DEFS[entity].label)} →</button></div>`;
  toast('⬆ Import complete: '+built.length+' row(s) added');
  pendingImport=null;
}
async function impHandleFile(entity, file){
  const name=file.name||'file'; const lower=name.toLowerCase();
  const buf=await file.arrayBuffer();
  const def=IMPORT_DEFS[entity];
  let records=[], mapping={}, headers=[], pdfMethod='';
  if(lower.endsWith('.xlsx')||lower.endsWith('.xlsm')){
    const grid=await impParseXLSX(buf);
    const out=impGridToRecords(def,grid);
    records=out.records; mapping=out.mapping; headers=out.headers;
  }
  else if(lower.endsWith('.pdf')){
    const out=await impPdfRecords(def,buf);
    records=out.records; mapping=out.mapping; headers=out.headers; pdfMethod=out.pdfMethod||'';
  }
  else{
    const text=new TextDecoder('utf-8').decode(buf);
    const grid=impParseCSV(text);
    const out=impGridToRecords(def,grid);
    records=out.records; mapping=out.mapping; headers=out.headers;
  }
  const res=impBuildItems(entity,records);
  pendingImport={entity, built:res.built, skipped:res.skipped, fileName:name};
  const cols=def.preview;
  const head=cols.map(f=>`<th>${esc(f)}</th>`).join('');
  const bodyRows=res.built.slice(0,8).map(it=>`<tr>${cols.map(f=>`<td>${esc(String(it[f]??'—'))}</td>`).join('')}</tr>`).join('');
  const mapInfo=Object.entries(mapping||{}).map(([i,f])=>`“${esc(headers[Number(i)]||f)}” → ${esc(f)}`).slice(0,14).join(' • ');
  $('#importPreview').innerHTML=
   `<div class="card" style="box-shadow:none;border:2px dashed #b5dc66">
     <div class="card-head"><h3>👁 Preview — ${esc(def.label)}</h3><span class="tag">${res.built.length} valid • ${res.skipped} skipped${pdfMethod?' • PDF: '+esc(pdfMethod):''}</span></div>
     <p class="hint">File: <b>${esc(name)}</b> • Columns: ${mapInfo||'template order'}</p>
     ${res.built.length?`<div style="overflow:auto"><table class="hint" style="border-collapse:collapse;width:100%"><thead><tr>${head}</tr></thead><tbody>${bodyRows}</tbody></table></div><p class="hint">Showing first ${Math.min(8,res.built.length)} of ${res.built.length} rows. Nothing is saved until you confirm.</p>`:'<p class="hint">No valid rows found. Check the headers (download the template) — the required column must exist with values.</p>'}
     <div class="btn-row"><button class="btn btn-green" id="importConfirmBtn" ${res.built.length?'':'disabled'}>✅ Confirm Import ${res.built.length} Row(s)</button><button class="btn btn-ghost" id="importCancelBtn">Cancel</button></div>
   </div>`;
  const cb=$('#importConfirmBtn'); if(cb) cb.onclick=impApplyImport;
  const xb=$('#importCancelBtn'); if(xb) xb.onclick=()=>{ pendingImport=null; $('#importPreview').innerHTML='<div class="empty">Import cancelled — nothing was saved.</div>'; };
  toast(res.built.length?('👁 '+res.built.length+' valid row(s) ready — review & confirm'):'⚠️ No valid rows found in file');
}
function impDownloadTemplate(entity){
  const def=IMPORT_DEFS[entity];
  const csv=def.headers.join(',')+'\n';
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'}));
  a.download='eurocareer-'+entity+'-template.csv';
  a.click();
  toast('⬇ Template downloaded — fill it in Excel, save, then upload here');
}
function impUpdateHint(){
  const sel=$('#importEntity'), h=$('#importHint');
  if(!sel||!h) return;
  h.innerHTML='💡 '+esc(IMPORT_DEFS[sel.value||'clients'].hint);
}

/* ============ FREE AGENT ENGINE (no credits) ============ */
function companySnapshot(){
  const t=totals();
  const inProc = S.clients.filter(c=>['Documents Requested','Documents Received','Document Verification','Application Preparation','Submitted','Biometrics / Interview'].includes(c.stage)).length;
  const leads = S.clients.filter(c=>['New Enquiry','Lead Qualification'].includes(c.stage)).length;
  const openTasks = S.tasks.filter(x=>x.status!=='done').length;
  const highTasks = S.tasks.filter(x=>x.status!=='done' && x.priority==='High').length;
  const pendingClients = S.clients.filter(c=>Number(c.fee)>Number(c.paid)).length;
  return {...t, inProc, leads, openTasks, highTasks, pendingClients, totalClients:S.clients.length};
}
function ownerCommandAnswer(qRaw){
  const q=(qRaw||'').toLowerCase(); const s=companySnapshot();
  if(/pending payment|outstanding|who.*pay|collect.*fee|fees.*pending/.test(q)){
    const rows=S.clients.filter(c=>Number(c.fee)>Number(c.paid)).sort((a,b)=>(b.fee-b.paid)-(a.fee-a.paid));
    return `💰 CFO Priya — Outstanding payments (${rows.length} clients, ${inr(s.pending)} total):\n${rows.map(c=>`• ${candidateId(c)} ${c.name} (${c.country}) — ${inr(c.fee-c.paid)} pending of ${inr(c.fee)} • Agent: ${c.agent||'—'}`).join('\n')||'🎉 Nothing outstanding!'}\n\nAction: WhatsApp reminders in Finance → Outstanding, or open a client profile (Clients → Profile) to record installments.`;
  }
  if(/immediate attention|urgent.*application|applications.*attention|stuck cases|overdue/.test(q)){
    const hot=['Employer / Job Matching','Document Verification','Documents Requested','Biometrics / Interview','Decision Pending'];
    const rows=S.clients.filter(c=>hot.includes(c.stage));
    return `🚨 COO Rohan — Applications needing immediate attention (${rows.length}):\n${rows.map(c=>`• ${candidateId(c)} ${c.name} — ${c.country} • ${c.stage}\n  ${c.docs||''}`).join('\n')||'None — pipeline is clean 🎉'}\n\nNext steps auto-created on the Task Board.`;
  }
  if(/biggest problem|problems.*company|what.*wrong|company today/.test(q)){
    return `⚠️ CEO Aarav — Biggest problems today:\n1) Collections: ${inr(s.pending)} pending from ${s.pendingClients} clients — cash locked, filings at risk.\n2) Workload: ${s.highTasks} high-priority open tasks — COO must clear document chases today.\n3) Pipeline: ${s.leads} new leads waiting for first call — Sales SLA is 30 minutes.\n4) Approvals: ${S.approvals.filter(a=>a.status==='pending').length} items waiting for YOU in the Owner Approvals Queue.\n\nMy order: collect fees → chase APS/blocked-account & employer docs → call new leads.`;
  }
  if(/follow-up|follow up|7 days|no contact|haven.t.*contact/.test(q)){
    const rows=S.clients.filter(c=>['New Enquiry','Lead Qualification','Consultation'].includes(c.stage));
    return `📞 Sales — Clients needing follow-up now (${rows.length} in early stages):\n${rows.map(c=>`• ${candidateId(c)} ${c.name} (${c.country}) — ${c.stage} • Joined ${c.joined||'—'} • ${c.agent||'Unassigned'}`).join('\n')||'None'}\n\nOwners: Riya Bhatt (Lead Finder) + Harsh Vora (Follow-up Agent).`;
  }
  if(/partner|recruitment|employer.*for|supplier/.test(q)){
    const countries=['romania','poland','croatia','germany','spain','portugal','italy','france','netherlands'];
    const hit=countries.find(x=>q.includes(x));
    const rows=S.suppliers.filter(x=>!hit||`${x.country||''} ${x.name}`.toLowerCase().includes(hit));
    return `🤝 Procurement (Meera) — ${hit?hit[0].toUpperCase()+hit.slice(1)+' partners':'All partners'} (${rows.length}):\n${rows.map(x=>`• ${x.name} — ${x.country||x.type} • Score ${x.score||'—'}% • ${x.commission||''}${x.expiry&&x.expiry<'2027-02-01'?' • ⚠️ agreement expiry '+x.expiry:''}`).join('\n')||'No partner found — Supplier Finder task recommended.'}\n\nSee Employers & Suppliers for vacancies & scores.`;
  }
  if(/employee|productivity|haven.t completed|staff performance/.test(q)){
    const counts={}; S.tasks.forEach(x=>{counts[x.assignee]=counts[x.assignee]||{open:0,done:0}; if(x.status==='done')counts[x.assignee].done++; else counts[x.assignee].open++;});
    const lines=Object.entries(counts).sort((a,b)=>b[1].open-a[1].open).map(([n,v])=>`• ${n}: ${v.open} open, ${v.done} done`);
    return `🧑‍💼 CHRO Vikram — Team workload:\n${lines.join('\n')||'No tasks yet.'}\n\n${s.openTasks} open tasks company-wide (${s.highTasks} high). Full table: AI Control Tower → Staff Productivity.`;
  }
  if(/marketing strategy|next week.*marketing|marketing.*plan/.test(q)) return execAnswer('cmo', q).text;
  if(/profit|expense|financial/.test(q)) return execAnswer('cfo', q).text;
  if(/weekly report/.test(q)) return buildReport('weekly');
  return null;
}
function execAnswer(agentId, qRaw){
  const q=(qRaw||'').toLowerCase();
  const s=companySnapshot();
  const company=`${S.settings.company||'Eurocareer'} today: ${s.totalClients} clients in CRM, ${s.inProc} files in process, ${s.leads} new leads awaiting first call, ${collectedStr(s)}. Open tasks: ${s.openTasks} (${s.highTasks} high priority).`;
  function collectedStr(x){ return `fees collected ₹${x.collected.toLocaleString('en-IN')}, pending ₹${x.pending.toLocaleString('en-IN')} from ${x.pendingClients} clients`; }
  let persona = EXECUTIVES.find(e=>e.id===agentId);
  // keyword routing when "All / CEO" or auto
  if(!persona || agentId==='ceo' || agentId==='auto'){
    if(/fee|money|finance|cash|collect|payment|due|profit|expense|invoice/.test(q)) persona=EXECUTIVES[1];
    else if(/market|lead|social|instagram|linkedin|facebook|content|post|ad |ads|reel|publicity|promotion/.test(q)) persona=EXECUTIVES[4];
    else if(/document|file|filing|process|status|timeline|biometric|checklist/.test(q)) persona=EXECUTIVES[2];
    else if(/legal|refus|compliance|agreement|rule|embassy|risk/.test(q)) persona=EXECUTIVES[5];
    else if(/system|tech|software|whatsapp|email automat|supabase|website|app/.test(q)) persona=EXECUTIVES[3];
    else if(/hire|staff|team|train|people|salary|hr\b/.test(q)) persona=EXECUTIVES[6];
    else if(/product|roadmap|new service|feedback|improve process|inefficien/.test(q)) persona=EXECUTIVES.find(e=>e.id==='cpo')||EXECUTIVES[0];
    else persona=EXECUTIVES[0];
  }
  const pendingList = S.clients.filter(c=>Number(c.fee)>Number(c.paid)).slice(0,3).map(c=>`${c.name} (${c.country}) — balance ${inr(c.fee-c.paid)}`).join('; ');
  const urgentTasks = S.tasks.filter(t=>t.status!=='done').slice(0,3).map(t=>t.title).join(' • ');
  const bodies={
    ceo:`${company}\n\nMy board view: Revenue is tracking healthy, operations need document speed, and marketing must convert this week's leads before weekend. My top-3 orders today:\n1) Counselors close every pending counseling → documentation handover today.\n2) CFO team collects pending fees — ${pendingList||'all clear'}.\n3) CMO publishes the Poland/Germany/Schengen content plan and WhatsApp broadcast.\nUrgent tasks on board: ${urgentTasks||'none'}.\nI have assigned owners for each — check the Task Board.`,
    cfo:`${company}\n\nFinance health: Collected ₹${s.collected.toLocaleString('en-IN')} from clients. Outstanding is ₹${s.pending.toLocaleString('en-IN')} (${pendingList||'no dues'}). Recorded income ₹${s.income.toLocaleString('en-IN')} vs expenses ₹${s.expense.toLocaleString('en-IN')} = net ₹${s.profit.toLocaleString('en-IN')}.\nMy advice: polite WhatsApp fee reminders today (templates in WhatsApp Center), pause non-essential ad spend until pending fees clear, and take 50% before filing for every new file.`,
    coo:`${company}\n\nOperations status: ${s.inProc} files are in Documentation/Filed/Biometrics stage. Bottleneck right now is document collection from clients — that is where visas get delayed.\nToday's ops plan:\n• Morning: case officers chase pending APS/blocked-account, employer permit & medical/PCC docs.\n• Afternoon: filing checklist audit by Parth Rana.\n• Evening: biometrics & appointment confirmations on WhatsApp.\nUrgent: ${urgentTasks||'—'}`,
    cto:`${company}\n\nSystems status: This AI OS is live and free. WhatsApp runs via official wa.me links (₹0), email via mail drafts (₹0), database via localStorage now with Supabase free schema ready in the project folder.\nNext free upgrades: 1) Run supabase-schema.sql for cloud sync, 2) Add a free Gemini/Groq key in Settings for smarter replies, 3) Later connect WhatsApp Business API + social posting APIs with your own developer apps.`,
    cmo:`${company}\n\nMarketing plan this week:\n• Instagram Reels (Mon/Wed/Fri): Poland work permits, Germany APS + blocked account, Schengen visit myths — 30–45 sec, hook in first 2 seconds, CTA "DM EUROPE".\n• LinkedIn (Tue/Thu): trust posts for parents & professionals, success stories.\n• WhatsApp Broadcast (Sat): Free Counseling Sunday announcement to all past enquiries.\n• YouTube Shorts: 60-second visa myth-busters.\nUse the Marketing tab generator — it writes captions, scripts, hashtags & ad copy free. Every post must end with ONE clear CTA: book free counseling.`,
    clo:`${company}\n\nCompliance check: Before any filing, verify — (1) latest embassy checklist for that country, (2) funds held for required duration, (3) genuine student/worker intent documented, (4) signed client agreement with refund terms.\nHighest refusal risks I watch: weak SOP/GTE, sudden large funds deposits, income mismatch, previous refusals not declared. Flag risky files to me via the Visa Countries library before submission. Always re-check live embassy rules — rules change without notice.`,
    chro:`${company}\n\nPeople update: ${allStaff().length} AI team members active across 7 departments. Today's coaching focus: counselors on first-call conversion, case officers on checklist completeness, and telecaller on WhatsApp response time under 15 minutes.\nHiring guidance for human staff when revenue grows: hire in this order — Senior Counselor → Case Officer → Telecaller. Train weekly using refusal case studies from the Legal desk.`,
  };
  bodies.cpo = `🚀 Maya Kapoor (CPO):\n\nProduct & process roadmap:\n1) Shipped: WhatsApp classification, installment ledger, approval queue, Control Tower.\n2) Next: employer vacancy → candidate matching automation; document-expiry alerts; Google review auto-request after approvals.\n3) Feedback loop: 1-question satisfaction check after every visa decision.\nInefficiency I flagged today: document chasing is manual — COO/Client Service to run the WhatsApp template sequence daily. Roadmap changes go to the Owner Approvals Queue.`;
  return {persona, text:`${persona.emoji} ${persona.name} (${persona.role.split('—')[0].trim()}):\n\n${bodies[persona.id]||bodies.ceo}`};
}

async function askAI(agentId, question){
  const provider=S.settings.aiProvider, key=S.settings.aiKey;
  if(provider==='builtin' || (provider!=='ollama' && !key)) return execAnswer(agentId, question).text;
  const {persona} = execAnswer(agentId, question);
  const prompt=`You are ${persona.name}, ${persona.role} at a visa consultancy in Vadodara, India. Answer practically for day-to-day operations. Question: ${question}`;
  try{
    if(provider==='gemini'){
      const r=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/gemini-1.5-flash:generateContent?key=${encodeURIComponent(key)}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({contents:[{parts:[{text:prompt}]}]})});
      const j=await r.json(); const t=j?.candidates?.[0]?.content?.parts?.map(p=>p.text||'').join('');
      if(t) return t;
    } else if(provider==='groq'){
      const r=await fetch('https://api.groq.com/openai/v1/chat/completions',{method:'POST',headers:{'Content-Type':'application/json','Authorization':'Bearer '+key},body:JSON.stringify({model:'llama-3.3-70b-versatile',messages:[{role:'user',content:prompt}]})});
      const j=await r.json(); const t=j?.choices?.[0]?.message?.content;
      if(t) return t;
    }
    else if(provider==='ollama'){ const r=await fetch('http://localhost:11434/api/generate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({model:'llama3.2',prompt})}); const j=await r.json(); if(j?.response) return j.response; }
    throw new Error('empty');
  }catch(e){
    return execAnswer(agentId, question).text + '\n\n— (Free-AI provider didn\'t respond; answered by Built-in Engine at ₹0.)';
  }
}

function draftReplyForClientMsg(msg, client){
  const m=(msg||'').toLowerCase(); const c=countryObj(client?.country||'Germany'); const name=(client?.name||'there').split(' ')[0];
  const pending = client ? Math.max(0, Number(client.fee||0)-Number(client.paid||0)) : 0;
  if(/fee|charge|cost|price|pending|balance|pay/.test(m))
    return `Hello ${name}! 💰 For ${client?.visaType||'your visa'} (${client?.country}), total consultation fee is ${client?inr(client.fee):'as discussed'} and balance pending is ${inr(pending)}. You can pay conveniently via UPI/bank transfer — I'll share the details now. Once received, we proceed to the next step immediately. Anything else you'd like to know?`;
  if(/gic|blocked|document|upload|paper/.test(m))
    return `Hello ${name}! 📄 For ${c.name} blocked account / funds proof, you'll need: passport copy, offer letter/LOA, and your payment receipt. Upload them here and our team will verify within a few hours. ${c.funds ? 'Indicative requirement: '+c.funds+'.' : ''} Need the step-by-step list?`;
  if(/ielts|pte|english|score/.test(m))
    return `Hello ${name}! 🎓 English scores: most ${c.name} universities accept IELTS 6.0–6.5 overall (no band below 5.5–6.0) or PTE equivalent. If your score is lower, we can suggest pathway/foundation options. Share your current score and I'll shortlist exact universities for you.`;
  if(/appointment|biometric|vfs|slot/.test(m))
    return `Hello ${name}! 📅 I'll book/confirm your biometrics appointment at the nearest VFS centre and send the confirmation here. Please carry your passport + appointment letter and reach 15 minutes early. Is tomorrow morning convenient for you?`;
  if(/poland|work permit|employer|eu blue|blue card|ausbildung|job offer|salary/.test(m))
    return `Hello ${name}! 🇪🇺 For ${c.name} (${client?.visaType||'work/EU route'}): first we verify the employer/job & salary proof on the permit, then accommodation and funds. Typical timeline: ${c.processing}. Share your experience & education and I'll confirm eligibility honestly — no false promises. Genuine profiles for Europe are in strong demand!`;
  if(/crs|pr |express|chance|eligible|points/.test(m))
    return `Hello ${name}! 🇪🇺 For ${c.name}, chances depend on current thresholds/draws, age, language score and education. Quick wins: improve your language score and strengthen funds/job proof. Shall I run your full profile assessment in today's counseling call?`;
  if(/status|track|decision|result|approved|processing/.test(m))
    return `Hello ${name}! 🔍 Your ${client?.country||''} file stage is: ${client?.stage||'in process'} (${client?.docs||''}). Typical processing: ${c.processing}. We'll WhatsApp you the moment there's an embassy update — you can also check with us anytime here.`;
  if(/usa|tourist|visit|brother|family/.test(m))
    return `Hello ${name}! 🇺🇸 For a USA B1/B2 tourist visit to family, key factors: strong ties to India (job/family/assets), clear trip plan, and a confident interview. Our fee covers DS-160, slot guidance & interview prep. Shall I check your profile and share the full fee breakup?`;
  if(/canada|uk|student|study|university|intake/.test(m))
    return `Hello ${name}! 🎓 Great choice — ${c.name} (${c.intake}). To shortlist best universities for you, please share: last education & %, IELTS/PTE score (if any), and budget per year. I'll prepare options with fees & scholarships today itself.`;
  return `Hello ${name}! 👋 Thank you for your message. I've noted this for your ${client?.country||''} ${client?.visaType||'visa'} file (${client?.stage||''}). Our counselor will guide you step-by-step — meanwhile, could you share your current education/work status so we can plan next steps perfectly?`;
}

function simulatedClientReply(counselorMsg, client){
  const m=(counselorMsg||'').toLowerCase();
  if(/document|upload|submit/.test(m)) return 'Okay, I will upload the documents today evening. Please confirm once you receive them.';
  if(/fee|pay|upi|balance/.test(m)) return 'Sure, please share the bank/UPI details. I will pay by tomorrow.';
  if(/appointment|biometric|confirm/.test(m)) return 'Confirmed 👍 Thank you!';
  if(/good news|approved|congrat/.test(m)) return 'Wow thank you so much! 🎉 Very happy!';
  return 'Thank you! Please guide me for the next step.';
}

function generateEmail(purpose, client){
  const first=(client?.name||'Friend').split(' ')[0]; const c=countryObj(client?.country||'Germany');
  const pending = client? Math.max(0,Number(client.fee||0)-Number(client.paid||0)):0;
  const co=S.settings.company||'Eurocareer';
  const map={
    welcome:{subject:`Welcome to ${co} — Your ${client?.country||''} Journey Starts Now 🎓`, body:`Dear ${client?.name||''},\n\nWelcome to ${co}! We're delighted to support your ${client?.visaType||'visa'} journey for ${client?.country||''}.\n\nYour next steps:\n1) Counseling & university/course shortlisting\n2) Document checklist & verification\n3) Application filing & embassy submission\n4) Biometrics / interview preparation\n5) Visa decision, forex, tickets & pre-departure briefing\n\nYour current stage: ${client?.stage||'New Enquiry'}. ${client?.docs?('Status note: '+client.docs):''}\n\nReply to this email or message us on WhatsApp anytime. Wishing you success!\n\nTeam ${co}`},
    docs:{subject:`${client?.country||''} Document Checklist — Please Submit`, body:`Dear ${client?.name||''},\n\nTo keep your ${client?.country} file on schedule, please submit the following documents at the earliest:\n${c.docs.map((d,i)=>`${i+1}. ${d}`).join('\n')}\n\nIndicative funds: ${c.funds}\nProcessing time: ${c.processing}\n\nYou can reply with clear photos/PDFs. Our Documentation team will verify and confirm within one working day.\n\n— Team ${co}`},
    fee:{subject:`Friendly Fee Reminder — ${co}`, body:`Dear ${client?.name||''},\n\nI hope you're well. This is a gentle reminder that your balance fee of ${inr(pending)} is pending for your ${client?.country||''} ${client?.visaType||'visa'} file (Total ${inr(client?.fee||0)}, Paid ${inr(client?.paid||0)}).\n\nYou may pay via UPI or bank transfer — reply here and I'll share the details instantly. Clearing the balance helps us file your application without any delay.\n\nThank you for trusting ${co}.\n\nWarm regards,\nFinance Team`},
    appointment:{subject:`Appointment Confirmed — ${client?.country||''}`, body:`Dear ${client?.name||''},\n\nYour appointment is confirmed. Please carry:\n• Original passport + photocopy\n• Appointment confirmation letter\n• All original academic/financial documents\n\nPlease arrive 15 minutes early. If you need to reschedule, reply to this email or WhatsApp us.\n\nSee you soon!\nTeam ${co}`},
    status:{subject:`Visa Status Update — ${client?.country||''} • ${client?.stage||''}`, body:`Dear ${client?.name||''},\n\nHere's your latest file update:\n• Country/Type: ${client?.country} — ${client?.visaType}\n• Current Stage: ${client?.stage}\n• Notes: ${client?.docs||'In progress with embassy'}\n• Typical processing: ${c.processing}\n\nWe will inform you immediately on any embassy update. You can track progress anytime by replying to this email.\n\n— Team ${co}`},
    approved:{subject:`🎉 Visa Approved — Congratulations ${first}!`, body:`Dear ${client?.name||''},\n\nGREAT NEWS! 🎉 Your ${client?.country} visa is APPROVED!\n\nNext steps with ${co}:\n1) Passport collection intimation\n2) Forex & travel insurance\n3) Flight booking (student fares)\n4) Pre-departure briefing & accommodation support\n\nWe are so proud of you. Please share your travel dates so we can assist.\n\nCongratulations once again!\nTeam ${co}`},
    rejection:{subject:`Your ${client?.country||''} File — Honest Guidance & Reapply Plan`, body:`Dear ${client?.name||''},\n\nThank you for trusting ${co}. We understand this decision is disappointing, and we are sorry.\n\nHonest next steps:\n1) We will study the refusal grounds line-by-line (free review).\n2) Strengthen weak areas: funds proof duration, SOP/GTE clarity, ties to India.\n3) Reapply only when the file is genuinely stronger — no false hopes, ever.\n\nBook a call with our Legal/Processing head this week. We stand by you.\n\nTeam ${co}`},
    offer:{subject:`🎓 University Offer Received — ${client?.country||''}`, body:`Dear ${client?.name||''},\n\nExcellent! Your university offer for ${client?.country} has arrived. 🎉\n\nNext steps:\n1) Accept offer & pay tuition deposit within deadline\n2) Arrange funds/GIC/blocked account as applicable\n3) Prepare visa file with our checklist\n\nReply to lock your seat before the deadline. Congratulations!\n\nTeam ${co}`},
  };
  const _r = map[purpose]||map.welcome;
  _r.body += `\n\n—\nEUROCAREER — Work in Europe. Live in Europe. Connect Now.\nWhatsApp: +48 729 450 193 | Email: eurocareerhub@proton.me\n${S.settings.address||'Generała Władysława Andersa 2, 11-700 Mrągowo, Poland'}`;
  return _r;
}

function generateSocial(countryName, topic, platform, type){
  const c=countryObj(countryName); const co=S.settings.company||'Eurocareer';
  const t=(topic||'').trim() || `${c.name} intakes open — free counseling`;
  const tags=`#WorkInEurope #LiveInEurope #Eurocareer #Eurocareer2016 #Schengen #StudyInEurope #${c.name.replace(/[^A-Za-z]/g,'')} #${co.replace(/\s/g,'')}`;
  if(type.includes('Reel')||type.includes('Script')){
    return `🎬 ${platform} REEL SCRIPT — ${c.name} (${co})\nTopic: ${t}\n\n[0–3s HOOK — face to camera]\n"Stop scrolling — if you want ${c.name} for ${c.intake}, watch till the end!"\n\n[3–25s VALUE]\n• Intake: ${c.intake}\n• Processing: ${c.processing}\n• Funds to plan: ${c.funds}\n• Pro tip: ${c.tips}\n\n[25–40s PROOF + CTA]\n"Our ${c.name} files are managed end-to-end — documents to pre-departure."\n👉 DM "${c.name.split(' ')[0].toUpperCase()}" for a FREE profile assessment.\n\nCaption: ${t} — handled step-by-step by ${co}, Vadodara. DM to book free counseling. 📩\n${tags}\n\nOn-screen text: FREE COUNSELING • ${c.name} ${c.intake} • DM NOW`;
  }
  if(type.includes('Ad')){
    return `📢 AD COPY — ${platform} • ${c.name}\n\nHeadline: ${t}\n\nPrimary Text:\nDreaming of ${c.name}? 🇨🇦${c.flag} ${co} Vadodara helps with university shortlisting, documentation, filing & pre-departure — transparent fees, no hidden charges.\n\n✓ ${c.types.split('•')[0].trim()} expertise\n✓ Intake: ${c.intake} • Processing: ${c.processing}\n✓ Free first counseling\n\nCTA Button: Book Now / Send Message\nDestination: WhatsApp (${S.settings.phone||'your business number'}) or website form\n${tags}\n\nAudience tip (CMO): Parents + students 18–30 within 50km of Vadodara; exclude existing clients.`;
  }
  if(type.includes('Carousel')){
    return `🎠 CAROUSEL — ${platform} • ${c.name}\nTopic: ${t}\n\nSlide 1 (Cover): ${c.name} Visa — Complete Checklist 2027 ✅\nSlide 2: Permits covered — ${c.types}\nSlide 3: Documents — ${c.docs.slice(0,4).join(' • ')}\nSlide 4: Funds & timeline — ${c.funds} | ${c.processing}\nSlide 5: Expert tip — ${c.tips}\nSlide 6 (CTA): Book FREE counseling at ${co} → DM/WhatsApp now 📩\n\nCaption: Save this post 📌 ${t}. Questions? Comment below!\n${tags}`;
  }
  if(type.includes('Broadcast')){
    return `💬 WHATSAPP BROADCAST — ${c.name}\n\nHello! 👋 ${co} announcement:\n${t}\n\n${c.flag} ${c.name} intakes: ${c.intake} | Processing: ${c.processing}\nThis week only: FREE counseling + profile assessment.\n\nReply YES and we'll book your slot. Limited seats!\n\n— Team ${co}\n${tags}`;
  }
  // Default caption
  const hooks=[
    `${t} — here's what you must know 👇`,
    `Planning ${c.name}? 🇨🇦 Read this before you apply!`,
    `Your ${c.name} dream, planned properly 🎓`,
  ];
  let body=`${pick(hooks)}\n\n${c.flag} ${c.name} (${co})\n• Pathways: ${c.types}\n• Intake: ${c.intake}\n• Processing time: ${c.processing}\n• Funds to plan: ${c.funds}\n\n💡 Expert tip: ${c.tips}\n\nWe handle shortlisting → documents → filing → pre-departure, end-to-end.\n\n👉 Book your FREE counseling session today — DM us or WhatsApp.\n📍 ${S.settings.city||'Vadodara'} | ${co}\n📸 Instagram: @eurocareer2016 • Facebook & Google links in our profile/settings — follow Eurocareer for Europe updates!`;
  if(platform==='LinkedIn') body=`${t}\n\nAt ${co}, we guide students and professionals through ${c.name} pathways (${c.types}) with transparent documentation and realistic timelines.\n\nKey planning points:\n• Intake: ${c.intake}\n• Processing: ${c.processing}\n• Funds: ${c.funds}\n\nOur advice: ${c.tips}\n\nInterested in a free eligibility assessment? Connect with us.\n\n#StudyAbroad #${c.name.replace(/[^A-Za-z]/g,'')} #GlobalEducation`;
  if(platform==='X (Twitter)') body=`${t} 🇨🇦 ${c.name} intakes (${c.intake}) are open. Processing: ${c.processing}. Get end-to-end help by ${co} — DM for FREE counseling. #StudyAbroad #Visa`;
  if(platform==='YouTube') body=`🎥 YOUTUBE TITLE: ${t} | Complete Guide by ${co}\n\nDescription + chapters:\n0:00 Hook — who is this for?\n0:30 ${c.name} pathways: ${c.types}\n1:30 Documents checklist\n2:30 Funds & processing: ${c.processing}\n3:30 Common mistakes + expert tip: ${c.tips}\n4:30 CTA — Free counseling at ${co}\n\n${body}\n${tags}`;
  return body + `\n\n${tags}`;
}

function boardItems(){
  const s=companySnapshot();
  return [
    {icon:'👔', name:'CEO Aarav', text:`Board order: convert ${s.leads} new leads today. Counselors — first call within 30 minutes of enquiry.`, time:'9:00 AM'},
    {icon:'💰', name:'CFO Priya', text:`Collections focus: ₹${s.pending.toLocaleString('en-IN')} pending across ${s.pendingClients} clients. WhatsApp reminders go out by noon.`, time:'9:05 AM'},
    {icon:'⚙️', name:'COO Rohan', text:`${s.inProc} files in process. Document chase list is ready — blocked-account, APS & Polish employer-permit cases are today's priority.`, time:'9:10 AM'},
    {icon:'📣', name:'CMO Ananya', text:`${S.posts.length} post(s) in queue. ${S.calendar&&S.calendar.some(c=>c.title&&c.title!=='Not planned yet')?'Content calendar planned for this week.':'Generate this week\'s calendar in Marketing.'}`, time:'9:15 AM'},
    {icon:'⚖️', name:'CLO Nikita', text:'Reminder: verify latest embassy checklist before every filing this week. No exceptions.', time:'9:20 AM'},
  ];
}
function randomActivity(){
  const pool=[
    {icon:'💬',text:'Harsh Vora sent a fee-reminder template to a pending client on WhatsApp.'},
    {icon:'📞',text:'Riya Bhatt qualified a new lead and booked a counseling slot.'},
    {icon:'📄',text:'Devang Shah verified a Germany blocked-account confirmation.'},
    {icon:'📣',text:'Zara Khan drafted tomorrow\'s reel script (Germany APS).'},
    {icon:'🏦',text:'Om Patel reconciled today\'s UPI receipts with the Finance sheet.'},
    {icon:'🛂',text:'Arjun Mehta tracked an embassy portal update — no action needed.'},
    {icon:'🎓',text:'Manav Thakor sent Netherlands/Germany university shortlist to a counseling client.'},
    {icon:'⭐',text:'Pooja Iyer collected a 5-star review from a newly approved client.'},
  ];
  const a=pick(pool); a.time=new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'}); return a;
}

/* ============ RENDERING ============ */
const VIEW_TITLES={
  dashboard:['CEO Command Center','Your AI executive team at work — live company snapshot.'],
  executives:['AI Executive Team','CEO • CFO • COO • CTO/CIO • CMO • CLO • CHRO • CPO'],
  departments:['Departments & Staff','Managers and specialists under each executive.'],
  tasks:['Tasks & Daily Operations','Assign work to AI staff. Drag-free board — use move buttons.'],
  clients:['Clients CRM','Students, PR & visitor clients — pipeline to delivered.'],
  suppliers:['Suppliers & Partners','Universities, VFS, airlines, forex, medical & exam partners.'],
  whatsapp:['WhatsApp Center','Draft here, send on real WhatsApp — free wa.me method.'],
  email:['Email Center','AI drafts for every client occasion — free.'],
  marketing:['Marketing & Social Media','CMO-led content, calendar, campaigns & leads engine.'],
  finance:['Finance — CFO Desk','Fees, expenses, commissions & profitability.'],
  countries:['Visa Countries Library','Checklists maintained by Legal & Processing teams.'],
  reports:['AI Management Reports','Daily, weekly & department reports from live data.'],
  controltower:['AI Control Tower','Business intelligence, risk, QC, research, KB, meetings & strategy'],
  media:['AI Media Studio','Recognise & summarise images, video links, PDFs & text — posters, videos & captions'],
  import:['Import Center','Bulk upload Excel / CSV / PDF — clients, suppliers, agents & all data'],
  settings:['Settings & Free AI','Company details, ₹0 AI setup, Supabase & integrations.'],
};
function switchView(v){
  $$('.nav-btn').forEach(b=>b.classList.toggle('active', b.dataset.view===v));
  $$('.view').forEach(s=>s.classList.toggle('active', s.id==='view-'+v));
  const t=VIEW_TITLES[v]||VIEW_TITLES.dashboard;
  $('#viewTitle').textContent=t[0]; $('#viewSub').innerHTML=`${t[1]} • <span>${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span>`;
  $('#sidebar').classList.remove('open');
  try{ if(v==='whatsapp')renderWA(); if(v==='clients')renderClients(); if(v==='finance')renderFinance(); if(v==='tasks'){renderTasks();renderToday();} if(v==='dashboard')renderAllDash(); if(v==='email')renderInbox(); if(v==='suppliers')renderSuppliers(); if(v==='marketing')renderCalendar(); }catch(e){}
  window.scrollTo({top:0});
}
function renderKPIs(){
  const s=companySnapshot(); const t=totals();
  const approved=S.clients.filter(c=>['Approved / Rejected','Passport Collection','Completed'].includes(c.stage)).length;
  const cards=[
    ['🧑‍🎓 Active Clients', s.totalClients, `${s.leads} new leads waiting`],
    ['🛂 Files In Process', s.inProc, 'Doc / Filed / Biometrics'],
    ['💰 Fees Collected', inr(s.collected), `<span class="delta">Pending ${inr(s.pending)}</span>`],
    ['✅ Open Tasks', s.openTasks, `${s.highTasks} high priority`],
    ['🎉 Decisions / Delivered', approved, 'Keep momentum going'],
    ['🛡️ Approvals Pending', S.approvals.filter(a=>a.status==='pending').length, 'Waiting for owner decision'],
    ['📣 Posts in Queue', S.posts.length, 'Marketing approved & ready'],
  ];
  $('#kpiGrid').innerHTML=cards.map(c=>`<div class="kpi"><div class="k-label">${c[0]}</div><div class="k-val">${c[1]}</div><div class="k-sub">${c[2]}</div></div>`).join('');
  $('#taskBadge').textContent=s.openTasks;
  $('#waBadge').textContent=S.waChats.reduce((a,c)=>a+(c.unread||0),0);
  const _ab=$('#approvalBadge'); if(_ab) _ab.textContent=S.approvals.filter(a=>a.status==='pending').length;
}
function revenueMonths(){
  const out=[]; const now=new Date();
  for(let i=5;i>=0;i--){
    const d=new Date(now.getFullYear(), now.getMonth()-i, 1); const m=d.getMonth(), y=d.getFullYear();
    const v=S.transactions.filter(x=>x.type==='Income').filter(x=>{ if(!x.date) return i===0; const td=new Date(x.date); return td.getMonth()===m && td.getFullYear()===y; }).reduce((a,x)=>a+Number(x.amount||0),0);
    out.push({m:d.toLocaleDateString('en-IN',{month:'short'}), v});
  }
  return out;
}
function renderChart(){
  const months=revenueMonths(); const max=Math.max(1,...months.map(x=>x.v)); const total=months.reduce((a,x)=>a+x.v,0);
  $('#revChart').innerHTML=months.map(x=>`<div class="bar-wrap"><div class="bar" style="height:${Math.round(x.v/max*100)}%"><span>₹${Math.round(x.v/1000)}k</span></div><div class="bar-label">${x.m}</div></div>`).join('');
  $('#revNote').textContent= total? `Recorded income, last 6 months: ${inr(total)} — from your Finance transactions. CFO Priya: keep collections ahead of filing costs; reinvest 8–10% of revenue into lead ads.` : 'No income recorded yet — this chart builds automatically from Income transactions you add in Finance.';
}
function renderPipeline(){
  const counts={}; COUNTRIES.forEach(c=>counts[c.name]=0); S.clients.forEach(c=>counts[c.country]=(counts[c.country]||0)+1);
  const max=Math.max(1,...Object.values(counts));
  $('#pipelineList').innerHTML=Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([n,v],i)=>`
    <div class="pipe-row"><span class="p-name">${esc(n)}</span><div class="pipe-track"><div class="pipe-fill ${i===0?'gold':''}" style="width:${Math.round(v/max*100)}%"></div></div><b>${v}</b></div>`).join('');
}
function renderBoard(){
  $('#boardFeed').innerHTML=boardItems().map(b=>`<div class="feed-item"><span class="avatar">${b.icon}</span><div><b>${esc(b.name)}</b> — ${esc(b.text)}<small>${b.time} • Board Meeting</small></div></div>`).join('');
}
function renderToday(){
  const list=S.tasks.filter(t=>t.status!=='done').sort((a,b)=>({High:0,Medium:1,Low:2}[a.priority]-{High:0,Medium:1,Low:2}[b.priority])).slice(0,6);
  $('#todayList').innerHTML=list.length? list.map(t=>`<div class="task-row"><span class="pri ${esc(t.priority)}">${esc(t.priority)}</span><div><b>${esc(t.title)}</b><br><small style="color:var(--muted)">${esc(t.assignee)} • ${esc(t.due)} • ${esc(t.note||'')}</small></div></div>`).join('') : '<div class="empty">All caught up! 🎉 Generate a new AI plan.</div>';
}
function renderActivity(){
  $('#activityFeed').innerHTML=S.activity.slice(0,7).map(a=>`<div class="feed-item"><span class="avatar">${a.icon}</span><div>${esc(a.text)}<small>${esc(a.time)}</small></div></div>`).join('')||'<div class="empty">No activity yet — actions you take will appear here.</div>';
}
function execKpiValues(e){
  const s=companySnapshot();
  switch(e.id){
    case 'ceo': return [s.totalClients+' clients', inr(s.collected), s.openTasks+' open tasks'];
    case 'cfo': return [inr(s.collected), inr(s.pending), inr(totals().profit)];
    case 'coo': return [s.inProc+' cases', S.tasks.length?Math.round(S.tasks.filter(t=>t.status==='done').length/S.tasks.length*100)+'% done':'—', S.tasks.filter(t=>t.status==='todo').length+' pending docs'];
    case 'cto': return ['Local + Cloud', s.openTasks+' automations', 'Supabase sync ready'];
    case 'cmo': { const cs=S.campaigns||[]; const sp=cs.reduce((a,x)=>a+Number(x.spend||0),0), ld=cs.reduce((a,x)=>a+Number(x.leads||0),0); return [s.leads+' open leads', S.posts.length+' queued', ld?'₹'+Math.round(sp/ld).toLocaleString('en-IN'):'—']; }
    case 'clo': return [COUNTRIES.length+' countries','Checked daily','All templates'];
    case 'cpo': return [DEPARTMENTS.length+' departments','Weekly roadmap', s.totalClients+' clients served'];
    case 'chro': return [allStaff().length+' agents','Weekly','Avg '+Math.round(EXECUTIVES.reduce((a,x)=>a+x.score,0)/EXECUTIVES.length)+'%'];
    default: return e.kpi.map(x=>x[0]);
  }
}
const EXEC_META = {
  ceo:{target:'₹5L collections / month', can:'Set KPIs, assign tasks', approve:'Budgets >₹50,000'},
  cfo:{target:'Pending fees < ₹1L', can:'Calculate, invoice drafts', approve:'Payments, refunds, discounts'},
  coo:{target:'95% on-time filings', can:'Daily schedules, assign work', approve:'Filing submissions'},
  cto:{target:'99.9% uptime, daily backup', can:'Integrations, automation', approve:'New software/data sharing'},
  cmo:{target:'40 quality leads / month', can:'Content & calendars', approve:'Publishing ads/posts'},
  clo:{target:'Zero non-compliant filings', can:'Checklists, contract drafts', approve:'Legal commitments'},
  chro:{target:'SLA: lead call <30 min', can:'Training & allocation', approve:'Hiring & salaries'},
  cpo:{target:'Roadmap shipped weekly', can:'Process improvements', approve:'New paid services'},
};
function renderApprovals(){
  const el=$('#approvalsList'); if(!el) return;
  const pend=S.approvals.filter(a=>a.status==='pending');
  el.innerHTML=pend.length? pend.map(a=>`<div class="fin-row"><div><b>${esc(a.title)}</b><small>By ${esc(a.by)} • ${esc(a.time)} — ${esc(a.detail)}</small></div><div style="white-space:nowrap"><button class="btn btn-green btn-small" data-action="approval-decide" data-id="${a.id}" data-dec="approved">✓ Approve</button> <button class="btn btn-danger btn-small" data-action="approval-decide" data-id="${a.id}" data-dec="rejected">✕ Reject</button></div></div>`).join('') : '<div class="empty">🎉 No pending approvals — you are all clear, Director.</div>';
}
function renderExecs(){
  $('#execGrid').innerHTML=EXECUTIVES.map(e=>{
    const kv=execKpiValues(e);
    return `<div class="exec-card">
      <div class="exec-top"><div class="exec-ava" style="background:${e.color}">${e.emoji}</div><div><h4>${esc(e.name)}</h4><div class="exec-role">${esc(e.role)}</div></div></div>
      <p>${esc(e.focus)}</p>
      <div class="kpi-mini"><span><b>${esc(kv[0])}</b>${esc(e.kpi[0][1]||'')}</span><span><b>${esc(kv[1])}</b>${esc(e.kpi[1][1]||'')}</span><span><b>${esc(kv[2])}</b>${esc(e.kpi[2][1]||'')}</span></div>
      <div style="margin-top:10px"><div class="score-row"><span>Performance</span><div class="score-track"><div class="score-fill" style="width:${e.score}%"></div></div><b>${e.score}%</b></div>
      <div class="score-row"><span>Reports on</span><b style="color:var(--ink)">${esc(e.reports)}</b></div><div class="score-row"><span>🎯 Target</span><b style="color:var(--ink)">${esc((EXEC_META[e.id]||{}).target||'—')}</b></div><div class="score-row"><span>✅ Can do</span><b style="color:var(--ink)">${esc((EXEC_META[e.id]||{}).can||'—')}</b></div><div class="score-row"><span>🛡️ Needs approval</span><b style="color:#b91c1c">${esc((EXEC_META[e.id]||{}).approve||'—')}</b></div></div>
      <div class="exec-btns"><button class="btn btn-primary btn-small" data-action="exec-brief" data-id="${e.id}">📋 Brief Me</button><button class="btn btn-ghost btn-small" data-action="exec-task" data-id="${e.id}">＋ Assign Task</button></div>
    </div>`;
  }).join('');
}
function renderDepts(){
  $('#deptGrid').innerHTML=DEPARTMENTS.map(d=>`<div class="card" style="margin-bottom:0">
    <div class="card-head"><h3>${d.icon} ${esc(d.name)}</h3><span class="tag">${d.staff.length} staff</span></div>
    <p class="hint" style="margin-top:-6px">${esc(d.desc)}<br><b>Manager:</b> ${esc(d.manager)}</p>
    ${d.staff.map(([n,r,desc])=>`<div class="staff-row"><div class="staff-ava">🧑‍💼</div><div><b>${esc(n)}</b> — ${esc(r)}<small>${esc(desc)}</small></div></div>`).join('')}
  </div>`).join('');
}
const TASK_COLS=[['todo','📋 To Do'],['doing','🔄 In Progress'],['review','👀 In Review'],['done','✅ Done']];
function renderTasks(){
  $('#kanban').innerHTML=TASK_COLS.map(([key,label])=>{
    const items=S.tasks.filter(t=>t.status===key);
    return `<div class="kanban-col"><h4>${label} (${items.length})</h4>${items.map(t=>`<div class="task-card">
      <div class="t-meta"><span class="pri ${esc(t.priority)}">${esc(t.priority)}</span><small style="color:var(--muted)">${esc(t.due||'')}</small></div>
      <b>${esc(t.title)}</b><p>${esc(t.note||'')} • ${esc(t.assignee)}</p>
      <div class="task-actions">
        ${key!=='todo'?`<button data-action="task-move" data-id="${t.id}" data-dir="-1">← Back</button>`:''}
        ${key!=='done'?`<button data-action="task-move" data-id="${t.id}" data-dir="1">Move →</button>`:`<span>🎉 Done</span>`}
        <button data-action="task-delete" data-id="${t.id}">Delete</button>
      </div></div>`).join('')||'<div class="hint" style="padding:8px">No tasks here.</div>'}
    </div>`;
  }).join('');
  const s=companySnapshot();
  $('#taskSummary').textContent=`${s.openTasks} open tasks • ${s.highTasks} high priority • ${S.tasks.filter(t=>t.status==='done').length} completed`;
}
function clientCard(c){
  const pending=Math.max(0,Number(c.fee||0)-Number(c.paid||0));
  return `<div class="client-card">
    <div style="display:flex;justify-content:space-between;gap:8px;align-items:flex-start"><div><h4>${esc(c.name)}</h4><div class="client-meta">${esc(c.country)} • ${esc(c.visaType)}<br>Joined ${esc(c.joined||'—')}</div></div><span class="stage ${esc(c.stage)}">${esc(c.stage)}</span></div>
    <div class="progress"><div style="width:${stageProgress(c.stage)}%"></div></div>
    <div class="client-meta">🪪 <b>${candidateId(c)}</b> • ${esc(c.priority||'Normal')} priority • Source: ${esc(c.source||'—')} • Agent: ${esc(c.agent||'—')}<br>📞 ${esc(c.phone||'—')} • 📧 ${esc(c.email||'—')}<br>🎓 ${esc(c.education||'—')} • 💼 ${esc(c.experience||'—')}<br>📄 ${esc(c.docs||'Checklist pending')}<br>💰 Fee ${inr(c.fee)} • Paid ${inr(c.paid)} • <b style="color:${pending?'var(--red)':'var(--green)'}">Pending ${inr(pending)}</b></div>
    <div class="card-btns">
      <button class="btn btn-primary" data-action="client-view" data-id="${c.id}">👁 Profile</button>
      <a class="btn btn-green" target="_blank" rel="noopener" href="${waLink(c.phone, `Hello ${c.name.split(' ')[0]}! This is ${S.settings.company||'Eurocareer'}. Quick update on your ${c.country} ${c.visaType} file...`)}">💬 WhatsApp</a>
      <button class="btn btn-ghost" data-action="client-wa-inapp" data-id="${c.id}">Open Chat</button>
      <button class="btn btn-ghost" data-action="client-email" data-id="${c.id}">📧 Email</button>
      <button class="btn btn-ghost" data-action="client-check" data-id="${c.id}">📄 Checklist</button>
      <button class="btn btn-ghost" data-action="client-advance" data-id="${c.id}">Advance →</button>
      <button class="btn btn-ghost" data-action="client-delete" data-id="${c.id}">🗑</button>
    </div></div>`;
}
function renderClients(){
  const q=($('#clientSearch')?.value||'').toLowerCase(); const st=$('#clientFilterStage')?.value||'';
  const list=S.clients.filter(c=>(!st||c.stage===st)&&(!q||`${c.name} ${c.country} ${c.stage} ${c.visaType}`.toLowerCase().includes(q)));
  $('#clientGrid').innerHTML=list.length? list.map(clientCard).join('') : '<div class="empty">No clients found. Add your first client above 👆</div>';
}
function renderSuppliers(){
  $('#supplierGrid').innerHTML=S.suppliers.length? S.suppliers.map(s=>{
    const days = s.expiry ? Math.ceil((new Date(s.expiry)-Date.now())/864e5) : null;
    const soon = days!==null && days<45;
    return `<div class="client-card">
    <h4>${esc(s.name)}</h4><div class="client-meta"><span class="stage">${esc(s.type)}</span> ${s.score?`<span class="tag">⭐ ${esc(s.score)}%</span>`:''} ${soon?`<span class="tag" style="background:#fee2e2;color:#991b1b">⚠️ Expiry ${esc(s.expiry)}</span>`:''}<br>🌍 ${esc(s.country||'—')}<br>👤 ${esc(s.contact||'—')} • 📞 ${esc(s.phone||'—')}<br>🤝 ${esc(s.commission||'—')}<br>📝 ${esc(s.note||'')}</div>
    <div class="card-btns">${s.phone?`<a class="btn btn-green" target="_blank" rel="noopener" href="${waLink(s.phone,'Hello, this is '+(S.settings.company||'Eurocareer')+' regarding partnership.')}">💬 WhatsApp</a>`:''}<button class="btn btn-ghost" data-action="supplier-delete" data-id="${s.id}">🗑 Delete</button></div>
  </div>`}).join('') : '<div class="empty">No suppliers yet — add your university/VFS/forex partners above.</div>';
}
function renderVacancies(){
  const el=$('#vacancyGrid'); if(!el) return;
  el.innerHTML=(S.vacancies||[]).length? S.vacancies.map(v=>`<div class="client-card">
    <h4>${esc(v.role)}</h4><div class="client-meta"><span class="stage">${esc(v.status||'Open')}</span><br>🏢 ${esc(v.employer)} • 🌍 ${esc(v.country)}<br>🧑‍🤝‍🧑 Openings: <b>${esc(v.openings||'—')}</b><br>💶 ${esc(v.salary||'As per contract')}</div>
    <div class="card-btns"><button class="btn btn-primary" data-action="vacancy-match" data-id="${v.id}">🎯 Match Candidates</button><button class="btn btn-ghost" data-action="vacancy-delete" data-id="${v.id}">🗑</button></div>
  </div>`).join('') : '<div class="empty">No vacancies yet — add employer demands above.</div>';
}
function activeWa(){ return S.waChats.find(w=>w.id===S.activeWaId) || S.waChats[0]; }
function renderWA(){
  $('#waList').innerHTML=S.waChats.map(w=>`<div class="wa-contact ${w.id===S.activeWaId?'active':''}" data-action="wa-select" data-id="${w.id}">
    <div class="wa-ava">🧑‍🎓</div><div style="min-width:0"><b>${esc(w.name)}</b><small>${esc(w.preview||'')}</small></div>${w.unread?`<span class="wa-unread">${w.unread}</span>`:''}
  </div>`).join('')||'<div class="empty">No chats</div>';
  const w=activeWa(); if(!w){ $('#waHead').textContent='No chat selected'; $('#waMessages').innerHTML=''; return; }
  const client=S.clients.find(c=>c.id===w.clientId);
  const lastInW=[...w.messages].reverse().find(m=>m.dir==='in');
  $('#waHead').innerHTML=`<span>🧑‍🎓 ${esc(w.name)} <small style="color:var(--muted);font-weight:400">${client?`• ${esc(client.country)} • ${esc(client.stage)}`:''}</small></span><span class="tag">${esc(classifyMsg(lastInW?lastInW.text:w.preview))}</span></span><span style="white-space:nowrap"><button class="btn btn-small btn-ghost" id="waSummaryBtn">🧾 Summary</button> <button class="btn btn-small btn-ghost" id="waLeadBtn">🎯 Create Lead</button> <button class="btn btn-small btn-ghost" id="aiDraftBtn">✨ AI Draft</button></span>`;
  $('#waMessages').innerHTML=w.messages.map(m=>`<div class="msg ${m.dir}">${esc(m.text)}<small>${esc(m.time||'')}</small></div>`).join('');
  const mm=$('#waMessages'); mm.scrollTop=mm.scrollHeight;
  $('#waOpenReal').href=waLink(w.phone, w.messages.filter(m=>m.dir==='out').slice(-1)[0]?.text||`Hello ${w.name.split(' ')[0]}!`);
  $('#waTemplates').innerHTML=WA_TEMPLATES.map((t,i)=>`<button class="chip" data-action="wa-template" data-idx="${i}">${esc(t[0])}</button>`).join('');
  const draftBtn=$('#aiDraftBtn');
  if(draftBtn) draftBtn.onclick=()=>{
    const lastIn=[...w.messages].reverse().find(m=>m.dir==='in');
    const draft=draftReplyForClientMsg(lastIn?lastIn.text:'Hello', client||{name:w.name,phone:w.phone});
    $('#waText').value=draft; $('#waText').focus();
    toast('✨ AI counselor draft ready — review & send');
  };
  const sumBtn=$('#waSummaryBtn');
  if(sumBtn) sumBtn.onclick=()=>{
    const counts={}; w.messages.filter(m=>m.dir==='in').forEach(m=>{const k=classifyMsg(m.text); counts[k]=(counts[k]||0)+1;});
    const pend = client? Math.max(0,Number(client.fee||0)-Number(client.paid||0)) : 0;
    openModal(`<h3>🧾 Conversation Summary — ${esc(w.name)}</h3><p class="body-text">Messages: ${w.messages.length} • Topics: ${Object.entries(counts).map(([k,v])=>k+' ×'+v).join(', ')||'—'}\nCandidate: ${client?candidateId(client)+' • '+esc(client.country)+' • '+esc(client.stage)+' • Pending '+inr(pend):'Not in CRM yet — use Create Lead.'}\n\nAI next action: ${client?(pend?'Send fee/installment reminder (Finance → Outstanding).':'Confirm next stage step on WhatsApp.'):'Qualify (education/experience/country) then book counseling.'}\n\nFull history is in the client Profile timeline.</p><div class="btn-row"><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`);
  };
  const leadBtn=$('#waLeadBtn');
  if(leadBtn) leadBtn.onclick=()=>{
    const existing=S.clients.find(c=>c.id===w.clientId);
    if(existing && normPhone(existing.phone)===normPhone(w.phone)){ toast('🎯 Already in CRM as '+candidateId(existing)+' — '+existing.name); return; }
    const nc={id:uid(),name:w.name,phone:w.phone,email:'',country:'Germany',visaType:'Work Permit',stage:'New Enquiry',fee:0,paid:0,docs:'Created from WhatsApp chat — qualify profile',joined:new Date().toLocaleDateString('en-IN',{month:'short',year:'numeric'}),source:'WhatsApp',agent:'Riya Bhatt',priority:'Normal',education:'',experience:'',installments:[],timeline:[{text:'Lead created from WhatsApp conversation',time:'Today'}]};
    S.clients.unshift(nc); w.clientId=nc.id; audit('Lead created from WhatsApp', nc.name+' • '+nc.phone);
    save(); renderClients(); renderKPIs();
    $('#emailClient').innerHTML=S.clients.map(x=>`<option value="${x.id}">${esc(x.name)} — ${esc(x.country)}</option>`).join('');
    toast('🎯 Lead created: '+nc.name+' ('+candidateId(nc)+') — complete country/fee in CRM');
  };
}
function renderInbox(){
  $('#inboxList').innerHTML=S.inbox.map((m,i)=>`<div class="mail-row" data-action="inbox-open" data-idx="${i}"><span class="unread-dot">●</span> <b>${esc(m.from)}</b> <span class="tag" style="float:right">${esc(m.tag)}</span><br><b>${esc(m.subject)}</b><small>${esc(m.preview)}</small></div>`).join('')||'<div class="empty">Inbox empty — emails you log/import will appear here.</div>';
}
function renderCalendar(){
  $('#calendarList').innerHTML=S.calendar.map(c=>`<div class="calendar-row"><div class="day-badge">${esc(c.day)}<br>${esc(c.platform.split(' ')[0])}</div><div><b>${esc(c.title)}</b> — ${esc(c.country)}<br><small style="color:var(--muted)">${esc(c.platform)} • Owner: ${esc(c.owner)}</small></div></div>`).join('');
  $('#postQueue').innerHTML=S.posts.length? S.posts.map(p=>`<div class="post-item"><b>${esc(p.platform)} • ${esc(p.title)}</b>\n${esc(p.text)}\n<span class="tag">${esc(p.status)}</span> <button class="chip" data-action="post-delete" data-id="${p.id}" style="float:right">Remove</button></div>`).join('') : '<div class="empty">No approved posts yet. Generate one on the left 👈</div>';
}
function renderCampaigns(){
  $('#campaignGrid').innerHTML=CAMPAIGNS.map(c=>`<div class="campaign-card"><h4>${c.icon} ${esc(c.title)}</h4>${esc(c.desc)}<br><span class="tag" style="margin-top:8px;display:inline-block">${esc(c.stat)}</span></div>`).join('');
}
function renderIgTemplates(){
  const el=$('#igGrid'); if(!el) return;
  const items=[['brand-hero.png','Work in Europe — Hero'],['poland-work.png','Work in Poland'],['germany-study.png','Study in Germany'],['schengen-visit.png','Explore 29 Countries'],['free-counseling.png','Free Counselling (Pin)'],['steps.png','Your Europe Visa — 3 Steps']];
  el.innerHTML=items.map(([f,t])=>`<a href="instagram-templates-zentro/${f}" target="_blank" rel="noopener"><img src="instagram-templates-zentro/${f}" alt="${t}" loading="lazy"><span>${t}</span></a>`).join('');
}
function renderFinance(){
  renderInstallments(); renderCommissions();
  const t=totals();
  const cards=[['💵 Total Income',inr(t.income)],['🧾 Total Expenses',inr(t.expense)],['📈 Net Profit',inr(t.profit)],['⏰ Pending Fees',inr(t.pending)]];
  $('#finKpis').innerHTML=cards.map(c=>`<div class="kpi"><div class="k-label">${c[0]}</div><div class="k-val" style="font-size:22px">${c[1]}</div></div>`).join('');
  $('#finList').innerHTML=S.transactions.slice().reverse().map(x=>`<div class="fin-row"><div><b>${esc(x.title)}</b><small>${esc(x.category)}</small></div><div style="text-align:right"><span class="${x.type==='Income'?'money-in':'money-out'}">${x.type==='Income'?'+':'−'} ${inr(x.amount)}</span><br><button class="chip" data-action="fin-delete" data-id="${x.id}">Delete</button></div></div>`).join('')||'<div class="empty">No transactions yet.</div>';
  const pend=S.clients.filter(c=>Number(c.fee)>Number(c.paid));
  $('#outstandingList').innerHTML=pend.length? pend.map(c=>`<div class="fin-row"><div><b>${esc(c.name)}</b><small>${esc(c.country)} • ${esc(c.stage)}</small></div><div><span class="money-out">${inr(c.fee-c.paid)} pending</span> <a class="chip" target="_blank" rel="noopener" href="${waLink(c.phone,`Hello ${c.name.split(' ')[0]}, gentle fee reminder from ${S.settings.company||'Eurocareer'}: balance ${inr(c.fee-c.paid)} pending. Reply for UPI details.`)}">💬 Remind</a></div></div>`).join('') : '<div class="empty">🎉 No outstanding fees — all clear!</div>';
  $('#cfoInsight').textContent=`💰 CFO Priya says: Net recorded ${inr(t.profit)} (income ${inr(t.income)} − expenses ${inr(t.expense)}). Client fees still to collect: ${inr(t.pending)}. ${t.pending>50000?'Priority: collect before this week\'s filings — use WhatsApp reminders in Finance list.':'Collections are healthy. Keep taking 50% advance before filing new cases.'} Ad spend should stay under 10% of collections until lead conversion improves.`;
}
function renderInstallments(){
  const el=$('#installmentList'); if(!el) return;
  el.innerHTML=S.clients.map(c=>{ const pend=Math.max(0,Number(c.fee||0)-Number(c.paid||0)); const pct=c.fee?Math.round(Number(c.paid||0)/Number(c.fee)*100):0;
    return `<div class="fin-row"><div><b>${esc(c.name)}</b><small>${candidateId(c)} • ${esc(c.country)} • ${inr(c.paid)} / ${inr(c.fee)} (${pct}%) • ${(c.installments||[]).length} installment(s)</small></div><div style="text-align:right"><span class="${pend?'money-out':'money-in'}">${pend?inr(pend)+' pending':'Paid ✓'}</span><br><button class="chip" data-action="client-view" data-id="${c.id}">Profile / Record</button></div></div>`; }).join('');
}
function renderCommissions(){
  const el=$('#commissionList'); if(!el) return;
  el.innerHTML=(S.commissions||[]).map(x=>`<div class="fin-row"><div><b>${esc(x.agent)}</b><small>${esc(x.client)} • ${esc(x.pct)}% • ${esc(x.date||'')}</small></div><span class="money-in">${inr(x.amount)}</span></div>`).join('')||'<div class="hint">No commissions calculated yet.</div>';
  const sel=$('#commissionClient'); if(sel) sel.innerHTML=S.clients.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.country)}</option>`).join('');
}
function renderCampaignTracker(){
  const el=$('#campaignTracker'); if(!el) return;
  el.innerHTML=(S.campaigns||[]).map(x=>{ const cpl=x.leads?Math.round(Number(x.spend||0)/x.leads):0; const conv=x.leads?Math.round(Number(x.converted||0)/x.leads*100):0;
    return `<div class="fin-row"><div><b>${esc(x.name)}</b><small>${esc(x.platform)} • ${esc(x.converted)}/${esc(x.leads)} converted (${conv}%)</small></div><div style="text-align:right"><span class="money-out">${inr(x.spend)}</span><br><small>spend • CPL ₹${cpl.toLocaleString('en-IN')}</small></div></div>`; }).join('')||'<div class="hint">No campaigns tracked yet.</div>';
}
function renderCountries(){
  $('#countryGrid').innerHTML=COUNTRIES.map(c=>`<div class="country-card">
    <h4>${c.flag} ${esc(c.name)}</h4><div class="hint" style="margin:0">${esc(c.types)}</div>
    <div class="country-facts"><span class="fact">⏱ Processing<b>${esc(c.processing)}</b></span><span class="fact">📅 Intakes<b>${esc(c.intake)}</b></span><span class="fact">💶 Funds<b>${esc(c.funds)}</b></span></div>
    <p style="font-size:13px;line-height:1.55"><b>Expert tip:</b> ${esc(c.tips)}</p>
    <div class="card-btns"><button class="btn btn-primary" data-action="country-docs" data-name="${esc(c.name)}">📄 View Checklist</button><button class="btn btn-ghost" data-action="country-marketing" data-name="${esc(c.name)}">📣 Create Post</button></div>
  </div>`).join('');
}
const CONTROL_MODULES = [
  {id:'forecast', icon:'📈', title:'AI Business Intelligence', desc:'Revenue forecast & cash-flow outlook from live collections.'},
  {id:'risk', icon:'🛡️', title:'AI Risk Management', desc:'Overdue fees, unusual expenses, stuck files & fraud signals.'},
  {id:'qc', icon:'🔍', title:'AI Quality Control', desc:'Application audits — missing documents before filing.'},
  {id:'research', icon:'🌍', title:'AI Research Department', desc:'Country pipeline, employer demand & competitor gaps.'},
  {id:'success', icon:'💚', title:'AI Customer Success', desc:'Satisfaction follow-ups & referral requests.'},
  {id:'knowledge', icon:'📚', title:'AI Knowledge Base', desc:'Company SOPs, policies & checklists — searchable.'},
  {id:'procurement', icon:'🤝', title:'AI Procurement', desc:'Partner scores, quotations & contract expiry alerts.'},
  {id:'documents', icon:'🗂️', title:'AI Document Intelligence', desc:'Uploaded files, receipts & missing-document detection.'},
  {id:'training', icon:'🎓', title:'AI Training', desc:'Productivity coaching & SOP training topics.'},
  {id:'strategy', icon:'🧭', title:'AI Strategy Planner', desc:'Quarter goals & expansion plan for the owner.'},
  {id:'notifications', icon:'🔔', title:'AI Notification Center', desc:'Approvals, deadlines & alerts needing you today.'},
  {id:'hr', icon:'🧑‍💼', title:'AI HR & Recruitment', desc:'Attendance presence, workload & hiring priorities.'},
];
const KB_SOPS = [
  {k:'poland work permit employer', t:'POLAND WORK SOP: 1) Verify employer + job code + salary on the permit (never on screenshots). 2) Contract + accommodation proof. 3) VFS filing with checklist. 4) TRC guidance after arrival. Red flag: employer asks candidate to pay “visa fees” to a personal account.'},
  {k:'blocked account germany aps', t:'GERMANY SOP: APS certificate first for Indian students → university admission → blocked account (~€11,904 indicative, verify current DAAD/embassy figure) → visa filing. Language A2-B1 strongly improves Ausbildung prospects.'},
  {k:'fee installment payment policy', t:'FEE POLICY: 50% initial payment before filing (per agreement) • installments recorded with date/remarks/receipt in client Profile • no file moves to Submitted with unpaid initial • refunds only per signed agreement via CFO.'},
  {k:'whatsapp reply standard', t:'WHATSAPP STANDARD: reply <15 min in working hours • classify every chat (Lead/Documents/Fees/Appointment/Status) • drafts need counselor review • never promise visa outcomes or timelines as guarantees.'},
  {k:'schengen tourist checklist', t:'SCHENGEN SOP: apply via main-destination country • insurance €30,000 • itinerary + accommodation • funds + ties to home country (job leave, family, assets) • interview prep for first-time travellers.'},
  {k:'employer verification partner', t:'EMPLOYER VERIFICATION: company registration/website, named HR contact, written job description, salary range, accommodation plan. Score partners in Suppliers; 2 failed placements = pause & CLO review.'},
  {k:'refusal reapply handling', t:'REFUSAL SOP: study refusal grounds → strengthen genuine weak points only (funds duration, SOP/GTE clarity, ties) → reapply only when file is truly stronger. Owner/CLO approves every reapply.'},
];
function productivityData(){
  const m={}; S.tasks.forEach(x=>{ m[x.assignee]=m[x.assignee]||{open:0,done:0}; if(x.status==='done') m[x.assignee].done++; else m[x.assignee].open++; });
  return Object.entries(m).map(([name,v])=>({name,...v,total:v.open+v.done})).sort((a,b)=>b.total-a.total);
}
function controlOutput(id){
  const s=companySnapshot();
  const topSpend=S.transactions.filter(x=>x.type==='Expense').sort((a,b)=>b.amount-a.amount)[0];
  const pendTop=S.clients.filter(c=>Number(c.fee)>Number(c.paid)).sort((a,b)=>(b.fee-b.paid)-(a.fee-a.paid)).slice(0,4);
  switch(id){
    case 'forecast': { const rm=revenueMonths(); const last3=rm.slice(-3); const avg=Math.round(last3.reduce((a,x)=>a+x.v,0)/3); const nim=rm[rm.length-1].v, prev=rm[rm.length-2].v||0; const proj=prev?Math.round(nim*(nim/prev)):nim;
      if(!nim&&!prev) return `📈 AI Business Intelligence — Forecast\n\nNo income recorded yet — record transactions in Finance and this forecast will use your real monthly trend.`;
      return `📈 AI Business Intelligence — Forecast\n\nAverage revenue (last 3 months): ${inr(avg)}\nLatest month: ${inr(nim)} (${nim>=prev?'▲ growth':'▼ dip'} vs ${inr(prev)})\nProjected next month (trend-based): ~${inr(proj)}\n\nCollections pipeline: ${inr(s.pending)} pending from ${s.pendingClients} clients — collecting 70% of dues lifts next month by ~${inr(s.pending*0.7)}.\nCFO advice: forecast assumes filings continue; any embassy backlog shifts revenue by 2–4 weeks.`; }
    case 'risk': return `🛡️ AI Risk Management\n\n• Pending fees concentrated: ${pendTop.map(c=>`${c.name} ${inr(c.fee-c.paid)}`).join(' • ')||'none'}\n• High-priority open tasks: ${s.highTasks}\n• Largest expense recorded: ${topSpend?`${inr(topSpend.amount)} — ${topSpend.title}`:'none'} ${topSpend&&topSpend.amount>=50000?'⚠️ crosses ₹50k approval rule':''}\n• Pending owner approvals: ${S.approvals.filter(a=>a.status==='pending').length}\n• Fraud watch: verify every employer permit & blocked-account receipt with the issuer before filing (CLO).`;
    case 'qc': { const rows=S.clients.filter(c=>['Documents Requested','Document Verification','Documents Received','Application Preparation'].includes(c.stage));
      return `🔍 AI Quality Control — File Audits (${rows.length} active files)\n\n${rows.map(c=>`• ${candidateId(c)} ${c.name} (${c.country}) — ${c.stage}\n  Docs status: ${c.docs||'NOT RECORDED — audit needed'}`).join('\n')||'No files in document stage.'}\n\nQC rule (Parth Rana): no file → Submitted without checklist sign-off in the client Profile.`;
    }
    case 'research': { const counts={}; S.clients.forEach(c=>counts[c.country]=(counts[c.country]||0)+1);
      return `🌍 AI Research Department\n\nPipeline by country:\n${Object.entries(counts).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`• ${k}: ${v} client(s)`).join('\n')}\n\nLive vacancies: ${(S.vacancies||[]).map(v=>`${v.country} (${v.openings} openings)`).join(' • ')||'none'}\nGap insight: push marketing where vacancies > candidates (see Vacancies Board), and study content where student demand > files.`; }
    case 'success': { const done=S.clients.filter(c=>['Completed','Passport Collection','Approved / Rejected'].includes(c.stage));
      return `💚 AI Customer Success\n\nRecently decided/delivered clients: ${done.length}\n${done.map(c=>`• ${candidateId(c)} ${c.name} (${c.country}) — ${c.stage}`).join('\n')||'• None yet — first approvals will appear here.'}\n\nPlaybook (Pooja Iyer): within 7 days of approval → pre-departure briefing → ask Google review + 2 referrals (script in WhatsApp templates). Log complaints the same day they arrive.`;
    }
    case 'knowledge': return `📚 AI Knowledge Base — ${KB_SOPS.length} core SOPs\n\n${KB_SOPS.map(x=>'• '+x.t.split(':')[0]).join('\n')}\n\nUse the search box above for full SOP text (try: Poland, fee, WhatsApp).`;
    case 'procurement': { const soon=S.suppliers.filter(x=>x.expiry&&(new Date(x.expiry)-Date.now())/864e5<45);
      return `🤝 AI Procurement\n\nTop partners by score:\n${[...S.suppliers].sort((a,b)=>(b.score||0)-(a.score||0)).slice(0,4).map(x=>`• ${x.name} — ${x.score||'—'}% • ${x.country||''}`).join('\n')}\n${soon.length?'\n⚠️ Agreements expiring within 45 days:\n'+soon.map(x=>`• ${x.name} — ${x.expiry}`).join('\n'):''}\n\nQuotation rule (Jiya Shah): 2 written quotes before any supplier payment >₹25,000.`;
    }
    case 'documents': { const ups=S.clients.flatMap(c=>(c.uploads||[]).map(u=>`${c.name}: ${u}`)); const recs=S.clients.flatMap(c=>(c.installments||[]).filter(i=>i.receipt).map(i=>`${c.name}: ${i.receipt}`));
      return `🗂️ AI Document Intelligence\n\nUploaded document files (names only): ${ups.length}\n${ups.slice(0,8).map(x=>'• '+x).join('\n')||'• None yet — use Client Profile → Upload.'}\n\nPayment receipts on record: ${recs.length}\n${recs.slice(0,8).map(x=>'• '+x).join('\n')||'• None'}\n\nExpiry watch: ingrain passport-validity checks (6+ months) at Document Verification stage. Real OCR/storage connects via Supabase Storage later — never upload real passports until encrypted Supabase Storage is enabled.`;
    }
    case 'training': { const pd=productivityData();
      return `🎓 AI Training (CHRO Vikram)\n\nWorkload leaders:\n${pd.slice(0,5).map(x=>`• ${x.name}: ${x.done} done / ${x.open} open`).join('\n')||'• No task data yet.'}\n\nThis week's training topics:\n• Counselors: Poland employer-verification questions\n• Case officers: blocked-account receipt checks\n• Telecaller: 30-minute lead SLA role-play (WhatsApp)`;
    }
    case 'strategy': return `🧭 AI Strategy Planner — Next Quarter\n\nBased on live data: ${s.totalClients} clients • ${s.inProc} in process • ${s.leads} open leads • ${inr(s.pending)} to collect.\n\n1) Revenue: collect pending dues + 30 Germany/Poland files this quarter (CFO owns cash target ${inr(s.pending*0.8)}).\n2) Expansion: push Netherlands/Italy study (low files, high demand) via CMO webinars.\n3) Employer desk: 2 new verified partners (Romania/Spain) — Procurement owns.\n4) Retention: referral engine target 30% of leads (Customer Success).\n\nOwner approves strategy changes in the Approvals Queue.`;
    case 'notifications': { const pend=S.approvals.filter(a=>a.status==='pending'); const hi=S.tasks.filter(x=>x.status!=='done'&&x.priority==='High');
      return `🔔 AI Notification Center — Today\n\n🛡️ Approvals waiting (${pend.length}):\n${pend.map(a=>'• '+a.title).join('\n')||'• None 🎉'}\n\n🚨 High-priority tasks (${hi.length}):\n${hi.slice(0,6).map(x=>'• '+x.title+' — '+x.assignee).join('\n')||'• None'}\n\n💰 Pending fees: ${inr(s.pending)} from ${s.pendingClients} clients.`;
    }
    default: return `🧑‍💼 AI HR & Recruitment\n\nActive AI staff: ${allStaff().length} across ${DEPARTMENTS.length} departments.\nOpen tasks: ${s.openTasks} • Completed: ${S.tasks.filter(x=>x.status==='done').length}\n\nHiring order when revenue grows: Senior Counselor → Case Officer (Germany/Poland) → Telecaller. Attendance & leave are tracked by Anita Desai (HR) in the full HR system; here, presence = staff with tasks due today.`;
  }
}
function renderControl(){
  const el=$('#controlGrid'); if(!el) return;
  el.innerHTML=CONTROL_MODULES.map(m=>`<div class="exec-card"><div class="exec-top"><div class="exec-ava" style="background:linear-gradient(135deg,#0066e8,#ff2438)">${m.icon}</div><div><h4>${esc(m.title)}</h4><div class="exec-role">AI Module</div></div></div><p>${esc(m.desc)}</p><div class="exec-btns"><button class="btn btn-primary btn-small" data-action="control-run" data-id="${m.id}">▶ Run Analysis</button></div></div>`).join('');
}
function renderProductivity(){
  const el=$('#productivityList'); if(!el) return;
  const pd=productivityData();
  el.innerHTML=pd.length? pd.map(x=>{const pct=x.total?Math.round(x.done/x.total*100):0; return `<div class="pipe-row"><span class="p-name" style="width:170px">${esc(x.name)}</span><div class="pipe-track"><div class="pipe-fill" style="width:${pct}%"></div></div><b>${x.done}/${x.total} done</b></div>`}).join('') : '<div class="empty">No task data yet — productivity appears as work moves on the Task Board.</div>';
}
function renderAudit(){
  const el=$('#auditList'); if(!el) return;
  el.innerHTML=(S.audit||[]).slice(0,15).map(a=>`<div class="fin-row"><div><b>${esc(a.action)}</b><small>${esc(a.detail)}</small></div><small style="color:var(--muted);white-space:nowrap">${esc(a.time||'')}</small></div>`).join('')||'<div class="hint">No audit events yet.</div>';
}
function fillSettings(){
  $('#setCompany').value=S.settings.company||''; $('#setPhone').value=S.settings.phone||''; $('#setEmail').value=S.settings.email||''; $('#setCity').value=S.settings.city||'';
  const _ad=$('#setAddress'); if(_ad)_ad.value=S.settings.address||'';
  const _fb=$('#setFacebook'); if(_fb)_fb.value=S.settings.facebook||''; const _ig=$('#setInstagram'); if(_ig)_ig.value=S.settings.instagram||''; const _gg=$('#setGoogle'); if(_gg)_gg.value=S.settings.google||'';
  $('#brandName').textContent=(S.settings.company||'Eurocareer')+' AI OS';
  document.title=(S.settings.company||'Eurocareer')+' AI OS — Visa Consultancy Operating System';
  $('#aiProvider').value=S.settings.aiProvider||'builtin'; $('#aiKey').value=S.settings.aiKey||'';
  $('#sbUrl').value=S.settings.sbUrl||''; $('#sbKey').value=S.settings.sbKey||'';
  ['secPayments','secLegal','secPublish','secCommit'].forEach(k=>{ const el=document.getElementById(k); if(el) el.checked=S.settings[k]!==false; });
  renderFreeAiStatus();
}
function renderFreeAiStatus(){
  const p=S.settings.aiProvider;
  $('#freeAiStatus').innerHTML= p==='ollama' ? '💻 <b>Ollama local mode.</b> Start Ollama on your PC (ollama.com → <code>ollama run llama3.2</code>). AI runs on your own machine at ₹0; if Ollama is off, Built-in Engine answers instantly.' : p==='builtin'
    ? '✅ <b>Built-in Agent Engine active — ₹0, no key, works offline.</b> All executives, drafts & content generators in this app run on it.'
    : (S.settings.aiKey? '✅ <b>Free key saved.</b> Agents will try your free provider first and fall back to Built-in automatically if limits hit.' : '⚠️ <b>Provider selected but no key yet.</b> Paste a free Gemini/Groq key, or switch back to Built-in (₹0).');
  $('#sbStatus').textContent=S.settings.sbUrl? '☁️ Cloud connected (URL + publishable key saved). Use Sync to Cloud / Restore below. If sync fails, run supabase-schema.sql once in the SQL Editor.' : 'Not configured — app is running 100% on local storage (free, private).';
}

/* ============ MODALS / REPORTS ============ */
function openModal(html){ $('#modalContent').innerHTML=html; $('#modalBackdrop').classList.add('show'); }
function closeModal(){ $('#modalBackdrop').classList.remove('show'); }
function showClientProfile(c){
  const wa = S.waChats.find(w=>w.clientId===c.id);
  const relTasks = S.tasks.filter(x=>x.title.includes(c.name.split(' ')[0]));
  const apps = [];
  if(c.apps) apps.push(...c.apps);
  if(!apps.some(a=>a.country===c.country && a.stage===c.stage)) apps.unshift({country:c.country, visaType:c.visaType, stage:c.stage});
  const pending = Math.max(0, Number(c.fee||0)-Number(c.paid||0));
  openModal(`<h3>🧑‍🎓 ${esc(c.name)} <span class="tag">${candidateId(c)}</span> <span class="tag">${esc(c.priority||'Normal')}</span></h3>
  <p class="body-text"><b>${esc(c.country)} • ${esc(c.visaType)} • ${esc(c.stage)}</b>
📞 ${esc(c.phone||'—')} • 📧 ${esc(c.email||'—')}
🎓 ${esc(c.education||'—')} • 💼 ${esc(c.experience||'—')}
🤝 Source: ${esc(c.source||'—')} • Agent: ${esc(c.agent||'—')} • Joined: ${esc(c.joined||'—')}
💰 Fee ${inr(c.fee)} • Paid ${inr(c.paid)} • Pending <b>${inr(pending)}</b>
📄 ${esc(c.docs||'')}</p>
  <h4>🛂 Applications (multiple per candidate)</h4>
  ${(apps.map(a=>`<div class="fin-row"><div><b>${esc(a.country)}</b> — ${esc(a.visaType)}</div><span class="stage">${esc(a.stage)}</span></div>`).join('')||'<div class="hint">No applications yet.</div>')}
  <form id="appFormM" class="inline-form" style="margin-top:8px">
    <select name="country">${COUNTRIES.map(x=>`<option>${esc(x.name)}</option>`).join('')}</select>
    <select name="visaType"><option>Student Visa</option><option>Work Permit</option><option>Visit / Tourist</option><option>PR / Skilled Migration</option><option>EU Blue Card</option><option>Ausbildung</option><option>Spouse / Dependent</option></select>
    <select name="stage">${STAGES16.map(s=>`<option>${s}</option>`).join('')}</select>
    <button class="btn btn-primary btn-small">＋ Application</button>
  </form>
  <h4>💰 Installments & Receipts</h4>
  ${((c.installments||[]).map(i=>`<div class="fin-row"><div><b>${inr(i.amount)}</b> — ${esc(i.label||'Installment')}<small>${esc(i.remarks||'')} ${i.receipt?'• 🧾 '+esc(i.receipt):''}</small></div></div>`).join('')||'<div class="hint">No installments recorded yet.</div>')}
  <form id="instFormM" class="inline-form" style="margin-top:8px">
    <input name="amount" type="number" min="1" placeholder="Amount ₹" required>
    <input name="remarks" placeholder="Remarks (e.g. On filing)">
    <input name="receipt" placeholder="Receipt file name (e.g. receipt.pdf)">
    <button class="btn btn-primary btn-small">＋ Record Payment</button>
  </form>
  <h4>📎 Candidate Documents</h4>
  <label class="hint" style="text-transform:none;letter-spacing:0">Upload documents (file names only in this browser — connect Supabase Storage for real encrypted storage):</label>
  <input type="file" id="docUploadM" multiple class="full">
  <div id="uploadListM" class="hint">${(c.uploads||[]).map(u=>`• 📄 ${esc(u)}`).join('<br>')||'No documents uploaded yet.'}</div>
  <h4>🧵 Unified Timeline</h4>
  <div>${(c.timeline||[]).map(x=>`<div class="tl-item"><b>${esc(x.text)}</b><small>${esc(x.time||'')}</small></div>`).join('')||'<div class="hint">No activity yet.</div>'}
  ${wa?wa.messages.map(m=>`<div class="tl-item">${m.dir==='out'?'💬':'📩'} ${esc(m.text.slice(0,90))}<small>WhatsApp • ${esc(m.time||'')}</small></div>`).join(''):''}
  ${relTasks.map(x=>`<div class="tl-item">✅ ${esc(x.title)}<small>Task • ${esc(x.assignee)} • ${esc(x.status)}</small></div>`).join('')}</div>
  <div class="btn-row"><a class="btn btn-green" target="_blank" rel="noopener" href="${waLink(c.phone,'Hello '+c.name.split(' ')[0]+'! Update from Eurocareer:')}">💬 WhatsApp</a><button class="btn btn-ghost" data-action="client-check" data-id="${c.id}">📋 Checklist</button><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`);
  $('#appFormM').onsubmit = ev=>{ ev.preventDefault(); const f=new FormData(ev.target);
    c.apps=c.apps||[]; c.apps.unshift({country:f.get('country'),visaType:f.get('visaType'),stage:f.get('stage')});
    pushTimeline(c,'New application added: '+f.get('country')+' • '+f.get('visaType')); audit('Application added', c.name+' • '+f.get('country'));
    save(); showClientProfile(c); toast('🛂 Application added to '+c.name); };
  $('#instFormM').onsubmit = ev=>{ ev.preventDefault(); const f=new FormData(ev.target); const amt=Number(f.get('amount')||0); if(!amt) return;
    c.installments=c.installments||[]; c.installments.unshift({amount:amt,label:'Installment '+(c.installments.length+1),remarks:f.get('remarks')||'',receipt:f.get('receipt')||''});
    c.paid=(c.installments||[]).reduce((a,i)=>a+Number(i.amount||0),0);
    pushTimeline(c,'Payment received '+inr(amt)+(f.get('remarks')?' — '+f.get('remarks'):''));
    audit('Installment recorded', c.name+' • '+inr(amt));
    S.transactions.unshift({id:uid(),type:'Income',title:c.name+' — installment '+inr(amt),amount:amt,category:'Consultancy Fees'});
    save(); renderClients(); renderFinance(); renderKPIs(); showClientProfile(c); toast('💰 Payment recorded: '+inr(amt)); };
  const du=$('#docUploadM');
  if(du) du.onchange=()=>{ const names=[...du.files].map(f=>f.name); if(!names.length) return;
    c.uploads=[...(c.uploads||[]), ...names]; pushTimeline(c,'Documents uploaded: '+names.join(', '));
    audit('Documents uploaded', c.name+' • '+names.length+' file(s)'); save(); showClientProfile(c); toast('📎 '+names.length+' document(s) attached to '+c.name); };
}
function showClientChecklist(client){
  const c=countryObj(client.country);
  openModal(`<h3>${c.flag} ${esc(client.name)} — ${esc(c.name)} Checklist</h3>
  <p class="body-text"><b>${esc(client.visaType)}</b> • Stage: ${esc(client.stage)}\nStatus note: ${esc(client.docs||'—')}\nProcessing (indicative): ${esc(c.processing)} | Funds: ${esc(c.funds)}</p>
  ${c.docs.map(d=>`<label class="check-item" style="font-weight:400;color:var(--ink);text-transform:none;letter-spacing:0;font-size:13px"><input type="checkbox"> ${esc(d)}</label>`).join('')}
  <p class="body-text"><b>Legal tip (CLO):</b> ${esc(c.tips)}\nAlways verify the live embassy checklist before filing.</p>
  <div class="btn-row"><a class="btn btn-green" target="_blank" rel="noopener" href="${waLink(client.phone,'Hello '+client.name.split(' ')[0]+', here is your '+c.name+' document checklist. Please submit at the earliest.')}">💬 Send Checklist on WhatsApp</a><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`);
}
function buildReport(type){
  const s=companySnapshot(); const t=totals(); const co=S.settings.company||'Eurocareer';
  const date=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  const head=`${co.toUpperCase()} — AI ${type.toUpperCase()} REPORT\n${date}\nWhatsApp +48 729 450 193 • eurocareerhub@proton.me • ${S.settings.address||''}\n${'='.repeat(52)}`;
  if(type==='daily') return `${head}\n\n👔 CEO SUMMARY\n${s.totalClients} clients | ${s.inProc} files in process | ${s.leads} new leads | Fees collected ${inr(s.collected)} | Pending ${inr(s.pending)}\n\n🎯 TODAY'S PRIORITIES\n${S.tasks.filter(x=>x.status!=='done').slice(0,8).map(x=>`• [${x.priority}] ${x.title} — ${x.assignee}`).join('\n')||'• No open tasks'}\n\n⚙️ OPERATIONS (COO)\n${S.clients.filter(c=>['Documents Requested','Documents Received','Document Verification','Application Preparation','Submitted','Biometrics / Interview'].includes(c.stage)).map(c=>`• ${c.name} (${c.country}) — ${c.stage}: ${c.docs||''}`).join('\n')||'• No active processing files'}\n\n💰 FINANCE (CFO)\nIncome ${inr(t.income)} | Expenses ${inr(t.expense)} | Net ${inr(t.profit)}\nPending fees: ${S.clients.filter(c=>Number(c.fee)>Number(c.paid)).map(c=>`${c.name} ${inr(c.fee-c.paid)}`).join(', ')||'None'}\n\n📣 MARKETING (CMO)\n${S.posts.length} posts approved in queue. This week: Poland work reel, Germany APS carousel, Schengen checklist post, Saturday WhatsApp broadcast (Free Counseling Sunday).\n\n⚖️ COMPLIANCE (CLO)\nVerify embassy checklists before filing. Flag refusal-risk files early.\n\n— Generated by Eurocareer AI OS (Built-in Engine, ₹0)`;
  if(type==='weekly') return `${head}\n\n📅 WEEKLY REVIEW\n\nWins:\n• Files advanced this week: see Deliverables in pipeline\n• Content published: ${S.posts.length} approved posts in queue\n• Collections: ${inr(s.collected)} with ${inr(s.pending)} outstanding\n\nWatch-outs:\n• ${s.highTasks} high-priority tasks still open\n• Document delays are the #1 visa risk — chase daily\n\nNext week plan (CEO):\n1) 2 university webinars (suppliers)\n2) Referral push — approved clients ask for 2 referrals each\n3) Clearing pending fees before new filing batch\n\nDepartment scores: CEO 92 • CFO 89 • COO 90 • CTO 88 • CMO 91 • CLO 94 • CHRO 87 • CPO 90 (avg ${Math.round(EXECUTIVES.reduce((a,x)=>a+x.score,0)/EXECUTIVES.length)}%)`;
  if(type==='finance') return `${head}\n\n💰 CFO FINANCE REPORT\nRecorded Income: ${inr(t.income)}\nRecorded Expenses: ${inr(t.expense)}\nNet: ${inr(t.profit)}\nClient Fees Collected: ${inr(s.collected)} | Pending: ${inr(s.pending)} from ${s.pendingClients} clients\n\nTransactions:\n${S.transactions.slice().reverse().map(x=>`• ${x.type==='Income'?'+':'−'} ${inr(x.amount)} — ${x.title} (${x.category})`).join('\n')}\n\nCFO Advice: Collect pending before filing. Keep ad spend ≤10% of monthly collections. Track university commissions separately — they are pure growth income.`;
  if(type==='marketing') return `${head}\n\n📣 CMO MARKETING REPORT\nOpen leads now: ${s.leads} | Approved post queue: ${S.posts.length}\n\nThis week's calendar:\n${S.calendar.map(c=>`• ${c.day}: ${c.title} (${c.platform}) — ${c.owner}`).join('\n')}\n\nCampaigns:\n${CAMPAIGNS.map(c=>`• ${c.title} — ${c.stat}`).join('\n')}\n\nWeekly priorities: 3 reels, 2 trust posts, 1 webinar, Saturday WhatsApp broadcast. Every content ends with ONE CTA — book free counseling.`;
  return `${head}\n\n🧑‍🎓 CLIENTS & PIPELINE\nTotal clients: ${s.totalClients}\n${S.clients.map(c=>`• ${c.name} — ${c.country} • ${c.visaType} • ${c.stage} • Fee ${inr(c.fee)} (paid ${inr(c.paid)})`).join('\n')}\n\nSuppliers/Partners: ${S.suppliers.length}\n${S.suppliers.map(x=>`• ${x.name} (${x.type})`).join('\n')}`;
}

/* ============ ACTIONS ============ */
function addActivity(icon,text){ S.activity.unshift({icon,text,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}); S.activity=S.activity.slice(0,20); save(); renderActivity(); }
function autoTasksFromClients(silent){
  let added=0;
  const push=(title,assignee,priority,note)=>{ if(S.tasks.some(t=>t.title===title)) return; S.tasks.unshift({id:uid()+added,title,assignee,priority,due:'Today',status:'todo',note}); added++; };
  S.clients.forEach(c=>{
    if(Number(c.fee)>Number(c.paid)) push(`Collect balance fee — ${c.name} ${inr(c.fee-c.paid)}`,'Diya Shah','High',`${c.country} • Finance`);
    if(['Documents Requested','Document Verification','Documents Received'].includes(c.stage)) push(`${c.name} — chase pending documents`,'Devang Shah', ['Germany','Poland','Netherlands','Italy'].includes(c.country)?'High':'Medium', `${c.country} • ${c.docs||''}`);
    if(['New Enquiry','Lead Qualification'].includes(c.stage)) push(`First counseling call — ${c.name} (${c.country})`,'Riya Bhatt','High','New lead • WhatsApp');
    if(c.stage==='Submitted') push(`${c.name} — confirm biometrics appointment`,'Meera Nair','Medium',`${c.country} • Submitted`);
  });
  push('Publish today\'s Instagram reel + story poll','Zara Khan','Medium','Marketing');
  push('WhatsApp broadcast: Free Counseling Sunday','Harsh Vora','Medium','Marketing');
  save(); renderTasks(); renderToday(); renderKPIs();
  if(!silent) toast(added?`✨ AI created ${added} priority tasks from your client pipeline`:'✅ Already up to date — no new tasks needed');
  return added;
}
function exportCSV(){
  const rows=[['Name','Phone','Email','Country','Visa Type','Stage','Fee','Paid','Pending','Docs'],...S.clients.map(c=>[c.name,c.phone,c.email,c.country,c.visaType,c.stage,c.fee,c.paid,Math.max(0,(c.fee||0)-(c.paid||0)),c.docs||''])];
  const csv=rows.map(r=>r.map(x=>`"${String(x??'').replace(/"/g,'""')}"`).join(',')).join('\n');
  const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([csv],{type:'text/csv'})); a.download='eurocareer-clients.csv'; a.click();
  toast('⬇ Client list exported as CSV');
}

document.addEventListener('click', async e=>{
  const el=e.target.closest('[data-action]'); if(!el) return;
  const act=el.dataset.action, id=Number(el.dataset.id);
  if(act==='exec-brief'){
    const ex=EXECUTIVES.find(x=>x.id===el.dataset.id);
    openModal(`<h3>${ex.emoji} ${esc(ex.name)} — Department Brief</h3><p class="body-text">Preparing live brief...</p>`);
    const txt=await askAI(ex.id, `Give me your department status report and today's action plan. Focus: ${ex.reports}`);
    openModal(`<h3>${ex.emoji} ${esc(ex.name)} — Department Brief</h3><div class="body-text">${esc(txt)}</div>
      <div class="btn-row"><button class="btn btn-primary" id="briefToTask">＋ Turn into Task</button><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`);
    const b=$('#briefToTask'); if(b) b.onclick=()=>{ S.tasks.unshift({id:uid(),title:`${ex.name.split(' ')[0]} — act on today's brief`,assignee:ex.name,priority:'High',due:'Today',status:'todo',note:ex.reports}); save(); renderTasks(); renderToday(); renderKPIs(); closeModal(); switchView('tasks'); toast('✅ Brief converted to a task for '+ex.name); };
  }
  if(act==='exec-task'){
    const ex=EXECUTIVES.find(x=>x.id===el.dataset.id);
    openModal(`<h3>Assign to ${esc(ex.name)}</h3><form id="assignForm"><label>Task title</label><input name="title" class="full" value="${esc(ex.reports)} — complete today" required><label>Priority</label><select name="priority" class="full"><option>High</option><option selected>Medium</option><option>Low</option></select><div class="btn-row"><button class="btn btn-primary">Assign Task</button><button type="button" class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Cancel</button></div></form>`);
    $('#assignForm').onsubmit=ev=>{ ev.preventDefault(); const f=new FormData(ev.target); S.tasks.unshift({id:uid(),title:f.get('title'),assignee:ex.name,priority:f.get('priority'),due:'Today',status:'todo',note:ex.role}); save(); renderTasks(); renderToday(); renderKPIs(); closeModal(); switchView('tasks'); toast('✅ Task assigned to '+ex.name); };
  }
  if(act==='client-view'){ const c=S.clients.find(x=>x.id===id); if(c) showClientProfile(c); }
  if(act==='approval-decide'){ const a=S.approvals.find(x=>x.id===id); if(a){ a.status=el.dataset.dec; audit('Approval '+a.status, a.title); addActivity(a.status==='approved'?'✅':'⛔', `Owner ${a.status}: ${a.title}`); save(); renderApprovals(); renderKPIs(); toast((a.status==='approved'?'✅ Approved: ':'⛔ Rejected: ')+a.title); } }
  if(act==='vacancy-match'){ const v=S.vacancies.find(x=>x.id===id); if(v){ const pool=S.clients.filter(c=>c.country===v.country);
    S.tasks.unshift({id:uid(),title:`Match candidates — ${v.role} (${v.country})`,assignee:'Kunal Patel',priority:'High',due:'Today',status:'todo',note:'Recruitment • '+v.employer});
    audit('Vacancy matching', v.role+' • '+v.country); save(); renderTasks();
    openModal(`<h3>🎯 Candidates for ${esc(v.role)} — ${esc(v.country)}</h3><p class="body-text">${pool.length?pool.map(c=>`• ${esc(candidateId(c))} ${esc(c.name)} — ${esc(c.stage)} • ${esc(c.experience||'')}`).join('\n'):'No candidate in CRM for '+esc(v.country)+' yet — Recruitment Manager will source via employer partners.'}\n\nTask created for Kunal Patel (Candidate Matcher). Openings: ${esc(v.openings||'—')} • ${esc(v.salary||'')}</p><div class="btn-row"><button class="btn btn-primary" onclick="document.getElementById('modalBackdrop').classList.remove('show');document.querySelector('[data-view=tasks]').click()">View Task Board</button><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`); } }
  if(act==='vacancy-delete'){ S.vacancies=S.vacancies.filter(x=>x.id!==id); audit('Vacancy deleted', String(id)); save(); renderVacancies(); toast('Vacancy removed'); }
  if(act==='inbox-task'){ const m=S.inbox[Number(el.dataset.idx)]; if(m){ S.tasks.unshift({id:uid(),title:'Email: '+m.subject,assignee:'Meera Nair',priority:'Medium',due:'Today',status:'todo',note:'From '+m.from}); audit('Task from email', m.subject); save(); renderTasks(); closeModal(); switchView('tasks'); toast('✅ Task created from email'); } }
  if(act==='owner-cmd'){ const q=el.dataset.q; switchView('dashboard'); $('#askInput').value=q; const sp=ownerCommandAnswer(q); $('#askAnswer').textContent=sp||'🤖 CEO coordinating...'; if(!sp) askAI('ceo',q).then(x=>{$('#askAnswer').textContent=x;}); window.scrollTo({top:0}); }
  if(act==='control-run'){ const m=CONTROL_MODULES.find(x=>x.id===el.dataset.id); openModal(`<h3>${m?m.icon:'🤖'} ${m?esc(m.title):'AI Module'}</h3><div class="body-text">${esc(controlOutput(el.dataset.id))}</div><div class="btn-row"><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`); }
  if(act==='task-move'){
    const t=S.tasks.find(x=>x.id===id); if(!t) return;
    const idx=TASK_COLS.findIndex(c=>c[0]===t.status); const ni=Math.min(3,Math.max(0,idx+Number(el.dataset.dir)));
    t.status=TASK_COLS[ni][0]; save(); renderTasks(); renderToday(); renderKPIs();
    if(t.status==='done'){ addActivity('✅',`Task completed: ${t.title} (${t.assignee})`); audit('Task completed', t.title); }
  }
  if(act==='task-delete'){ S.tasks=S.tasks.filter(x=>x.id!==id); save(); renderTasks(); renderToday(); renderKPIs(); toast('Task deleted'); }
  if(act==='client-delete'){ if(confirm('Delete this client?')){ const _cd=S.clients.find(x=>x.id===id); S.clients=S.clients.filter(x=>x.id!==id); audit('Client deleted', _cd?_cd.name:String(id)); save(); renderAllDash(); renderClients(); toast('Client deleted'); } }
  if(act==='client-advance'){
    const order=STAGES16;
    const c=S.clients.find(x=>x.id===id); if(!c) return;
    const i=order.indexOf(c.stage); if(i<order.length-1){ c.stage=order[i+1]; pushTimeline(c,'Stage moved to '+c.stage); audit('Stage changed', c.name+' → '+c.stage); save(); renderClients(); renderPipeline(); renderKPIs(); toast(`🎉 ${c.name} moved to ${c.stage}`); addActivity('🧑‍🎓',`${c.name} advanced to ${c.stage} (${c.country})`); }
    else toast('Already Completed 🎉');
  }
  if(act==='client-check'){ const c=S.clients.find(x=>x.id===id); if(c) showClientChecklist(c); }
  if(act==='client-email'){ const sel=$('#emailClient'); sel.value=String(id); updateEmailDraft(); switchView('email'); }
  if(act==='client-wa-inapp'){
    let w=S.waChats.find(x=>x.clientId===id);
    const c=S.clients.find(x=>x.id===id);
    if(!w && c){ w={id:uid(),clientId:id,name:c.name,phone:c.phone,preview:'New conversation',unread:0,messages:[{dir:'out',text:`Hello ${c.name.split(' ')[0]}! 👋 This is ${S.settings.company||'Eurocareer'}. How can I help you today?`,time:'now'}]}; S.waChats.unshift(w); }
    if(w){ S.activeWaId=w.id; w.unread=0; save(); renderWA(); renderKPIs(); switchView('whatsapp'); }
  }
  if(act==='supplier-delete'){ S.suppliers=S.suppliers.filter(x=>x.id!==id); save(); renderSuppliers(); toast('Supplier deleted'); }
  if(act==='wa-select'){ S.activeWaId=id; const w=S.waChats.find(x=>x.id===id); if(w) w.unread=0; save(); renderWA(); renderKPIs(); }
  if(act==='wa-template'){
    const w=activeWa(); const client=S.clients.find(c=>c.id===w.clientId)||{name:w.name,fee:0,paid:0};
    let txt=WA_TEMPLATES[Number(el.dataset.idx)][1]
      .replaceAll('{name}', (client.name||w.name).split(' ')[0])
      .replaceAll('{pending}', Math.max(0,Number(client.fee||0)-Number(client.paid||0)).toLocaleString('en-IN'));
    $('#waText').value=txt; $('#waText').focus(); toast('Template loaded — edit & send');
  }
  if(act==='post-delete'){ S.posts=S.posts.filter(x=>x.id!==id); save(); renderCalendar(); renderKPIs(); }
  if(act==='fin-delete'){ S.transactions=S.transactions.filter(x=>x.id!==id); save(); renderFinance(); toast('Transaction deleted'); }
  if(act==='inbox-open'){ const m=S.inbox[Number(el.dataset.idx)]; openModal(`<h3>📧 ${esc(m.subject)}</h3><p class="body-text"><b>From:</b> ${esc(m.from)} • ${esc(m.tag)}\n\n${esc(m.preview)}\n\n— AI Triage: ${m.tag==='New Lead'?'Assign to Riya Bhatt for first call within 30 minutes.':'Action logged for the concerned department.'}</p><div class="btn-row"><button class="btn btn-primary" data-action="inbox-task" data-idx="${el.dataset.idx}">✅ Create Task</button><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`); }
  if(act==='country-docs'){ const c=countryObj(el.dataset.name); openModal(`<h3>${c.flag} ${esc(c.name)} — Checklist</h3><p class="body-text"><b>${esc(c.types)}</b>\nProcessing: ${esc(c.processing)} | Intake: ${esc(c.intake)}\nFunds: ${esc(c.funds)}</p>${c.docs.map(d=>`<label class="check-item" style="font-weight:400;color:var(--ink);text-transform:none;font-size:13px"><input type="checkbox"> ${esc(d)}</label>`).join('')}<p class="body-text"><b>Tip:</b> ${esc(c.tips)}</p><div class="btn-row"><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`); }
  if(act==='country-marketing'){ $('#mCountry').value=el.dataset.name; switchView('marketing'); generatePost(); }
});

/* ============ WIRING ============ */
function updateEmailDraft(){
  const cid=Number($('#emailClient').value); const client=S.clients.find(c=>c.id===cid)||S.clients[0];
  const d=generateEmail($('#emailPurpose').value, client);
  $('#emailSubject').value=d.subject; $('#emailBody').value=d.body;
  $('#sendEmailBtn').href=`mailto:${client?.email||''}?subject=${encodeURIComponent(d.subject)}&body=${encodeURIComponent(d.body)}`;
}
function generatePost(){
  const txt=generateSocial($('#mCountry').value, $('#mTopic').value, $('#mPlatform').value, $('#mType').value);
  $('#mOutput').value=txt; return txt;
}
function renderAllDash(){ renderKPIs(); renderApprovals(); renderChart(); renderPipeline(); renderBoard(); renderToday(); renderActivity(); renderExecs(); }

async function sbFetch(path, opts={}){
  const url=(S.settings.sbUrl||'').replace(/\/$/,''); const key=S.settings.sbKey||'';
  if(!url||!key) throw new Error('Supabase not configured — paste URL + publishable key in Settings');
  const r=await fetch(url+'/rest/v1/'+path,{...opts, headers:{apikey:key, Authorization:'Bearer '+key, 'Content-Type':'application/json', Prefer:'resolution=merge-duplicates,return=minimal'}});
  if(!r.ok) throw new Error('Supabase '+r.status+' — run supabase-schema.sql in SQL Editor first');
  return r;
}
async function sbSyncNow(){
  try{
    const snap=JSON.parse(JSON.stringify(S)); if(snap.settings){ delete snap.settings.aiKey; snap.settings.sbKey=''; }
    await sbFetch('visa_os_snapshots',{method:'POST', body:JSON.stringify({id:'eurocareer-main', payload:snap, updated_at:new Date().toISOString()})});
    audit('Cloud sync','Snapshot uploaded to Supabase'); save();
    const st=$('#sbStatus'); if(st) st.textContent='☁️ Synced just now • '+new Date().toLocaleString('en-IN');
    toast('☁️ Synced to Supabase cloud!');
  }catch(e){ const st=$('#sbStatus'); if(st) st.textContent='⚠️ Sync failed: '+e.message; toast('⚠️ '+e.message); }
}
async function sbRestore(){
  try{
    const r=await sbFetch('visa_os_snapshots?id=eq.eurocareer-main&select=payload,updated_at');
    const rows=await r.json(); const row=rows&&rows[0];
    if(!row||!row.payload){ toast('No cloud snapshot yet — tap Sync to Cloud first'); return; }
    if(!confirm('Restore from cloud snapshot ('+row.updated_at+')? Current local data will be replaced.')) return;
    const keepKey=S.settings.aiKey, keepSb=S.settings.sbKey;
    Object.assign(S, row.payload); S.settings.aiKey=keepKey||''; S.settings.sbKey=keepSb||S.settings.sbKey;
    audit('Cloud restore','Snapshot from '+row.updated_at); save(); location.reload();
  }catch(e){ const st=$('#sbStatus'); if(st) st.textContent='⚠️ Restore failed: '+e.message; toast('⚠️ '+e.message); }
}
function init(){
  $('#todayDate').textContent=new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long',year:'numeric'});
  // Populate selects
  const staffOpts=allStaff().map(s=>`<option value="${esc(s.name)}">${esc(s.name)} — ${esc(s.role)}</option>`).join('');
  $('#taskAssignee').innerHTML=staffOpts;
  $('#askAgent').innerHTML=`<option value="auto">🤖 Ask Best Executive</option>`+EXECUTIVES.map(e=>`<option value="${e.id}">${e.emoji} ${esc(e.name)} (${e.role.split('—')[0].trim()})</option>`).join('');
  const countryOpts=COUNTRIES.map(c=>`<option>${esc(c.name)}</option>`).join('');
  $('#clientCountry').innerHTML=countryOpts; $('#mCountry').innerHTML=countryOpts;
  $('#emailClient').innerHTML=S.clients.map(c=>`<option value="${c.id}">${esc(c.name)} — ${esc(c.country)}</option>`).join('');

  fillSettings();
  renderAllDash(); renderDepts(); renderTasks(); renderClients(); renderSuppliers(); renderWA(); renderInbox(); renderCalendar(); renderCampaigns(); renderIgTemplates(); renderCampaignTracker(); renderFinance(); renderCountries(); renderVacancies(); renderControl(); renderProductivity(); renderAudit();

  // Nav
  $$('.nav-btn').forEach(b=>b.onclick=()=>switchView(b.dataset.view));
  $('#menuBtn').onclick=()=>$('#sidebar').classList.toggle('open');
  $('#modalClose').onclick=closeModal;
  $('#modalBackdrop').addEventListener('click', e=>{ if(e.target.id==='modalBackdrop') closeModal(); });

  // Top actions
  $('#quickAddBtn').onclick=()=>{ switchView('clients'); setTimeout(()=>document.querySelector('#clientForm input[name=name]')?.focus(),60); };
  $('#briefingBtn').onclick=async ()=>{
    openModal(`<h3>☀️ Morning Briefing — ${esc(S.settings.company||'Eurocareer')}</h3><p class="body-text">Board is assembling...</p>`);
    const txt=await askAI('ceo', "Give me today's morning briefing: company status, urgent follow-ups, finance, marketing plan and today's priorities.");
    openModal(`<h3>☀️ Morning Briefing</h3><div class="body-text">${esc(txt)}</div><div class="btn-row"><button class="btn btn-primary" id="briefTasks">✨ Create Today's Tasks</button><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`);
    $('#briefTasks').onclick=()=>{ autoTasksFromClients(); closeModal(); switchView('tasks'); };
  };
  $('#boardBtn').onclick=()=>{ renderBoard(); toast('👔 Board meeting minutes updated on dashboard'); addActivity('👔','Executive board meeting completed — orders issued to all departments.'); };
  $('#simulateBtn').onclick=()=>{ for(let i=0;i<4;i++) S.activity.unshift(randomActivity()); S.activity=S.activity.slice(0,20); save(); renderActivity(); toast('⚡ Your AI team worked for the day — see Live Activity'); };
  $('#autoTasksBtn').onclick=()=>autoTasksFromClients();
  $('#genDailyBtn').onclick=()=>{ const n=autoTasksFromClients(true); toast(n?`✨ COO generated ${n} tasks for today`:'✅ Today\'s plan is already on the board'); };

  // Ask AI
  const doAsk=async q=>{
    const box=$('#askAnswer'); box.textContent='🤖 Thinking...';
    const _query=q||$('#askInput').value||"Give me today's company status report";
    const _special=ownerCommandAnswer(_query);
    box.textContent=_special||await askAI($('#askAgent').value, _query);
  };
  $('#askBtn').onclick=()=>doAsk();
  $('#askInput').addEventListener('keydown', e=>{ if(e.key==='Enter') doAsk(); });
  $$('.chip[data-q]').forEach(ch=>ch.onclick=()=>{ $('#askInput').value=ch.dataset.q; doAsk(ch.dataset.q); });

  // Global search
  $('#globalSearch').addEventListener('keydown', e=>{
    if(e.key!=='Enter') return; const q=e.target.value.toLowerCase().trim(); if(!q) return;
    const cs=S.clients.filter(c=>`${c.name} ${c.country} ${c.stage}`.toLowerCase().includes(q));
    const ts=S.tasks.filter(t=>t.title.toLowerCase().includes(q));
    const ss=S.suppliers.filter(s=>s.name.toLowerCase().includes(q));
    openModal(`<h3>🔍 Results for “${esc(q)}”</h3><div class="body-text">${cs.map(c=>`🧑‍🎓 <b>${esc(c.name)}</b> — ${esc(c.country)} • ${esc(c.stage)}`).join('\n')||'No matching clients.'}\n\n${ts.map(t=>`✅ ${esc(t.title)} — ${esc(t.assignee)}`).join('\n')||'No matching tasks.'}\n\n${ss.map(s=>`🤝 ${esc(s.name)} — ${esc(s.type)}`).join('\n')||'No matching suppliers.'}</div><div class="btn-row"><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`);
  });

  // Tasks form
  $('#taskForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    S.tasks.unshift({id:uid(),title:f.get('title'),assignee:f.get('assignee'),priority:f.get('priority'),due:f.get('due')||'Today',status:'todo',note:'Manual task'});
    save(); e.target.reset(); renderTasks(); renderToday(); renderKPIs(); toast('✅ Task added to board'); };
  // Clients form + filters
  $('#clientForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    const _paid0=Number(f.get('paid')||0);
    const c={id:uid(),name:f.get('name'),phone:normPhone(f.get('phone'))||f.get('phone'),email:f.get('email'),country:f.get('country'),visaType:f.get('visaType'),stage:f.get('stage'),fee:Number(f.get('fee')||0),paid:_paid0,docs:'New client — checklist to send',joined:new Date().toLocaleDateString('en-IN',{month:'short',year:'numeric'}),source:f.get('source')||'',agent:f.get('agent')||'',priority:f.get('priority')||'Normal',education:f.get('education')||'',experience:'',installments:_paid0?[{amount:_paid0,label:'Initial payment',remarks:'',receipt:''}]:[],timeline:[{text:'Candidate profile created',time:'Today'}]};
    S.clients.unshift(c); S.waChats=S.waChats||[]; if(c.phone && !S.waChats.some(w=>w.clientId===c.id)){ const _wch={id:uid(),clientId:c.id,name:c.name,phone:c.phone,preview:'New candidate',unread:0,messages:[]}; S.waChats.unshift(_wch); S.activeWaId=_wch.id; }
    audit('Client created', c.name+' • '+candidateId(c)+' • '+c.country);
    S.tasks.unshift({id:uid(),title:`Welcome & counseling — ${c.name} (${c.country})`,assignee:'Riya Bhatt',priority:'High',due:'Today',status:'todo',note:'New client onboarding'});
    save(); e.target.reset(); renderClients(); renderAllDash(); renderTasks(); renderWA();
    $('#emailClient').innerHTML=S.clients.map(x=>`<option value="${x.id}">${esc(x.name)} — ${esc(x.country)}</option>`).join('');
    toast(`🎉 ${c.name} added! Welcome task assigned to Riya Bhatt.`); addActivity('🧑‍🎓',`New client added: ${c.name} (${c.country} • ${c.visaType})`);
  };
  $('#clientSearch').addEventListener('input', renderClients);
  $('#clientFilterStage').addEventListener('change', renderClients);
  $('#exportClientsBtn').onclick=exportCSV;

  // Suppliers
  $('#supplierForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    S.suppliers.unshift({id:uid(),name:f.get('name'),type:f.get('type'),contact:f.get('contact'),phone:f.get('phone'),commission:f.get('commission'),note:'Partner',country:f.get('country')||'',score:f.get('score')?Number(f.get('score')):0,expiry:f.get('expiry')||''}); audit('Supplier added', f.get('name'));
    save(); e.target.reset(); renderSuppliers(); toast('🤝 Supplier added'); };

  // Vacancies
  $('#vacancyForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    S.vacancies.unshift({id:uid(),employer:f.get('employer'),country:f.get('country'),role:f.get('role'),openings:f.get('openings')||1,salary:f.get('salary')||'As per contract',status:f.get('status')});
    audit('Vacancy added', f.get('role')+' • '+f.get('country')); save(); e.target.reset(); renderVacancies(); toast('💼 Vacancy added — use Match Candidates'); };
  // WhatsApp send
  $('#waForm').onsubmit=e=>{ e.preventDefault(); const txt=$('#waText').value.trim(); if(!txt) return;
    const w=activeWa(); if(!w){ toast('No chat yet — add a client in Clients CRM first, then open WhatsApp'); return; }
    const client=S.clients.find(c=>c.id===w.clientId);
    pushTimeline(client, 'WhatsApp sent: '+txt.slice(0,70));
    w.messages.push({dir:'out',text:txt,time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})});
    w.preview=txt.slice(0,42); $('#waText').value=''; save(); renderWA();
    setTimeout(()=>{ w.messages.push({dir:'in',text:simulatedClientReply(txt, client),time:new Date().toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}); w.unread=1; save(); renderWA(); renderKPIs(); toast('💬 Client replied — use ✨ AI Draft Reply for the perfect response'); },1100);
  };

  // Email
  $('#emailClient').onchange=updateEmailDraft; $('#emailPurpose').onchange=updateEmailDraft;
  $('#genEmailBtn').onclick=()=>{ updateEmailDraft(); toast('✨ Email drafted by AI — review before sending'); };
  $('#copyEmailBtn').onclick=()=>{ navigator.clipboard?.writeText(`Subject: ${$('#emailSubject').value}\n\n${$('#emailBody').value}`); toast('📋 Email copied'); };
  const _esb=$('#emailSummaryBtn'); if(_esb) _esb.onclick=()=>{ const tags={}; S.inbox.forEach(m=>tags[m.tag]=(tags[m.tag]||0)+1);
    openModal(`<h3>📊 Daily Email Summary</h3><p class="body-text">${Object.entries(tags).map(([k,v])=>`• ${k}: ${v}`).join('\n')}\n\nUnanswered in inbox: ${S.inbox.length}\nAI triage: New Lead → Riya Bhatt (30-min SLA) • Appointment → Meera Nair • University/Employer → Visa Ops / Procurement\n\nTip: open any email → Create Task to convert it into tracked work.</p><div class="btn-row"><button class="btn btn-ghost" onclick="document.getElementById('modalBackdrop').classList.remove('show')">Close</button></div>`); };
  $('#emailSubject').addEventListener('input', updateEmailDraft); $('#emailBody').addEventListener('input', ()=>{ const client=S.clients.find(c=>c.id===Number($('#emailClient').value)); $('#sendEmailBtn').href=`mailto:${client?.email||''}?subject=${encodeURIComponent($('#emailSubject').value)}&body=${encodeURIComponent($('#emailBody').value)}`; });
  updateEmailDraft();

  // Marketing
  $('#genPostBtn').onclick=()=>{ generatePost(); toast('✨ Content generated — copy or approve to queue'); };
  $('#copyPostBtn').onclick=()=>{ navigator.clipboard?.writeText($('#mOutput').value); toast('📋 Copied — paste into your social app'); };
  $('#queuePostBtn').onclick=()=>{ const txt=$('#mOutput').value.trim()||generatePost();
    S.posts.unshift({id:uid(),platform:$('#mPlatform').value,title:`${$('#mCountry').value} — ${$('#mType').value}`,text:txt,status:'Approved • '+new Date().toLocaleDateString('en-IN',{weekday:'short',day:'numeric',month:'short'})});
    save(); renderCalendar(); renderKPIs(); toast('✅ Approved! Added to post queue'); };
  const _epb=$('#exportPostsBtn'); if(_epb) _epb.onclick=()=>{ const txt=S.posts.map((pn,i)=>`POST ${i+1} [${pn.platform}] ${pn.title}\nStatus: ${pn.status}\n\n${pn.text}`).join('\n\n---\n\n')||'No approved posts yet — generate one above.'; const a=document.createElement('a'); a.href=URL.createObjectURL(new Blob([txt],{type:'text/plain'})); a.download='eurocareer-post-queue.txt'; a.click(); toast('⬇ Post queue exported — schedule free in Meta Business Suite'); };
  $('#genCalendarBtn').onclick=()=>{ S.calendar=defaultCalendar(); save(); renderCalendar(); toast('🗓️ New 7-day content calendar generated by CMO'); };
  generatePost();

  // Import Center (Excel/CSV/PDF bulk upload)
  const _impEnt=$('#importEntity');
  if(_impEnt){ impUpdateHint(); _impEnt.onchange=impUpdateHint; }
  const _impForm=$('#importForm');
  if(_impForm) _impForm.onsubmit=async e=>{
    e.preventDefault();
    const f=$('#importFile')?.files?.[0];
    if(!f){ toast('Choose a file first (.xlsx / .csv / .pdf)'); return; }
    try{
      $('#importPreview').innerHTML='<div class="empty">⏳ Reading file…</div>';
      await impHandleFile($('#importEntity').value, f);
    }catch(err){
      $('#importPreview').innerHTML=`<div class="empty">⚠️ Import failed: ${esc(err.message||err)}<br><small>Tip: use the CSV template below, or in Excel use Save As → .xlsx or .csv.</small></div>`;
      toast('Import failed — see message');
    }
  };
  const _impTpl=$('#importTemplateBtn');
  if(_impTpl) _impTpl.onclick=()=>impDownloadTemplate($('#importEntity').value);

  // AI Media Studio (recognise / summarise / poster / video / captions)
  try{ const _lg=new Image(); _lg.src='assets/logo.png'; mediaState.logo=_lg; }catch(e){}
  const _ms=$('#mediaSourceType');
  if(_ms){ mediaTogglePanels(); _ms.onchange=mediaTogglePanels; }
  const _mv=$('#mediaVideoUrl');
  if(_mv) _mv.addEventListener('input', mediaTogglePanels);
  const _mimg=$('#mediaImageFile');
  if(_mimg) _mimg.onchange=()=>mediaOnImageFile(_mimg.files[0]);
  const _mpdf=$('#mediaPdfFile');
  if(_mpdf) _mpdf.onchange=()=>mediaOnPdfFile(_mpdf.files[0]);
  const _ma=$('#mediaAnalyseBtn'); if(_ma) _ma.onclick=mediaAnalyse;
  const _mg=$('#mediaGenImageBtn'); if(_mg) _mg.onclick=mediaGeneratePoster;
  const _mgv=$('#mediaGenVideoBtn'); if(_mgv) _mgv.onclick=mediaGenerateVideo;
  const _mc=$('#mediaCaptionBtn'); if(_mc) _mc.onclick=mediaGenerateCaption;
  const _mq=$('#mediaQueueBtn'); if(_mq) _mq.onclick=mediaQueueCaption;
  const _mcp=$('#mediaCopyCaptionBtn');
  if(_mcp) _mcp.onclick=()=>{ navigator.clipboard?.writeText($('#mediaCaption').value); toast('📋 Caption copied'); };
  renderMediaLibrary();

  // Campaign tracker
  const _cf=$('#campaignForm'); if(_cf) _cf.onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    S.campaigns.unshift({id:uid(),name:f.get('name'),platform:f.get('platform'),spend:Number(f.get('spend')||0),leads:Number(f.get('leads')||0),converted:Number(f.get('converted')||0)});
    audit('Campaign added', f.get('name')); save(); e.target.reset(); renderCampaignTracker(); toast('📈 Campaign tracked — CPL updated'); };
  // Finance
  $('#finForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    const _amt=Number(f.get('amount')); S.transactions.unshift({id:uid(),type:f.get('type'),title:f.get('title'),amount:_amt,category:f.get('category'),date:new Date().toISOString()});
    if(f.get('type')==='Expense'&&_amt>=50000&&S.settings.secPayments!==false) createApproval('Expense approval: '+f.get('title'),'CFO Priya Shah', inr(_amt)+' • '+f.get('category')+' — please review before processing.');
    audit('Transaction', f.get('type')+' '+inr(_amt)+' — '+f.get('title')); save(); e.target.reset(); renderFinance(); renderKPIs(); renderApprovals(); toast('💰 Transaction recorded'+(_amt>=50000&&f.get('type')==='Expense'?' — approval sent to Owner Queue':'')); };

  // Commissions
  const _comf=$('#commissionForm'); if(_comf) _comf.onsubmit=e=>{ e.preventDefault(); const c=S.clients.find(x=>x.id===Number($('#commissionClient').value)); const pct=Number($('#commissionPct').value||0); if(!c||!pct){toast('Select client & %');return;}
    const amount=Math.round(Number(c.paid||0)*pct/100); const rec={id:uid(),client:c.name,agent:c.agent||c.source||'Referral Agent',pct,amount,date:new Date().toLocaleDateString('en-IN',{day:'numeric',month:'short',year:'numeric'})};
    S.commissions.unshift(rec); audit('Commission calculated', rec.agent+' • '+inr(amount)+' for '+c.name); save(); renderCommissions();
    const o=$('#commissionOutput'); o.style.display='block'; o.textContent=`🤝 CFO Priya: commission for ${rec.agent} on ${c.name} = ${pct}% of collected ${inr(c.paid)} = ${inr(amount)}. Saved.`; toast('🤝 Commission saved: '+inr(amount)); };
  // Control Tower: KB search + meeting assistant
  const _kbBtn=$('#kbBtn'); if(_kbBtn) _kbBtn.onclick=()=>{
    const q=($('#kbInput').value||'').toLowerCase(); const hits=KB_SOPS.filter(x=>`${x.k} ${x.t}`.toLowerCase().includes(q));
    $('#kbOutput').textContent=hits.length? hits.map(x=>x.t).join('\n\n') : 'No SOP matched “'+q+'”. Try: Poland, blocked account, fee, WhatsApp, Schengen.';
  };
  const _mb=$('#meetingBtn'); if(_mb) _mb.onclick=()=>{
    const open=S.tasks.filter(x=>x.status!=='done');
    $('#meetingOutput').value=`DAILY STANDUP — ${new Date().toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})}\n\nDECISIONS / BOARD:\n${boardItems().map(b=>'• '+b.name+': '+b.text).join('\n')}\n\nACTION POINTS (${open.length} open):\n${open.slice(0,8).map(x=>`• [${x.priority}] ${x.title} — ${x.assignee} (${x.due||'Today'})`).join('\n')||'• None'}\n\nPENDING OWNER APPROVALS: ${S.approvals.filter(a=>a.status==='pending').length}\n\n— Minutes by AI Meeting Assistant (Admin Dept)`;
    toast('🎙️ Minutes generated');
  };
  const _mtb=$('#meetingTaskBtn'); if(_mtb) _mtb.onclick=()=>{ const n=autoTasksFromClients(true); toast(n?`✅ ${n} action task(s) added to board`:'✅ Action points already on the board — nothing new'); if(n) switchView('tasks'); };
  // Reports
  $$('[data-report]').forEach(b=>b.onclick=()=>{ $('#reportOutput').value=buildReport(b.dataset.report); toast('📊 Report generated from live data'); });
  $('#reportOutput').value=buildReport('daily');
  $('#copyReportBtn').onclick=()=>{ navigator.clipboard?.writeText($('#reportOutput').value); toast('📋 Report copied'); };
  $('#printReportBtn').onclick=()=>window.print();

  // Settings
  $('#settingsForm').onsubmit=e=>{ e.preventDefault(); const f=new FormData(e.target);
    S.settings.company=f.get('company'); S.settings.phone=normPhone(f.get('phone'))||f.get('phone'); S.settings.email=f.get('email'); S.settings.city=f.get('city'); S.settings.address=f.get('address')||S.settings.address; S.settings.facebook=f.get('facebook')||S.settings.facebook; S.settings.instagram=f.get('instagram')||S.settings.instagram; S.settings.google=f.get('google')||S.settings.google;
    audit('Settings updated', f.get('company')||'Company'); save(); fillSettings(); renderWA(); toast('💾 Company settings saved'); };
  $('#resetBtn').onclick=()=>{ if(confirm('Reset ALL data and start fresh? This clears this browser copy (cloud snapshot unchanged).')){ localStorage.removeItem(LS_KEY); location.reload(); } };
  $('#saveAiBtn').onclick=()=>{ S.settings.aiProvider=$('#aiProvider').value; S.settings.aiKey=$('#aiKey').value.trim(); save(); renderFreeAiStatus(); toast('🤖 AI setting saved (key stays in your browser only)'); };
  $('#testAiBtn').onclick=async ()=>{ S.settings.aiProvider=$('#aiProvider').value; S.settings.aiKey=$('#aiKey').value.trim(); save();
    if(S.settings.aiProvider==='builtin'||(S.settings.aiProvider!=='ollama'&&!S.settings.aiKey)){ toast('✅ Built-in Engine test passed — ₹0, ready!'); return; }
    toast('Testing free provider...');
    const t=await askAI('ceo','Say hello in one line and confirm you are online.');
    toast('✅ Provider responded'); $('#freeAiStatus').innerHTML='✅ <b>Free provider responding!</b><br><small>'+esc(t.slice(0,220))+'</small>';
  };
  const _ssb=$('#saveSecurityBtn'); if(_ssb) _ssb.onclick=()=>{ ['secPayments','secLegal','secPublish','secCommit'].forEach(k=>{ const el=document.getElementById(k); S.settings[k]=el?el.checked:true; }); audit('Security rules updated','Approval gates saved by owner'); save(); toast('🛡️ Security rules saved — AI approval gates updated'); };
  $('#saveSbBtn').onclick=()=>{ S.settings.sbUrl=$('#sbUrl').value.trim(); S.settings.sbKey=$('#sbKey').value.trim(); save(); renderFreeAiStatus(); toast('🗄️ Supabase config saved — now tap Sync to Cloud'); };
  const _syb=$('#sbSyncBtn'); if(_syb) _syb.onclick=sbSyncNow;
  const _srb=$('#sbRestoreBtn'); if(_srb) _srb.onclick=sbRestore;
}
document.addEventListener('DOMContentLoaded', init);
