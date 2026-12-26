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

