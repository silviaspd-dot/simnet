'use strict';
/* ================= INISIALISASI ================= */
function boot(){
  buildPalette();bindCanvas();bindModal();bindGlobal();bindPanelExtras();
  loadProfile();
  let loaded=false;
  try{loaded=loadLocal()}catch(e){}
  if(!loaded||!S.devices.length){loadTemplate('lan',true)}
  if(typeof asesInit==='function')asesInit();
  if(typeof cbtInit==='function')cbtInit();
  markTabs();markPalette();setTool('select');
  afterChange();
  requestAnimationFrame(()=>requestAnimationFrame(fitView));
  window.addEventListener('resize',()=>{if(UI.view==='2d')render2D()});
}
boot();
