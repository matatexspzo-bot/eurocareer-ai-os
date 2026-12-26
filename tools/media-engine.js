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
