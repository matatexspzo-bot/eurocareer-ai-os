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

