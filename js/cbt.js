'use strict';
/* ---------- penyimpanan sesi siswa ---------- */
function saveSW(){try{if(SW)localStorage.setItem(SWK,JSON.stringify({pid:SW.pid,secret:SW.secret,sesi:SW.sesi,judul:SW.judul,token:SW.token,ids:SW.ids,policy:SW.policy,lastMsg:SW.lastMsg,terkirim:SW.terkirim,viol:CB.viol,base:CB.base}))}catch(e){}}
function readSW(){try{const o=JSON.parse(localStorage.getItem(SWK)||'null');return o&&o.pid&&o.secret&&o.ids?o:null}catch(e){return null}}
function clearSW(){try{localStorage.removeItem(SWK)}catch(e){}}
const POLKEYS=()=>Object.keys(GP_DEF).filter(k=>k!=='pin');
function applyPolicy(p){for(const k of POLKEYS())GP[k]=GP_DEF[k];if(!p||typeof p!=='object')return;for(const k of POLKEYS())if(p[k]!=null&&typeof p[k]===typeof GP_DEF[k])GP[k]=p[k]}
/* ---------- gerbang login ---------- */
function showGate(note){
  ROLE='tamu';SW=null;stopBeat();hardenOff();CB.locked=false;CB.needFS=false;cbOverlay();
  if(document.fullscreenElement)try{document.exitFullscreen()}catch(e){}
  CB.tata=false;$('#gate').style.alignItems='';$('#gate').hidden=false;document.body.classList.add('gate-on');
  renderGate(CB.gateTab,note||'');applyRole();
}
function renderTata(msg){
  const pr=$('#gt-rules');if(pr)AS.rules=pr.checked;
  const g=$('#gate'),s=SW||{ids:{}},L=asesAturan();
  CB.tata=true;g.hidden=false;document.body.classList.add('gate-on');g.style.alignItems='flex-start';
  g.innerHTML='<div class="gcard" style="width:min(560px,100%);margin:auto"><div class="gh"><b style="font:700 20px var(--ff-head)">SIMNET</b><div class="small muted">Asesmen praktik PjBL</div></div><div class="gtabs"><button class="on" style="cursor:default" tabindex="-1">Tata Tertib</button></div><div class="gb">'
   +'<div class="small"><b>'+esc(s.ids.nama||'')+'</b> · '+esc(s.ids.kelas||'')+' · absen '+esc(s.ids.absen||'')+(s.judul?'<br><span class="muted">'+esc(s.judul)+'</span>':'')+'</div>'
   +(GP.tanggal?'<div class="small">Tanggal pelaksanaan: <b>'+esc(asTglFmt(GP.tanggal))+'</b></div>':'')
   +'<p class="small muted" style="margin:0">Baca seluruhnya sebelum mulai. Waktu baru berjalan setelah Anda menekan Mulai Asesmen.</p>'
   +'<ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:5px">'+L.map(x=>'<li>'+x+'</li>').join('')+'</ol>'
   +'<label class="row" style="align-items:flex-start"><input type="checkbox" id="gt-rules" '+(AS.rules?'checked':'')+'> <span class="small">Saya sudah membaca dan menyetujui tata tertib asesmen ini.</span></label>'
   +'<p class="small" id="gt-err" style="color:var(--bad);margin:4px 0;min-height:1.2em" role="alert">'+esc(msg||'')+'</p>'
   +'<button class="btn pri" data-gate="tata" id="gt-go">Mulai Asesmen</button><button class="btn" data-gate="tataback">Kembali ke halaman masuk</button></div></div>';
}
async function tataMulai(){
  const cb=$('#gt-rules');AS.rules=!!(cb&&cb.checked);
  if(GP.wajibFS!==false){
    /* layar penuh dulu (harus dari gestur klik), baru periksa apakah masih terbagi */
    const de=document.documentElement,req=de.requestFullscreen||de.webkitRequestFullscreen;
    if(!document.fullscreenElement&&!document.webkitFullscreenElement&&req){try{const p=req.call(de);if(p&&p.catch)p.catch(()=>{})}catch(e){}}
    await new Promise(r=>setTimeout(r,450));
    if(isSplitOrSmall()){
      if(document.fullscreenElement)try{document.exitFullscreen()}catch(e){}
      gerr('Perangkat dalam mode layar terbagi (split-screen) atau jendela kecil. Tutup aplikasi lain dan maksimalkan layar terlebih dahulu.');
      return;
    }
  }
  PA.asstart();
  if(AS.phase!=='run'){gerr(AS.err||'Belum bisa dimulai.');return}
  CB.tata=false;$('#gate').style.alignItems='';hideGate();applyRole();hardenOn();cbLog('Tata tertib disetujui, asesmen dimulai',false);beat();cbOverlay();
}
function tataKembali(){asReset();saveAses();showGate('Anda keluar dari sesi. Masukkan data untuk masuk kembali.')}
function hideGate(){CB.tata=false;$('#gate').style.alignItems='';$('#gate').hidden=true;document.body.classList.remove('gate-on');requestAnimationFrame(()=>{try{fitView()}catch(e){}})}
function renderGate(tab,msg){
  CB.gateTab=tab;
  const uStyle='font:600 16px var(--ff-mono);letter-spacing:.1em;text-transform:uppercase';
  const tokStyle='font:600 20px var(--ff-mono);letter-spacing:.2em;text-transform:uppercase';
  let f;
  if(tab==='siswa')f='<div class="g2"><div class="fld"><label for="gt-nama">Nama lengkap</label><input id="gt-nama" maxlength="60" autocomplete="off" autocapitalize="characters" style="'+uStyle+'"></div><div class="fld"><label for="gt-kelas">Kelas</label><input id="gt-kelas" maxlength="20" placeholder="X TJKT 1" autocomplete="off" autocapitalize="characters" style="'+uStyle+'"></div></div><div class="g2"><div class="fld"><label for="gt-absen">Nomor absen</label><input id="gt-absen" type="number" min="1" max="99" inputmode="numeric" style="'+uStyle+'"></div><div class="fld"><label for="gt-nis">NIS (bila diminta)</label><input id="gt-nis" maxlength="20" autocomplete="off" autocapitalize="characters" style="'+uStyle+'"></div></div><div class="fld"><label for="gt-token">Token dari guru</label><input id="gt-token" maxlength="10" autocomplete="off" autocapitalize="characters" style="'+tokStyle+'"></div><button class="btn pri" data-gate="siswa" id="gt-go">Mulai Asesmen</button>';
  else if(tab==='lesson')f='<p class="small" style="margin:0">SIMNET bantu kamu ngerti jaringan komputer lewat proyek nyata dan simulasi interaktif. Bangun topologi, setting IP, sampai uji koneksi — langsung di browser, tanpa install aplikasi apa pun. Buka HP, langsung praktik.</p><ul class="small muted" style="margin:0;padding-left:18px"><li>Belajar dan berlatih — proyek nyata seperti di dunia kerja.</li><li>Langsung praktik — coba, salah, perbaiki, sampai berhasil.</li></ul><button class="btn pri" data-gate="lesson" id="gt-go">Mulai Lesson</button>';
  else f='<div class="fld"><label for="gt-pin">PIN</label><input id="gt-pin" type="password" autocomplete="off" maxlength="30" inputmode="numeric" style="'+tokStyle+'"></div><button class="btn pri" data-gate="guru" id="gt-go">Login</button><p class="small muted">Hubungi admin untuk mendapatkan akses PIN.</p>';
  $('#gate').innerHTML='<div class="gcard"><div class="gh"><b style="font:700 20px var(--ff-head)">SIMNET</b><div class="small muted">Simulator jaringan berbasis PjBL</div></div><div class="gtabs"><button data-gt="lesson" class="'+(tab==='lesson'?'on':'')+'">Lesson</button><button data-gt="siswa" class="'+(tab==='siswa'?'on':'')+'">Asesmen</button><button data-gt="guru" class="'+(tab==='guru'?'on':'')+'">Guru</button></div><div class="gb">'+f+'<p class="small" id="gt-err" style="color:var(--bad);margin:4px 0;min-height:1.2em" role="alert">'+esc(msg||'')+'</p></div></div>';
  const first1=tab==='lesson'?null:($('#gt-nama')||$('#gt-pin'));if(first1&&!/Mobi|Android/i.test(navigator.userAgent))first1.focus();
}
const gerr=m=>{const e=$('#gt-err');if(e)e.textContent=m};
async function gateSiswa(){
  const v=id=>(($('#'+id)||{}).value||'').trim().replace(/\s+/g,' ');
  const nama=v('gt-nama').toUpperCase(),kelas=v('gt-kelas').toUpperCase(),absen=parseInt(v('gt-absen'),10),nis=v('gt-nis').toUpperCase(),token=v('gt-token').toUpperCase();
  if(nama.length<3)return gerr(ERRM.nama_tidak_valid);
  if(!kelas)return gerr(ERRM.kelas_tidak_valid);
  if(!(absen>=1&&absen<=99))return gerr(ERRM.absen_tidak_valid);
  if(!/^[A-Z0-9]{4,10}$/.test(token))return gerr('Isi token dari guru (4 sampai 10 huruf atau angka).');
  const btn=$('#gt-go');if(btn)btn.disabled=true;gerr('Menghubungkan...');
  const old=readSW();
  const key=token+'|'+kelas+'|'+absen;
  let rid=old&&old.token===token&&old.ids.kelas===kelas&&String(old.ids.absen)===String(absen)?old.secret:null;
  if(!rid){
    let pend=null;try{pend=JSON.parse(localStorage.getItem('tjkt-pending')||'null')}catch(e){}
    if(!pend||pend.k!==key){const a=new Uint8Array(16);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);pend={k:key,rid:Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};try{localStorage.setItem('tjkt-pending',JSON.stringify(pend))}catch(e){}}
    rid=pend.rid;
  }
  try{
    cbAudioUnlock();
    if(GP.wajibFS!==false&&document.documentElement.requestFullscreen)try{document.documentElement.requestFullscreen().catch(()=>{})}catch(e){}
    const r=await rpc('siswa_gabung',{p_token:token,p_nama:nama,p_kelas:kelas,p_absen:absen,p_nis:nis,p_rid:rid});
    try{localStorage.removeItem('tjkt-pending')}catch(e){}
    if(r&&r.unduh){tampilUnduh(r);return}
    siswaMasuk(r,{nama,kelas,absen,nis},token,(!r.remedy&&old&&old.secret===rid)?old:null);
    if(r.remedy)toast('Remedy ke-'+nz(r.remedy_ke)+': kerjakan ulang dari awal. Hasil sebelumnya tetap tersimpan di guru.','good');
  }catch(e){gerr(errMsg(e.message)+((!dbRemote()&&e.message==='token_salah')?HINT_DB:''));if(btn)btn.disabled=false;if(document.fullscreenElement)try{document.exitFullscreen()}catch(x){}}
}
/* setelah reset login: waktu dilanjutkan dari sisa terakhir yang dilaporkan, bukan dari awal */
function anchorSisa(){AS.id.durasi=GP.durasi+(SW.tambah||0);AS.start=Date.now()-(AS.id.durasi*60000-Math.max(0,SW.sisa)*1000);SW.reset=false}
function siswaMasuk(r,ids,token,old){
  SW={pid:r.pid,secret:r.secret,sesi:r.sesi_id,judul:r.judul,token,ids,policy:r.policy||{},lastMsg:old?old.lastMsg||0:0,terkirim:old?!!old.terkirim:false};
  applyPolicy(r.policy);
  ROLE='siswa';
  const same=r.lanjut&&AS.phase!=='idle'&&AS.id.nama===ids.nama&&AS.id.kelas===ids.kelas&&String(AS.id.absen)===String(ids.absen);
  CB.viol=Math.max(old?+old.viol||0:0,+r.viol||0);CB.base=old?+old.base||0:(+r.viol_dasar||0);
  CB.skew=(r.server_ms||Date.now())-Date.now();SW.masuk=r.masuk||0;SW.resume=!!r.lanjut;SW.reset=!!r.reset;SW.sisa=r.sisa==null?null:+r.sisa;SW.tambah=+r.tambah_menit||0;
  if(!same){
    CB.events=[];CB.auto=false;CB.lastSnap='';
    asReset();
    Object.assign(AS.id,{sekolah:GP.sekolah,mapel:GP.mapel,paket:GP.paket,durasi:GP.durasi,tanggal:GP.tanggal||'',nama:ids.nama,kelas:ids.kelas,absen:ids.absen,nis:ids.nis});
    UI.tab='ases';saveAses();
  }else if(AS.phase==='run'&&SW.masuk){
    const elapsed=Math.max(0,(Date.now()+(CB.skew||0))-SW.masuk);
    if(elapsed>0)AS.start=Date.now()-elapsed;
    AS.id.paket=GP.paket;AS.id.durasi=GP.durasi;
    if(SW.reset&&SW.sisa!=null)anchorSisa();
    saveAses();
  }
  saveSW();applyRole();startBeat();
  if(AS.phase==='idle'){AS.rules=false;renderTata();beat();return}
  hideGate();hardenOn();beat();cbOverlay();
}
const _asstart0=PA.asstart;
PA.asstart=()=>{
  _asstart0();
  if(ROLE==='siswa'&&SW&&AS.phase==='run'&&SW.resume){AS.start=Date.now()-Math.max(0,(Date.now()+(CB.skew||0))-(SW.masuk||Date.now()));if(SW.reset&&SW.sisa!=null)anchorSisa();saveAses();asesTick()}
};
let GG_BUSY=false;
async function gateGuru(){
  const p=((($('#gt-pin')||{}).value)||'').trim();
  if(!p)return gerr('Masukkan PIN.');
  if(GG_BUSY)return;GG_BUSY=true;const btn=$('#gt-go');if(btn){btn.disabled=true;btn.textContent='Memeriksa...'}
  try{
    const r=await rpc('guru_login',{p_pin:p,p_dev:devId()});
    if(!r||!r.ok)throw new Error((r&&r.galat)||'pin_salah');
    DBC.gkey=dbRemote()?r.key:'';PINDEF=!!r.pin_default;PERAN=r.peran;PNAMA=r.nama||'';ADM.list=null;ADM.err='';
    ROLE='guru';stopBeat();hardenOff();hideGate();UI.tab='guru';applyRole();toast('Mode guru aktif.','good');
  }catch(e){gerr(errMsg(e.message)+((!dbRemote()&&e.message==='pin_salah')?HINT_DB:''));const i=$('#gt-pin');if(i){i.value='';i.focus()}}
  finally{GG_BUSY=false;const b2=$('#gt-go');if(b2){b2.disabled=false;b2.textContent='Login'}}
}
/* ---------- detak siswa ---------- */
function cbState(){
  let skor=0;try{skor=AS.phase==='done'&&AS.result?AS.result.skor.otomatis:evalAses(asesCtx()).total}catch(e){}
  return{phase:AS.phase,sisa:Math.round(asesLeft()/1000),skor:Math.round(skor*10)/10,cek:AS.checks,dev:S.devices.length,kab:S.links.length,uji:AS.tests.length,viol:CB.viol,fs:!!(document.fullscreenElement||document.webkitFullscreenElement)&&!isSplitOrSmall(),
    paket:asesPaket(),log:CB.events.slice(0,15),tests:AS.tests.slice(0,8),ua:navigator.userAgent.slice(0,60)};
}
function startBeat(){stopBeat();BEAT=setInterval(beat,8000)}
function stopBeat(){if(BEAT){clearInterval(BEAT);BEAT=0}}
function setOnline(b){CB.online=b;const e=$('#net-badge');if(e)e.hidden=b||ROLE!=='siswa'}
async function beat(){
  if(!SW||CB.busy)return;CB.busy=true;
  try{
    const sn=serialize(),snap=sn!==CB.lastSnap?sn:null;
    const r=await rpc('siswa_ping',{p_pid:SW.pid,p_secret:SW.secret,p_state:cbState(),p_snap:snap});
    if(snap!==null)CB.lastSnap=sn;
    CB.fails=0;setOnline(true);applyServer(r);
    if(AS.phase==='done'&&AS.result&&!r.terkirim)sendHasil();
    else if(r.terkirim&&SW&&!SW.terkirim){SW.terkirim=true;saveSW();renderPanel()}
  }catch(e){
    const c=e&&e.message;
    if(c==='rahasia_salah'){clearSW();saveAses();showGate('Login Anda direset guru. Masuk kembali dengan data yang sama; pekerjaan, waktu, dan catatan pelanggaran dilanjutkan.')}
    else if(c==='peserta_tidak_ada'){clearSW();asReset();showGate('Sesi Anda tidak dikenali. Silakan masuk kembali.')}
    else{CB.fails++;setOnline(false)}
  }finally{CB.busy=false}
}
function applyServer(r){
  if(!r||ROLE!=='siswa')return;
  if(r.server_ms)CB.skew=r.server_ms-Date.now();
  if(r.durasi!=null&&+r.durasi>=10&&+r.durasi<=300&&GP.durasi!==+r.durasi){GP.durasi=+r.durasi;const e=$('#as-dur');if(e)e.textContent=GP.durasi;if(SW&&SW.policy){SW.policy.durasi=GP.durasi;saveSW()}}
  if(r.tanggal!=null&&r.tanggal!==GP.tanggal){GP.tanggal=String(r.tanggal);if(AS.phase==='idle')CB.tata?renderTata():renderPanel()}
  if(r.aturan!=null&&r.aturan!==GP.aturan){GP.aturan=String(r.aturan);if(AS.phase==='idle')CB.tata?renderTata():renderPanel()}
  if(r.tambah_menit!=null){const d=GP.durasi+(+r.tambah_menit||0);if(AS.phase==='run'&&AS.id.durasi!==d){AS.id.durasi=d;AS.over=asesLeft()<0;saveAses();asesTick()}}
  if(r.terkunci)setLocked(true);else if(CB.locked)setLocked(false);
  if(Array.isArray(r.pesan)){const fresh=r.pesan.filter(m=>m.id>SW.lastMsg);if(fresh.length){SW.lastMsg=Math.max(...fresh.map(m=>m.id));saveSW();cbMsg(fresh.map(m=>m.teks).join('\n'))}}
  if(r.paksa_akhir&&AS.phase==='run')PA.asforce();
}
function setLocked(b){
  if(CB.locked===b)return;
  CB.locked=b;if(!b){CB.base=CB.viol;saveSW()}
  cbOverlay();
}
let LAST_TYPE=0;
document.addEventListener('focusin',()=>{LAST_TYPE=Date.now()},true);
document.addEventListener('focusout',()=>{LAST_TYPE=Date.now()},true);
function isSplitOrSmall(){
  try{
    const sw=window.screen&&window.screen.availWidth||window.innerWidth;
    const sh=window.screen&&window.screen.availHeight||window.innerHeight;
    if(!sw||!sh)return false;
    if(window.innerWidth/sw<0.85)return true;
    /* tinggi: abaikan saat keyboard layar HP/tablet mungkin terbuka (mengisi kolom teks) */
    const ae=document.activeElement,typing=!!(ae&&(/^(INPUT|TEXTAREA|SELECT)$/.test(ae.tagName)||ae.isContentEditable));
    if(typing||Date.now()-LAST_TYPE<2000)return false;
    return window.innerHeight/sh<0.75;
  }catch(e){return false}
}
function cbOverlay(){
  const o=$('#lockov');if(!o)return;
  const run=ROLE==='siswa'&&AS.phase==='run';
  const fsSupported=!!(document.fullscreenEnabled||document.webkitFullscreenEnabled||document.documentElement.requestFullscreen);
  const inFS=!!(document.fullscreenElement||document.webkitFullscreenElement);
  const split=isSplitOrSmall();
  CB.needFS=!!(run&&GP.wajibFS&&((fsSupported&&!inFS)||split));
  if(ROLE==='siswa'&&CB.locked&&AS.phase!=='done'){o.hidden=false;o.innerHTML='<div class="lkc"><div style="font-size:40px">🔒</div><h2>Layar dikunci</h2><p>Guru mengunci layar Anda atau terjadi terlalu banyak pelanggaran ('+CB.viol+'). Angkat tangan dan panggil pengawas. Waktu tetap berjalan.</p></div>'}
  else if(CB.needFS){
    const msgSplit=split?'Terdeteksi layar terbagi (split-screen) atau jendela diperkecil. Tutup aplikasi lain dan maksimalkan jendela browser terlebih dahulu.':'Asesmen harus dikerjakan dalam mode layar penuh (fullscreen).';
    o.hidden=false;o.innerHTML='<div class="lkc"><div style="font-size:40px">⛶</div><h2>Layar penuh diperlukan</h2><p>'+msgSplit+'</p><button class="btn pri" data-lk="fs">Masuk layar penuh</button></div>';
  }
  else{o.hidden=true;o.innerHTML=''}
}
function cbMsg(t){const b=$('#cbmsg');if(!b)return;b.hidden=false;b.innerHTML='<b>Pesan dari guru</b><div style="white-space:pre-wrap;margin:4px 0 8px">'+esc(t)+'</div><button class="btn sm pri" data-lk="msgok">Mengerti</button>'}
async function sendHasil(){
  if(CB.sending||!SW||!AS.result)return;CB.sending=true;CB.sendErr='';renderPanel();
  try{await rpc('siswa_kirim',{p_pid:SW.pid,p_secret:SW.secret,p_hasil:JSON.parse(buildJSON())});SW.terkirim=true;saveSW()}
  catch(e){CB.sendErr=errMsg(e.message)}
  finally{CB.sending=false;renderPanel()}
}
function cbSendCard(){
  if(ROLE!=='siswa')return '';
  if(SW&&SW.terkirim)return '<div class="card" style="border-color:var(--good)"><b>✓ Hasil sudah terkirim ke guru.</b><div class="small muted">Tetap simpan PDF dan JSON untuk Google Classroom bila diminta.</div></div>';
  return '<div class="card" style="border-color:var(--warn)"><b>'+(CB.sending?'Mengirim hasil ke guru...':'Hasil belum terkirim ke guru')+'</b>'+(CB.sendErr?'<div class="small" style="color:var(--bad)">'+esc(CB.sendErr)+'</div>':'')+'<div class="small muted">Jangan tutup halaman. Pengiriman diulang otomatis.</div><button class="btn sm pri" data-act="cbresend" '+(CB.sending?'disabled':'')+'>Kirim ulang</button></div>';
}
PA.cbresend=()=>sendHasil();
function cbIdCard(){
  if(ROLE!=='siswa'||!SW)return '';
  const i=SW.ids||{},st=AS.phase==='done'?['Selesai','good']:(CB.locked?['Terkunci','bad']:['Sedang ujian','acc']);
  return '<div class="card" style="padding:10px 12px"><div class="row" style="justify-content:space-between;align-items:center"><b>Data peserta</b><span class="pill st-'+st[1]+'">'+st[0]+'</span></div><table class="t" style="margin-top:6px"><tr><th>Nama</th><td>'+esc(i.nama)+'</td></tr><tr><th>Kelas / absen</th><td>'+esc(i.kelas)+' / '+esc(i.absen)+'</td></tr><tr><th>NIS</th><td>'+esc(i.nis||'-')+'</td></tr><tr><th>Sesi</th><td>'+esc(SW.judul||'-')+' · Paket '+esc(asesPaket())+'</td></tr></table>'+(AS.phase==='done'?'<button class="btn bad" data-act="cblogout" style="width:100%;margin-top:8px">Keluar (logout)</button><div class="small muted" style="margin-top:4px">Tekan setelah laporan PDF dan JSON tersimpan. Data di komputer ini dibersihkan.</div>':'')+'</div>';
}
PA.cblogout=()=>{
  if(ROLE!=='siswa'||AS.phase!=='done')return;
  const sv=AS.saved||{};
  const warn=(SW&&SW.terkirim?'':'<b>Hasil belum terkirim ke guru.</b> ')+((sv.pdf&&sv.json)?'':'Laporan PDF atau JSON belum disimpan. ')+'Setelah keluar, laporan tidak bisa disimpan lagi dan Anda tidak dapat mengulang asesmen.';
  cbConfirm(warn+'<br>Keluar sekarang?',()=>{
    try{localStorage.removeItem(SWK);localStorage.removeItem('tjkt-net-v1')}catch(e){}
    asReset();resetState();afterChange();CB.viol=0;CB.base=0;CB.events=[];CB.locked=false;CB.lastSnap='';
    showGate('Anda sudah keluar. Terima kasih.');
  },'Ya, keluar');
};
const _asfin=PA.asfinish;
PA.asfinish=()=>{_asfin();if(ROLE==='siswa'&&AS.phase==='done'){hardenOff();CB.locked=false;cbOverlay();sendHasil();beat()}};
function cbTick(){
  if(ROLE==='siswa'&&AS.phase==='run'&&asesLeft()<=0&&!CB.auto){CB.auto=true;toast('Waktu habis. Hasil dikirim otomatis.','warn');PA.asforce()}
  if(ROLE==='siswa'&&AS.phase==='run'&&!CB.locked)cbOverlay();
}
/* ---------- pengamanan ala exambro ---------- */
const hhmm=()=>new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'});
const hdOn=()=>ROLE==='siswa'&&AS.phase==='run';
function cbLog(ket,hitung){
  CB.events.unshift({t:hhmm(),ket,n:hitung?CB.viol:0});if(CB.events.length>20)CB.events.pop();
}
function addViol(ket){
  if(!hdOn()||CB.locked)return;
  const n=Date.now();if(n-CB.lastViol<2500)return;CB.lastViol=n;
  CB.viol++;cbLog(ket,true);saveSW();toast('Pelanggaran dicatat: '+ket,'warn');
  const kunci=GP.maxViol>0&&CB.viol-CB.base>=GP.maxViol;
  if(GP.alarmViol!==false)violAlarm(kunci);
  if(kunci)setLocked(true);
  beat();
}
const hVis=()=>{if(document.visibilityState==='hidden')addViol('Berpindah tab atau jendela')};
let hbT=0;const hBlur=()=>{clearTimeout(hbT);hbT=setTimeout(()=>{if(hdOn()&&!CB.locked&&!document.hasFocus()&&document.visibilityState!=='hidden')addViol('Jendela kehilangan fokus (split-screen / aplikasi lain)')},900)};
const hFS=()=>{const inFS=!!(document.fullscreenElement||document.webkitFullscreenElement);if(hdOn()&&GP.wajibFS&&!inFS)addViol('Keluar dari layar penuh');cbOverlay()};
let hrT=0;const hResize=()=>{clearTimeout(hrT);hrT=setTimeout(()=>{if(!hdOn()||CB.locked)return;if(Date.now()-LAST_TYPE<2000){cbOverlay();return}if(GP.wajibFS&&isSplitOrSmall()){addViol('Menggunakan layar terbagi (split-screen) / mengecilkan jendela');cbOverlay()}else{cbOverlay()}},500)};
const hBlock=e=>{if(hdOn()&&GP.blokirSalin){e.preventDefault();cbLog('Mencoba '+({contextmenu:'klik kanan',copy:'menyalin',cut:'memotong',paste:'menempel',dragstart:'menyeret'}[e.type]||e.type),false)}};
const hKey=e=>{if(!hdOn())return;const k=e.key;if(k==='F12'||(e.ctrlKey&&e.shiftKey&&/^[ijc]$/i.test(k))||(e.ctrlKey&&/^[usp]$/i.test(k))){e.preventDefault();cbLog('Menekan pintasan '+(e.ctrlKey?'Ctrl+':'')+k,false)}};
const hUnload=e=>{if(hdOn()){e.preventDefault();e.returnValue=''}};
function hardenOn(){
  if(HD)return;HD=true;
  document.addEventListener('visibilitychange',hVis);window.addEventListener('blur',hBlur);document.addEventListener('fullscreenchange',hFS);document.addEventListener('webkitfullscreenchange',hFS);window.addEventListener('resize',hResize);
  for(const t of['contextmenu','copy','cut','paste','dragstart'])document.addEventListener(t,hBlock,true);
  document.addEventListener('keydown',hKey,true);window.addEventListener('beforeunload',hUnload);
}
function hardenOff(){
  if(!HD)return;HD=false;
  document.removeEventListener('visibilitychange',hVis);window.removeEventListener('blur',hBlur);document.removeEventListener('fullscreenchange',hFS);document.removeEventListener('webkitfullscreenchange',hFS);window.removeEventListener('resize',hResize);
  for(const t of['contextmenu','copy','cut','paste','dragstart'])document.removeEventListener(t,hBlock,true);
  document.removeEventListener('keydown',hKey,true);window.removeEventListener('beforeunload',hUnload);
}
/* ---------- Ruang Pantau (guru) ---------- */
const MON={sesi:[],cur:null,data:null,timer:0,err:'',msgTo:null,busy:false};
const fmtS=s=>{s=Math.max(0,Math.round(s));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
async function monOpen(){
  if(ROLE!=='guru')return;
  $('#mon').hidden=false;MON.err='';monRender();
  try{await monLoadSesi();MON.err=''}catch(e){MON.err=errMsg(e.message)}
  await monPoll();clearInterval(MON.timer);MON.timer=setInterval(monPoll,4000);
}
function monClose(){clearInterval(MON.timer);MON.timer=0;$('#mon').hidden=true}
async function monLoadSesi(){
  MON.sesi=await rpc('guru_sesi_daftar',{p_key:gk()});
  if(!MON.sesi.some(s=>s.id===MON.cur))MON.cur=MON.sesi[0]?MON.sesi[0].id:null;
}
async function monPoll(){
  if(MON.busy||$('#mon').hidden)return;MON.busy=true;
  try{
    if(MON.cur){MON.data=await rpc('guru_pantau',{p_key:gk(),p_sesi:MON.cur});MON.err=''}else MON.data=null;
  }catch(e){MON.err=errMsg(e.message);if(e.message==='sesi_tidak_ada'){try{await monLoadSesi()}catch(x){}}}
  finally{MON.busy=false}
  monRender();
}
function monStatus(p,now){
  const age=(now-p.terakhir)/1000,off=age>25&&p.status!=='selesai';
  if(p.remedy_baru)return['Menunggu remedy','mute'];
  if(p.status==='selesai')return['Selesai','good'];
  if(p.terkunci)return['Terkunci','bad'];
  if(off)return['Offline','mute'];
  return p.status==='mengerjakan'?['Mengerjakan','acc']:['Menunggu','mute'];
}
const perlu=p=>(p.viol>=2)||!!p.terkunci;
const nz=v=>{v=Number(v);return isFinite(v)?v:0};
function monRender(){
  const m=$('#mon');if(!m||m.hidden)return;
  const d=MON.data,now=d?d.server_ms:Date.now(),ps=d?d.peserta:[];
  const cur=MON.sesi.find(s=>s.id===MON.cur);
  const cnt={on:0,work:0,done:0,lock:0};
  for(const p of ps){const st=monStatus(p,now)[0];if(st==='Mengerjakan')cnt.work++;if(st==='Selesai')cnt.done++;if(st==='Terkunci')cnt.lock++;if(st!=='Offline'&&st!=='Selesai')cnt.on++}
  let h='<div class="mh"><b style="font:700 18px var(--ff-head)">Ruang Pantau</b><span class="pill '+(MON.err?'bad':'good')+'">'+(MON.err?'Terputus':(dbRemote()?'Basis data aktif':'Mode uji coba'))+'</span><span style="flex:1"></span><button class="btn sm" data-mo="csv" '+(ps.length?'':'disabled')+'>Unduh rekap CSV</button><button class="btn sm" data-mo="close">✕ Tutup</button></div>';
  if(MON.err)h+='<div class="mer" role="alert">'+esc(MON.err)+' Data di bawah mungkin tidak terbaru.</div>';
  h+='<div class="mb">';
  h+='<div class="card"><div class="row"><div class="fld" style="flex:1;min-width:180px"><label for="mon-sel">Sesi asesmen</label><select id="mon-sel" data-mo="sel">'+(MON.sesi.length?MON.sesi.map(s=>'<option value="'+s.id+'" '+(s.id===MON.cur?'selected':'')+'>'+esc(s.judul||'(tanpa judul)')+' · '+s.token+' · '+s.jumlah+' peserta</option>').join(''):'<option>Belum ada sesi</option>')+'</select></div><button class="btn sm pri" data-mo="new">+ Sesi baru</button></div>';
  if(cur)h+='<div class="row" style="margin-top:8px;align-items:center"><span class="muted small">Token siswa</span><b class="tok" id="mon-tok">'+esc(cur.token)+'</b><button class="btn sm" data-mo="copytok">Salin</button><span class="pill '+(cur.status==='buka'?'good':'bad')+'">'+(cur.status==='buka'?'Sesi dibuka':'Sesi ditutup')+'</span><button class="btn sm" data-mo="toggle">'+(cur.status==='buka'?'Tutup sesi':'Buka sesi')+'</button><button class="btn sm bad" data-mo="del">Hapus sesi</button></div><div class="row" style="margin-top:8px;align-items:center"><span class="muted small">Durasi</span><b id="mon-dur">'+(+(cur.policy&&cur.policy.durasi)||'-')+' menit</b><span class="muted small">Tanggal</span><b>'+esc(fmtTglIso(cur.policy&&cur.policy.tanggal)||'belum diatur')+'</b><button class="btn sm pri" data-mo="atur">Atur durasi, tanggal, aturan</button></div>';
  h+='</div>';
  if(cur){
    h+='<div class="stats"><div><b>'+ps.length+'</b><span>Peserta</span></div><div><b>'+cnt.work+'</b><span>Mengerjakan</span></div><div><b>'+cnt.done+'</b><span>Selesai</span></div><div><b style="color:var(--bad)">'+cnt.lock+'</b><span>Terkunci</span></div><div><b style="color:var(--bad)">'+ps.filter(perlu).length+'</b><span>Perlu ditinjau</span></div></div>';
    h+='<div class="row" style="margin:8px 0"><span class="small muted">Untuk semua peserta:</span><button class="btn sm" data-mo="a-kunci">Kunci</button><button class="btn sm" data-mo="a-buka">Buka kunci</button><button class="btn sm" data-mo="a-tambah">+10 menit</button><button class="btn sm" data-mo="a-pesan">Pesan</button><button class="btn sm" data-mo="remedy-massal" title="Beri remedy ke siswa dengan nilai di bawah batas">Remedy…</button><button class="btn sm bad" data-mo="a-akhiri">Akhiri semua</button></div>';
    h+='<div class="tw"><table class="t mt"><thead><tr><th>No</th><th>Nama</th><th>Kelas</th><th>Status</th><th>Sisa</th><th>Skor</th><th>Nilai guru</th><th>Cek</th><th>Pelang.</th><th>Perangkat/kabel</th><th>Aktif</th><th>Aksi</th></tr></thead><tbody>';
    if(!ps.length)h+='<tr><td colspan="12" class="muted" style="padding:18px;text-align:center">Belum ada siswa yang masuk. Bagikan token <b>'+esc(cur.token)+'</b>.</td></tr>';
    for(const p of ps){
      const[sl,sc]=monStatus(p,now),s=p.state||{},age=Math.max(0,(now-p.terakhir)/1000);
      const sisa=p.status==='selesai'||s.sisa==null?'-':(s.phase==='run'?fmtS(s.sisa-age):'-');
      h+='<tr data-pid="'+esc(p.id)+'"><td>'+esc(p.absen)+'</td><td><b>'+esc(p.nama)+'</b>'+(p.remedy_ke>0?' <span class="pill" title="Remedy ke-'+nz(p.remedy_ke)+'. Percobaan sebelumnya tersimpan.">R'+nz(p.remedy_ke)+'</span>':'')+'</td><td>'+esc(p.kelas)+'</td><td><span class="pill st-'+sc+'">'+sl+'</span></td><td class="mono">'+sisa+(p.tambah_menit?' <span class="muted">(+'+nz(p.tambah_menit)+')</span>':'')+'</td><td class="mono">'+(s.skor!=null?fmt1(nz(s.skor)):'-')+'</td><td class="mono">'+(p.nilai_guru?fmt1(p.nilai_guru.total):'-')+'</td><td>'+(s.cek!=null?nz(s.cek):'-')+'</td><td style="color:'+(p.viol?'var(--bad)':'inherit')+'">'+nz(p.viol)+(perlu(p)?' <span title="Perlu ditinjau guru" aria-label="Perlu ditinjau">⚠</span>':'')+'</td><td>'+(s.dev!=null?nz(s.dev)+'/'+nz(s.kab):'-')+'</td><td class="muted">'+(age<60?Math.round(age)+' dtk':Math.round(age/60)+' mnt')+'</td><td class="act"><button class="btn sm" data-ma="detail">Detail</button><button class="btn sm" data-ma="'+(p.terkunci?'buka':'kunci')+'">'+(p.terkunci?'Buka':'Kunci')+'</button><button class="btn sm" data-ma="tambah">+10</button><button class="btn sm" data-ma="pesan">Pesan</button>'+(p.status==='selesai'?'':'<button class="btn sm" data-ma="akhiri">Akhiri</button>')+(p.remedy_baru?'<button class="btn sm" data-ma="remedy_batal" title="Kembalikan hasil sebelumnya (hanya sebelum siswa mulai)">Batal remedy</button>':'')+(p.ada_hasil?'<button class="btn sm" data-ma="remedy" title="Beri kesempatan mengerjakan ulang; hasil lama tetap tersimpan">Remedy</button><button class="btn sm" data-ma="'+((p.unduh_sampai||0)>now?'unduh_cabut':'unduh')+'" title="Izinkan siswa masuk hanya untuk mengunduh PDF dan JSON">'+((p.unduh_sampai||0)>now?'Cabut unduh':'Akses unduh')+'</button><button class="btn sm pri" data-ma="hasil">Periksa</button><button class="btn sm pri" data-ma="nilai">Nilai</button>':'')+'<button class="btn sm bad" data-ma="reset">Reset</button></td></tr>';
    }
    h+='</tbody></table></div>';
  }else h+='<div class="card muted">Belum ada sesi. Tekan <b>+ Sesi baru</b> untuk membuat token asesmen.</div>';
  h+='</div>';
  /* Perbarui DOM secukupnya (bukan membangun ulang), supaya posisi gulir vertikal/horizontal dan fokus tidak hilang tiap polling */
  const keep=m.querySelector('.mb'),tw=m.querySelector('.tw');
  const sc=keep?keep.scrollTop:0,sl=tw?tw.scrollLeft:0;
  const t=document.createElement('div');t.innerHTML=h;
  if(!m.firstElementChild)m.innerHTML=h;else morphKids(m,t);
  const nb=m.querySelector('.mb'),nt=m.querySelector('.tw');
  if(nb&&nb.scrollTop!==sc)nb.scrollTop=sc;if(nt&&nt.scrollLeft!==sl)nt.scrollLeft=sl;
}
function morphKids(a,b){
  const key=n=>n.nodeType===1&&n.dataset&&n.dataset.pid?n.dataset.pid:null;
  const kb=[...b.childNodes],ex={};
  for(const n of a.childNodes){const k=key(n);if(k)ex[k]=n}
  kb.forEach((w,i)=>{
    const cur=a.childNodes[i],k=key(w);
    if(k&&ex[k]){const e=ex[k];if(e!==cur)a.insertBefore(e,cur||null);morphNode(e,w)}
    else if(cur&&!key(cur)&&!k&&cur.nodeType===w.nodeType&&cur.nodeName===w.nodeName)morphNode(cur,w);
    else a.insertBefore(w,cur||null);
  });
  while(a.childNodes.length>kb.length)a.removeChild(a.lastChild);
}
function morphNode(a,b){
  if(a.nodeType!==1){if(a.nodeValue!==b.nodeValue)a.nodeValue=b.nodeValue;return}
  if(a.outerHTML===b.outerHTML)return;
  for(const at of [...a.attributes])if(!b.hasAttribute(at.name))a.removeAttribute(at.name);
  for(const at of b.attributes)if(a.getAttribute(at.name)!==at.value)a.setAttribute(at.name,at.value);
  morphKids(a,b);
}
function todayStr(ms){return new Date(ms==null?Date.now()+(CB.skew||0):ms).toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'})}
function fmtTglIso(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return '';return new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12)).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
const genTok=()=>{const c='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let t='';const a=new Uint8Array(6);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);for(const b of a)t+=c[b%c.length];return t};
function cbConfirm(txt,fn,yes){CB.confirmFn=fn;showDlg(dlgShell('Konfirmasi','<p>'+txt+'</p><div class="row"><button class="btn bad" data-g="cbyes">'+(yes||'Ya, lanjutkan')+'</button><button class="btn" data-g="close">Batal</button></div>'),true)}
function sesiDialog(){
  const sf=(k,l,t,x)=>'<div class="fld"><label for="sf-'+k+'">'+l+'</label><input id="sf-'+k+'" data-sf="'+k+'" type="'+(t||'text')+'" value="'+esc(x)+'" autocomplete="off"></div>';
  const ck=(k,l)=>'<label class="row" style="margin-top:4px"><input type="checkbox" data-sf="'+k+'" '+(GP[k]?'checked':'')+'> <span class="small">'+l+'</span></label>';
  showDlg(dlgShell('Sesi asesmen baru','<div class="g2">'+sf('judul','Judul sesi','text','Asesmen Praktik Sumatif Akhir Semester')+'<div class="fld"><label for="sf-token">Token (huruf besar atau angka)</label><div class="row" style="flex-wrap:nowrap"><input id="sf-token" data-sf="token" value="'+genTok()+'" maxlength="10" style="flex:1;min-width:0;font-family:var(--ff-mono)"><button class="btn sm" data-g="gentok">Acak</button></div></div></div><div class="g2"><div class="fld"><label for="sf-paket">Paket soal</label><select id="sf-paket" data-sf="paket">'+[['auto','Otomatis (absen ganjil A, genap B)'],['A','A'],['B','B'],['C','C'],['D','D'],['E','E'],['F','F']].map(o=>'<option value="'+o[0]+'" '+(GP.paket===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'+sf('durasi','Durasi (menit, bisa diubah saat sesi berjalan)','number',GP.durasi)+'</div><div class="g2">'+sf('tanggal','Tanggal pelaksanaan','date',GP.tanggal||todayStr())+'<div></div></div><div class="fld"><label for="sf-aturan">Aturan tambahan (satu per baris, opsional)</label><textarea id="sf-aturan" data-sf="aturan" rows="3" maxlength="1500"></textarea></div><div class="g2">'+sf('maxCek','Jumlah Cek mandiri','number',GP.maxCek)+sf('maxViol','Batas pelanggaran sebelum terkunci (0 = mati)','number',GP.maxViol)+'</div>'+sf('alarmMenit','Alarm dan efek api sebelum waktu habis (menit, 0 = mati)','number',GP.alarmMenit)+sf('kelas','Kelas yang boleh masuk (pisahkan koma, kosongkan = semua)','text',GP.kelas)+ck('reqNIS','Wajibkan NIS')+ck('wajibFS','Wajib layar penuh')+ck('blokirSalin','Blokir salin, tempel, dan klik kanan')+ck('alarmViol','Alarm dan getar saat murid melanggar')+ck('allow3D','Boleh tampilan 3D')+ck('allowCLI','Boleh CLI router dan switch')+'<p class="small" id="sf-err" style="color:var(--bad);margin:6px 0" role="alert"></p><div class="row"><button class="btn pri" data-g="sesibuat">Buat sesi</button></div>'));
}
async function sesiBuat(){
  const v=k=>{const e=$('[data-sf="'+k+'"]');return e?(e.type==='checkbox'?e.checked:e.value):''};
  const pol={sekolah:GP.sekolah,mapel:GP.mapel,paket:v('paket'),durasi:clamp(parseInt(v('durasi'))||90,10,300),tanggal:/^\d{4}-\d{2}-\d{2}$/.test(v('tanggal'))?v('tanggal'):'',aturan:String(v('aturan')).slice(0,1500),maxCek:clamp(parseInt(v('maxCek')),0,10)||0,maxViol:clamp(parseInt(v('maxViol')),0,20)||0,alarmMenit:clamp(parseInt(v('alarmMenit')),0,30)||0,kelas:String(v('kelas')).trim().slice(0,100),reqNIS:v('reqNIS'),wajibFS:v('wajibFS'),blokirSalin:v('blokirSalin'),alarmViol:v('alarmViol'),allow3D:v('allow3D'),allowCLI:v('allowCLI'),allowAbort:false,allowRedo:false,allowCopy:false};
  const e=$('#sf-err');
  try{
    const s=await rpc('guru_sesi_buat',{p_key:gk(),p_token:String(v('token')).toUpperCase(),p_judul:String(v('judul')).slice(0,80),p_policy:pol});
    closeDlg();MON.cur=s.id;await monLoadSesi();MON.cur=s.id;await monPoll();toast('Sesi dibuat. Bagikan token '+s.token+'.','good');
  }catch(x){if(e)e.textContent=errMsg(x.message)}
}
async function monAksi(tipe,pid,data){
  try{const r=await rpc('guru_aksi',{p_key:gk(),p_sesi:MON.cur,p_pid:pid||null,p_tipe:tipe,p_data:data||null});toast('Aksi dikirim ('+r.n+' peserta).','good');await monPoll()}
  catch(e){toast(errMsg(e.message),'bad')}
}
function topoSVG(snapStr){
  let o;try{o=JSON.parse(snapStr)}catch(e){return '<p class="small muted">Belum ada data jaringan.</p>'}
  const dv=o.devices||[];if(!dv.length)return '<p class="small muted">Kanvas siswa masih kosong.</p>';
  let a=1e9,b=-1e9,c=1e9,d=-1e9;for(const x of dv){a=Math.min(a,x.x);b=Math.max(b,x.x);c=Math.min(c,x.y);d=Math.max(d,x.y)}
  const W=560,H=250,sc=Math.min((W-110)/Math.max(1,b-a),(H-70)/Math.max(1,d-c),1.4),ox=W/2-((a+b)/2)*sc,oy=H/2-((c+d)/2)*sc;
  const P=id=>{const x=dv.find(q=>q.id===id);return x?[ox+x.x*sc,oy+x.y*sc]:[0,0]};
  const col={straight:'#2a6bdb',cross:'#d9731a',console:'#0e98a8',fiber:'#b58500',wifi:'#7a5ad0'};
  let s='<svg viewBox="0 0 '+W+' '+H+'" style="width:100%;max-width:100%;height:auto;background:var(--stage);border:1px solid var(--line);border-radius:8px" role="img" aria-label="Topologi siswa">';
  for(const l of o.links||[]){const p=P(l.a.dev),q=P(l.b.dev);s+='<line x1="'+p[0]+'" y1="'+p[1]+'" x2="'+q[0]+'" y2="'+q[1]+'" stroke="'+(l.plugged===false?'#8a95a4':col[l.cable]||'#888')+'" stroke-width="2"'+((l.plugged===false||l.cable==='wifi'||l.cable==='console')?' stroke-dasharray="3 4"':'')+'/>'}
  for(const x of dv){const p=P(x.id);const ab={pc:'PC',laptop:'LP',server:'SV',printer:'PR',switch:'SW',router:'RT',ap:'AP'}[x.type]||'?';
    s+='<rect x="'+(p[0]-17)+'" y="'+(p[1]-11)+'" width="34" height="22" rx="4" fill="var(--surface)" stroke="var(--ink)"/><text x="'+p[0]+'" y="'+(p[1]+4)+'" text-anchor="middle" font-size="10" font-weight="700" fill="var(--ink)">'+ab+'</text><text x="'+p[0]+'" y="'+(p[1]+25)+'" text-anchor="middle" font-size="9" fill="var(--ink)">'+esc(x.name)+'</text>'}
  return s+'</svg>';
}
async function monDetail(pid){
  try{
    const r=await rpc('guru_detail',{p_key:gk(),p_pid:pid}),p=r.peserta,s=p.state||{};
    const[sl]=monStatus(Object.assign({},p),r.server_ms);
    let h='<div class="row"><span class="pill">'+sl+'</span><span class="small muted">Paket '+esc(s.paket||'-')+' · aktif '+Math.round((r.server_ms-p.terakhir)/1000)+' dtk lalu</span></div><table class="t" style="margin:8px 0"><tr><th>Nama</th><td>'+esc(p.nama)+'</td><th>Kelas / absen</th><td>'+esc(p.kelas)+' / '+esc(p.absen)+'</td></tr><tr><th>NIS</th><td>'+esc(p.nis||'-')+'</td><th>Skor otomatis</th><td>'+(s.skor!=null?fmt1(nz(s.skor)):'-')+' / 70 <span class="muted small">(dilaporkan perangkat siswa)</span></td></tr><tr><th>Cek mandiri</th><td>'+(s.cek!=null?nz(s.cek):'-')+'</td><th>Pelanggaran</th><td style="color:'+(s.viol?'var(--bad)':'inherit')+'">'+nz(s.viol)+' · layar penuh: '+(s.fs?'ya':'tidak')+'</td></tr></table>';
    if(r.percobaan&&r.percobaan.length){MON.rw=r.percobaan;MON.rwNama=p.nama;MON.rwKelas=p.kelas;MON.rwAbsen=p.absen;
      h+='<h3 style="margin:8px 0 4px;font-size:13px">Riwayat percobaan sebelumnya (remedy)</h3><table class="t"><tr><th>Percobaan</th><th>Skor otomatis</th><th>Nilai guru</th><th>Pelanggaran</th><th></th></tr>'+r.percobaan.map(x=>'<tr><td>Ke-'+nz(x.ke)+'</td><td>'+(x.hasil&&x.hasil.skor?fmt1(nz(x.hasil.skor.otomatis)):'-')+'</td><td>'+(x.nilai_guru?fmt1(nz(x.nilai_guru.total)):'-')+'</td><td>'+nz(x.viol)+'</td><td><button class="btn sm" data-g="rwjson" data-ke="'+nz(x.ke)+'">Unduh JSON</button></td></tr>').join('')+'</table>'}
    h+='<h3 style="margin:8px 0 4px;font-size:13px">Jaringan siswa saat ini</h3>'+topoSVG(r.snap);
    h+='<h3 style="margin:10px 0 4px;font-size:13px">Catatan pelanggaran</h3>'+((s.log&&s.log.length)?'<table class="t">'+s.log.map(e=>'<tr><td class="mono">'+esc(e.t)+'</td><td>'+esc(e.ket)+'</td><td>'+(e.n?'#'+nz(e.n):'info')+'</td></tr>').join('')+'</table>':'<p class="small muted">Tidak ada.</p>');
    h+='<h3 style="margin:10px 0 4px;font-size:13px">Bukti uji terakhir</h3>'+((s.tests&&s.tests.length)?'<table class="t">'+s.tests.map(e=>'<tr><td class="mono">'+esc(e.t)+'</td><td>'+esc(e.dari)+' → '+esc(e.ke)+'</td><td>'+(e.ok?'Berhasil':'Gagal')+'</td></tr>').join('')+'</table>':'<p class="small muted">Belum ada.</p>');
    showDlg(dlgShell('Detail: '+esc(p.nama),h));
  }catch(e){toast(errMsg(e.message),'bad')}
}
async function monHasil(pid){
  try{const r=await rpc('guru_detail',{p_key:gk(),p_pid:pid});if(!r.hasil){toast('Belum ada hasil.','warn');return}monClose();verifyObj(r.hasil)}
  catch(e){toast(errMsg(e.message),'bad')}
}
const cn=v=>String(v).replace('.',',');
function csvNilai(p){const g=p.nilai_guru;if(!g)return['','','','','','',''];
  const a=p.state&&p.state.skor!=null?+p.state.skor:null;
  return[cn(g.rancangan),cn(g.analisis),cn(g.dokumentasi),cn(g.sikap),cn(g.total),a==null?'':cn(Math.round((a+g.total)*10)/10),g.catatan||'']}
const NL=[['rancangan','Rancangan (tujuan, kebutuhan, topologi, IP)',10],['analisis','Analisis pengujian dan kendala',8],['dokumentasi','Dokumentasi dan refleksi',7],['sikap','Sikap kerja (mandiri, jujur, tertib)',5]];
async function monNilai(pid){
  try{
    const r=await rpc('guru_detail',{p_key:gk(),p_pid:pid}),h=r.hasil,pp=r.peserta,g=pp.nilai_guru||{};
    if(!h){toast('Siswa belum mengirim hasil.','warn');return}
    MON.nilaiPid=pid;
    const jw=h.jawaban||{};
    let x='<p class="small"><b>'+esc(pp.nama)+'</b> · '+esc(pp.kelas)+' · absen '+esc(pp.absen)+' · nilai otomatis <b>'+fmt1((h.skor||{}).otomatis||0)+' / 70</b> · bukti uji '+((h.bukti||[]).length)+' kali</p>';
    x+='<div style="max-height:34vh;overflow:auto;border:1px solid var(--line);border-radius:8px;padding:8px;margin:6px 0">'+NOTE_FIELDS.map(f=>'<div class="small" style="margin-bottom:8px"><b>'+esc(f[1])+'</b><div style="white-space:pre-wrap;word-break:break-word">'+(jw[f[0]]?esc(jw[f[0]]):'<span class="muted">(kosong)</span>')+'</div></div>').join('')+'</div>';
    x+='<div class="g2">'+NL.map(k=>'<div class="fld"><label for="nl-'+k[0]+'">'+k[1]+' (maks '+k[2]+')</label><input id="nl-'+k[0]+'" data-nl="'+k[0]+'" type="number" min="0" max="'+k[2]+'" step="0.5" value="'+(g[k[0]]!=null?g[k[0]]:'')+'" inputmode="decimal"></div>').join('')+'</div>';
    x+='<div class="fld"><label for="nl-catatan">Catatan untuk siswa (opsional)</label><textarea id="nl-catatan" rows="2" maxlength="500">'+esc(g.catatan||'')+'</textarea></div>';
    x+='<p class="small" style="margin:6px 0"><b>Nilai guru: <span id="nl-tot">'+(g.total!=null?fmt1(g.total):'0,0')+'</span> / 30 · Nilai akhir: <span id="nl-akhir">-</span> / 100</b></p><p class="small" id="nl-err" style="color:var(--bad)" role="alert"></p><div class="row"><button class="btn pri" data-g="nilaisimpan">Simpan nilai</button><button class="btn" data-g="close">Tutup</button></div>';
    MON.nilaiAuto=(h.skor||{}).otomatis||0;
    showDlg(dlgShell('Nilai guru: '+esc(pp.nama),x),true);nlHitung();
  }catch(e){toast(errMsg(e.message),'bad')}
}
function nlVals(){const o={};let ok=true;for(const k of NL){const el=$('#nl-'+k[0]);const v=el&&el.value!==''?parseFloat(el.value):NaN;if(!(v>=0&&v<=k[2]))ok=false;o[k[0]]=v}return{o,ok}}
function nlHitung(){const{o}=nlVals();let t=0;for(const k of NL)if(o[k[0]]>=0)t+=Math.min(k[2],o[k[0]]);const a=$('#nl-tot'),b=$('#nl-akhir');if(a)a.textContent=fmt1(t);if(b)b.textContent=fmt1(MON.nilaiAuto+t)}
function monCSV(){
  const d=MON.data;if(!d)return;
  const q=v=>{let t=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(t)&&!/^-?\d+([.,]\d+)?$/.test(t))t="'"+t;return '"'+t.replace(/"/g,'""')+'"'};
  const rows=[['Nama','Kelas','Absen','NIS','Status','Skor otomatis dilaporkan siswa (maks 70)','Pelanggaran','Cek mandiri','Terkunci','Rancangan (10)','Analisis (8)','Dokumentasi (7)','Sikap (5)','Nilai guru (maks 30)','Nilai akhir (maks 100)','Catatan guru','Remedy ke','Riwayat percobaan sebelumnya']].concat(d.peserta.map(p=>[p.nama,p.kelas,p.absen,p.nis,p.status,p.state&&p.state.skor!=null?String(p.state.skor).replace('.',','):'',p.viol,p.state&&p.state.cek!=null?p.state.cek:'',p.terkunci?'ya':'tidak'].concat(csvNilai(p)).concat([p.remedy_ke||0,(p.riwayat||[]).map(x=>'R'+x.ke+': skor '+(x.skor!=null?x.skor:'-')+' / guru '+(x.guru!=null?x.guru:'-')).join('; ')])));
  const cur=MON.sesi.find(s=>s.id===MON.cur)||{token:'sesi'};
  saveAny('Rekap_'+cur.token+'.csv','﻿'+rows.map(r=>r.map(q).join(',')).join('\r\n'),'text/csv');
}
async function saveAny(name,data,mime){
  try{const dl=await getDownloads();if(dl){await dl.save({filename:name,data});toast('Berkas disimpan.','good');return}nativeSave(name,data,mime);toast('Berkas diunduh.','good')}
  catch(e){if(!(e&&e.code==='declined'))toast('Berkas gagal disimpan.','bad')}
}
/* ---------- kartu basis data di panel guru ---------- */
PCH.dbf=el=>{const k=el.dataset.k;if(k in DBC)DBC[k]=String(el.value).trim()};
PA.dbsave=async()=>{
  if(PERAN!=='admin'){toast('Hanya admin yang dapat mengubah basis data.','warn');return}
  if(DBC.url&&!URLOK(DBC.url)){toast('Alamat harus diawali https://','bad');return}
  if((DBC.url&&!DBC.key)||(!DBC.url&&DBC.key)){toast('Isi alamat dan kunci publik (anon) sekaligus.','bad');return}
  saveDBC();
  try{
    await rpc('db_ping',{});
    if(dbRemote()){toast('Basis data terhubung. Masuk kembali dengan PIN agar tersambung.','good');setTimeout(exitGuru,1200);return}
    else toast('Mode uji coba aktif (satu komputer).','good');
  }catch(e){toast(errMsg(e.message),'bad')}
  renderPanel();
};
PA.dblocal=()=>{if(PERAN!=='admin'){toast('Hanya admin yang dapat mengubah basis data.','warn');return}DBC.url='';DBC.key='';DBC.gkey='';saveDBC();toast('Kembali ke mode uji coba. Masuk kembali dengan PIN.','good');setTimeout(exitGuru,1200)};
PA.dbline=async()=>{
  const cfg=JSON.stringify({url:DBC.url,key:DBC.key},null,1);
  showDlg(dlgShell('Hubungkan semua perangkat','<p class="small"><b>Cara termudah (tanpa mengubah index.html):</b> di repositori GitHub tekan <b>Add file</b> lalu <b>Create new file</b>, beri nama <b>config.json</b> (satu folder dengan index.html), tempel teks di bawah, lalu <b>Commit</b>. Tunggu sekitar 1 menit, lalu buka ulang situs dengan Ctrl+F5. Semua browser, perangkat guru, dan siswa otomatis terhubung. Isinya hanya alamat dan kunci publik, aman dibagikan.</p><textarea id="iotxt" rows="4" readonly>'+esc(cfg)+'</textarea><p class="small muted" style="margin-top:8px">Alternatif: ganti baris <span class="mono">const DB_DEFAULT</span> di index.html dengan baris ini:</p><textarea rows="3" readonly>'+esc("const DB_DEFAULT={url:'"+DBC.url+"',key:'"+DBC.key+"'};")+'</textarea><p class="small muted" style="margin-top:8px">Sementara itu, tombol <b>Salin tautan siswa</b> membuat tautan yang menghubungkan satu perangkat sekali buka.</p>'),true);
};
PA.dbcopy=async()=>{
  if(!dbRemote()){toast('Isi basis data Supabase dulu. Mode uji coba tidak lintas komputer.','warn');return}
  const link=location.origin+location.pathname+'#cfg='+encodeURIComponent(btoa(unescape(encodeURIComponent(JSON.stringify({u:DBC.url,k:DBC.key})))));
  showDlg(dlgShell('Tautan siswa','<p class="small muted">Bagikan tautan ini ke siswa (sekali saja per komputer). Berisi alamat dan kunci publik basis data, bukan kunci guru.</p><textarea id="iotxt" rows="5" readonly>'+esc(link)+'</textarea>'),true);
};
PA.dbguide=()=>showDlg(dlgShell('Panduan memasang basis data',
  '<ol class="small" style="padding-left:18px;display:flex;flex-direction:column;gap:6px"><li>Buat akun gratis di supabase.com, lalu buat <b>New project</b>.</li><li>Buka <b>SQL Editor</b>, tempel isi berkas <span class="mono">supabase_setup.sql</span>, <b>ganti</b> teks <span class="mono">GANTI-KUNCI-GURU-INI-DENGAN-ACAK</span> dengan kunci rahasia panjang (minimal 16 karakter), lalu tekan Run. Harus muncul <i>Success</i>. Bila muncul tulisan merah, ada yang salah, kirimkan ke saya.</li><li>Buka <b>Project Settings, API Keys</b>. Salin <b>Project URL</b> dan kunci <b>publishable</b> (atau <b>anon</b>). Jangan salin kunci secret atau service_role.</li><li>Tempel keduanya di kartu Basis data pada tab Guru, isi juga kunci guru yang tadi Anda buat, lalu tekan <b>Simpan dan uji</b>.</li><li>Tekan <b>Salin tautan siswa</b> dan bagikan. Tautan itu menyimpan alamat dan kunci publik di komputer siswa.</li><li>Buka <b>Ruang Pantau</b>, buat sesi baru, lalu bagikan token ke siswa.</li></ol><p class="small muted">Kunci publik memang terlihat siswa. Keamanan ada pada fungsi basis data: tabel tertutup, dan semua aksi guru memerlukan kunci guru. Jangan membagikan kunci guru.</p>'));
function dbCard(){
  const rem=dbRemote(),adm=PERAN==='admin';
  let h='<div class="card"><h3>Ruang pantau dan basis data</h3><div class="row"><span class="pill '+(rem?'good':'warn')+'">'+(rem?'Supabase terhubung':'Mode uji coba (satu komputer)')+'</span></div>';
  if(!rem)h+='<p class="small" style="margin:8px 0 0;color:var(--bad)" role="alert"><b>Perangkat ini belum terhubung ke Supabase.</b> Sesi dan akun guru yang dibuat di sini tidak terlihat oleh siswa atau guru di perangkat lain (mereka akan melihat "Token tidak ditemukan").'+(adm?' Isi data Supabase di bawah, lalu tekan Pasang untuk semua perangkat.':' Hubungi guru admin.')+'</p>';
  if(adm)h+='<div class="fld" style="margin-top:8px"><label for="db-url">Project URL Supabase</label><input id="db-url" data-in="dbf" data-ch="dbf" data-k="url" value="'+esc(DBC.url)+'" placeholder="https://xxxx.supabase.co" autocomplete="off"></div><div class="fld"><label for="db-key">Anon public key</label><input id="db-key" data-in="dbf" data-ch="dbf" data-k="key" value="'+esc(DBC.key)+'" autocomplete="off"></div><div class="row" style="margin-top:8px"><button class="btn sm pri" data-act="dbsave">Simpan dan uji</button>'+(rem?'<button class="btn sm" data-act="dbline">Pasang untuk semua perangkat</button>':'')+'<button class="btn sm" data-act="dbcopy">Salin tautan siswa</button><button class="btn sm" data-act="dbguide">Panduan</button><button class="btn sm" data-act="dblocal">Mode uji coba</button></div>';
  h+='<div class="row" style="margin-top:10px"><button class="btn pri" data-act="monopen">Buka Ruang Pantau</button></div></div>';
  return h;
}
/* ---------- kelola akun guru (admin) ---------- */
const ADM={list:null,err:'',busy:false};
async function admLoad(){
  if(ADM.busy||PERAN!=='admin')return;ADM.busy=true;
  try{ADM.list=await rpc('admin_guru_daftar',{p_key:gk()});ADM.err=''}catch(e){ADM.err=errMsg(e.message);ADM.list=[]}
  ADM.busy=false;if(ROLE==='guru'&&UI.tab==='guru')renderPanel();
}
const fmtTgl=ms=>ms?new Date(ms).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'belum pernah';
function guruCard(){
  if(ADM.list===null)setTimeout(admLoad,0);
  let h=(PINDEF?'<div class="card" style="border-color:var(--bad)" id="pin-warn" role="alert"><b style="color:var(--bad)">PIN admin masih bawaan (6978).</b><p class="small" style="margin:6px 0">PIN ini mudah ditebak. Ganti dengan angka 8 sampai 12 digit sebelum asesmen dimulai.</p><button class="btn sm pri" data-act="gpchpin">Ganti PIN admin sekarang</button></div>':'')+'<div class="card" id="adm-card"><h3>Akun guru lain</h3><p class="small muted">Anda admin. Buat PIN acak untuk setiap guru lain; PIN acak 8 digit berlaku di semua browser dan perangkat. Hanya Anda yang dapat membuatnya.</p>';
  if(ADM.err)h+='<p class="small" style="color:var(--bad)" role="alert">'+esc(ADM.err)+'</p>';
  if(!dbRemote())h+='<p class="small" style="color:var(--warn,#a15c00)">Basis data Supabase belum terhubung. Akun guru di mode uji coba hanya ada di browser ini.</p>';
  if(ADM.list===null)h+='<p class="small muted">Memuat...</p>';
  else if(!ADM.list.length)h+='<p class="small muted">Belum ada guru lain.</p>';
  else h+='<div class="tw"><table class="mt"><thead><tr><th>Nama</th><th>Status</th><th>Terakhir masuk</th><th></th></tr></thead><tbody>'+ADM.list.map(g=>'<tr><td><b>'+esc(g.nama)+'</b></td><td><span class="pill '+(g.aktif?'good':'warn')+'">'+(g.aktif?'Aktif':'Nonaktif')+'</span></td><td class="small">'+fmtTgl(g.terakhir)+'</td><td><div class="row" style="flex-wrap:wrap;gap:4px"><button class="btn sm" data-act="admreset" data-id="'+esc(g.id)+'">PIN baru</button><button class="btn sm" data-act="admtog" data-id="'+esc(g.id)+'" data-on="'+(g.aktif?1:0)+'">'+(g.aktif?'Nonaktifkan':'Aktifkan')+'</button><button class="btn sm bad" data-act="admdel" data-id="'+esc(g.id)+'">Hapus</button></div></td></tr>').join('')+'</tbody></table></div>';
  h+='<div class="row" style="margin-top:8px"><button class="btn sm pri" data-act="admnew">Tambah guru</button><button class="btn sm" data-act="gpchpin">Ganti PIN admin</button></div></div>';
  return h;
}
function admShowPin(r,judul){
  showDlg(dlgShell(judul,'<p class="small">PIN untuk <b>'+esc(r.nama)+'</b>. Catat dan berikan sekarang; PIN tidak dapat dilihat lagi (bisa dibuat ulang dengan tombol PIN baru).</p><div style="font-size:34px;font-weight:700;letter-spacing:.25em;text-align:center;padding:12px 0" class="mono" id="adm-pin">'+esc(r.pin)+'</div><div class="row"><button class="btn sm" data-g="admcopy">Salin PIN</button><button class="btn pri sm" data-g="close">Selesai</button></div>'),true);
}
PA.admnew=()=>showDlg(dlgShell('Tambah guru','<div class="fld"><label for="adm-nama">Nama guru</label><input id="adm-nama" maxlength="60" autocomplete="off"></div><p class="small" id="adm-err" style="color:var(--bad);margin:6px 0" role="alert"></p><div class="row"><button class="btn pri" data-g="admbuat">Buat PIN acak</button></div>'),true);
PA.admreset=b=>cbConfirm('Buat PIN baru untuk guru ini? PIN lama berhenti berlaku dan guru yang sedang masuk perlu masuk ulang.',async()=>{try{const r=await rpc('admin_guru_reset',{p_key:gk(),p_id:b.dataset.id});admShowPin(r,'PIN baru');ADM.list=null;admLoad()}catch(e){toast(errMsg(e.message),'bad')}},'Ya, buat PIN baru');
PA.admtog=async b=>{try{await rpc('admin_guru_ubah',{p_key:gk(),p_id:b.dataset.id,p_aktif:b.dataset.on!=='1'});ADM.list=null;admLoad()}catch(e){toast(errMsg(e.message),'bad')}};
PA.admdel=b=>cbConfirm('Hapus akun guru ini? Akses guru itu langsung berhenti.',async()=>{try{await rpc('admin_guru_hapus',{p_key:gk(),p_id:b.dataset.id});toast('Akun guru dihapus.','good');ADM.list=null;admLoad()}catch(e){toast(errMsg(e.message),'bad')}},'Ya, hapus');
PA.monopen=monOpen;



/* ---------- remedy (percobaan ulang) ---------- */
function nilaiRemedy(p){
  const sk=p.state&&p.state.skor!=null?+p.state.skor:null;
  if(sk==null)return{v:null,j:''};
  if(p.nilai_guru&&p.nilai_guru.total!=null)return{v:sk+(+p.nilai_guru.total),j:'akhir'};
  return{v:sk/70*100,j:'estimasi'};
}
function remedyDialog(){
  const d=MON.data;if(!d)return;
  const c=d.peserta.filter(p=>p.ada_hasil&&(p.remedy_ke||0)<3);
  if(!c.length){toast('Belum ada siswa yang selesai dan bisa diberi remedy.','warn');return}
  const rows=c.map(p=>{const n=nilaiRemedy(p);return'<tr data-rp="'+esc(p.id)+'" data-nv="'+(n.v==null?'':n.v)+'"><td><input type="checkbox" data-rm aria-label="Pilih '+esc(p.nama)+'"></td><td>'+esc(p.absen)+'</td><td><b>'+esc(p.nama)+'</b>'+(p.remedy_ke>0?' <span class="pill">R'+nz(p.remedy_ke)+'</span>':'')+'</td><td class="mono">'+(p.state&&p.state.skor!=null?fmt1(nz(p.state.skor)):'-')+'</td><td class="mono">'+(p.nilai_guru?fmt1(nz(p.nilai_guru.total)):'-')+'</td><td class="mono">'+(n.v==null?'-':fmt1(n.v)+(n.j==='estimasi'?' <span class="muted">(estimasi)</span>':''))+'</td></tr>'}).join('');
  showDlg(dlgShell('Remedy asesmen','<p class="small muted">Hasil, nilai guru, dan catatan pelanggaran percobaan sebelumnya <b>tetap tersimpan</b> (riwayat di Detail). Siswa mengerjakan ulang dari awal dengan waktu penuh, dan boleh masuk dari perangkat mana pun. Maksimal 3 kali remedy.</p>'
   +'<div class="row" style="margin:6px 0;align-items:end"><div class="fld"><label for="rm-thr">Nilai batas (di bawah atau sama dengan)</label><input id="rm-thr" type="number" min="0" max="100" value="55" style="width:90px"></div><button class="btn sm" data-g="rmapply">Pilih otomatis</button><button class="btn sm" data-g="rmnone">Kosongkan</button></div>'
   +'<p class="small muted" style="margin:0 0 6px">Nilai = skor otomatis + nilai guru (maks 100). Bila nilai guru belum diisi, dipakai estimasi skor otomatis ÷ 70 × 100.</p>'
   +'<div class="tw" style="max-height:46vh;overflow:auto"><table class="t"><thead><tr><th></th><th>No</th><th>Nama</th><th>Skor otomatis</th><th>Nilai guru</th><th>Nilai</th></tr></thead><tbody>'+rows+'</tbody></table></div>'
   +'<div class="row" style="margin-top:8px"><button class="btn pri" data-g="rmgo">Beri remedy ke yang dipilih</button><span class="small muted" id="rm-n"></span></div>'),true);
  rmApply();
}
function rmApply(){
  const t=parseFloat(($('#rm-thr')||{}).value);
  document.querySelectorAll('#dlg tr[data-rp]').forEach(tr=>{const v=tr.dataset.nv===''?null:+tr.dataset.nv;tr.querySelector('[data-rm]').checked=v!=null&&!isNaN(t)&&v<=t});
  rmCount();
}
function rmCount(){const n=document.querySelectorAll('#dlg [data-rm]:checked').length,e=$('#rm-n');if(e)e.textContent=n+' siswa dipilih'}
