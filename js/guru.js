'use strict';
/* ================= MODE GURU: KENDALI PENUH DAN BATASAN MURID ================= */
const GP_KEY='tjkt-guru-v1',GP_SALT='tjkt-guru-2026';
const GP_DEF={pin:'',sekolah:'SMKN 1 Cikarang Utara',mapel:'Dasar-dasar TJKT',paket:'auto',durasi:90,maxCek:3,reqNIS:false,allow3D:true,allowCLI:true,allowAbort:false,allowRedo:false,allowCopy:true,wajibFS:true,blokirSalin:true,maxViol:3,kelas:'',alarmMenit:5,alarmViol:true,tanggal:'',aturan:'',pinv:0};
const GP=Object.assign({},GP_DEF);
let GP_PEND=null,PERAN='',PNAMA='',PINDEF=false;
function loadGP(){try{const o=JSON.parse(localStorage.getItem(GP_KEY)||'null');if(o)for(const k of Object.keys(GP_DEF))if(k==='pin')continue;else if(o[k]!=null&&typeof o[k]===typeof GP_DEF[k])GP[k]=o[k]}catch(e){}GP.maxCek=clamp(+GP.maxCek||0,0,10);GP.durasi=clamp(+GP.durasi||90,10,300);GP.alarmMenit=clamp(+GP.alarmMenit||0,0,30)}
function saveGP(){try{localStorage.setItem(GP_KEY,JSON.stringify(GP))}catch(e){}}
const pinHash=p=>fnv(String(p)+'|'+GP_SALT);
function applyRole(){
  const g=ROLE==='guru',st=ROLE==='siswa',ls=ROLE==='belajar';
  const tg=$('[data-tab="guru"]');if(tg)tg.hidden=!g;
  const ta=$('[data-tab="ases"]');if(ta)ta.hidden=ls;
  for(const id of['b-set','b-import']){const e=$('#'+id);if(e)e.hidden=!(g||ls)}
  {const e=$('#b-mon');if(e)e.hidden=!g}
  {const e=$('#b-save');if(e)e.hidden=!(g||ls)}
  const c=$('#b-copy');if(c)c.hidden=st||!(g||ls||GP.allowCopy);
  const r=$('#b-role');if(r){r.hidden=!(g||ls);r.innerHTML='🔓 <span class="lb">Keluar</span>'}
  document.body.classList.toggle('role-guru',g);document.body.classList.toggle('role-siswa',st);
  if(st)UI.tab='ases';else if(ls){if(UI.tab==='ases'||UI.tab==='guru')UI.tab='act'}else if(!g&&UI.tab==='guru')UI.tab='ases';
  markTabs();renderPanel();asesTick();
  const nb=$('#net-badge');if(nb&&!st)nb.hidden=true;
}
function pinDialog(title,desc,onOk){
  GP_PEND=onOk;
  const body='<p class="small muted">'+desc+'</p><div class="fld"><label for="gp-pin">PIN guru</label><input id="gp-pin" type="password" autocomplete="off" maxlength="30" inputmode="numeric"></div><p class="small" id="gp-err" style="color:var(--bad);margin:6px 0" role="alert"></p><div class="row"><button class="btn pri" data-g="gpok" id="gp-go">Masuk</button></div>';
  showDlg(dlgShell(title,body),true);
  setTimeout(()=>{const i=$('#gp-pin');if(i)i.focus()},50);
}
let GP_BUSY=false;
async function gpSubmit(){
  const err=$('#gp-err'),say=m=>{if(err)err.textContent=m};
  const p=(($('#gp-pin')||{}).value||'').trim();
  if(!p){say('Masukkan PIN.');return}
  if(GP_BUSY)return;GP_BUSY=true;
  try{await rpc('guru_login',{p_pin:p,p_dev:devId()}).then(r=>{if(!r||!r.ok)throw new Error((r&&r.galat)||'pin_salah')})}
  catch(e){GP_BUSY=false;say(errMsg(e.message));return}
  GP_BUSY=false;
  const fn=GP_PEND;GP_PEND=null;closeDlg();if(fn)fn();
}
function needGuru(title,fn){
  if(ROLE==='guru'){fn();return}
  pinDialog(title,'Tindakan ini hanya boleh dilakukan guru. Minta guru memasukkan PIN.',fn);
}
PA.rolebtn=()=>{};
function exitGuru(){if(ROLE==='belajar'){exitLesson();return}if(typeof monClose==='function')monClose();DBC.gkey='';PERAN='';PNAMA='';PINDEF=false;ADM.list=null;ADM.err='';showGate()}
/* ---------- tindakan guru yang dibungkus PIN untuk murid ---------- */
const _asabort=PA.asabort,_asredo=PA.asredo;
PA.asabort=()=>{if(ROLE==='guru'||GP.allowAbort)_asabort();else needGuru('Batalkan asesmen',_asabort)};
PA.asredo=()=>{if(ROLE==='guru'||GP.allowRedo)_asredo();else needGuru('Ulangi asesmen',_asredo)};
PA.asaddtime=()=>{if(AS.phase!=='run')return;AS.id.durasi=(parseInt(AS.id.durasi)||90)+10;AS.over=false;saveAses();asesTick();renderPanel();toast('Waktu ditambah 10 menit.','good')};
PA.asforce=()=>{if(AS.phase!=='run')return;AS.agree=true;AS.confirmEmpty=true;PA.asfinish();toast('Asesmen diakhiri oleh guru.','good')};
PA.gpexit=exitGuru;
PA.gpchpin=()=>{
  if(PERAN!=='admin'){toast('Hanya admin yang dapat mengganti PIN admin.','warn');return}
  showDlg(dlgShell('Ganti PIN admin','<div class="fld"><label for="gp-old">PIN admin saat ini</label><input id="gp-old" type="password" autocomplete="off" inputmode="numeric"></div><div class="fld"><label for="gp-new">PIN baru (angka, 8 sampai 12 digit)</label><input id="gp-new" type="password" autocomplete="off" maxlength="12" inputmode="numeric"></div><p class="small muted">PIN baru berlaku di semua browser dan perangkat.</p><p class="small" id="gp-err" style="color:var(--bad);margin:6px 0" role="alert"></p><div class="row"><button class="btn pri" data-g="gpchg">Simpan PIN baru</button></div>'),true);
};
PA.gpcopy=()=>{const o=Object.assign({},GP);delete o.pin;showDlg(dlgShell('Salin pengaturan','<p class="small muted">Salin teks ini lalu tempel di Mode guru, bagian Pengaturan, pada komputer lain agar semua murid memakai aturan yang sama. PIN tidak ikut disalin.</p><textarea id="iotxt" rows="9" readonly>'+esc(JSON.stringify(o,null,1))+'</textarea>'),true)};
PA.gpapply=()=>{
  showDlg(dlgShell('Terapkan pengaturan','<p class="small muted">Tempel teks pengaturan dari komputer guru.</p><textarea id="gp-json" rows="9"></textarea><p class="small" id="gp-err" style="color:var(--bad);margin:6px 0" role="alert"></p><div class="row"><button class="btn pri" data-g="gpimp">Terapkan</button></div>'),true);
};
/* ---------- panel guru ---------- */
const gpChk=(k,l,d)=>'<label class="row" style="align-items:flex-start;margin-top:6px"><input type="checkbox" data-ch="gp" data-k="'+k+'" '+(GP[k]?'checked':'')+' style="flex:none;margin-top:3px"> <span class="small" style="flex:1;min-width:0"><b>'+l+'</b>'+(d?'<br><span class="muted">'+d+'</span>':'')+'</span></label>';
const gpFld=(k,l,t,x)=>'<div class="fld"><label for="gpf-'+k+'">'+l+'</label><input id="gpf-'+k+'" type="'+(t||'text')+'" data-in="gp" data-ch="gp" data-k="'+k+'" value="'+esc(GP[k])+'" autocomplete="off" '+(x||'')+'></div>';
function panelGuru(){
  if(ROLE!=='guru')return '<div class="card"><p class="small muted">Panel ini hanya untuk guru.</p></div>';
  let h=(PERAN==='admin'?guruCard():'')+dbCard()+'<div class="card" style="border-color:var(--accent)"><div class="row" style="justify-content:space-between"><b>Mode guru</b><span class="pill good">'+(PERAN==='admin'?'Admin':'Guru')+(PNAMA&&PERAN!=='admin'?' · '+esc(PNAMA):'')+'</span></div><p class="small muted" style="margin:6px 0 0">Semua fitur terbuka dan tidak dibatasi. Pekerjaan Anda di kanvas tidak ikut dicatat sebagai bukti uji murid.</p></div>';
  h+='<div class="card"><h3>Asesmen di komputer ini</h3>';
  if(AS.phase==='run')h+='<p class="small"><b>'+esc(AS.id.nama)+'</b> · '+esc(AS.id.kelas)+' · absen '+esc(AS.id.absen)+'<br>Paket '+asesPaket()+' · sisa waktu <span class="mono" id="gp-left">'+fmtT(asesLeft())+'</span></p><div class="row"><button class="btn sm" data-act="asaddtime">+10 menit</button><button class="btn sm pri" data-act="asforce">Akhiri sekarang</button><button class="btn sm bad" data-act="asabort">Reset</button></div>';
  else if(AS.phase==='done')h+='<p class="small">Selesai: <b>'+esc(AS.id.nama)+'</b> · '+esc(AS.id.kelas)+' · nilai otomatis '+fmt1(AS.result.skor.otomatis)+' / 70.</p><div class="row"><button class="btn sm bad" data-act="asredo">Reset untuk murid berikutnya</button></div>';
  else h+='<p class="small muted">Belum ada asesmen berjalan. Murid mengisi identitas di tab Asesmen.</p>';
  h+='</div>';
  h+='<div class="card"><h3>Pengaturan asesmen</h3><div class="g2">'+gpFld('sekolah','Sekolah','text','maxlength="60"')+gpFld('mapel','Mata pelajaran','text','maxlength="60"')+'</div><div class="g2"><div class="fld"><label for="gpf-paket">Paket soal</label><select id="gpf-paket" data-ch="gp" data-k="paket">'+[['auto','Otomatis (absen ganjil A, genap B)'],['A','A: lab komputer'],['B','B: kabel dan nirkabel'],['C','C: dua gedung dan router'],['D','D: VLAN'],['E','E: VLAN, trunk, router-on-a-stick'],['F','F: routing RIP']].map(o=>'<option value="'+o[0]+'" '+(GP.paket===o[0]?'selected':'')+'>'+o[1]+'</option>').join('')+'</select></div>'+gpFld('durasi','Durasi (menit)','number','min="10" max="300"')+'</div><div class="g2">'+gpFld('tanggal','Tanggal pelaksanaan','date')+'<div></div></div>'+gpFld('maxCek','Jumlah Cek mandiri','number','min="0" max="10"');
  h+=gpChk('reqNIS','Wajibkan NIS')+'<h4 style="margin:12px 0 0;font-size:13px">Batasan untuk murid</h4>'+gpChk('allow3D','Boleh memakai tampilan 3D saat asesmen')+gpChk('allowCLI','Boleh memakai CLI router dan switch saat asesmen','Matikan untuk paket tanpa konfigurasi CLI.')+gpChk('allowCopy','Boleh menyalin proyek sebagai teks')+gpChk('wajibFS','Wajib layar penuh (sesi baru)')+gpChk('alarmViol','Bunyikan alarm dan getar saat murid melanggar','Layar murid berkedip merah, ada sirene dan getar setiap pelanggaran dicatat.')+gpChk('blokirSalin','Blokir salin, tempel, klik kanan (sesi baru)')+gpFld('maxViol','Batas pelanggaran sebelum terkunci (0 = mati)','number','min="0" max="20"')+gpFld('alarmMenit','Alarm dan efek api sebelum waktu habis (menit, 0 = mati)','number','min="0" max="30"')+'<div class="fld"><label for="gpf-aturan">Aturan tambahan dari guru (satu aturan per baris)</label><textarea id="gpf-aturan" rows="3" maxlength="1500" data-in="gp" data-ch="gp" data-k="aturan" placeholder="Contoh: Dilarang membuka HP selama asesmen.">'+esc(GP.aturan)+'</textarea></div>'+'<button class="btn sm" data-act="alarmtest" style="margin-top:6px">Uji alarm (6 detik)</button>'+gpChk('allowAbort','Murid boleh membatalkan asesmen sendiri','Bila mati, pembatalan memerlukan PIN guru.')+gpChk('allowRedo','Murid boleh mengulang setelah selesai','Bila mati, mengulang memerlukan PIN guru.');
  h+='<p class="small muted" style="margin:10px 0 0">Selalu berlaku bagi murid: aktivitas latihan, template, diagnosa otomatis, pemuatan proyek, dan pengaturan dikunci saat asesmen berjalan. Pengaturan ini untuk asesmen di komputer ini. Untuk sesi berbasis token, durasi, tanggal, dan aturan diatur dari Ruang Pantau dan bisa diubah kapan saja, termasuk saat sesi berjalan.</p></div>';
  h+='<div class="card"><h3>Periksa hasil murid</h3><p class="small muted">Muat berkas JSON dari Google Classroom untuk menghitung ulang skor dan melihat jaringannya.</p><button class="btn sm pri" data-act="asverify">Periksa berkas siswa</button></div>';
  h+='<div class="card"><h3>Komputer lain</h3><p class="small muted">Pengaturan asesmen tersimpan per browser. Untuk sesi baru, pengaturan yang berlaku adalah yang Anda isi saat membuat sesi. Salin ke komputer lain jika ingin sama.</p><div class="row"><button class="btn sm" data-act="gpcopy">Salin pengaturan</button><button class="btn sm" data-act="gpapply">Terapkan pengaturan</button></div></div>';
  h+='<div class="row"><button class="btn bad" data-act="gpexit">Keluar mode guru</button></div>';
  return h;
}
PCH.gp=el=>{
  const k=el.dataset.k;if(!(k in GP_DEF)||k==='pin')return;
  if(el.type==='checkbox')GP[k]=el.checked;
  else if(typeof GP_DEF[k]==='number'){
    const v=parseInt(el.value);if(!(v>=0))return;
    GP[k]=k==='durasi'?clamp(v,10,300):(k==='maxCek'?clamp(v,0,10):v);
  }else if(k==='tanggal')GP[k]=/^\d{4}-\d{2}-\d{2}$/.test(el.value)?el.value:'';
  else GP[k]=String(el.value).slice(0,k==='aturan'?1500:60);
  saveGP();
  if(k==='allowCopy')applyRole();
};
function gpDialog(){
  const d=$('#dlg');if(!d)return;
  d.addEventListener('click',e=>{
    const t=e.target.closest('[data-g]');if(!t)return;
    const g=t.dataset.g;
    if(g==='gpok')gpSubmit();
    else if(g==='gpchg'){
      const o=$('#gp-old').value,n=$('#gp-new').value,err=$('#gp-err');
      if(!/^[0-9]{8,12}$/.test(n.trim())){err.textContent='PIN baru harus angka 8 sampai 12 digit.';return}
      rpc('admin_pin_ganti',{p_key:gk(),p_lama:o,p_baru:n}).then(()=>{PINDEF=false;closeDlg();toast('PIN admin diganti. Berlaku di semua perangkat.','good');if(ROLE==='guru')renderPanel()}).catch(x=>{err.textContent=errMsg(x.message)});
    }else if(g==='gpimp'){
      const err=$('#gp-err');let o;
      try{o=JSON.parse($('#gp-json').value)}catch(x){err.textContent='Teks bukan JSON yang valid.';return}
      if(!o||typeof o!=='object'){err.textContent='Isi pengaturan tidak sesuai.';return}
      for(const k of Object.keys(GP_DEF))if(k!=='pin'&&o[k]!=null&&typeof o[k]===typeof GP_DEF[k])GP[k]=o[k];
      GP.maxCek=clamp(+GP.maxCek||0,0,10);GP.durasi=clamp(+GP.durasi||90,10,300);
      saveGP();closeDlg();applyRole();toast('Pengaturan diterapkan.','good');
    }
  });
  d.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='gp-pin'){e.preventDefault();gpSubmit()}});
}
