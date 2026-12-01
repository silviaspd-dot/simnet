'use strict';
/* Halaman admin SIMNET. Memakai lapisan basis data yang sama dengan aplikasi (db.js). Hanya peran admin. */
const KEYS='simnet-admin-key';
const A={key:'',tab:'pantau',menit:5,timer:0,data:{},busy:false};
const $=(s,r)=>(r||document).querySelector(s);
const esc=v=>String(v==null?'':v).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const rp=(fn,a)=>rpc(fn,Object.assign({p_key:A.key},a||{}));
const fmtT=ms=>ms?new Date(ms).toLocaleString('id-ID',{day:'2-digit',month:'short',hour:'2-digit',minute:'2-digit'}):'-';
const fmtB=b=>b<1024?b+' B':b<1048576?(b/1024).toFixed(1)+' KB':(b/1048576).toFixed(1)+' MB';
const ago=(now,t)=>{if(!t)return 'belum pernah';const s=Math.max(0,Math.round((now-t)/1000));return s<60?s+' dtk lalu':s<3600?Math.round(s/60)+' mnt lalu':s<86400?Math.round(s/3600)+' jam lalu':Math.round(s/86400)+' hari lalu'};
let tt=0;
function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3500)}
function getKey(){try{return sessionStorage.getItem(KEYS)||''}catch(e){return ''}}
function setKey(k){try{k?sessionStorage.setItem(KEYS,k):sessionStorage.removeItem(KEYS)}catch(e){}}
function ask(title,body,okLabel,danger){
  return new Promise(res=>{
    const d=document.createElement('div');d.className='modalbg';
    d.innerHTML='<div class="modal" role="dialog" aria-modal="true"><h3>'+esc(title)+'</h3><div>'+body+'</div><div class="row"><button class="btn" data-x="0">Batal</button><button class="btn '+(danger?'bad':'pri')+'" data-x="1">'+esc(okLabel||'Ya')+'</button></div></div>';
    const done=v=>{d.remove();res(v)};
    d.addEventListener('click',e=>{const x=e.target.closest('[data-x]');if(x)done(x.dataset.x==='1');else if(e.target===d)done(false)});
    document.body.appendChild(d);d.querySelector('[data-x="0"]').focus();
  });
}
function fail(e){
  const m=e&&e.message||'galat';
  if(m==='bukan_admin'||m==='kunci_salah'){logout('Sesi admin berakhir. Masuk lagi.');return}
  toast(errMsg(m));
}
function download(name,text,type){
  const b=new Blob([text],{type:type||'application/json'}),u=URL.createObjectURL(b),a=document.createElement('a');
  a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),2000);
}
const csvCell=v=>{let s=String(v==null?'':v);if(/^[=+\-@\t\r]/.test(s))s="'"+s;return '"'+s.replace(/"/g,'""')+'"'};
const stamp=()=>new Date().toISOString().slice(0,16).replace(/[-:T]/g,'');

/* ---------- login ---------- */
function showLogin(msg){
  clearInterval(A.timer);
  $('#root').innerHTML='<div id="login" class="card"><h1 style="font-size:20px">Admin SIMNET</h1><p class="muted small">Khusus admin. Akun guru biasa tidak dapat masuk di sini.</p>'
   +'<form id="lf"><label class="f">PIN admin<input id="pin" type="password" inputmode="numeric" autocomplete="current-password" maxlength="30" required></label>'
   +'<div class="err" id="lerr" role="alert">'+esc(msg||'')+'</div><button class="btn pri" type="submit">Masuk</button></form>'
   +'<p class="small muted" style="margin-bottom:0">Basis data: '+(dbRemote()?'Supabase':'mode lokal (percobaan, hanya di perangkat ini)')+'</p></div>';
  $('#pin').focus();
  $('#lf').onsubmit=async e=>{
    e.preventDefault();const b=e.target.querySelector('button');b.disabled=true;$('#lerr').textContent='';
    try{
      const r=await rpc('guru_login',{p_pin:$('#pin').value,p_dev:devId()});
      if(!r||!r.ok){$('#lerr').textContent=errMsg(r&&r.galat||'pin_salah')}
      else if(r.peran!=='admin'){$('#lerr').textContent='Halaman ini khusus admin.'}
      else{A.key=r.key;setKey(r.key);A.pinDefault=!!r.pin_default;start()}
    }catch(x){$('#lerr').textContent=errMsg(x.message)}
    b.disabled=false;
  };
}
function logout(msg){A.key='';setKey('');showLogin(msg)}

/* ---------- kerangka ---------- */
const TABS=[['pantau','Pantau pengguna'],['data','Kelola data'],['cadangan','Cadangan'],['rawat','Perawatan & keamanan']];
function shell(){
  $('#root').innerHTML='<header class="ah"><h1>Admin SIMNET<small>Pusat kendali basis data</small></h1><span class="chip '+(dbRemote()?'ok':'warn')+'">'+(dbRemote()?'Supabase terhubung':'Mode lokal (percobaan)')+'</span>'
   +'<a class="btn" href="index.html">Aplikasi</a><button class="btn" id="out">Keluar</button></header>'
   +'<nav class="tabs" role="tablist">'+TABS.map(t=>'<button role="tab" data-tab="'+t[0]+'" aria-selected="'+(A.tab===t[0])+'">'+t[1]+'</button>').join('')+'</nav><main id="main"></main>';
  $('#out').onclick=()=>logout('Anda sudah keluar.');
  document.querySelector('nav.tabs').onclick=e=>{const b=e.target.closest('[data-tab]');if(b){A.tab=b.dataset.tab;go()}};
}
function go(){
  document.querySelectorAll('nav.tabs button').forEach(b=>b.setAttribute('aria-selected',b.dataset.tab===A.tab));
  clearInterval(A.timer);
  ({pantau:vPantau,data:vData,cadangan:vCadangan,rawat:vRawat})[A.tab]();
}
async function start(){
  shell();
  try{await rp('admin_kesehatan')}catch(e){return fail(e)}
  go();
}

/* ---------- pantau ---------- */
async function vPantau(){
  const m=$('#main');
  m.innerHTML='<div id="pv"><p class="muted">Memuat…</p></div>';
  const draw=async()=>{
    if(A.tab!=='pantau')return;
    try{
      const [s,l]=await Promise.all([rp('admin_stat',{p_menit:A.menit}),rp('admin_log',{p_batas:30})]);
      if(A.tab!=='pantau')return;
      const mx=Math.max(1,...s.harian.map(h=>h.pengguna));
      $('#pv').innerHTML='<div class="row sp sec"><span class="muted small">Pembaruan otomatis tiap 15 detik · ukuran basis data '+fmtB(s.ukuran_db)+'</span>'
       +'<label class="row small">Dianggap aktif jika ada sinyal dalam <select id="mn">'+[2,5,15,30].map(v=>'<option '+(v===A.menit?'selected':'')+'>'+v+'</option>').join('')+'</select> menit</label></div>'
       +'<div class="grid">'
       +stat(s.peserta_aktif,'Peserta aktif sekarang')+stat(s.kunjungan_menit,'Pengunjung ('+s.menit+' mnt terakhir)')+stat(s.kunjungan_hari_ini,'Pengunjung 24 jam')+stat(s.kunjungan_7_hari,'Pengunjung 7 hari')
       +stat(s.sesi_buka+' / '+s.sesi_total,'Sesi buka / total')+stat(s.peserta_total,'Peserta tercatat')+stat(s.peserta_selesai,'Sudah mengumpulkan')+stat(s.guru_aktif+' / '+s.guru_total,'Guru aktif / total')+'</div>'
       +'<div class="card sec"><h3>Pengunjung unik per hari (14 hari)</h3>'+(s.harian.length?'<div class="bars">'+s.harian.map(h=>'<div title="'+esc(h.hari)+'"><em>'+h.pengguna+'</em><i style="height:'+Math.round(h.pengguna/mx*100)+'%"></i><span>'+esc(h.hari.slice(5))+'</span></div>').join('')+'</div>':'<div class="empty">Belum ada data kunjungan.</div>')
       +'<p class="small muted" style="margin:8px 0 0">Dihitung dari kode acak perangkat; tidak menyimpan nama atau alamat IP.</p></div>'
       +'<div class="card sec"><h3>Per sesi</h3>'+tabel(['Token','Judul','Status','Peserta','Aktif','Selesai'],s.per_sesi.map(x=>[ '<code>'+esc(x.token)+'</code>',esc(x.judul||'-'),'<span class="chip '+(x.status==='buka'?'ok':'')+'">'+esc(x.status)+'</span>',x.peserta,x.aktif,x.selesai]),[3,4,5],'Belum ada sesi.')+'</div>'
       +'<div class="card sec"><h3>Per kelas</h3>'+tabel(['Kelas','Peserta','Aktif'],s.per_kelas.map(x=>[esc(x.kelas),x.peserta,x.aktif]),[1,2],'Belum ada peserta.')+'</div>'
       +'<div class="card sec"><h3>Akses terbaru</h3>'+tabel(['Waktu','Perangkat','Jenis'],l.akses.map(x=>[fmtT(x.waktu),'<code>'+esc(x.dev)+'…</code>',esc(x.jenis)]),[],'Belum ada akses tercatat.')+'</div>';
      $('#mn').onchange=e=>{A.menit=+e.target.value;draw()};
    }catch(e){fail(e)}
  };
  await draw();A.timer=setInterval(draw,15000);
}
const stat=(v,l)=>'<div class="card stat"><b>'+esc(v)+'</b><span>'+esc(l)+'</span></div>';
function tabel(h,rows,num,empty){
  if(!rows.length)return '<div class="empty">'+esc(empty||'Kosong.')+'</div>';
  return '<div class="tw"><table><thead><tr>'+h.map((x,i)=>'<th class="'+((num||[]).includes(i)?'n':'')+'">'+esc(x)+'</th>').join('')+'</tr></thead><tbody>'
   +rows.map(r=>'<tr>'+r.map((c,i)=>'<td class="'+((num||[]).includes(i)?'n':'')+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}

/* ---------- kelola data ---------- */
async function vData(){
  const m=$('#main');
  m.innerHTML='<div class="card sec"><h3>Hapus sesi lama</h3><div class="row"><label class="row">Lebih tua dari <input id="hr" type="number" min="0" max="3650" value="180"> hari</label><button class="btn bad" id="hl">Hapus sesi lama…</button></div><p class="small muted">Menghapus sesi beserta seluruh pesertanya. Buat cadangan lebih dulu di tab Cadangan.</p></div><div id="dv"><p class="muted">Memuat…</p></div>';
  $('#hl').onclick=async()=>{
    const h=+$('#hr').value;if(!(h>=0&&h<=3650))return toast('Isi 0 sampai 3650 hari.');
    if(!await ask('Hapus sesi lama?','<p>Semua sesi yang dibuat lebih dari <b>'+h+' hari</b> lalu akan dihapus permanen beserta peserta dan hasilnya.</p>','Hapus permanen',true))return;
    try{const r=await rp('admin_sesi_hapus_lama',{p_hari:h});toast(r.dihapus+' sesi dihapus.');vData()}catch(e){fail(e)}
  };
  try{
    const ss=await rp('admin_sesi_daftar');
    $('#dv').innerHTML='<div class="card"><h3>Semua sesi ('+ss.length+')</h3>'+tabel(['Token','Judul','Dibuat','Peserta','Selesai','Aksi'],
      ss.map(x=>['<code>'+esc(x.token)+'</code>',esc(x.judul||'-'),fmtT(x.dibuat),x.peserta,x.selesai,
        '<button class="btn sm" data-a="lihat" data-id="'+esc(x.id)+'">Peserta</button> <button class="btn sm" data-a="exp" data-id="'+esc(x.id)+'" data-t="'+esc(x.token)+'">Ekspor</button> <button class="btn sm bad" data-a="del" data-id="'+esc(x.id)+'" data-t="'+esc(x.token)+'">Hapus</button>']),[3,4],'Belum ada sesi.')+'</div><div id="pl"></div>';
    $('#dv').onclick=async e=>{
      const b=e.target.closest('[data-a]');if(!b)return;const id=b.dataset.id;
      try{
        if(b.dataset.a==='lihat')return peserta(id);
        if(b.dataset.a==='exp'){const d=await rp('admin_ekspor',{p_sesi:id});download('simnet-sesi-'+b.dataset.t+'-'+stamp()+'.json',JSON.stringify(d));return toast('Berkas diunduh.')}
        if(b.dataset.a==='del'){
          if(!await ask('Hapus sesi '+b.dataset.t+'?','<p>Sesi dan semua pesertanya dihapus permanen.</p>','Hapus',true))return;
          await rp('admin_sesi_hapus',{p_sesi:id});toast('Sesi dihapus.');vData()}
      }catch(x){fail(x)}
    };
  }catch(e){fail(e)}
}
async function peserta(id){
  try{
    const ps=await rp('admin_peserta_daftar',{p_sesi:id}),now=Date.now();
    $('#pl').innerHTML='<div class="card" style="margin-top:12px"><h3>Peserta ('+ps.length+')</h3>'+tabel(['Kelas','Abs','Nama','NIS','Status','Terakhir','Aksi'],
      ps.map(p=>[esc(p.kelas),p.absen,esc(p.nama),esc(p.nis||'-'),esc(p.status)+(p.terkunci?' · terkunci':'')+(p.sudah_hasil?' · ada hasil':''),ago(now,p.terakhir),
        '<button class="btn sm bad" data-p="'+esc(p.id)+'" data-n="'+esc(p.nama)+'">Hapus</button>']),[1],'Belum ada peserta.')+'</div>';
    $('#pl').onclick=async e=>{
      const b=e.target.closest('[data-p]');if(!b)return;
      if(!await ask('Hapus peserta?','<p>'+esc(b.dataset.n)+' dan hasilnya dihapus permanen.</p>','Hapus',true))return;
      try{await rp('admin_peserta_hapus',{p_pid:b.dataset.p});toast('Peserta dihapus.');peserta(id)}catch(x){fail(x)}
    };
    $('#pl').scrollIntoView({behavior:'smooth',block:'nearest'});
  }catch(e){fail(e)}
}

/* ---------- cadangan ---------- */
function vCadangan(){
  $('#main').innerHTML='<div class="grid" style="grid-template-columns:repeat(auto-fit,minmax(280px,1fr))">'
   +'<div class="card"><h3>Unduh cadangan</h3><p class="small muted">Seluruh sesi, peserta, hasil, dan nilai. Kode rahasia peserta dan tangkapan layar tidak ikut diunduh.</p><button class="btn pri" id="bj">Unduh cadangan (JSON)</button></div>'
   +'<div class="card"><h3>Ekspor tabel peserta</h3><p class="small muted">Untuk dibuka di Excel atau Google Sheets.</p><button class="btn" id="bc">Unduh CSV</button></div>'
   +'<div class="card"><h3>Pulihkan dari berkas</h3><p class="small muted">Memasukkan sesi dan peserta dari berkas cadangan. Data yang sudah ada tidak ditimpa.</p><input type="file" id="bf" accept=".json,application/json"></div></div>'
   +'<div id="cr"></div>';
  $('#bj').onclick=async()=>{try{const d=await rp('admin_ekspor');download('simnet-cadangan-'+stamp()+'.json',JSON.stringify(d));toast('Cadangan diunduh ('+d.sesi.length+' sesi, '+d.peserta.length+' peserta).')}catch(e){fail(e)}};
  $('#bc').onclick=async()=>{try{
    const d=await rp('admin_ekspor'),tk={};d.sesi.forEach(s=>tk[s.id]=s.token);
    const hd=['Token','Kelas','Absen','Nama','NIS','Status','Pelanggaran','Nilai guru'];
    const rows=d.peserta.map(p=>[tk[p.sesi_id]||'',p.kelas,p.absen,p.nama,p.nis,p.status,(p.state&&p.state.viol)||0,(p.nilai_guru&&p.nilai_guru.total)!=null?p.nilai_guru.total:'']);
    download('simnet-peserta-'+stamp()+'.csv','﻿'+[hd].concat(rows).map(r=>r.map(csvCell).join(',')).join('\r\n'),'text/csv');toast('CSV diunduh.')}catch(e){fail(e)}};
  $('#bf').onchange=async e=>{
    const f=e.target.files[0];e.target.value='';if(!f)return;
    if(f.size>20*1048576)return toast('Berkas terlalu besar (maks 20 MB).');
    let d;try{d=JSON.parse(await f.text())}catch(x){return toast('Berkas bukan JSON yang valid.')}
    if(!d||d.format!=='simnet-cadangan'||!Array.isArray(d.sesi)||!Array.isArray(d.peserta))return toast('Ini bukan berkas cadangan SIMNET.');
    if(!await ask('Pulihkan data?','<p>Berkas berisi <b>'+d.sesi.length+' sesi</b> dan <b>'+d.peserta.length+' peserta</b>. Yang sudah ada dilewati, tidak ditimpa.</p>','Pulihkan'))return;
    try{const r=await rp('admin_pulihkan',{p_data:d});$('#cr').innerHTML='<div class="card" style="margin-top:12px">Pemulihan selesai: <b>'+r.sesi+'</b> sesi dan <b>'+r.peserta+'</b> peserta ditambahkan.</div>'}catch(x){fail(x)}
  };
}

/* ---------- perawatan & keamanan ---------- */
async function vRawat(){
  const m=$('#main');m.innerHTML='<p class="muted">Memuat…</p>';
  try{
    const [h,gs,lg]=await Promise.all([rp('admin_kesehatan'),rp('admin_guru_daftar'),rp('admin_log',{p_batas:50})]);
    const chk=[];
    chk.push([h.pin_default?'bad':'good','PIN admin',h.pin_default?'Masih PIN bawaan. Segera ganti di bawah.':'Sudah diganti dari PIN bawaan.']);
    chk.push([h.gagal_24j>=20?'warn':'good','Percobaan masuk gagal (24 jam)',h.gagal_24j+' percobaan'+(h.gagal_24j>=20?'. Cukup banyak; pertimbangkan memutar kunci.':'.')]);
    chk.push([h.sesi_buka_lama>0?'warn':'good','Sesi terbuka terlalu lama',h.sesi_buka_lama>0?h.sesi_buka_lama+' sesi terbuka lebih dari 7 hari. Tutup bila sudah selesai.':'Tidak ada.']);
    chk.push([h.guru_belum_pernah>0?'warn':'good','Akun guru belum pernah dipakai',h.guru_belum_pernah+' akun.']);
    chk.push([h.retensi_hari>0?'good':'warn','Penghapusan data otomatis',h.retensi_hari>0?'Sesi lebih tua dari '+h.retensi_hari+' hari dihapus saat "Bersihkan sekarang".':'Belum diatur. Data akan terus bertambah.']);
    chk.push([h.ukuran_db>400*1048576?'warn':'good','Ukuran basis data',fmtB(h.ukuran_db)+(h.ukuran_db>400*1048576?'. Mendekati batas paket gratis Supabase (500 MB).':'. Batas paket gratis Supabase 500 MB.')]);
    m.innerHTML='<div class="card sec"><h3>Pemeriksaan kesehatan</h3>'+chk.map(c=>'<div class="hc"><span class="dot '+(c[0]==='good'?'':c[0])+'"></span><div><b>'+esc(c[1])+'</b><div class="small muted">'+esc(c[2])+'</div></div></div>').join('')
     +'<p class="small muted" style="margin:8px 0 0">Baris: '+Object.entries(h.baris).map(([k,v])=>esc(k)+' '+v).join(' · ')+'</p></div>'
     +'<div class="card sec"><h3>Penyimpanan otomatis dan pembersihan</h3><div class="row"><label class="row">Hapus sesi lebih tua dari <input id="rt" type="number" min="0" max="3650" value="'+h.retensi_hari+'"> hari (0 = tidak pernah)</label><button class="btn" id="rts">Simpan</button><button class="btn pri" id="rtb">Bersihkan sekarang</button></div><p class="small muted">Pembersihan juga membuang log akses lebih dari 90 hari dan catatan percobaan masuk gagal lama. Dijalankan saat tombol ditekan.</p></div>'
     +'<div class="card sec"><h3>Akun guru</h3><div class="row sec"><input id="gn" placeholder="Nama guru baru" maxlength="60"><button class="btn pri" id="gb">Buat akun</button></div><div id="gl">'+guruTabel(gs,h.server_ms)+'</div></div>'
     +'<div class="card sec"><h3>Keamanan</h3><div class="row sec"><label class="f">PIN lama<input id="pl0" type="password" autocomplete="off"></label><label class="f">PIN baru (8–12 angka)<input id="pl1" type="password" inputmode="numeric" autocomplete="off"></label><button class="btn" id="pg" style="align-self:end">Ganti PIN admin</button></div>'
     +'<div class="row"><button class="btn bad" id="pk">Putar kunci: keluarkan semua guru…</button></div><p class="small muted">Putar kunci memaksa semua guru, termasuk Anda, masuk lagi dengan PIN. Pakai bila perangkat hilang atau PIN bocor.</p></div>'
     +'<div class="card"><h3>Catatan tindakan admin</h3>'+tabel(['Waktu','Tindakan','Rincian'],lg.audit.map(x=>[fmtT(x.waktu),esc(x.aksi),esc(x.rincian)]),[],'Belum ada tindakan.')+'</div>';
    $('#rts').onclick=async()=>{try{await rp('admin_retensi',{p_hari:+$('#rt').value});toast('Disimpan.');vRawat()}catch(e){fail(e)}};
    $('#rtb').onclick=async()=>{
      if(!await ask('Bersihkan sekarang?','<p>Data lama sesuai pengaturan akan dihapus permanen.</p>','Bersihkan',true))return;
      try{const r=await rp('admin_bersih');toast('Dibersihkan: '+r.sesi+' sesi, '+r.akses+' log akses.');vRawat()}catch(e){fail(e)}};
    $('#gb').onclick=async()=>{const n=$('#gn').value.trim();if(n.length<3)return toast('Nama minimal 3 huruf.');
      try{const r=await rp('admin_guru_buat',{p_nama:n});await ask('Akun dibuat','<p>PIN untuk <b>'+esc(r.nama)+'</b>:</p><p class="mono" style="font-size:22px">'+esc(r.pin)+'</p><p class="small muted">PIN hanya ditampilkan sekali. Catat dan berikan kepada guru.</p>','Sudah saya catat');vRawat()}catch(e){fail(e)}};
    $('#gl').onclick=async e=>{
      const b=e.target.closest('[data-g]');if(!b)return;const id=b.dataset.id;
      try{
        if(b.dataset.g==='ub'){await rp('admin_guru_ubah',{p_id:id,p_aktif:b.dataset.v==='1'});vRawat()}
        else if(b.dataset.g==='rs'){const r=await rp('admin_guru_reset',{p_id:id});await ask('PIN baru','<p>PIN baru <b>'+esc(r.nama)+'</b>:</p><p class="mono" style="font-size:22px">'+esc(r.pin)+'</p>','Sudah saya catat')}
        else if(b.dataset.g==='hp'){if(await ask('Hapus akun guru?','<p>Akun dihapus permanen.</p>','Hapus',true)){await rp('admin_guru_hapus',{p_id:id});vRawat()}}
      }catch(x){fail(x)}
    };
    $('#pg').onclick=async()=>{try{await rp('admin_pin_ganti',{p_lama:$('#pl0').value,p_baru:$('#pl1').value});toast('PIN admin diganti.');$('#pl0').value=$('#pl1').value=''}catch(e){fail(e)}};
    $('#pk').onclick=async()=>{
      if(!await ask('Putar kunci?','<p>Semua guru akan keluar dan harus masuk lagi dengan PIN. Sesi siswa tidak terganggu.</p>','Putar kunci',true))return;
      try{await rp('admin_putar_kunci');if(dbRemote())logout('Kunci diputar. Masuk lagi dengan PIN.');else toast('Kunci guru diputar.')}catch(e){fail(e)}};
  }catch(e){fail(e)}
}
function guruTabel(gs,now){
  return tabel(['Nama','Status','Terakhir masuk','Aksi'],gs.map(g=>[esc(g.nama),'<span class="chip '+(g.aktif?'ok':'')+'">'+(g.aktif?'aktif':'nonaktif')+'</span>',ago(now,g.terakhir),
    '<button class="btn sm" data-g="ub" data-id="'+esc(g.id)+'" data-v="'+(g.aktif?0:1)+'">'+(g.aktif?'Nonaktifkan':'Aktifkan')+'</button> <button class="btn sm" data-g="rs" data-id="'+esc(g.id)+'">Reset PIN</button> <button class="btn sm bad" data-g="hp" data-id="'+esc(g.id)+'">Hapus</button>']),[],'Belum ada akun guru lain.');
}

/* ---------- mulai ---------- */
(async function(){
  loadDBC();CFGP=loadCfgFile();await CFGP;
  A.key=getKey();
  if(A.key)start();else showLogin();
})();
