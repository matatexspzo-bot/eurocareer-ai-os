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
