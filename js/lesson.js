'use strict';
/* ================= MODE LESSON, SIMPAN PROYEK, EKSPOR PACKET TRACER ================= */
const LKEY='tjkt-lesson-v1',LMODE='tjkt-mode',PNKEY='tjkt-pname';
function enterLesson(){
  if(AS.phase==='run'&&!(AS.result||AS.over)&&!confirm('Asesmen Anda sedang berjalan dan belum dikirim. Masuk mode Belajar akan menghapusnya. Lanjutkan?'))return;
  if(AS.phase!=='idle')asReset();
  SW=null;stopBeat();hardenOff();CB.locked=false;CB.viol=0;CB.base=0;CB.tata=false;
  ROLE='belajar';cbOverlay();
  try{localStorage.setItem(LMODE,'1')}catch(e){}
  let ok=false;
  try{const t=localStorage.getItem(LKEY);if(t){const r=loadJSON(t);ok=r.ok&&S.devices.length>0}}catch(e){}
  if(!ok)loadTemplate('lan',true);
  RT.undo=[];RT.redo=[];UI.sel=null;UI.events=[];UI.tab='act';UI.view==='3d'&&setView('2d');
  const g=$('#gate');if(g){g.style.alignItems='';}
  hideGate();applyRole();afterChange();
  requestAnimationFrame(()=>{try{fitView()}catch(e){}});
}
function flushLesson(){clearTimeout(saveT);try{localStorage.setItem(LKEY,serialize())}catch(e){}}
function exitLesson(){
  flushLesson();
  try{localStorage.removeItem(LMODE)}catch(e){}
  closeDlg();showGate('');
}
const slug=t=>String(t||'').normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'').slice(0,40);
function pjName(){const e=$('#pj-name');let n=e?e.value.trim():'';if(e){try{localStorage.setItem(PNKEY,n)}catch(x){}}return n||'Rancangan_Jaringan'}
function pjStamp(){return new Date().toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'}).replace(/-/g,'')}
/* ---- paket Packet Tracer ---- */
const PTMODEL={pc:'PC-PT (PC)',laptop:'Laptop-PT',server:'Server-PT',printer:'Printer-PT',switch:'2960 (Switch 2960-24TT)',router:'2911 (Router 2911)',ap:'AccessPoint-PT'};
const PTCAB={straight:'Copper Straight-Through',cross:'Copper Cross-Over',console:'Console',fiber:'Fiber',wifi:'Nirkabel (tanpa kabel: laptop memilih SSID access point)'};
function ptPort(d,pn){
  if(pn==='RS232')return 'RS 232';
  if(d.type==='ap'){if(pn==='Port0')return 'Port 0';if(pn==='Wireless0')return 'Port 1 (nirkabel)'}
  return pn;
}
const hostName=n=>String(n).replace(/[^A-Za-z0-9_-]+/g,'-').replace(/^-+|-+$/g,'')||'Perangkat';
function iosCfg(d){
  const o=['enable','configure terminal','hostname '+hostName(d.name)];
  const blk=(h,lines)=>{if(lines.length)o.push(h,...lines.map(l=>' '+l),' exit')};
  if(d.type==='switch'){
    for(const k of Object.keys(d.vlans).map(Number).sort((a,b)=>a-b))if(k!==1)blk('vlan '+k,['name '+String(d.vlans[k]).replace(/\s+/g,'_')]);
    for(const p of d.ports){
      const f=d.ifaces[p.n];if(!f)continue;const L=[];
      if(f.desc)L.push('description '+String(f.desc).replace(/\s+/g,'_'));
      if(f.mode==='trunk'){L.push('switchport mode trunk');if((f.native||1)!==1)L.push('switchport trunk native vlan '+f.native);if(f.allowed)L.push('switchport trunk allowed vlan '+allowedText(f))}
      else if(f.vlan!==1)L.push('switchport mode access','switchport access vlan '+f.vlan);
      if(f.shut)L.push('shutdown');
      blk('interface '+p.n,L);
    }
    if(ip2n(d.svi.ip)!==null&&maskOK(d.svi.mask))blk('interface vlan 1',['ip address '+d.svi.ip+' '+d.svi.mask,d.svi.shut?'shutdown':'no shutdown']);
    if(ip2n(d.gw)!==null)o.push('ip default-gateway '+d.gw);
  }else if(d.type==='router'){
    for(const p of d.ports){
      const f=d.ifaces[p.n];if(!f)continue;const L=[];
      if(f.desc)L.push('description '+String(f.desc).replace(/\s+/g,'_'));
      if(ip2n(f.ip)!==null&&maskOK(f.mask))L.push('ip address '+f.ip+' '+f.mask);
      if(!f.shut)L.push('no shutdown');
      blk('interface '+p.n,L);
    }
    for(const k of Object.keys(d.subs||{}).sort()){
      const q=d.subs[k],L=[];
      if(q.vlan)L.push('encapsulation dot1Q '+q.vlan);
      if(ip2n(q.ip)!==null&&maskOK(q.mask))L.push('ip address '+q.ip+' '+q.mask);
      if(q.shut)L.push('shutdown');
      blk('interface '+k,L.length?L:['no shutdown']);
    }
    if(d.rip&&d.rip.on){
      const L=['version '+d.rip.version];
      for(const n of d.rip.networks)L.push('network '+n);
      for(const n of d.rip.passive||[])L.push('passive-interface '+n);
      if(d.rip.autoSum===false&&d.rip.version===2)L.push('no auto-summary');
      blk('router rip',L);
    }
    for(const r of d.routes)o.push('ip route '+r.net+' '+r.mask+' '+r.via);
  }else return null;
  o.push('end','write memory');
  return o;
}
function ptPackage(name){
  const D=S.devices,Lk=S.links,t=[];
  const row=(a,w)=>a.map((x,i)=>String(x==null?'':x).padEnd(w[i])).join('  ').replace(/\s+$/,'');
  const nm=id=>dev(id).name;
  t.push('PAKET RANCANGAN JARINGAN UNTUK CISCO PACKET TRACER','Proyek   : '+name,'Dibuat   : '+new Date().toLocaleString('id-ID',{timeZone:'Asia/Jakarta'})+' (SIMNET)','Isi      : '+D.length+' perangkat, '+Lk.length+' kabel','');
  t.push('CATATAN','- Berkas .pkt asli tidak dapat dibuat oleh aplikasi web, jadi paket ini berisi semua yang dibutuhkan untuk membangun ulang rancangan di Packet Tracer dalam beberapa menit.','- Packet Tracer menyimpan konfigurasi sebagai ekstensi .pkt. Setelah selesai membangun, simpan dengan File > Save.','');
  t.push('LANGKAH','1. Buka Packet Tracer, lalu tambahkan perangkat sesuai tabel PERANGKAT (model tertera di kolom Model PT). Ubah nama (Display Name) agar sama.','2. Pasang kabel sesuai tabel KABEL. Pilih jenis kabel dan port persis seperti tertera.','3. Klik PC/Laptop/Server > Desktop > IP Configuration, isi sesuai tabel ALAMAT IP HOST. Server: Services > HTTP.','4. Klik switch/router > tab CLI. Jika muncul pertanyaan "Continue with configuration dialog? [yes/no]", ketik no lalu Enter, tunggu sampai muncul prompt Router> atau Switch> (tekan Enter bila perlu). Baru tempel skrip dari bagian SKRIP CLI perangkat itu (satu perangkat satu skrip).','5. Uji dengan ping (Simulation atau Command Prompt) dan periksa lampu link.','');
  const w1=[Math.max(10,...D.map(d=>d.name.length))+0,30,16];
  t.push('PERANGKAT',row([tr('Nama'),'Model PT',tr('Posisi (x,y)')],w1),row(['----','--------','------------'],w1));
  for(const d of D)t.push(row([d.name,PTMODEL[d.type],Math.round(d.x)+','+Math.round(d.y)],w1)+(d.power?'':'   (dimatikan)'));
  t.push('','KABEL');
  const rows=Lk.map(l=>{const a=dev(l.a.dev),b=dev(l.b.dev);return[a.name,ptPort(a,l.a.port),b.name,ptPort(b,l.b.port),PTCAB[l.cable]+(l.plugged===false?' (dicabut)':'')]});
  const w2=[0,1,2,3].map(i=>Math.max(8,...rows.map(r=>String(r[i]).length)))
  t.push(row([tr('Dari'),'Port',tr('Ke'),'Port',tr('Jenis kabel')],w2.concat([0])),row(['----','----','--','----','-----------'],w2.concat([0])));
  if(!rows.length)t.push('(belum ada kabel)');
  for(const r of rows)t.push(row(r,w2.concat([0])));
  const hs=D.filter(d=>isHost(d.type));
  t.push('','ALAMAT IP HOST (Desktop > IP Configuration)');
  if(!hs.length)t.push('(tidak ada PC/laptop/server/printer)');
  else{const w3=[Math.max(8,...hs.map(d=>d.name.length)),16,16,16,16];t.push(row([tr('Nama'),'IP address','Subnet mask','Gateway','DNS'],w3),row(['----','----------','-----------','-------','---'],w3));for(const d of hs)t.push(row([d.name,d.host.ip||'-',d.host.mask||'-',d.host.gw||'-',d.host.dns||'-'],w3))}
  const sv=D.filter(d=>d.type==='server'&&d.http);
  if(sv.length){t.push('','LAYANAN WEB SERVER (Services > HTTP)');for(const d of sv)t.push(d.name+': HTTP '+(d.http.on?'On':'Off')+'. Isi halaman (index.html): '+String(d.http.page).replace(/\s*\n\s*/g,' '))}
  const aps=D.filter(d=>d.type==='ap');
  if(aps.length){t.push('','ACCESS POINT (Config > Port 1 > SSID)');for(const d of aps)t.push(d.name+': SSID '+d.ssid)}
  const lp=D.filter(d=>d.type==='laptop');
  if(lp.length)t.push('','CATATAN LAPTOP: bila port yang dibutuhkan tidak ada (FastEthernet0 untuk kabel atau Wireless0 untuk Wi-Fi), matikan laptop, lalu ganti modul: PT-LAPTOP-NM-1CFE (kabel) atau PT-LAPTOP-NM-1W (nirkabel).');
  if(D.some(d=>d.type!=='pc'&&Lk.some(l=>l.cable==='fiber'&&(l.a.dev===d.id||l.b.dev===d.id))))t.push('','CATATAN FIBER: pada model 2960-24TT dan 2911 port Gi0/2 berupa tembaga. Untuk fiber sungguhan tambahkan modul SFP/fiber yang sesuai.');
  let any=false;
  for(const d of D){
    const c=iosCfg(d);if(!c)continue;
    if(!any){t.push('','SKRIP CLI (tempel di tab CLI masing-masing perangkat)');any=true}
    t.push('','!------- '+d.name+' ('+PTMODEL[d.type]+') -------',...c);
  }
  if(!any)t.push('','(tidak ada switch atau router, jadi tidak ada skrip CLI)');
  t.push('','!------- akhir paket -------');
  return tr(t.join('\r\n'));
}
function openSave(){
  let pn='';try{pn=localStorage.getItem(PNKEY)||''}catch(e){}
  showDlg(dlgShell('Simpan proyek desain jaringan','<div class="fld"><label for="pj-name">Nama proyek</label><input id="pj-name" maxlength="40" placeholder="Contoh: Jaringan Lab TJKT" value="'+esc(pn)+'" autocomplete="off"></div>'
   +'<div class="card"><h3>1. Berkas proyek SIMNET (.json)</h3><p class="small muted">Menyimpan seluruh topologi dan konfigurasi. Buka kembali kapan saja lewat tombol Muat, lalu Buka berkas.</p><button class="btn pri" data-g="pjjson">Simpan berkas .json</button></div>'
   +'<div class="card"><h3>2. Paket untuk Cisco Packet Tracer (.txt)</h3><p class="small muted">Daftar perangkat dan model, kabel dan port, tabel IP, serta skrip CLI siap tempel. Aplikasi web tidak dapat membuat berkas .pkt asli, jadi rancangan dibangun ulang di Packet Tracer mengikuti paket ini.</p><div class="row"><button class="btn pri" data-g="pjpt">Simpan paket Packet Tracer</button><button class="btn" data-g="pjview">Lihat dan salin teks</button></div></div>'
   +'<p class="small muted" id="pj-msg" style="margin:0" role="status"></p>'),true);
}
function pjMsg(m){const e=$('#pj-msg');if(e)e.textContent=m}
function loadFromText(txt){
  let o;try{o=JSON.parse(txt)}catch(e){return{ok:false,msg:'Berkas bukan JSON yang valid.'}}
  if(o&&o.format==='tjkt-asesmen-v1'&&o.proyek)o=o.proyek;
  return loadObj(o);
}
function pjBind(){
  $('#dlg').addEventListener('click',e=>{
    const t=e.target.closest('[data-g]');if(!t)return;const g=t.dataset.g;
    if(g==='pjjson'){const n=pjName();saveAny('Proyek_'+slug(n)+'_'+pjStamp()+'.json',serialize(),'application/json');UI.exported=true;pjMsg('Berkas .json diminta disimpan.')}
    else if(g==='pjpt'){const n=pjName();saveAny('PacketTracer_'+slug(n)+'_'+pjStamp()+'.txt','﻿'+ptPackage(n),'text/plain;charset=utf-8');UI.exported=true;pjMsg('Paket Packet Tracer diminta disimpan.')}
    else if(g==='pjview'){const n=pjName();showDlg(dlgShell('Paket Packet Tracer','<p class="small muted">Salin seluruh teks, atau salin bagian skrip CLI saja untuk ditempel di CLI Packet Tracer.</p><textarea id="iotxt" rows="16" readonly style="white-space:pre">'+esc(ptPackage(n))+'</textarea><div class="row"><button class="btn pri" data-g="copytxt">Salin ke papan klip</button><button class="btn" data-g="pjback">Kembali</button></div>'),true)}
    else if(g==='pjback')openSave();
    else if(g==='pjfile'){const f=$('#prj-file');if(f)f.click()}
  });
  $('#dlg').addEventListener('change',async e=>{
    if(e.target.id!=='prj-file')return;
    const fl=e.target.files&&e.target.files[0];e.target.value='';if(!fl)return;
    if(typeof asesActive==='function'&&asesActive()){toast('Selama asesmen berjalan, memuat proyek dikunci.','warn');return}
    let txt;try{txt=await fl.text()}catch(x){toast('Berkas tidak bisa dibaca.','bad');return}
    pushUndo();const r=loadFromText(txt);
    if(!r.ok){RT.undo.pop();toast(r.msg,'bad');return}
    closeDlg();UI.sel=null;afterChange();fitView();toast('Proyek dimuat dari berkas.','good');
  });
  const b=$('#b-save');if(b)b.onclick=openSave;
}
/* ---------- penghubung ---------- */
function cbBind(){
  pjBind();
  $('#gate').addEventListener('click',e=>{
    const t=e.target.closest('[data-gt]');if(t){renderGate(t.dataset.gt,'');return}
    const g=e.target.closest('[data-gate]');if(g){const k=g.dataset.gate;k==='siswa'?gateSiswa():k==='guru'?gateGuru():k==='lesson'?enterLesson():k==='tata'?tataMulai():tataKembali()}
  });
  $('#gate').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.tagName==='INPUT'&&e.target.type!=='checkbox'){e.preventDefault();if(CB.tata)return tataMulai();CB.gateTab==='siswa'?gateSiswa():CB.gateTab==='lesson'?enterLesson():gateGuru()}});
  $('#gate').addEventListener('input',e=>{if(['gt-nama','gt-kelas','gt-nis','gt-token'].includes(e.target.id)){const pos=e.target.selectionStart;e.target.value=e.target.value.toUpperCase();try{e.target.setSelectionRange(pos,pos)}catch(err){}}});
  $('#dlg').addEventListener('click',async e=>{
    const t=e.target.closest('[data-g]');if(!t)return;
    if(t.dataset.g==='nilaisimpan'){
      const{o,ok}=nlVals(),er=$('#nl-err');
      if(!ok){er.textContent='Isi keempat nilai dengan angka dalam rentang yang diizinkan.';return}
      o.catatan=(($('#nl-catatan')||{}).value||'').trim();
      try{const r=await rpc('guru_nilai',{p_key:gk(),p_pid:MON.nilaiPid,p_nilai:o});closeDlg();toast('Nilai guru tersimpan: '+fmt1(r.total)+' / 30.','good');monPoll()}catch(x){er.textContent=errMsg(x.message)}
      return}
    if(t.dataset.g==='admbuat'){
      const nm=(($('#adm-nama')||{}).value||'').trim(),er=$('#adm-err');
      if(nm.length<3){er.textContent='Nama minimal 3 huruf.';return}
      try{const r=await rpc('admin_guru_buat',{p_key:gk(),p_nama:nm});admShowPin(r,'Guru ditambahkan');ADM.list=null;admLoad()}catch(x){er.textContent=errMsg(x.message)}
    }else if(t.dataset.g==='admcopy'){
      const v=($('#adm-pin')||{}).textContent||'';try{navigator.clipboard.writeText(v).then(()=>toast('PIN disalin.','good'),()=>toast('Salin manual: '+v,'warn'))}catch(x){toast('Salin manual: '+v,'warn')}
    }
  });
  $('#dlg').addEventListener('input',e=>{if(e.target.dataset&&e.target.dataset.nl)nlHitung()});
  $('#dlg').addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.rm!==undefined)rmCount()});
  $('#lockov').addEventListener('click',e=>{if(e.target.closest('[data-lk="fs"]')){if(isSplitOrSmall()){toast('Tutup mode split-screen / maksimalkan jendela browser terlebih dahulu.','bad');return}try{const req=document.documentElement.requestFullscreen||document.documentElement.webkitRequestFullscreen;if(req)req.call(document.documentElement).then(cbOverlay).catch(()=>toast('Browser menolak layar penuh. Pastikan jendela dimaksimalkan.','warn'));else toast('Layar penuh tidak didukung browser ini.','warn')}catch(x){}}});
  $('#cbmsg').addEventListener('click',e=>{if(e.target.closest('[data-lk="msgok"]')){$('#cbmsg').hidden=true}});
  $('#mon').addEventListener('click',e=>{
    const a=e.target.closest('[data-ma]');
    if(a){const pid=a.closest('tr').dataset.pid,t=a.dataset.ma;
      if(t==='detail')monDetail(pid);else if(t==='hasil')monHasil(pid);else if(t==='nilai')monNilai(pid);
      else if(t==='kunci'||t==='buka'||t==='akhiri')monAksi(t,pid);
      else if(t==='tambah')monAksi('tambah',pid,{menit:10});
      else if(t==='pesan'){MON.msgTo=pid;showDlg(dlgShell('Kirim pesan','<div class="fld"><label for="mon-msg">Pesan untuk siswa</label><textarea id="mon-msg" rows="4" maxlength="300"></textarea></div><div class="row" style="margin-top:8px"><button class="btn pri" data-g="monsend">Kirim</button></div>'),true)}
      else if(t==='unduh'){const nm=a.closest('tr').querySelector('b').textContent;cbConfirm('Beri <b>'+esc(nm)+'</b> akses unduh selama 30 menit? Siswa masuk dengan data yang sama dan hanya melihat halaman untuk mengunduh PDF dan JSON. Asesmen tidak bisa dibuka atau dilanjutkan.',()=>monAksi('unduh',pid,{menit:30}),'Ya, beri akses')}
      else if(t==='unduh_cabut')monAksi('unduh_cabut',pid);
      else if(t==='remedy'){const nm=a.closest('tr').querySelector('b').textContent;cbConfirm('Beri <b>'+esc(nm)+'</b> remedy? Hasil, nilai guru, dan pelanggaran saat ini diarsipkan (tetap bisa dilihat di Detail). Siswa mengerjakan ulang dari awal dengan waktu penuh.',()=>monAksi('remedy',pid),'Ya, beri remedy')}
      else if(t==='remedy_batal'){const nm=a.closest('tr').querySelector('b').textContent;cbConfirm('Batalkan remedy <b>'+esc(nm)+'</b>? Hasil sebelumnya dikembalikan seperti semula. Hanya bisa selama siswa belum memulai remedy.',()=>monAksi('remedy_batal',pid),'Ya, batalkan')}
      else if(t==='reset'){const nm=a.closest('tr').querySelector('b').textContent;cbConfirm('Reset login <b>'+esc(nm)+'</b>? Data pekerjaan, sisa waktu, dan hitungan pelanggaran tetap tersimpan; siswa hanya diminta masuk ulang (misalnya ganti perangkat atau sesi macet).',()=>monAksi('reset',pid),'Ya, reset')}
      return}
    const m=e.target.closest('[data-mo]');if(!m)return;const t=m.dataset.mo;
    if(t==='close')monClose();else if(t==='new')sesiDialog();else if(t==='csv')monCSV();else if(t==='remedy-massal')remedyDialog();
    else if(t==='copytok'){const c=(MON.sesi.find(s=>s.id===MON.cur)||{}).token;try{navigator.clipboard.writeText(c).then(()=>toast('Token disalin.','good'),()=>toast('Salin manual: '+c,'warn'))}catch(x){toast('Salin manual: '+c,'warn')}}
    else if(t==='toggle'){const c=MON.sesi.find(s=>s.id===MON.cur);rpc('guru_sesi_ubah',{p_key:gk(),p_sesi:MON.cur,p_status:c.status==='buka'?'tutup':'buka'}).then(()=>monLoadSesi()).then(monPoll).catch(x=>toast(errMsg(x.message),'bad'))}
    else if(t==='del')cbConfirm('Hapus sesi ini beserta semua data pesertanya? Tindakan ini tidak bisa dibatalkan.',()=>rpc('guru_sesi_hapus',{p_key:gk(),p_sesi:MON.cur}).then(()=>monLoadSesi()).then(monPoll).catch(x=>toast(errMsg(x.message),'bad')),'Ya, hapus');
    else if(t==='atur'){const c=MON.sesi.find(s=>s.id===MON.cur);if(!c)return;const pl=c.policy||{};
      showDlg(dlgShell('Atur sesi','<p class="small muted">Perubahan durasi langsung berlaku untuk semua siswa yang sedang mengerjakan, juga yang belum mulai. Waktu tambahan per siswa tetap ditambahkan di atasnya.</p><div class="fld"><label for="at-dur">Durasi (menit, 10 sampai 300)</label><input id="at-dur" type="number" min="10" max="300" value="'+(+pl.durasi||90)+'"></div><div class="row" style="margin:4px 0 8px"><button class="btn sm" data-g="atdur" data-d="-10">-10</button><button class="btn sm" data-g="atdur" data-d="10">+10</button><button class="btn sm" data-g="atdur" data-d="30">+30</button></div><div class="fld"><label for="at-tgl">Tanggal pelaksanaan</label><input id="at-tgl" type="date" value="'+esc(pl.tanggal||'')+'"></div><div class="fld"><label for="at-atr">Aturan tambahan (satu per baris)</label><textarea id="at-atr" rows="4" maxlength="1500">'+esc(pl.aturan||'')+'</textarea></div><p class="small" id="at-err" style="color:var(--bad);margin:6px 0" role="alert"></p><div class="row"><button class="btn pri" data-g="atsimpan">Simpan</button><button class="btn" data-g="close">Batal</button></div>'))}
    else if(t==='a-kunci')monAksi('kunci');else if(t==='a-buka')monAksi('buka');else if(t==='a-tambah')monAksi('tambah',null,{menit:10});
    else if(t==='a-pesan'){MON.msgTo=null;showDlg(dlgShell('Pesan ke semua peserta','<div class="fld"><label for="mon-msg">Pesan</label><textarea id="mon-msg" rows="4" maxlength="300"></textarea></div><div class="row" style="margin-top:8px"><button class="btn pri" data-g="monsend">Kirim</button></div>'),true)}
    else if(t==='a-akhiri')cbConfirm('Akhiri asesmen semua peserta yang masih mengerjakan? Hasil mereka dikirim otomatis.',()=>monAksi('akhiri'),'Ya, akhiri semua');
  });
  $('#mon').addEventListener('change',e=>{if(e.target.dataset&&e.target.dataset.mo==='sel'){MON.cur=e.target.value;MON.data=null;monRender();monPoll()}});
  $('#dlg').addEventListener('click',e=>{
    const g=e.target.closest('[data-g]');if(!g)return;const t=g.dataset.g;
    if(t==='gentok'){const i=$('#sf-token');if(i)i.value=genTok()}
    else if(t==='sesibuat')sesiBuat();
    else if(t==='atdur'){const i=$('#at-dur');if(i)i.value=clamp((parseInt(i.value)||90)+parseInt(g.dataset.d),10,300)}
    else if(t==='atsimpan'){
      const d=parseInt($('#at-dur').value),tg=$('#at-tgl').value,er=$('#at-err');
      if(!(d>=10&&d<=300)){er.textContent='Durasi harus 10 sampai 300 menit.';return}
      rpc('guru_sesi_atur',{p_key:gk(),p_sesi:MON.cur,p_data:{durasi:d,tanggal:tg,aturan:$('#at-atr').value}}).then(()=>{closeDlg();toast('Sesi diperbarui. Siswa menerima perubahan dalam beberapa detik.','good');return monLoadSesi()}).then(()=>{MON.cur=MON.cur;monRender();return monPoll()}).catch(x=>{er.textContent=errMsg(x.message)})
    }
    else if(t==='monsend'){const txt=(($('#mon-msg')||{}).value||'').trim();if(!txt){toast('Tulis pesan dulu.','warn');return}closeDlg();monAksi('pesan',MON.msgTo,{teks:txt})}
    else if(t==='rmapply')rmApply();
    else if(t==='rmnone'){document.querySelectorAll('#dlg [data-rm]').forEach(c=>c.checked=false);rmCount()}
    else if(t==='rmgo'){const ids=[...document.querySelectorAll('#dlg tr[data-rp]')].filter(tr=>tr.querySelector('[data-rm]').checked).map(tr=>tr.dataset.rp);if(!ids.length){toast('Pilih minimal satu siswa.','warn');return}
      closeDlg();cbConfirm('Beri remedy ke <b>'+ids.length+' siswa</b>? Hasil mereka saat ini diarsipkan dan mereka mengerjakan ulang dari awal.',()=>monAksi('remedy',null,{pids:ids}),'Ya, beri remedy')}
    else if(t==='rwjson'){const ke=+g.dataset.ke;const x=(MON.rw||[]).find(q=>q.ke===ke);if(x&&x.hasil)saveAny('Asesmen_'+String(MON.rwKelas).replace(/[^A-Za-z0-9]+/g,'_')+'_'+String(MON.rwAbsen).padStart(2,'0')+'_'+String(MON.rwNama).replace(/[^A-Za-z0-9]+/g,'_')+'_percobaan'+ke+'.json',JSON.stringify(x.hasil,null,1),'application/json')}
    else if(t==='cbyes'){const f=CB.confirmFn;CB.confirmFn=null;closeDlg();if(f)f()}
  });
  const bm=$('#b-mon');if(bm)bm.onclick=monOpen;
  setInterval(()=>{cbTick();alarmTick()},1000);
}
function cbtInit(){
  loadDBC();CFGP=loadCfgFile();cbBind();
  /* hitung pengunjung: hanya kode acak perangkat, tanpa data pribadi; gagal diam-diam */
  CFGP.then(()=>rpc('catat_kunjungan',{p_dev:devId(),p_jenis:'kunjungan'})).catch(()=>{});
  const old=readSW();
  if(old&&AS.id.nama===old.ids.nama){
    SW={pid:old.pid,secret:old.secret,sesi:old.sesi,judul:old.judul,token:old.token,ids:old.ids,policy:old.policy||{},lastMsg:old.lastMsg||0,terkirim:!!old.terkirim};
    applyPolicy(old.policy);CB.viol=+old.viol||0;CB.base=+old.base||0;
    if(AS.phase==='idle')Object.assign(AS.id,{sekolah:GP.sekolah,mapel:GP.mapel,paket:GP.paket,durasi:GP.durasi,tanggal:GP.tanggal||''});
    ROLE='siswa';applyRole();startBeat();
    if(AS.phase==='idle'){AS.rules=false;renderTata();beat();return}
    hideGate();if(AS.phase==='run')hardenOn();cbLog('Halaman dimuat ulang',false);beat();cbOverlay();
  }else{
    let lm=false;try{lm=localStorage.getItem(LMODE)==='1'}catch(e){}
    if(lm)enterLesson();else showGate()
  }
}

/* ---------- alarm, getar, dan efek api menjelang waktu habis ---------- */
let AC=null,ALT=0;
function cbAudioUnlock(){
  try{if(!AC){const C=window.AudioContext||window.webkitAudioContext;if(C)AC=new C()}if(AC&&AC.state==='suspended')AC.resume()}catch(e){}
}
['pointerdown','keydown'].forEach(t=>document.addEventListener(t,cbAudioUnlock,{passive:true}));
function beepSeq(kind){
  cbAudioUnlock();if(!AC)return;
  try{
    const t0=AC.currentTime+0.05,g=AC.createGain();g.gain.value=0;g.connect(AC.destination);
    const o=AC.createOscillator();o.type='square';o.connect(g);
    const sir=n=>Array.from({length:n},(_,i)=>[i%2?700:1100,.18]);
    const seq=kind==='main'?[[880,.28],[660,.28],[880,.28],[660,.28],[880,.28],[660,.28],[880,.28],[660,.28]]:kind==='viol'?sir(8):kind==='lock'?sir(20):[[880,.2],[880,.2]];
    let t=t0;g.gain.setValueAtTime(0,t0);
    seq.forEach((s,i)=>{o.frequency.setValueAtTime(s[0],t);g.gain.setValueAtTime(.16,t);g.gain.setValueAtTime(i%2&&kind!=='main'?0:.16,t+s[1]-.04);t+=s[1]});
    g.gain.setValueAtTime(0,t);o.start(t0);o.stop(t+.05);
  }catch(e){}
}
function vibrate(p){try{if(navigator.vibrate)navigator.vibrate(p)}catch(e){}}
function fireOn(hot){
  const f=$('#alarmfx');if(!f)return;
  f.hidden=false;f.classList.toggle('hot',!!hot);
}
function fireOff(){const f=$('#alarmfx');if(f&&!CB.flash){f.hidden=true;f.classList.remove('hot')}CB.alarmed=false;CB.mini={}}
function alarmTick(){
  const m=ROLE==='siswa'?GP.alarmMenit:0;
  if(ROLE!=='siswa'||AS.phase!=='run'||!(m>0)){if(CB.alarmed||(!$('#alarmfx').hidden&&!CB.alarmDemo&&!CB.flash))fireOff();return}
  const left=asesLeft();
  if(left>m*60000||left<=0){if(CB.alarmed)fireOff();return}
  if(!CB.alarmed){CB.alarmed=true;CB.mini={};beepSeq('main');vibrate([400,200,400,200,400,200,600]);toast('Waktu tersisa '+Math.ceil(left/60000)+' menit.','warn')}
  fireOn(left<=60000);
  for(const s of[60,10])if(left<=s*1000&&!CB.mini[s]){CB.mini[s]=1;beepSeq('mini');vibrate([300,150,300])}
}
function violAlarm(kunci){
  beepSeq(kunci?'lock':'viol');vibrate(kunci?[600,150,600,150,600,150,900]:[500,150,500]);
  const f=$('#alarmfx');if(!f)return;
  CB.flash=true;f.hidden=false;f.classList.add('viol');
  clearTimeout(CB.flashT);CB.flashT=setTimeout(()=>{CB.flash=false;f.classList.remove('viol');if(!CB.alarmed&&!CB.alarmDemo)f.hidden=true},kunci?4500:2800);
}
PA.alarmtest=()=>{
  CB.alarmDemo=true;beepSeq('main');vibrate([400,200,400,200,400]);fireOn(false);
  setTimeout(()=>fireOn(true),3000);
  setTimeout(()=>{CB.alarmDemo=false;fireOff()},6000);
};
