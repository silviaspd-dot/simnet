'use strict';
/* ================= UI CORE ================= */
const $=(s,r)=>(r||document).querySelector(s),$$=(s,r)=>[...(r||document).querySelectorAll(s)];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const UI={tool:'select',cable:'straight',sel:null,linkFrom:null,pduFrom:null,view:'2d',tab:'act',tx:60,ty:40,k:1,drag:null,modal:null,mtab:'phys',dtab:'cmd',events:[],mouse:null,lastTap:{id:null,t:0},calc:{ip:'192.168.10.37',p:26}};
const PA={},PCH={};
function toast(msg,kind){
  const box=$('#toast'),el=document.createElement('div');
  el.textContent=msg;if(kind)el.className=kind;box.appendChild(el);
  while(box.children.length>3)box.firstChild.remove();
  setTimeout(()=>el.remove(),kind==='bad'?6000:4200);
}
const TLABEL={pc:'PC',laptop:'Laptop',server:'Server',printer:'Printer',switch:'Switch',router:'Router',ap:'Access Point'};
const TDESC={
  pc:'Komputer desktop. Mengirim dan menerima data, punya satu port Ethernet dan port serial RS232 untuk kabel console.',
  laptop:'Laptop dengan port Ethernet, radio Wi-Fi, dan RS232 (lewat adaptor USB). Bisa tersambung kabel atau nirkabel.',
  server:'Menyediakan layanan, di simulator ini layanan web (HTTP). Beri IP statis agar mudah dijangkau.',
  printer:'Printer jaringan. Perlu IP agar bisa dicetak dari banyak komputer.',
  switch:'Perangkat Layer 2. Meneruskan frame berdasarkan alamat MAC, dan dapat membuat VLAN.',
  router:'Perangkat Layer 3. Menghubungkan jaringan berbeda dengan tabel routing. Port-nya mati (shutdown) sampai Anda menyalakannya.',
  ap:'Access Point. Menjembatani klien Wi-Fi ke jaringan kabel (Layer 2).'
};
/* ---------- undo / simpan ---------- */
function pushUndo(){RT.undo.push(serialize());if(RT.undo.length>60)RT.undo.shift();RT.redo=[]}
function undo(){if(!RT.undo.length)return;RT.redo.push(serialize());loadJSON(RT.undo.pop());UI.sel=null;closeDlg();afterChange()}
function redo(){if(!RT.redo.length)return;RT.undo.push(serialize());loadJSON(RT.redo.pop());UI.sel=null;closeDlg();afterChange()}
let saveT=0;
function saveLocal(){clearTimeout(saveT);saveT=setTimeout(()=>{try{localStorage.setItem((typeof ROLE!=='undefined'&&ROLE==='belajar')?'tjkt-lesson-v1':'tjkt-net-v1',serialize())}catch(e){}},300)}
function loadLocal(){try{const t=localStorage.getItem('tjkt-net-v1');if(t){const r=loadJSON(t);return r.ok}}catch(e){}return false}
function afterChange(){
  RT.arp={};
  render2D();updateHint();renderPanel();
  if(UI.view==='3d'&&(typeof V3!=='undefined'&&V3.ok))sync3D();
  saveLocal();updateButtons();
  if(typeof onTopologyChanged==='function')onTopologyChanged();
}
function commit(fn){pushUndo();fn();afterChange()}
function updateButtons(){$('#b-undo').disabled=!RT.undo.length;$('#b-redo').disabled=!RT.redo.length}

/* ---------- ikon ---------- */
function icon(t){
  switch(t){
    case 'pc':return '<rect class="i-f" x="-20" y="-24" width="40" height="28" rx="3"/><rect class="i-s" x="-16" y="-20" width="32" height="20" rx="1.5"/><path class="i-f" d="M-6 4h12l2 8h-16z"/><rect class="i-f" x="-14" y="12" width="28" height="4" rx="2"/>';
    case 'laptop':return '<path class="i-f" d="M-17 -20h34a2 2 0 0 1 2 2v22h-38v-22a2 2 0 0 1 2-2z"/><rect class="i-s" x="-14" y="-16" width="28" height="16"/><path class="i-f" d="M-24 8h48l-3 9h-42z"/>';
    case 'server':return '<rect class="i-f" x="-15" y="-24" width="30" height="48" rx="3"/><path class="i-l" d="M-15 -8h30M-15 8h30"/><circle class="i-a" cx="-9" cy="-16" r="2"/><circle class="i-a" cx="-9" cy="0" r="2"/><circle class="i-a" cx="-9" cy="16" r="2"/><path class="i-l" d="M-2 -16h12M-2 0h12M-2 16h12"/>';
    case 'printer':return '<rect class="i-f" x="-12" y="-22" width="24" height="14"/><rect class="i-f" x="-22" y="-8" width="44" height="22" rx="3"/><rect class="i-f" x="-12" y="6" width="24" height="14"/><circle class="i-a" cx="15" cy="-1" r="2"/>';
    case 'switch':{let p='';for(let i=0;i<8;i++)p+='<rect class="i-a" x="'+(-21+i*5.4)+'" y="-3" width="3.4" height="5"/>';return '<rect class="i-f" x="-27" y="-11" width="54" height="22" rx="3"/>'+p+'<path class="i-l" d="M-21 6h42"/>'}
    case 'router':return '<path class="i-f" d="M-22 -8v16c0 5 10 9 22 9s22-4 22-9v-16"/><ellipse class="i-f" cx="0" cy="-8" rx="22" ry="9"/><path class="i-la" d="M-10 -8h20M6 -12l4 4-4 4M-6 -12l-4 4 4 4"/>';
    default:return '<path class="i-f" d="M-20 14a20 20 0 0 1 40 0z"/><path class="i-la" d="M-9 -2a13 13 0 0 1 18 0M-15 -9a22 22 0 0 1 30 0M-4 4a6 6 0 0 1 8 0"/>';
  }
}
const iconSVG=(t,cls)=>'<svg class="'+(cls||'')+'" viewBox="-30 -28 60 56" aria-hidden="true">'+icon(t)+'</svg>';
const CAB_ORDER=['straight','cross','console','fiber','wifi'];
const CAB_CSS={straight:'--c-straight',cross:'--c-cross',console:'--c-console',fiber:'--c-fiber',wifi:'--c-wifi'};
const CAB_STYLE={straight:'',cross:'dash',console:'dot',fiber:'',wifi:'dot'};
const CAB_INFO={
  straight:'Straight-through: kedua ujung memakai urutan kabel yang sama (T568B ke T568B). Dipakai untuk perangkat berbeda jenis, misalnya PC ke switch, switch ke router.',
  cross:'Crossover: pasangan kirim dan terima ditukar. Dipakai untuk perangkat sejenis, misalnya PC ke PC, switch ke switch, router ke router.',
  console:'Console (rollover): untuk konfigurasi lewat terminal. Satu ujung ke RS232 komputer, ujung lain ke port Console switch atau router.',
  fiber:'Fiber optik: mengirim cahaya, jarak jauh dan kebal gangguan listrik. Hanya cocok untuk port fiber (SFP), misalnya Gi0/2 pada switch dan router.',
  wifi:'Nirkabel: laptop terhubung ke Access Point lewat gelombang radio, tanpa kabel.'
};
const DEV_ORDER=['pc','laptop','server','printer','switch','router','ap'];
function buildPalette(){
  $('#pal-dev').innerHTML=DEV_ORDER.map(t=>'<button class="pi" draggable="true" data-add="'+t+'" title="'+esc(TDESC[t])+'">'+iconSVG(t)+'<span>'+TLABEL[t]+'</span></button>').join('');
  $('#pal-cab').innerHTML=CAB_ORDER.map(c=>'<button class="cab" data-cable="'+c+'" style="--cc:var('+CAB_CSS[c]+')" title="'+esc(CAB_INFO[c])+'"><i class="'+CAB_STYLE[c]+'"></i><span>'+CABLES[c].label+'</span></button>').join('');
  $('#legend').innerHTML='<span><i class="swatch" style="--cc:var(--c-straight)"></i>Straight</span><span><i class="swatch" style="--cc:var(--c-cross)"></i>Crossover</span><span><i class="swatch" style="--cc:var(--c-console)"></i>Console</span><span><i class="swatch" style="--cc:var(--c-fiber)"></i>Fiber</span>';
}
function markPalette(){
  $$('[data-cable]').forEach(b=>b.classList.toggle('on',UI.tool==='link'&&b.dataset.cable===UI.cable));
  $$('[data-tool]').forEach(b=>b.classList.toggle('on',b.dataset.tool===UI.tool));
  const rec=(typeof recommended==='function')?recommended():{devices:[],cables:[]};
  $$('[data-add]').forEach(b=>b.classList.toggle('rec',rec.devices.includes(b.dataset.add)));
  $$('[data-cable]').forEach(b=>b.classList.toggle('rec',rec.cables.includes(b.dataset.cable)));
}

/* ================= KANVAS 2D ================= */
function subLabel(d){
  if(isHost(d.type))return ip2n(d.host.ip)!==null?d.host.ip:'';
  if(d.type==='router'){const ip=firstIp(d);return ip||''}
  if(d.type==='switch')return ip2n(d.svi.ip)!==null?d.svi.ip:'';
  if(d.type==='ap')return d.ssid;
  return '';
}
function render2D(){
  const lay=$('#lay');if(!lay)return;
  $('#world').setAttribute('transform','translate('+UI.tx+' '+UI.ty+') scale('+UI.k+')');
  let h='';
  for(const l of S.links){
    const a=dev(l.a.dev),b=dev(l.b.dev);if(!a||!b)continue;
    const st=linkState(l),sel=UI.sel&&UI.sel.kind==='link'&&UI.sel.id===l.id;
    const dx=b.x-a.x,dy=b.y-a.y,len=Math.hypot(dx,dy)||1,ux=dx/len,uy=dy/len,nx=-uy,ny=ux;
    h+='<g class="lk'+(sel?' sel':'')+'" data-link="'+l.id+'"><line class="hit" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/><line class="cable '+l.cable+(st==='unplugged'?' unplugged':'')+'" x1="'+a.x+'" y1="'+a.y+'" x2="'+b.x+'" y2="'+b.y+'"/>';
    if(l.cable!=='console'||true){
      h+='<circle class="led '+st+'" cx="'+(a.x+ux*36)+'" cy="'+(a.y+uy*36)+'" r="5"/><circle class="led '+st+'" cx="'+(b.x-ux*36)+'" cy="'+(b.y-uy*36)+'" r="5"/>';
    }
    if(S.settings.labels&&len>150){
      h+='<text class="ptxt" x="'+(a.x+ux*62+nx*10)+'" y="'+(a.y+uy*62+ny*10+3)+'">'+esc(short(l.a.port))+'</text><text class="ptxt" x="'+(b.x-ux*62+nx*10)+'" y="'+(b.y-uy*62+ny*10+3)+'">'+esc(short(l.b.port))+'</text>';
    }
    h+='</g>';
  }
  if(UI.linkFrom&&UI.mouse){const a=dev(UI.linkFrom.dev);if(a)h+='<line class="pending" x1="'+a.x+'" y1="'+a.y+'" x2="'+UI.mouse[0]+'" y2="'+UI.mouse[1]+'"/>'}
  for(const d of S.devices){
    const sel=UI.sel&&UI.sel.kind==='dev'&&UI.sel.id===d.id;
    const armed=(UI.linkFrom&&UI.linkFrom.dev===d.id)||UI.pduFrom===d.id;
    const sub=subLabel(d);
    h+='<g class="dv'+(d.power?'':' off')+'" data-dev="'+d.id+'" transform="translate('+d.x+' '+d.y+')"><circle class="hit" r="34"/>'+((sel||armed)?'<rect class="ring" x="-34" y="-32" width="68" height="64" rx="12"/>':'')+icon(d.type)+'<text y="47">'+esc(d.name)+'</text>'+(sub?'<text class="sub" y="60">'+esc(sub)+'</text>':'')+'</g>';
  }
  lay.innerHTML=h;
  if(UI.view==='3d'&&typeof V3!=='undefined'&&V3.ok&&!UI.drag)sync3D();
}
const svgEl=()=>$('#svg');
function toWorld(e){const r=svgEl().getBoundingClientRect();return[(e.clientX-r.left-UI.tx)/UI.k,(e.clientY-r.top-UI.ty)/UI.k]}
function fitView(){
  const r=svgEl().getBoundingClientRect();
  if(!S.devices.length){UI.k=1;UI.tx=r.width/2-200;UI.ty=r.height/2-120;render2D();return}
  let x0=1e9,y0=1e9,x1=-1e9,y1=-1e9;
  for(const d of S.devices){x0=Math.min(x0,d.x);x1=Math.max(x1,d.x);y0=Math.min(y0,d.y);y1=Math.max(y1,d.y)}
  const w=x1-x0+200,h=y1-y0+190;
  UI.k=clamp(Math.min(r.width/w,r.height/h),.35,1.4);
  UI.tx=r.width/2-((x0+x1)/2)*UI.k;UI.ty=r.height/2-((y0+y1)/2)*UI.k+8;
  render2D();
}
function zoomBy(f,px,py){
  if(UI.view==='3d'){if(window.zoom3D)zoom3D(f);return}
  const r=svgEl().getBoundingClientRect();
  if(px==null){px=r.width/2;py=r.height/2}
  const k0=UI.k,k1=clamp(k0*f,.3,2.5);
  UI.tx=px-(px-UI.tx)*(k1/k0);UI.ty=py-(py-UI.ty)*(k1/k0);UI.k=k1;render2D();
}
function freeSpot(){
  const r=svgEl().getBoundingClientRect();
  const cx=(r.width/2-UI.tx)/UI.k,cy=(r.height/2-UI.ty)/UI.k;
  const gx=Math.round(cx/110)*110,gy=Math.round(cy/110)*110;
  for(let ring=0;ring<12;ring++)for(let i=-ring;i<=ring;i++)for(let j=-ring;j<=ring;j++){
    if(Math.max(Math.abs(i),Math.abs(j))!==ring)continue;
    const x=gx+i*110,y=gy+j*110;
    if(!S.devices.some(d=>Math.hypot(d.x-x,d.y-y)<90))return[x,y];
  }
  return[gx,gy];
}
function addDevice(t,pos){
  if(S.devices.length>=60){toast('Maksimal 60 perangkat.','warn');return}
  const p=pos||freeSpot();
  pushUndo();
  const d=newDevice(t,S.settings.snap?Math.round(p[0]/25)*25:p[0],S.settings.snap?Math.round(p[1]/25)*25:p[1]);
  UI.sel={kind:'dev',id:d.id};
  afterChange();
  if(UI.tool!=='select'){setTool('select')}
  return d;
}
function setTool(t,cable){
  UI.tool=t;if(cable)UI.cable=cable;
  UI.linkFrom=null;UI.pduFrom=null;hidePop();
  markPalette();render2D();updateHint();
}
function updateHint(){
  const el=$('#hint');let h='';
  if(UI.tool==='link')h=UI.linkFrom?'Klik <b>perangkat tujuan</b> untuk kabel '+CABLES[UI.cable].label+'. Esc untuk batal.':'Kabel <b>'+CABLES[UI.cable].label+'</b>: klik perangkat pertama, lalu pilih port.';
  else if(UI.tool==='delete')h='Klik perangkat atau kabel yang ingin dihapus.';
  else if(UI.tool==='pdu')h=UI.pduFrom?'Klik <b>perangkat tujuan</b>. Paket ping akan bergerak di kanvas.':'Kirim PDU: klik <b>perangkat pengirim</b>.';
  else if(UI.sel&&UI.sel.kind==='dev'&&dev(UI.sel.id)){
    const d=dev(UI.sel.id);
    h='Dipilih: <b>'+esc(d.name)+'</b> <button class="btn sm" data-h="open">Buka</button> <button class="btn sm" data-h="power">'+(d.power?'Matikan':'Nyalakan')+'</button> <button class="btn sm bad" data-h="del">Hapus</button>';
  }else if(UI.sel&&UI.sel.kind==='link'){
    const l=S.links.find(x=>x.id===UI.sel.id);
    if(l)h='Kabel dipilih: <b>'+CABLES[l.cable].label+'</b> <button class="btn sm" data-h="plug">'+(l.plugged===false?'Colok kembali':'Cabut')+'</button> <button class="btn sm bad" data-h="rm">Hapus kabel</button>';
  }
  if(!h)h=S.devices.length?'Geser perangkat untuk memindah. Ketuk dua kali perangkat untuk membuka konfigurasi, port, dan CLI.':'Mulai: klik perangkat di palet kiri untuk menambahkannya ke kanvas, atau pilih sebuah aktivitas di panel kanan.';
  el.innerHTML=h;
}
function select(kind,id){UI.sel=id?{kind,id}:null;render2D();updateHint();if(UI.tab==='mat'&&!(UI.mat&&UI.mat.bab))renderPanel();if(UI.view==='3d'&&(typeof V3!=='undefined'&&V3.ok))sync3D()}

/* ---------- interaksi pointer ---------- */
function bindCanvas(){
  const svg=svgEl();
  svg.addEventListener('pointerdown',e=>{
    if(e.button>0)return;
    hidePopIfOutside(e);
    const g=e.target.closest('[data-dev]'),lk=e.target.closest('[data-link]');
    const dd={sx:e.clientX,sy:e.clientY,moved:false,devId:g?g.dataset.dev:null,linkId:lk&&!g?lk.dataset.link:null,id:e.pointerId};
    if(g&&UI.tool==='select'){const d=dev(dd.devId);dd.kind='dev';dd.ox=d.x;dd.oy=d.y;dd.pushed=false;select('dev',d.id)}
    else{dd.kind='pan';dd.tx0=UI.tx;dd.ty0=UI.ty}
    UI.drag=dd;svg.setPointerCapture(e.pointerId);
  });
  svg.addEventListener('pointermove',e=>{
    const dd=UI.drag;
    if(UI.linkFrom){UI.mouse=toWorld(e);if(!dd||!dd.moved)render2D()}
    if(!dd||dd.id!==e.pointerId)return;
    const dx=e.clientX-dd.sx,dy=e.clientY-dd.sy;
    if(!dd.moved&&Math.hypot(dx,dy)>4){dd.moved=true;if(dd.kind==='dev'&&!dd.pushed){pushUndo();dd.pushed=true}}
    if(!dd.moved)return;
    if(dd.kind==='dev'){
      const d=dev(dd.devId);let x=dd.ox+dx/UI.k,y=dd.oy+dy/UI.k;
      if(S.settings.snap){x=Math.round(x/25)*25;y=Math.round(y/25)*25}
      d.x=x;d.y=y;render2D();
    }else{UI.tx=dd.tx0+dx;UI.ty=dd.ty0+dy;render2D()}
  });
  const end=e=>{
    const dd=UI.drag;if(!dd||dd.id!==e.pointerId)return;UI.drag=null;
    if(dd.moved){if(dd.kind==='dev'){afterChange()}return}
    tap(dd,e.clientX,e.clientY);
  };
  svg.addEventListener('pointerup',end);
  svg.addEventListener('pointercancel',e=>{UI.drag=null});
  svg.addEventListener('wheel',e=>{e.preventDefault();const r=svg.getBoundingClientRect();zoomBy(e.deltaY<0?1.12:1/1.12,e.clientX-r.left,e.clientY-r.top)},{passive:false});
  svg.addEventListener('dragover',e=>{e.preventDefault()});
  svg.addEventListener('drop',e=>{e.preventDefault();const t=e.dataTransfer.getData('text/plain');if(DEV_ORDER.includes(t)){addDevice(t,toWorld(e))}});
}
function tap(dd,cx,cy){
  const t=UI.tool;
  if(t==='select'){
    if(dd.devId){
      const now=Date.now();
      if(UI.lastTap.id===dd.devId&&now-UI.lastTap.t<380){UI.lastTap={id:null,t:0};openDevice(dd.devId);return}
      UI.lastTap={id:dd.devId,t:now};select('dev',dd.devId);
    }else if(dd.linkId)select('link',dd.linkId);
    else select(null);
    return;
  }
  if(t==='delete'){
    if(dd.devId){commit(()=>removeDevice(dd.devId));UI.sel=null;updateHint()}
    else if(dd.linkId){commit(()=>removeLink(dd.linkId));UI.sel=null;updateHint()}
    return;
  }
  if(t==='link'&&dd.devId)return linkStep(dd.devId,cx,cy);
  if(t==='pdu'&&dd.devId){
    if(!UI.pduFrom){UI.pduFrom=dd.devId;render2D();updateHint()}
    else if(UI.pduFrom===dd.devId){UI.pduFrom=null;render2D();updateHint()}
    else{const a=UI.pduFrom;UI.pduFrom=null;render2D();updateHint();sendPDU(a,dd.devId)}
  }
}
/* ---------- kabel ---------- */
function hidePop(){const p=$('#pop');if(p)p.hidden=true;UI.popCb=null}
function hidePopIfOutside(e){const p=$('#pop');if(p&&!p.hidden&&!p.contains(e.target))hidePop()}
function openPortMenu(did,cable,cb,cx,cy){
  const d=dev(did),media=CABLES[cable].media,ports=d.ports.filter(p=>p.m===media);
  if(!ports.length){toast(d.name+' tidak punya '+MEDIA_NAME[media]+', jadi kabel '+CABLES[cable].label+' tidak bisa dicolok ke sini.','warn');return}
  const free=ports.find(p=>p.multi||!linksAt(did,p.n).length);
  let h='<h4>'+esc(d.name)+': pilih port</h4><button data-p="__auto" '+(free?'':'disabled')+'><span>Otomatis</span><span class="muted">'+(free?esc(short(free.n)):'penuh')+'</span></button>';
  for(const p of ports){const used=!p.multi&&linksAt(did,p.n).length;h+='<button data-p="'+esc(p.n)+'" '+(used?'disabled':'')+'><span class="mono">'+esc(p.n)+'</span><span class="muted">'+(used?'terpakai':'')+'</span></button>'}
  const pop=$('#pop'),r=$('#vwrap').getBoundingClientRect();
  pop.innerHTML=h;pop.hidden=false;
  const w=pop.offsetWidth||220,hh=pop.offsetHeight||200;
  pop.style.left=clamp(cx-r.left+10,4,Math.max(4,r.width-w-4))+'px';
  pop.style.top=clamp(cy-r.top+10,4,Math.max(4,r.height-hh-4))+'px';
  UI.popCb=port=>{if(port==='__auto'){const f=free;port=f?f.n:null}if(port)cb(port)};
}
function linkStep(did,cx,cy){
  if(!UI.linkFrom){
    openPortMenu(did,UI.cable,port=>{UI.linkFrom={dev:did,port};render2D();updateHint()},cx,cy);
  }else{
    if(did===UI.linkFrom.dev){UI.linkFrom=null;render2D();updateHint();return}
    openPortMenu(did,UI.cable,port=>{const a=UI.linkFrom;UI.linkFrom=null;doConnect(a,{dev:did,port})},cx,cy);
  }
}
function doConnect(a,b){
  pushUndo();
  const r=connectPorts(UI.cable,a,b);
  if(!r.ok){RT.undo.pop();toast(r.msg,'bad');if(r.mistake&&typeof noteMistake==='function')noteMistake();render2D();updateHint();return}
  const da=dev(a.dev),db=dev(b.dev);
  afterChange();
  if(r.warn){toast(r.warn,'warn');if(typeof noteMistake==='function')noteMistake()}
  else toast('Terhubung: '+da.name+' '+short(a.port)+' ↔ '+db.name+' '+short(b.port)+' ('+CABLES[UI.cable].label+')','good');
}
/* ---------- PDU ---------- */
function logEvent(sid,ip,res,label){
  const steps=describe(sid,ip,res);
  UI.events.unshift({t:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'}),from:dev(sid).name,to:label||ip,ok:res.ok||(res.kind==='arpmiss'&&false),steps});
  if(UI.events.length>25)UI.events.pop();
  if(typeof asesLog==='function')asesLog(dev(sid).name,label||ip,res.ok);
  if(UI.tab==='sim')renderPanel();
}
function sendPDU(aId,bId){
  const a=dev(aId),b=dev(bId),ip=firstIp(b);
  if(!ip){toast(b.name+' belum punya alamat IP aktif, jadi belum bisa menjadi tujuan.','warn');return}
  const res=pingOnce(a.id,ip,true);
  logEvent(a.id,ip,res,b.name+' ('+ip+')');
  if(typeof notePing==='function')notePing(res.ok);
  const isSiswa=(typeof ROLE!=='undefined'&&ROLE==='siswa');
  if(!isSiswa){UI.tab='sim';markTabs()}
  else{UI.tab='ases'}
  renderPanel();
  const detailStep=res.ok?'':(' — '+(describe(a.id,ip,res).slice(-1)[0]?.txt||'Periksa konfigurasi jaringan.'));
  toast((res.ok?'Berhasil: '+a.name+' → '+b.name:'Gagal: '+a.name+' → '+b.name+detailStep),res.ok?'good':'bad');
  const ids=res.f.path.concat(res.ok&&res.b?res.b.path.slice(1):[]);
  if(UI.view==='2d')animatePath(ids,res.ok,res.f.ok?null:(res.f.where||a.id));
  else if(window.animate3D)animate3D(ids,res.ok);
}
function animatePath(ids,ok,failAt){
  const fx=$('#fx');if(!fx)return;
  cancelAnimationFrame(RT.raf);
  const pts=ids.map(i=>dev(i)).filter(Boolean).map(d=>[d.x,d.y]);
  if(pts.length<2&&!failAt){return}
  const segs=[];let total=0;for(let i=1;i<pts.length;i++){const l=Math.hypot(pts[i][0]-pts[i-1][0],pts[i][1]-pts[i-1][1]);segs.push(l);total+=l}
  const reduce=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
  const t0=performance.now(),speed=320;
  const mark=(x,y)=>ok?'<g transform="translate('+x+' '+y+')"><circle r="13" class="pdu ok"/><path d="M-6 0l4 5 8-10" fill="none" stroke="#fff" stroke-width="3"/></g>':'<g transform="translate('+x+' '+y+')"><circle r="13" class="pdu bad"/><path d="M-5-5l10 10M5-5l-10 10" stroke="#fff" stroke-width="3"/></g>';
  const env=(x,y)=>'<g transform="translate('+x+' '+y+')"><rect class="pdu" x="-11" y="-8" width="22" height="16" rx="3"/><path d="M-11-8l11 9 11-9" fill="none" stroke="#fff" stroke-width="1.6"/></g>';
  const finish=()=>{const p=pts[pts.length-1]||[0,0];fx.innerHTML=mark(p[0],p[1]);setTimeout(()=>{fx.innerHTML=''},1400)};
  if(reduce||total===0){finish();return}
  const step=now=>{
    const dist=Math.min(total,(now-t0)/1000*speed);let acc=0,x=pts[0][0],y=pts[0][1];
    for(let i=0;i<segs.length;i++){if(dist<=acc+segs[i]||i===segs.length-1){const f=segs[i]?(dist-acc)/segs[i]:1;x=pts[i][0]+(pts[i+1][0]-pts[i][0])*Math.min(1,f);y=pts[i][1]+(pts[i+1][1]-pts[i][1])*Math.min(1,f);break}acc+=segs[i]}
    fx.innerHTML=env(x,y);
    if(dist<total)RT.raf=requestAnimationFrame(step);else finish();
  };
  RT.raf=requestAnimationFrame(step);
}

/* ================= MODAL PERANGKAT ================= */
function closeDlg(){$('#ov').hidden=true;UI.modal=null;$('#dlg').className='dlg'}
function tabsFor(d){
  if(d.type==='switch'||d.type==='router')return[['phys','Fisik'],['cfg','Konfigurasi']].concat((typeof ROLE!=='undefined'&&AS.phase==='run'&&ROLE!=='guru'&&!GP.allowCLI)?[]:[['cli','CLI']]);
  if(d.type==='ap'||d.type==='printer')return[['phys','Fisik'],['cfg','Konfigurasi']];
  return[['phys','Fisik'],['cfg','Konfigurasi'],['desk','Desktop']];
}
function openDevice(id,tab){
  const d=dev(id);if(!d)return;
  UI.modal=id;UI.mtab=tab||(d.type==='router'||d.type==='switch'?'cli':(isHost(d.type)?'desk':'phys'));
  if(!tabsFor(d).some(t=>t[0]===UI.mtab))UI.mtab='phys';
  $('#dlg').className='dlg';renderModal();$('#ov').hidden=false;
}
function stateText(l){
  const s=linkState(l);
  return {up:'Link aktif',unplugged:'Kabel dicabut',badcable:'Link mati: jenis kabel salah',down:'Link mati: port dimatikan atau perangkat off'}[s];
}
function renderModal(){
  const d=dev(UI.modal);if(!d){closeDlg();return}
  const tabs=tabsFor(d);
  $('#dlg').innerHTML='<div class="dh"><svg width="34" height="34" viewBox="-30 -28 60 56">'+icon(d.type)+'</svg><h2>'+esc(d.name)+' <span class="pill">'+TLABEL[d.type]+'</span></h2><button class="btn sm" data-m="power">'+(d.power?'⏻ Matikan':'⏻ Nyalakan')+'</button><button class="btn sm" data-m="close" aria-label="Tutup">✕ Tutup</button></div>'
   +'<div class="tabs">'+tabs.map(t=>'<button data-mt="'+t[0]+'" class="'+(UI.mtab===t[0]?'on':'')+'">'+t[1]+'</button>').join('')+'</div><div class="db" id="mbody"></div>';
  renderModalBody();
}
function renderModalBody(){
  const d=dev(UI.modal),b=$('#mbody');if(!d||!b)return;
  $$('[data-mt]').forEach(x=>x.classList.toggle('on',x.dataset.mt===UI.mtab));
  if(UI.mtab==='phys')b.innerHTML=modPhys(d);
  else if(UI.mtab==='cfg')b.innerHTML=modCfg(d);
  else if(UI.mtab==='cli'){b.innerHTML='<div class="small muted">Antarmuka baris perintah seperti Cisco IOS. Ketik <span class="mono">?</span> untuk daftar perintah, Tab untuk melengkapi, panah atas untuk riwayat.</div><div id="trm" style="flex:1;min-height:320px"></div>';mountIOS($('#trm'),d,d,'ios:'+d.id)}
  else if(UI.mtab==='desk')modDesk(d,b);
  if(!b.querySelector('#trm'))b.scrollTop=b.scrollTop;
}
function modPhys(d){
  let h='<div class="hero">'+iconSVG(d.type)+'<div><b>'+esc(d.name)+'</b><div class="muted small">'+esc(TDESC[d.type])+'</div><div class="small" style="margin-top:4px">MAC: <span class="mono">'+esc(d.mac)+'</span> · Daya: <b>'+(d.power?'menyala':'mati')+'</b></div></div></div>';
  h+='<div class="small muted">Lampu hijau berarti link aktif. Merah berarti mati (kabel salah jenis, port dimatikan, atau perangkat off). Abu-abu berarti kosong atau kabel dicabut. Tombol Cabut dan Colok meniru mencabut kabel dari port.</div><div class="pcards">';
  for(const p of d.ports){
    const ls=linksAt(d.id,p.n);
    let led='none',body='<span class="muted small">Kosong</span>';
    if(ls.length){
      led=linkState(ls[0]);
      body=ls.map(l=>{const o=otherEnd(l,d.id,p.n),od=dev(o.dev);return '<div class="small">→ <b>'+esc(od.name)+'</b> '+esc(short(o.port))+' · '+CABLES[l.cable].label+'<br><span class="muted">'+stateText(l)+'</span></div><div class="row"><button class="btn sm" data-m="plug" data-l="'+l.id+'">'+(l.plugged===false?'Colok kembali':'Cabut')+'</button><button class="btn sm bad" data-m="rmlink" data-l="'+l.id+'">Lepas permanen</button></div>'}).join('');
    }
    h+='<div class="pc"><b><span class="l '+led+'"></span>'+esc(p.n)+'</b><span class="muted small">'+MEDIA_NAME[p.m]+(p.multi?' · banyak klien':'')+'</span>'+body+'</div>';
  }
  return h+'</div>';
}
const fld=(label,inner)=>'<div class="fld"><label>'+label+'</label>'+inner+'</div>';
const inp=(a,k,v,extra)=>'<input type="text" '+(extra||'')+' data-a="'+a+'" data-k="'+k+'" value="'+esc(v)+'" autocomplete="off" spellcheck="false">';
function modCfg(d){
  let h='<div class="g2">'+fld('Nama perangkat (hostname)','<input type="text" data-a="name" value="'+esc(d.name)+'" maxlength="24">')+'</div>';
  if(isHost(d.type)){
    const x=d.host;
    h+='<div class="card"><h3>Konfigurasi IP (statis)</h3><div class="g2">'+fld('IP address',inp('host','ip',x.ip,'placeholder="192.168.1.10"'))+fld('Subnet mask',inp('host','mask',x.mask,'placeholder="255.255.255.0"'))+fld('Default gateway',inp('host','gw',x.gw,'placeholder="kosongkan bila satu LAN"'))+fld('DNS server',inp('host','dns',x.dns,'placeholder="opsional"'))+'</div><p class="small muted">Gateway wajib diisi bila tujuan berada di subnet lain. Gateway harus satu subnet dengan IP komputer ini.</p></div>';
    if(d.type==='server')h+='<div class="card"><h3>Layanan HTTP</h3><label class="row"><input type="checkbox" data-a="http" data-k="on" '+(d.http.on?'checked':'')+'> Aktifkan web server</label>'+fld('Isi halaman','<textarea data-a="http" data-k="page" rows="4" maxlength="600">'+esc(d.http.page)+'</textarea>')+'<p class="small muted">Buka dari PC lewat Desktop, Web Browser, lalu masukkan alamat IP server ini.</p></div>';
  }
  if(d.type==='ap')h+='<div class="card"><h3>Nirkabel</h3>'+fld('SSID',inp('ssid','ssid',d.ssid))+'<p class="small muted">Access point menjembatani Laptop ke jaringan kabel. Hubungkan dengan kabel Nirkabel dari Wireless0 laptop.</p></div>';
  if(d.type==='router'){
    h+='<div class="card"><h3>Interface</h3><div style="overflow-x:auto"><table class="t"><tr><th>Port</th><th>Aktif</th><th>IP address</th><th>Subnet mask</th><th>Status</th></tr>';
    for(const p of d.ports){const f=d.ifaces[p.n];if(!f)continue;
      h+='<tr><td class="mono">'+esc(short(p.n))+'</td><td><input type="checkbox" data-a="if" data-p="'+esc(p.n)+'" data-k="up" '+(f.shut?'':'checked')+' aria-label="Aktifkan '+esc(p.n)+'"></td><td>'+inp('if','ip',f.ip,'data-p="'+esc(p.n)+'" style="min-width:110px"')+'</td><td>'+inp('if','mask',f.mask,'data-p="'+esc(p.n)+'" style="min-width:110px"')+'</td><td><span class="pill '+(ifStatus(d,p.n)==='up'?'good':'bad')+'">'+ifStatus(d,p.n)+'</span></td></tr>'}
    h+='</table></div><p class="small muted">Interface router mati secara bawaan. Centang Aktif sama dengan perintah <span class="mono">no shutdown</span>.</p></div>';
    h+='<div class="card"><h3>Subinterface (router-on-a-stick)</h3>';
    const sk=Object.keys(d.subs||{});
    if(sk.length){h+='<div style="overflow-x:auto"><table class="t"><tr><th>Subinterface</th><th>Aktif</th><th>VLAN (dot1q)</th><th>IP address</th><th>Subnet mask</th><th>Status</th><th></th></tr>';
      for(const k of sk){const f=d.subs[k];
        h+='<tr><td class="mono">'+esc(short(k))+'</td><td><input type="checkbox" data-a="sub" data-p="'+esc(k)+'" data-k="up" '+(f.shut?'':'checked')+' aria-label="Aktifkan '+esc(k)+'"></td><td class="mono">'+f.vlan+'</td><td>'+inp('sub','ip',f.ip,'data-p="'+esc(k)+'" style="min-width:110px"')+'</td><td>'+inp('sub','mask',f.mask,'data-p="'+esc(k)+'" style="min-width:110px"')+'</td><td><span class="pill '+(ifUp(d,k)?'good':'bad')+'">'+(ifUp(d,k)?'up':'down')+'</span></td><td><button class="btn sm bad" data-m="subdel" data-p="'+esc(k)+'">Hapus</button></td></tr>'}
      h+='</table></div>'}
    h+='<div class="g3" style="margin-top:8px"><select id="sb-p" aria-label="Interface induk">'+d.ports.map(p=>'<option value="'+esc(p.n)+'">'+esc(short(p.n))+'</option>').join('')+'</select><input type="number" id="sb-v" min="1" max="4094" placeholder="VLAN, mis. 10"><button class="btn sm pri" data-m="subadd">Tambah subinterface</button></div><p class="small muted">Sama dengan <span class="mono">interface gi0/0.10</span> lalu <span class="mono">encapsulation dot1q 10</span>. Interface induk harus aktif dan tersambung ke port trunk switch. IP gateway tiap VLAN diisi di subinterface.</p></div>';
    {const R=d.rip,pas=(R&&R.passive||[]);
    h+='<div class="card"><h3>Routing dinamis RIP</h3><label class="row"><input type="checkbox" data-a="rip" data-k="on" '+(R&&R.on?'checked':'')+'> Aktifkan RIP (<span class="mono">router rip</span>)</label>';
    if(R&&R.on){
      h+='<div class="g2" style="margin-top:8px">'+fld('Versi','<select data-a="rip" data-k="version"><option value="1" '+(R.version===1?'selected':'')+'>1</option><option value="2" '+(R.version===2?'selected':'')+'>2</option></select>')+fld('Network (pisahkan koma)','<input type="text" data-a="rip" data-k="networks" value="'+esc(R.networks.join(', '))+'" placeholder="10.0.0.0, 192.168.1.0">')+'</div>';
      h+='<label class="row" style="margin-top:6px"><input type="checkbox" data-a="rip" data-k="autosum" '+(R.autoSum===false?'':'checked')+'> Auto-summary (nonaktifkan dengan <span class="mono">no auto-summary</span>, hanya berlaku versi 2)</label>';
      h+='<h4 style="margin:10px 0 4px;font-size:13px">Passive-interface</h4><div class="row" style="flex-wrap:wrap;gap:10px">'+ifNames(d).map(n=>'<label class="row small"><input type="checkbox" data-a="rip" data-k="passive" data-p="'+esc(n)+'" '+(pas.includes(n)?'checked':'')+'> '+esc(short(n))+'</label>').join('')+'</div>';
      const rr=ripRoutesFor(d);
      h+='<h4 style="margin:10px 0 4px;font-size:13px">Rute hasil RIP</h4>'+(rr.length?'<table class="t"><tr><th>Tujuan</th><th>Mask</th><th>Metrik</th><th>Via</th></tr>'+rr.map(r=>'<tr><td class="mono">'+esc(r.net)+'</td><td class="mono">'+esc(r.mask)+'</td><td>'+r.metric+'</td><td class="mono">'+esc(r.via)+'</td></tr>').join('')+'</table>':'<p class="small muted">Belum ada rute yang dipelajari. Periksa network, versi, kabel, dan interface tetangga.</p>');
    }else h+='<p class="small muted">RIP membuat router saling bertukar rute. Rute statis tetap diutamakan (AD 1) dibanding RIP (AD 120).</p>';
    h+='</div>'}
    h+='<div class="card"><h3>Rute statis</h3><table class="t"><tr><th>Jaringan tujuan</th><th>Mask</th><th>Next-hop</th><th></th></tr>'+d.routes.map((r,i)=>'<tr><td class="mono">'+esc(r.net)+'</td><td class="mono">'+esc(r.mask)+'</td><td class="mono">'+esc(r.via)+'</td><td><button class="btn sm bad" data-m="routedel" data-i="'+i+'">Hapus</button></td></tr>').join('')+'</table><div class="g3" style="margin-top:8px"><input type="text" id="rt-n" placeholder="10.2.2.0"><input type="text" id="rt-m" placeholder="255.255.255.0"><input type="text" id="rt-v" placeholder="172.16.0.2"></div><div class="row" style="margin-top:6px"><button class="btn sm pri" data-m="routeadd">Tambah rute</button><span class="small muted">Rute default: 0.0.0.0 / 0.0.0.0</span></div></div>';
  }
  if(d.type==='switch'){
    h+='<div class="card"><h3>VLAN</h3><table class="t"><tr><th>ID</th><th>Nama</th><th></th></tr>'+Object.keys(d.vlans).map(Number).sort((a,b)=>a-b).map(k=>'<tr><td>'+k+'</td><td>'+esc(d.vlans[k])+'</td><td>'+(k===1?'':'<button class="btn sm bad" data-m="vlandel" data-n="'+k+'">Hapus</button>')+'</td></tr>').join('')+'</table><div class="g3" style="margin-top:8px"><input type="number" id="vl-n" min="2" max="4094" placeholder="ID, mis. 10"><input type="text" id="vl-m" placeholder="Nama, mis. GURU" maxlength="32"><button class="btn sm pri" data-m="vlanadd">Tambah VLAN</button></div></div>';
    h+='<div class="card"><h3>Port</h3><div style="overflow-x:auto"><table class="t"><tr><th>Port</th><th>Aktif</th><th>Mode</th><th>VLAN</th><th>Trunk: native</th><th>Trunk: allowed</th><th>Status</th></tr>';
    for(const p of d.ports){const f=d.ifaces[p.n];if(!f)continue;
      h+='<tr><td class="mono">'+esc(short(p.n))+'</td><td><input type="checkbox" data-a="if" data-p="'+esc(p.n)+'" data-k="up" '+(f.shut?'':'checked')+' aria-label="Aktifkan '+esc(p.n)+'"></td><td><select data-a="if" data-p="'+esc(p.n)+'" data-k="mode"><option value="access" '+(f.mode==='access'?'selected':'')+'>access</option><option value="trunk" '+(f.mode==='trunk'?'selected':'')+'>trunk</option></select></td><td><input type="number" min="1" max="4094" style="width:78px" data-a="if" data-p="'+esc(p.n)+'" data-k="vlan" value="'+f.vlan+'" '+(f.mode==='trunk'?'disabled':'')+'></td><td><input type="number" min="1" max="4094" style="width:70px" data-a="if" data-p="'+esc(p.n)+'" data-k="native" value="'+(f.native||1)+'" '+(f.mode==='trunk'?'':'disabled')+' aria-label="Native VLAN '+esc(p.n)+'"></td><td><input type="text" style="width:100px" data-a="if" data-p="'+esc(p.n)+'" data-k="allowed" value="'+esc(f.allowed?allowedText(f):'all')+'" placeholder="all" '+(f.mode==='trunk'?'':'disabled')+' aria-label="Allowed VLAN '+esc(p.n)+'"></td><td><span class="pill '+(ifStatus(d,p.n)==='up'?'good':'')+'">'+ifStatus(d,p.n)+'</span></td></tr>'}
    h+='</table></div><p class="small muted">Port access hanya membawa satu VLAN. Port trunk membawa banyak VLAN antar-switch atau ke router. Native VLAN lewat tanpa tag (harus sama di kedua ujung). Allowed VLAN: isi mis. 10,20,30-40 atau all. VLAN yang belum ada dibuat otomatis.</p></div>';
    h+='<div class="card"><h3>Manajemen (interface VLAN 1)</h3><div class="g2">'+fld('IP address',inp('svi','ip',d.svi.ip))+fld('Subnet mask',inp('svi','mask',d.svi.mask))+fld('Default gateway',inp('gw','gw',d.gw))+'</div><label class="row" style="margin-top:6px"><input type="checkbox" data-a="svi" data-k="up" '+(d.svi.shut?'':'checked')+'> Interface VLAN 1 aktif</label></div>';
  }
  return h;
}
function modDesk(d,b){
  const tabs=[['cmd','Command Prompt'],['web','Web Browser'],['con','Terminal']];
  let h='<div class="tabs2">'+tabs.map(t=>'<button class="btn sm '+(UI.dtab===t[0]?'on':'')+'" data-dt="'+t[0]+'">'+t[1]+'</button>').join('')+'</div>';
  if(UI.dtab==='cmd')h+='<div id="trm" style="flex:1;min-height:320px"></div>';
  else if(UI.dtab==='web')h+='<div class="browser"><div class="bar2"><input type="text" id="url" placeholder="http://192.168.1.10" value="'+esc(UI.lastUrl||'')+'"><button class="btn sm pri" data-m="go">Buka</button></div><div class="page" id="page"><span class="muted">Masukkan alamat IP server, lalu tekan Buka.</span></div></div>';
  else{
    const l=linksAt(d.id,'RS232').find(x=>x.cable==='console'&&x.plugged!==false);
    if(!l)h+='<div class="card"><h3>Terminal belum tersambung</h3><p class="small">Terminal dipakai untuk mengatur switch atau router lewat kabel console. Pasang kabel <b>Console</b> dari port <b>RS232</b> komputer ini ke port <b>Console</b> perangkat jaringan, lalu buka tab ini lagi.</p></div>';
    else{
      const t=dev(otherEnd(l,d.id,'RS232').dev);
      h+='<div class="small muted">Tersambung ke <b>'+esc(t.name)+'</b> lewat kabel console (9600 baud, 8 data bit, tanpa parity). Anda mengetik langsung ke CLI perangkat tersebut.</div><div id="trm" style="flex:1;min-height:320px"></div>';
    }
  }
  b.innerHTML=h;
  const tr=$('#trm',b);
  if(tr&&UI.dtab==='cmd')mountHost(tr,d);
  if(tr&&UI.dtab==='con'){const l=linksAt(d.id,'RS232').find(x=>x.cable==='console'&&x.plugged!==false);const t=dev(otherEnd(l,d.id,'RS232').dev);mountIOS(tr,t,d,'con:'+d.id+':'+t.id,['Terminal tersambung ke '+t.name+'.','Tekan Enter untuk mulai.',''])}
}
/* ---------- terminal ---------- */
function mountTerm(host,key,o){
  const T=RT.term[key]||(RT.term[key]={lines:(o.banner||[]).slice(),hist:[],hi:0});
  host.innerHTML='<div class="term"><div class="tout"></div><div class="tin"><span class="tp"></span><input class="ti" spellcheck="false" autocomplete="off" autocapitalize="off" aria-label="Baris perintah"></div></div>';
  const out=$('.tout',host),ip=$('.ti',host),tp=$('.tp',host);let busy=false;
  const draw=()=>{out.textContent=T.lines.join('\n');out.scrollTop=out.scrollHeight;tp.textContent=o.prompt()};
  draw();host.addEventListener('click',()=>{if(!getSelection().toString())ip.focus()});
  setTimeout(()=>{try{ip.focus({preventScroll:true})}catch(e){}},30);
  const alive=()=>host.isConnected;
  ip.addEventListener('keydown',e=>{
    if(busy){e.preventDefault();return}
    if(e.key==='Enter'){
      const v=ip.value;ip.value='';
      T.lines.push(o.prompt()+v);if(v.trim()){T.hist.push(v);}T.hi=T.hist.length;
      const X=o.exec(v);
      if(X.cls){T.lines=[];draw();return}
      if(X.slow&&X.out.length>1){
        busy=true;let i=0;
        const step=()=>{if(i<X.out.length){T.lines.push(X.out[i++]);if(alive())draw();setTimeout(step,X.out.length>6&&i<3?90:330)}else{busy=false;if(alive()){draw();ip.focus()}}};
        step();
      }else{T.lines.push(...X.out);draw()}
    }else if(e.key==='ArrowUp'){e.preventDefault();if(T.hi>0){T.hi--;ip.value=T.hist[T.hi]||''}}
    else if(e.key==='ArrowDown'){e.preventDefault();if(T.hi<T.hist.length-1){T.hi++;ip.value=T.hist[T.hi]}else{T.hi=T.hist.length;ip.value=''}}
    else if(e.key==='Tab'&&o.complete){e.preventDefault();ip.value=o.complete(ip.value)}
    else if(e.key==='?'&&o.complete){e.preventDefault();T.lines.push(o.prompt()+ip.value+'?');const X=o.exec(ip.value+'?');T.lines.push(...X.out);draw()}
  });
}
function mountHost(host,d){
  mountTerm(host,'cmd:'+d.id,{banner:['Cisco Packet Tracer PC Command Line 1.0','Ketik help untuk daftar perintah.',''],prompt:()=>'C:\\>',
    exec:v=>{const X=hostExec(d,v);const m=/^ping\s+(\S+)/i.exec(v.trim());if(m&&ip2n(m[1])!==null){const r=pingOnce(d.id,m[1],true);logEvent(d.id,m[1],r);if(typeof notePing==='function')notePing(r.ok)}return X}});
}
function mountIOS(host,target,viewer,key,banner){
  mountTerm(host,key,{banner:banner||['Simulasi Cisco IOS. Tekan Enter untuk mulai.',''],prompt:()=>iosPrompt(target),complete:raw=>iosComplete(target,raw),
    exec:v=>{
      const before=serialize();
      const X=iosExec(target,v);
      if(serialize()!==before){RT.undo.push(before);if(RT.undo.length>60)RT.undo.shift();RT.redo=[];afterChange()}
      const m=/^ping\s+(\S+)/i.exec(v.trim());if(m&&ip2n(m[1])!==null){const r=pingOnce(target.id,m[1],true);logEvent(target.id,m[1],r);if(typeof notePing==='function')notePing(r.ok)}
      return X;
    }});
}
/* ---------- aksi modal ---------- */
function bindModal(){
  const dlg=$('#dlg');
  dlg.addEventListener('click',e=>{
    const t=e.target.closest('button');if(!t)return;
    const d=dev(UI.modal);
    if(t.dataset.mt){UI.mtab=t.dataset.mt;renderModalBody();return}
    if(t.dataset.dt){UI.dtab=t.dataset.dt;renderModalBody();return}
    const m=t.dataset.m;if(!m||!d)return;
    if(m==='close'){closeDlg();return}
    if(m==='power'){commit(()=>{d.power=!d.power});renderModal();return}
    if(m==='plug'){commit(()=>{const l=S.links.find(x=>x.id===t.dataset.l);if(l)l.plugged=l.plugged===false});renderModalBody();return}
    if(m==='rmlink'){commit(()=>removeLink(t.dataset.l));renderModalBody();return}
    if(m==='subadd'){
      const pn=$('#sb-p').value,v=parseInt($('#sb-v').value);
      if(!(v>=1&&v<=4094)){toast('Isi VLAN 1 sampai 4094.','bad');return}
      const nm=pn+'.'+v;
      if(d.subs[nm]){toast('Subinterface itu sudah ada.','bad');return}
      if(Object.values(d.subs).some(q=>q.parent===pn&&q.vlan===v)){toast('VLAN itu sudah dipakai subinterface lain pada interface induk ini.','bad');return}
      commit(()=>{d.subs[nm]={parent:pn,vlan:v,ip:'',mask:'',shut:false,desc:''}});renderModalBody();return;
    }
    if(m==='subdel'){commit(()=>{delete d.subs[t.dataset.p]});renderModalBody();return}
    if(m==='routedel'){commit(()=>d.routes.splice(+t.dataset.i,1));renderModalBody();return}
    if(m==='routeadd'){
      const n=$('#rt-n').value.trim(),mk=$('#rt-m').value.trim(),v=$('#rt-v').value.trim();
      if(ip2n(n)===null||!maskOK(mk)||ip2n(v)===null){toast('Isi jaringan tujuan, mask, dan next-hop dengan format IP yang benar.','bad');return}
      commit(()=>{if(!d.routes.some(r=>r.net===n&&r.mask===mk&&r.via===v))d.routes.push({net:n,mask:mk,via:v})});renderModalBody();return;
    }
    if(m==='vlanadd'){
      const n=parseInt($('#vl-n').value),nm=$('#vl-m').value.trim();
      if(!(n>=2&&n<=4094)){toast('ID VLAN harus antara 2 dan 4094.','bad');return}
      commit(()=>{d.vlans[n]=nm||('VLAN'+String(n).padStart(4,'0'))});renderModalBody();return;
    }
    if(m==='vlandel'){const n=+t.dataset.n;commit(()=>{delete d.vlans[n]});renderModalBody();return}
    if(m==='go'){
      const url=$('#url').value;UI.lastUrl=url;const r=httpGet(d,url),pg=$('#page');
      if(r.ok){pg.textContent=r.page;if(typeof notePing==='function')notePing(true);if(typeof noteWeb==='function')noteWeb(d)}else pg.innerHTML='<b style="color:var(--bad)">Tidak dapat dibuka</b><br>'+esc(r.msg);
      return;
    }
  });
  dlg.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='url'){e.preventDefault();$('[data-m=go]',dlg).click()}});
  dlg.addEventListener('change',e=>{
    const t=e.target,d=dev(UI.modal),a=t.dataset.a;if(!a||!d)return;
    const val=t.type==='checkbox'?t.checked:t.value.trim();
    const bad=(msg)=>{t.classList.add('err');toast(msg,'bad');if(typeof noteMistake==='function')noteMistake()};
    t.classList.remove('err');
    if(a==='name'){const n=str(val,24);if(!n){bad('Nama tidak boleh kosong.');return}commit(()=>{d.name=n});$('.dh h2',dlg).firstChild.textContent=n+' ';return}
    if(a==='rip'){
      const k=t.dataset.k;
      commit(()=>{
        if(k==='on'){if(val)c_router_rip(d,{});else d.rip=null}
        else if(d.rip){
          if(k==='version')d.rip.version=+val===1?1:2;
          else if(k==='autosum')d.rip.autoSum=!!val;
          else if(k==='networks'){d.rip.networks=String(val).split(/[\s,]+/).filter(v=>ip2n(v)!==null).slice(0,20)}
          else if(k==='passive'){const n=t.dataset.p,i=d.rip.passive.indexOf(n);if(val&&i<0)d.rip.passive.push(n);if(!val&&i>=0)d.rip.passive.splice(i,1)}
        }
      });
      if(t.type==='checkbox'||t.tagName==='SELECT')renderModalBody();return;
    }
    if(a==='host'||a==='svi'||a==='if'||a==='gw'||a==='ssid'||a==='http'||a==='sub'){
      const k=t.dataset.k;
      if((k==='ip'||k==='gw'||k==='dns')&&val&&ip2n(val)===null){bad('Format IP tidak valid. Contoh: 192.168.1.10');return}
      if(k==='mask'&&val&&!maskOK(val)){bad('Subnet mask tidak valid. Contoh: 255.255.255.0');return}
      if(a==='if'&&k==='vlan'){const n=parseInt(val);if(!(n>=1&&n<=4094)){bad('VLAN 1 sampai 4094.');return}}
      commit(()=>{
        if(a==='host')d.host[k]=val;
        else if(a==='svi'){if(k==='up')d.svi.shut=!val;else d.svi[k]=val}
        else if(a==='gw')d.gw=val;
        else if(a==='ssid')d.ssid=str(val,32);
        else if(a==='http'){if(k==='on')d.http.on=val;else d.http.page=str(val,600)}
        else if(a==='sub'){const f=d.subs[t.dataset.p];if(!f)return;if(k==='up')f.shut=!val;else f[k]=val}
        else{
          const f=d.ifaces[t.dataset.p];if(!f)return;
          if(k==='native'){const n=parseInt(val);f.native=n>=1&&n<=4094?n:1}
          else if(k==='allowed'){const v=String(val).trim().toLowerCase();if(v===''||v==='all')f.allowed=null;else{const l=parseVlanList(v);if(l)f.allowed=l.length>=4094?null:{inc:l};else{bad('Format VLAN: 10,20,30-40 atau all.');return}}}
          else if(k==='up')f.shut=!val;else if(k==='vlan'){f.vlan=parseInt(val);if(!d.vlans[f.vlan])d.vlans[f.vlan]='VLAN'+String(f.vlan).padStart(4,'0');f.mode='access'}
          else if(k==='mode')f.mode=val;else f[k]=val;
        }
      });
      if(t.type==='checkbox'||t.tagName==='SELECT'||(a==='if'&&t.dataset.k==='vlan'))renderModalBody();
    }
  });
}

/* ================= PANEL SAMPING ================= */
function markTabs(){$$('#tabs button').forEach(b=>b.classList.toggle('on',b.dataset.tab===UI.tab))}
let lastTab='';
function renderPanel(){
  const p=$('#panel');if(!p)return;
  if(typeof ROLE!=='undefined'&&ROLE==='siswa'&&UI.tab!=='ases'){UI.tab='ases';markTabs()}
  if(typeof ROLE!=='undefined'&&ROLE==='belajar'&&(UI.tab==='ases'||UI.tab==='guru')){UI.tab='act';markTabs()}
  const f={act:typeof panelAct==='function'?panelAct:()=>'',flow:typeof panelFlow==='function'?panelFlow:()=>'',mat:typeof panelMateri==='function'?panelMateri:()=>'',info:typeof panelMateri==='function'?panelMateri:()=>'',sim:panelSim,ases:typeof panelAses==='function'?panelAses:()=>'',guru:typeof panelGuru==='function'?panelGuru:()=>''}[UI.tab];
  const st=lastTab===UI.tab?p.scrollTop:0;
  const focused=document.activeElement&&p.contains(document.activeElement)&&/^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement.tagName);
  if(focused)return;
  p.innerHTML=f();p.scrollTop=st;lastTab=UI.tab;
}
function panelSim(){
  const backBtn=(typeof ROLE!=='undefined'&&ROLE==='siswa')?'<button class="btn sm pri" data-act="backtoases">← Kembali ke Soal</button>':'';
  let h='<div class="card"><h3>Simulasi paket</h3><p class="small muted">Pilih alat <b>Kirim PDU</b>, klik perangkat pengirim lalu perangkat tujuan. Paket ping bergerak di kanvas dan setiap langkahnya dijelaskan di sini. Ping dari Command Prompt dan CLI juga dicatat.</p><div class="row">'+backBtn+'<button class="btn sm pri" data-act="pdutool">✉ Kirim PDU</button><button class="btn sm" data-act="clearev">Hapus riwayat</button></div></div>';
  if(!UI.events.length)return h+'<p class="muted small">Belum ada paket dikirim.</p>';
  return h+'<div class="ev">'+UI.events.map(e=>'<div class="e '+(e.ok?'ok':'bad')+'"><b>'+(e.ok?'Berhasil':'Gagal')+'</b> · '+esc(e.from)+' → '+esc(e.to)+' <span class="muted">'+esc(e.t)+'</span><ol>'+e.steps.map(s=>'<li class="'+(s.ok?'':'x')+'">'+esc(s.txt)+'</li>').join('')+'</ol></div>').join('')+'</div>';
}
PA.backtoases=()=>{UI.tab='ases';markTabs();renderPanel()};
PA.pdutool=()=>setTool('pdu');
PA.clearev=()=>{UI.events=[];renderPanel()};
function selCard(){
  if(!UI.sel)return '<div class="card"><h3>Belum ada yang dipilih</h3><p class="small muted">Klik perangkat atau kabel di kanvas untuk melihat detail dan penjelasannya di sini.</p></div>';
  if(UI.sel.kind==='dev'){
    const d=dev(UI.sel.id);if(!d)return '';
    const ports=d.ports.filter(p=>linksAt(d.id,p.n).length);
    return '<div class="card"><h3>'+esc(d.name)+' <span class="pill">'+TLABEL[d.type]+'</span></h3><p class="small">'+esc(TDESC[d.type])+'</p><p class="small">Daya: <b>'+(d.power?'menyala':'mati')+'</b>'+(subLabel(d)?' · '+esc(subLabel(d)):'')+'</p>'+(ports.length?'<ul class="small" style="margin:4px 0 6px;padding-left:18px">'+ports.map(p=>{const l=linksAt(d.id,p.n)[0],o=otherEnd(l,d.id,p.n);return '<li>'+esc(short(p.n))+' → '+esc(dev(o.dev).name)+' '+esc(short(o.port))+' · '+stateText(l)+'</li>'}).join('')+'</ul>':'<p class="small muted">Belum ada kabel terpasang.</p>')+'<div class="row"><button class="btn sm pri" data-act="open">Buka konfigurasi</button><button class="btn sm bad" data-act="del">Hapus</button></div></div>';
  }
  const l=S.links.find(x=>x.id===UI.sel.id);if(!l)return '';
  const a=dev(l.a.dev),b=dev(l.b.dev),same=clsOf(a.type)===clsOf(b.type);
  return '<div class="card"><h3>Kabel '+CABLES[l.cable].label+'</h3><p class="small">'+esc(a.name)+' '+esc(short(l.a.port))+' ↔ '+esc(b.name)+' '+esc(short(l.b.port))+'</p><p class="small"><b>'+stateText(l)+'</b></p><p class="small muted">'+esc(CAB_INFO[l.cable])+'</p>'
   +(CABLES[l.cable].media==='copper'?'<p class="small">Perangkat ini '+(same?'<b>sejenis</b> sehingga butuh crossover.':'<b>berbeda jenis</b> sehingga butuh straight-through.')+'</p><div class="fld"><label>Ganti jenis kabel</label><select data-ch="cable"><option value="straight" '+(l.cable==='straight'?'selected':'')+'>Straight-through</option><option value="cross" '+(l.cable==='cross'?'selected':'')+'>Crossover</option></select></div>':'')
   +'<div class="row" style="margin-top:8px"><button class="btn sm" data-act="plug">'+(l.plugged===false?'Colok kembali':'Cabut')+'</button><button class="btn sm bad" data-act="rm">Hapus kabel</button></div></div>';
}
PA.open=()=>{if(UI.sel&&UI.sel.kind==='dev')openDevice(UI.sel.id)};
PA.del=()=>{if(!UI.sel)return;const s=UI.sel;commit(()=>{if(s.kind==='dev')removeDevice(s.id);else removeLink(s.id)});UI.sel=null;updateHint();renderPanel()};
PA.rm=PA.del;
PA.plug=()=>{if(UI.sel&&UI.sel.kind==='link')commit(()=>{const l=S.links.find(x=>x.id===UI.sel.id);if(l)l.plugged=l.plugged===false})};
PCH.cable=(el)=>{if(UI.sel&&UI.sel.kind==='link')commit(()=>{const l=S.links.find(x=>x.id===UI.sel.id);if(l)l.cable=el.value})};

/* ================= DIALOG UMUM ================= */
function showDlg(html,narrow){
  const d=$('#dlg');d.className='dlg'+(narrow?' narrow':'');d.innerHTML=html;UI.modal=null;$('#ov').hidden=false;
}
function dlgShell(title,body){return '<div class="dh"><h2>'+title+'</h2><button class="btn sm" data-g="close">✕ Tutup</button></div><div class="db">'+body+'</div>'}
function openIO(mode){
  if(mode!=='copy'&&typeof asesActive==='function'&&asesActive()){toast('Selama asesmen berjalan, memuat proyek dikunci.','warn');return}
  if(mode==='copy')showDlg(dlgShell('Salin proyek','<p class="small muted">Teks di bawah berisi seluruh topologi dan konfigurasi. Simpan di catatan atau kirim ke guru, lalu muat kembali kapan saja lewat tombol Muat.</p><textarea id="iotxt" rows="12" readonly>'+esc(serialize())+'</textarea><div class="row"><button class="btn pri" data-g="copytxt">Salin ke papan klip</button></div>'),true);
  else showDlg(dlgShell('Muat proyek','<p class="small muted">Tempel teks proyek (JSON) di sini. Kanvas saat ini akan diganti, tetapi masih bisa diurungkan.</p><textarea id="iotxt" rows="12" placeholder="Tempel teks JSON di sini"></textarea><div class="row"><button class="btn pri" data-g="loadtxt">Muat proyek</button><button class="btn" data-g="pjfile">Buka berkas .json...</button><input type="file" id="prj-file" accept=".json,application/json" hidden></div>'),true);
}
function openSettings(){
  const lv=(typeof P!=='undefined')?P.level:'auto';
  showDlg(dlgShell('Pengaturan','<label class="row"><input type="checkbox" id="s-strict" '+(S.settings.strict?'checked':'')+'> <span><b>Periksa jenis kabel</b><br><span class="small muted">Bila aktif, kabel straight/crossover yang salah membuat link merah seperti perangkat lama. Matikan untuk meniru auto-MDIX.</span></span></label><label class="row"><input type="checkbox" id="s-snap" '+(S.settings.snap?'checked':'')+'> <span><b>Rapikan ke grid</b></span></label><label class="row"><input type="checkbox" id="s-lab" '+(S.settings.labels?'checked':'')+'> <span><b>Tampilkan nama port pada kabel</b></span></label>'+fld('Tingkat bantuan siswa','<select id="s-level"><option value="auto" '+(lv==='auto'?'selected':'')+'>Otomatis (menyesuaikan kemajuan)</option><option value="0" '+(lv==='0'?'selected':'')+'>Pemula (langkah rinci)</option><option value="1" '+(lv==='1'?'selected':'')+'>Menengah</option><option value="2" '+(lv==='2'?'selected':'')+'>Lanjut (minim bantuan)</option></select>')+'<div class="row"><button class="btn pri" data-g="saveset">Simpan</button><button class="btn bad" data-g="resetprofile">Atur ulang kemajuan siswa</button></div>'),true);
}
function openReset(){showDlg(dlgShell('Kosongkan kanvas?','<p>Semua perangkat dan kabel dihapus. Anda masih bisa mengurungkannya dengan tombol Urungkan.</p><div class="row"><button class="btn bad" data-g="doreset">Ya, kosongkan</button><button class="btn" data-g="close">Batal</button></div>'),true)}
function bindGlobal(){
  $('#ov').addEventListener('pointerdown',e=>{if(e.target.id==='ov')closeDlg()});
  $('#dlg').addEventListener('click',e=>{
    const t=e.target.closest('[data-g]');if(!t)return;
    const g=t.dataset.g;
    if(g==='close')closeDlg();
    else if(g==='copytxt'){UI.exported=true;const ta=$('#iotxt');ta.select();let ok=false;try{navigator.clipboard.writeText(ta.value).then(()=>toast('Proyek disalin.','good'),()=>toast('Pilih teks lalu salin manual (Ctrl+C).','warn'));ok=true}catch(err){}if(!ok)toast('Pilih teks lalu salin manual (Ctrl+C).','warn')}
    else if(g==='loadtxt'){const txt=$('#iotxt').value.trim();if(!txt){toast('Tempel teks proyek dulu.','warn');return}pushUndo();const r=loadJSON(txt);if(!r.ok){RT.undo.pop();toast(r.msg,'bad');return}closeDlg();UI.sel=null;afterChange();fitView();toast('Proyek dimuat.','good')}
    else if(g==='doreset'){pushUndo();resetState();UI.sel=null;closeDlg();afterChange();fitView()}
    else if(g==='saveset'){S.settings.strict=$('#s-strict').checked;S.settings.snap=$('#s-snap').checked;S.settings.labels=$('#s-lab').checked;if(typeof setLevel==='function')setLevel($('#s-level').value);closeDlg();afterChange()}
    else if(g==='resetprofile'){if(typeof resetProfile==='function')resetProfile();closeDlg();renderPanel();toast('Kemajuan siswa diatur ulang.','good')}
  });
  $('#pop').addEventListener('click',e=>{const b=e.target.closest('button[data-p]');if(!b||b.disabled)return;const cb=UI.popCb;hidePop();if(cb)cb(b.dataset.p)});
  $('#b-undo').onclick=undo;$('#b-redo').onclick=redo;
  $('#b-copy').onclick=()=>openIO('copy');$('#b-import').onclick=()=>openIO('load');$('#b-set').onclick=openSettings;$('#b-reset').onclick=openReset;
  $('#pal-dev').addEventListener('click',e=>{const b=e.target.closest('[data-add]');if(b)addDevice(b.dataset.add)});
  $('#pal-dev').addEventListener('dragstart',e=>{const b=e.target.closest('[data-add]');if(b){e.dataTransfer.setData('text/plain',b.dataset.add);e.dataTransfer.effectAllowed='copy'}});
  $('#pal-cab').addEventListener('click',e=>{const b=e.target.closest('[data-cable]');if(b){setTool('link',b.dataset.cable);toast(CAB_INFO[b.dataset.cable])}});
  $$('[data-tool]').forEach(b=>b.onclick=()=>setTool(b.dataset.tool));
  $$('[data-view]').forEach(b=>b.onclick=()=>setView(b.dataset.view));
  $('#z-in').onclick=()=>zoomBy(1.2);$('#z-out').onclick=()=>zoomBy(1/1.2);
  $('#z-fit').onclick=()=>{if(UI.view==='3d'){if(window.fit3D)fit3D()}else fitView()};
  $('#tabs').addEventListener('click',e=>{const b=e.target.closest('[data-tab]');if(!b)return;UI.tab=b.dataset.tab;markTabs();renderPanel()});
  $('#panel').addEventListener('click',e=>{const b=e.target.closest('[data-act]');if(!b)return;const f=PA[b.dataset.act];if(f)f(b,e)});
  $('#panel').addEventListener('change',e=>{const b=e.target.closest('[data-ch]');if(!b)return;const f=PCH[b.dataset.ch];if(f)f(b,e)});
  $('#panel').addEventListener('input',e=>{const b=e.target.closest('[data-in]');if(!b)return;const f=PCH[b.dataset.in];if(f)f(b,e)});
  $('#hint').addEventListener('click',e=>{
    const b=e.target.closest('[data-h]');if(!b)return;const h=b.dataset.h,s=UI.sel;if(!s)return;
    if(h==='open')openDevice(s.id);
    else if(h==='power'){commit(()=>{const d=dev(s.id);d.power=!d.power})}
    else if(h==='del'||h==='rm'){commit(()=>{if(s.kind==='dev')removeDevice(s.id);else removeLink(s.id)});UI.sel=null;updateHint()}
    else if(h==='plug'){commit(()=>{const l=S.links.find(x=>x.id===s.id);if(l)l.plugged=l.plugged===false})}
  });
  document.addEventListener('keydown',e=>{
    const tag=(e.target.tagName||'').toLowerCase(),typing=tag==='input'||tag==='textarea'||tag==='select';
    if(e.key==='Escape'){if(!$('#ov').hidden)closeDlg();else{hidePop();setTool('select')}return}
    if(typing||!$('#ov').hidden)return;
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='z'){e.preventDefault();e.shiftKey?redo():undo();return}
    if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='y'){e.preventDefault();redo();return}
    if(e.key==='Delete'||e.key==='Backspace'){if(UI.sel){e.preventDefault();PA.del()}return}
    if(e.key==='v')setTool('select');else if(e.key==='x')setTool('delete');else if(e.key==='p')setTool('pdu');
  });
  window.addEventListener('resize',()=>{if(UI.view==='3d'&&window.resize3D)resize3D()});
}
function setView(v){
  if(v==='3d'&&typeof ROLE!=='undefined'&&AS.phase==='run'&&ROLE!=='guru'&&!GP.allow3D){toast('Tampilan 3D dinonaktifkan guru selama asesmen.','warn');return}
  UI.view=v;
  $$('[data-view]').forEach(b=>b.classList.toggle('on',b.dataset.view===v));
  $('#svg').hidden=v==='3d';$('#v3d').hidden=v!=='3d';
  $('#svg').style.display=v==='3d'?'none':'block';
  hidePop();
  if(v==='3d'){
    if(!window.THREE){toast('Pustaka 3D belum termuat. Periksa koneksi internet lalu muat ulang halaman.','bad');setView('2d');return}
    init3D();if(!V3.ok)return;sync3D();start3D();
  }else{if(window.stop3D)stop3D();render2D()}
}
/* ================= TEMPLAT & PEMBANGUN ================= */
const F=n=>'FastEthernet'+n,G=n=>'GigabitEthernet'+n;
function build(spec){
  resetState();const m={};
  for(const o of spec.dev){
    const d=newDevice(o.t,o.x,o.y,o.n);m[o.k]=d;
    if(o.host)Object.assign(d.host,o.host);
    if(o.svi)Object.assign(d.svi,o.svi);
    if(o.gw)d.gw=o.gw;
    if(o.vlans)for(const k in o.vlans)d.vlans[k]=o.vlans[k];
    if(o.ports)for(const p in o.ports){const f=d.ifaces[p];if(f)Object.assign(f,o.ports[p])}
    if(o.ifs)for(const p in o.ifs){const f=d.ifaces[p];if(f)Object.assign(f,{shut:false},o.ifs[p])}
    if(o.routes)d.routes=o.routes.map(r=>({net:r[0],mask:r[1],via:r[2]}));
    if(o.ssid)d.ssid=o.ssid;
    if(o.http)Object.assign(d.http,o.http);
  }
  for(const l of spec.lk||[])connectPorts(l[0],{dev:m[l[1]].id,port:l[2]},{dev:m[l[3]].id,port:l[4]});
  RT.arp={};return m;
}
const M24='255.255.255.0';
const H=(ip,gw)=>({ip,mask:M24,gw:gw||'',dns:''});
const TPL={
  lan:{title:'LAN kantor kecil',desc:'Router, switch, 2 PC, 1 server. Semua sudah dikonfigurasi dan siap di-ping.',spec:{
    dev:[{k:'r',t:'router',n:'Router0',x:175,y:0,ifs:{[G('0/0')]:{ip:'192.168.1.1',mask:M24}}},
      {k:'s',t:'switch',n:'Switch0',x:175,y:130},
      {k:'a',t:'pc',n:'PC0',x:25,y:275,host:H('192.168.1.10','192.168.1.1')},
      {k:'b',t:'pc',n:'PC1',x:175,y:275,host:H('192.168.1.11','192.168.1.1')},
      {k:'v',t:'server',n:'Server0',x:325,y:275,host:H('192.168.1.20','192.168.1.1'),http:{on:true,page:'Selamat datang di web server sekolah (SMKN 1 Cikarang Utara).'}}],
    lk:[['straight','r',G('0/0'),'s',F('0/1')],['straight','a',F(0),'s',F('0/2')],['straight','b',F(0),'s',F('0/3')],['straight','v',F(0),'s',F('0/4')]]}},
  routers:{title:'Dua LAN dengan router',desc:'Dua subnet (192.168.1.0/24 dan 192.168.2.0/24) dihubungkan satu router.',spec:routersSpec(false)},
  vlan:{title:'VLAN 10 dan VLAN 20',desc:'Satu switch, dua VLAN. PC satu VLAN saling terjangkau, antar-VLAN terisolasi.',spec:{
    dev:[{k:'s',t:'switch',n:'Switch0',x:200,y:100,vlans:{10:'GURU',20:'SISWA'},ports:{[F('0/1')]:{vlan:10},[F('0/2')]:{vlan:10},[F('0/3')]:{vlan:20},[F('0/4')]:{vlan:20}}},
      {k:'a',t:'pc',n:'PC-Guru1',x:20,y:260,host:H('192.168.1.11')},{k:'b',t:'pc',n:'PC-Guru2',x:150,y:260,host:H('192.168.1.12')},
      {k:'c',t:'pc',n:'PC-Siswa1',x:280,y:260,host:H('192.168.1.13')},{k:'d',t:'pc',n:'PC-Siswa2',x:410,y:260,host:H('192.168.1.14')}],
    lk:[['straight','a',F(0),'s',F('0/1')],['straight','b',F(0),'s',F('0/2')],['straight','c',F(0),'s',F('0/3')],['straight','d',F(0),'s',F('0/4')]]}},
  wifi:{title:'Wi-Fi sekolah',desc:'Switch, access point, server, dan dua laptop nirkabel.',spec:{
    dev:[{k:'s',t:'switch',n:'Switch0',x:250,y:40},{k:'p',t:'ap',n:'AP0',x:90,y:190,ssid:'TJKT-LAB'},
      {k:'v',t:'server',n:'Server0',x:410,y:190,host:H('192.168.10.2')},
      {k:'a',t:'laptop',n:'Laptop0',x:10,y:330,host:H('192.168.10.11')},{k:'b',t:'laptop',n:'Laptop1',x:190,y:330,host:H('192.168.10.12')}],
    lk:[['straight','s',F('0/1'),'p','Port0'],['straight','s',F('0/2'),'v',F(0)],['wifi','a','Wireless0','p','Wireless0'],['wifi','b','Wireless0','p','Wireless0']]}},
  static:{title:'Dua router, rute statis',desc:'Dua router dihubungkan 172.16.0.0/30, masing-masing punya rute ke LAN seberang.',spec:staticSpec(true)}
};
function routersSpec(fault){
  return{dev:[
    {k:'r',t:'router',n:'Router0',x:250,y:40,ifs:{[G('0/0')]:{ip:'192.168.1.1',mask:M24},[G('0/1')]:fault?{ip:'192.168.2.1',mask:M24,shut:true}:{ip:'192.168.2.1',mask:M24}}},
    {k:'s0',t:'switch',n:'Switch0',x:80,y:185},{k:'s1',t:'switch',n:'Switch1',x:420,y:185},
    {k:'p0',t:'pc',n:'PC0',x:0,y:330,host:H('192.168.1.10','192.168.1.1')},{k:'p1',t:'pc',n:'PC1',x:160,y:330,host:H('192.168.1.11','192.168.1.1')},
    {k:'p2',t:'pc',n:'PC2',x:340,y:330,host:H('192.168.2.10','192.168.2.1')},{k:'p3',t:'pc',n:'PC3',x:500,y:330,host:H('192.168.2.11',fault?'192.168.2.254':'192.168.2.1')}],
   lk:[['straight','r',G('0/0'),'s0',F('0/1')],['straight','r',G('0/1'),'s1',F('0/1')],[fault?'cross':'straight','p0',F(0),'s0',F('0/2')],['straight','p1',F(0),'s0',F('0/3')],['straight','p2',F(0),'s1',F('0/2')],['straight','p3',F(0),'s1',F('0/3')]]};
}
function staticSpec(withRoutes){
  return{dev:[
    {k:'r0',t:'router',n:'Router0',x:150,y:150,ifs:{[G('0/0')]:{ip:'10.1.1.1',mask:M24},[G('0/1')]:{ip:'172.16.0.1',mask:'255.255.255.252'}},routes:withRoutes?[['10.2.2.0',M24,'172.16.0.2']]:[]},
    {k:'r1',t:'router',n:'Router1',x:400,y:150,ifs:{[G('0/0')]:{ip:'10.2.2.1',mask:M24},[G('0/1')]:{ip:'172.16.0.2',mask:'255.255.255.252'}},routes:withRoutes?[['10.1.1.0',M24,'172.16.0.1']]:[]},
    {k:'a',t:'pc',n:'PC0',x:0,y:300,host:H('10.1.1.10','10.1.1.1')},{k:'b',t:'pc',n:'PC1',x:550,y:300,host:H('10.2.2.10','10.2.2.1')}],
   lk:[['cross','r0',G('0/1'),'r1',G('0/1')],['cross','a',F(0),'r0',G('0/0')],['cross','b',F(0),'r1',G('0/0')]]};
}
function loadTemplate(id,noUndo){
  if(typeof asesActive==='function'&&asesActive()&&!noUndo){toast('Template dikunci selama asesmen.','warn');return}
  const t=TPL[id];if(!t)return;
  if(!noUndo)pushUndo();
  build(t.spec);UI.sel=null;
  if(!noUndo){P.cur=null;saveProfile()}
  afterChange();requestAnimationFrame(()=>{fitView();if(UI.view==='3d'&&window.fit3D)fit3D()});
}
PA.tpl=b=>{loadTemplate(b.dataset.id);toast('Templat dimuat. Anda bisa mengubahnya dan menekan Urungkan untuk kembali.','good')};

/* ================= PROFIL SISWA ================= */
const P={level:'auto',auto:0,done:{},cur:null,note:''};
const LVN=['Pemula','Menengah','Lanjut'];
function saveProfile(){try{localStorage.setItem('tjkt-prof-v1',JSON.stringify({level:P.level,auto:P.auto,done:P.done,cur:P.cur,note:P.note}))}catch(e){}}
function loadProfile(){
  try{
    const o=JSON.parse(localStorage.getItem('tjkt-prof-v1')||'null');if(!o)return;
    P.level=['auto','0','1','2'].includes(String(o.level))?String(o.level):'auto';
    P.auto=clamp(+o.auto||0,0,2);P.note=str(o.note,200);
    if(o.done&&typeof o.done==='object')for(const a of ACTS){const x=o.done[a.id];if(x)P.done[a.id]={stars:clamp(+x.stars||1,1,3),mist:+x.mist||0,hints:+x.hints||0}}
    if(o.cur&&ACTS.some(a=>a.id===o.cur.id))P.cur={id:o.cur.id,mist:+o.cur.mist||0,hints:+o.cur.hints||0,pings:+o.cur.pings||0,web:!!o.cur.web,done:!!o.cur.done,hi:-1,ref:o.cur.ref&&typeof o.cur.ref==='object'?o.cur.ref:{}};
  }catch(e){}
}
function setLevel(v){P.level=['auto','0','1','2'].includes(v)?v:'auto';saveProfile()}
function resetProfile(){P.level='auto';P.auto=0;P.done={};P.cur=null;P.note='';saveProfile()}
function effLevel(){
  if(P.level!=='auto')return +P.level;
  let l=P.auto;if(P.cur&&!P.cur.done&&P.cur.mist>=4&&l>0)l--;return l;
}
function noteMistake(){if(P.cur&&!P.cur.done){P.cur.mist++;saveProfile();if(UI.tab==='act')renderPanel()}}
function notePing(ok){if(ok&&P.cur&&!P.cur.done){P.cur.pings++;saveProfile()}UI.pinged=UI.pinged||ok;checkProgress()}
function noteWeb(d){if(typeof asesWeb==='function')asesWeb(d);if(P.cur&&!P.cur.done){P.cur.web=true;saveProfile()}checkProgress()}
function onTopologyChanged(){checkProgress()}

