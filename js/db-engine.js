'use strict';
/* ================= MESIN BASIS DATA SESI (mode lokal; cermin dari supabase_setup.sql) ================= */
function cbtNewStore(){return{guru_key:'lokal',admin_pin_hash:null,gagal:0,kunci_sampai:0,dev:{},guru:[],sesi:[],peserta:[]}}
function cbtEngine(S,fn,a,now,rid){
  a=a||{};
  const E=c=>{throw new Error(c)};
  const int=(v,d)=>/^-?[0-9]{1,6}$/.test(String(v))?parseInt(v,10):d;
  const ph=p=>{let h=2166136261;const t=String(p==null?'':p)+'|simnet-guru-2026';for(let i=0;i<t.length;i++){h^=t.charCodeAt(i);h=Math.imul(h,16777619)>>>0}return 'h'+h.toString(16)};
  if(!S.guru)S.guru=[];if(S.gagal==null){S.gagal=0;S.kunci_sampai=0}if(!S.dev)S.dev={};
  const adminH=()=>S.admin_pin_hash||ph('6978');
  const guru=()=>{const k=a.p_key;if(k==null||k==='')E('kunci_salah');if(k===S.guru_key)return;if(S.guru.some(g=>g.kunci===k&&g.aktif))return;E('kunci_salah')};
  const admin=()=>{if(a.p_key==null||a.p_key!==S.guru_key)E('bukan_admin')};
  const rnd=()=>id()+id();
  const pinBaru=()=>{for(;;){const p=String(10000000+Math.floor(Math.random()*90000000));if(ph(p)===adminH()||S.guru.some(g=>g.pin_hash===ph(p)))continue;return p}};
  const sesiRow=s=>({id:s.id,token:s.token,judul:s.judul,status:s.status,policy:s.policy,dibuat:s.dibuat});
  const id=()=>rid();
  const polP=(s0,p0)=>{if(!(p0.remedy_ke>0))return s0.policy;const o=Object.assign({},s0.policy);delete o.tanggal;return o};
  const audit=(x,y)=>{if(!S.audit)S.audit=[];S.audit.push({waktu:now,aksi:String(x).slice(0,60),rincian:String(y||'').slice(0,300)});if(S.audit.length>1000)S.audit.splice(0,S.audit.length-1000)};
  const isObj=v=>v!==null&&typeof v==='object'&&!Array.isArray(v);
  const kelasOK=(pol,kl)=>{const l=String(pol.kelas||'');if(!l)return true;return l.split(',').some(x=>x.trim().toUpperCase()===kl)};
  switch(fn){
  case 'db_ping':return{ok:true,server_ms:now};
  case 'guru_cek':guru();return{ok:true,server_ms:now};
  case 'guru_login':{
    const dv=String(a.p_dev==null||String(a.p_dev).trim()===''?'-':String(a.p_dev).trim()).slice(0,64);
    if(S.kunci_sampai>now)E('terlalu_banyak');
    const lg=S.dev[dv];if(lg&&lg.sampai>now)E('terlalu_banyak');
    const h=ph(String(a.p_pin==null?'':a.p_pin).trim());
    if(h===adminH()){S.gagal=0;delete S.dev[dv];return{ok:true,peran:'admin',nama:'Admin',key:S.guru_key,server_ms:now,pin_default:!S.admin_pin_hash}}
    const g=S.guru.find(x=>x.pin_hash===h&&x.aktif);
    if(g){S.gagal=0;delete S.dev[dv];g.terakhir=now;return{ok:true,peran:'guru',nama:g.nama,key:g.kunci,server_ms:now}}
    for(const k of Object.keys(S.dev))if(S.dev[k].terakhir<now-86400000)delete S.dev[k];
    const d=S.dev[dv]=S.dev[dv]||{gagal:0,sampai:0,terakhir:now};d.gagal++;d.terakhir=now;
    if(d.gagal>=5){d.gagal=0;d.sampai=now+60000}
    if(S.gagal+1>=30){S.gagal=0;S.kunci_sampai=now+30000}else S.gagal++;
    return{ok:false,galat:'pin_salah'}}
  case 'admin_guru_daftar':admin();return S.guru.slice().sort((x,y)=>x.dibuat-y.dibuat).map(g=>({id:g.id,nama:g.nama,aktif:g.aktif,dibuat:g.dibuat,terakhir:g.terakhir}));
  case 'admin_guru_buat':{admin();const nm=String(a.p_nama==null?'':a.p_nama).trim();if(nm.length<3||nm.length>60)E('nama_tidak_valid');
    const p=pinBaru(),g={id:id(),nama:nm,pin_hash:ph(p),kunci:rnd(),aktif:true,dibuat:now,terakhir:0};S.guru.push(g);return{id:g.id,nama:g.nama,pin:p}}
  case 'admin_guru_reset':{admin();const g=S.guru.find(x=>x.id===a.p_id);if(!g)E('guru_tidak_ada');const p=pinBaru();g.pin_hash=ph(p);g.kunci=rnd();return{id:g.id,nama:g.nama,pin:p}}
  case 'admin_guru_ubah':{admin();const g=S.guru.find(x=>x.id===a.p_id);if(!g)E('guru_tidak_ada');if(a.p_aktif!=null)g.aktif=!!a.p_aktif;return{ok:true}}
  case 'admin_guru_hapus':{admin();const i=S.guru.findIndex(x=>x.id===a.p_id);if(i<0)E('guru_tidak_ada');S.guru.splice(i,1);return{ok:true}}
  case 'admin_pin_ganti':{admin();if(ph(String(a.p_lama==null?'':a.p_lama).trim())!==adminH())E('pin_salah');
    const nb=String(a.p_baru==null?'':a.p_baru).trim();if(!/^[0-9]{8,12}$/.test(nb))E('pin_tidak_valid');if(S.guru.some(g=>g.pin_hash===ph(nb)))E('pin_dipakai');S.admin_pin_hash=ph(nb);return{ok:true}}
  case 'guru_sesi_buat':{
    guru();const t=String(a.p_token==null?'':a.p_token).trim().toUpperCase();
    if(!/^[A-Z0-9]{4,10}$/.test(t))E('token_tidak_valid');
    if(S.sesi.some(s=>s.token===t))E('token_dipakai');
    const s={id:id(),token:t,judul:String(a.p_judul==null?'':a.p_judul).slice(0,80),status:'buka',policy:isObj(a.p_policy)?a.p_policy:{},dibuat:now};
    S.sesi.push(s);return Object.assign(sesiRow(s),{jumlah:0});}
  case 'guru_sesi_daftar':guru();
    return S.sesi.slice().sort((x,y)=>y.dibuat-x.dibuat).map(s=>Object.assign(sesiRow(s),{jumlah:S.peserta.filter(p=>p.sesi_id===s.id).length}));
  case 'guru_sesi_ubah':{guru();if(!['buka','tutup'].includes(a.p_status))E('status_tidak_valid');
    const s=S.sesi.find(x=>x.id===a.p_sesi);if(!s)E('sesi_tidak_ada');s.status=a.p_status;return{ok:true}}
  case 'guru_sesi_atur':{guru();const s=S.sesi.find(x=>x.id===a.p_sesi);if(!s)E('sesi_tidak_ada');
    if(!isObj(a.p_data))E('data_tidak_valid');const d=a.p_data,pol=Object.assign({},s.policy);
    if('durasi' in d){const m=int(d.durasi,0);if(m<10||m>300)E('durasi_tidak_valid');pol.durasi=m}
    if('tanggal' in d){const t=d.tanggal==null?'':String(d.tanggal);if(t!==''&&!/^\d{4}-\d{2}-\d{2}$/.test(t))E('tanggal_tidak_valid');pol.tanggal=t}
    if('aturan' in d){pol.aturan=String(d.aturan==null?'':d.aturan).slice(0,1500)}
    s.policy=pol;return{ok:true,policy:pol}}
  case 'guru_sesi_hapus':{guru();const i=S.sesi.findIndex(x=>x.id===a.p_sesi);if(i<0)E('sesi_tidak_ada');
    S.sesi.splice(i,1);S.peserta=S.peserta.filter(p=>p.sesi_id!==a.p_sesi);return{ok:true}}
  case 'guru_pantau':{guru();const s=S.sesi.find(x=>x.id===a.p_sesi);if(!s)E('sesi_tidak_ada');
    const ps=S.peserta.filter(p=>p.sesi_id===s.id).sort((x,y)=>x.kelas<y.kelas?-1:x.kelas>y.kelas?1:x.absen-y.absen).map(p=>{
      const st=Object.assign({},p.state);delete st.log;delete st.tests;
      return{id:p.id,nama:p.nama,kelas:p.kelas,absen:p.absen,nis:p.nis,status:p.status,terkunci:p.terkunci,tambah_menit:p.tambah_menit,masuk:p.masuk,terakhir:p.terakhir,viol:int(p.state.viol,0),ada_hasil:p.hasil!=null,unduh_sampai:p.unduh_sampai||0,remedy_ke:p.remedy_ke||0,remedy_baru:!!p.remedy_baru,riwayat:(p.percobaan||[]).map(x=>({ke:x.ke,skor:x.hasil&&x.hasil.skor?x.hasil.skor.otomatis:null,guru:x.nilai_guru?x.nilai_guru.total:null,viol:x.viol})),nilai_guru:p.nilai_guru==null?null:p.nilai_guru,state:st}});
    return{server_ms:now,sesi:sesiRow(s),peserta:ps}}
  case 'guru_aksi':{guru();if(!S.sesi.some(x=>x.id===a.p_sesi))E('sesi_tidak_ada');
    const t=a.p_tipe,d=a.p_data||{};
    const sel=S.peserta.filter(p=>p.sesi_id===a.p_sesi&&(a.p_pid==null||p.id===a.p_pid));
    let n=0;
    if(t==='kunci'){sel.filter(p=>p.hasil==null).forEach(p=>{p.terkunci=true;n++})}
    else if(t==='buka'){sel.forEach(p=>{p.terkunci=false;p.viol_dasar=int(p.state.viol,0);n++})}
    else if(t==='tambah'){const m=Math.min(120,Math.max(1,int(d.menit,10)));sel.filter(p=>p.hasil==null).forEach(p=>{p.tambah_menit+=m;n++})}
    else if(t==='pesan'){if(String(d.teks==null?'':d.teks).trim().length===0)E('pesan_kosong');
      sel.filter(p=>p.hasil==null).forEach(p=>{p.pesan.push({id:p.pesan.length+1,t:now,teks:String(d.teks).slice(0,300)});n++})}
    else if(t==='akhiri'){sel.filter(p=>p.hasil==null).forEach(p=>{p.paksa_akhir=true;n++})}
    else if(t==='reset'){if(a.p_pid==null)E('pid_wajib');const q=S.peserta.find(p=>p.sesi_id===a.p_sesi&&p.id===a.p_pid);if(q){q.secret=id()+id();q.reset_login=true;n=1}}
    else if(t==='remedy'){
      let ids;if(a.p_pid!=null)ids=[a.p_pid];else if(Array.isArray(d.pids))ids=d.pids;else E('pid_wajib');
      for(const q of S.peserta.filter(x=>x.sesi_id===a.p_sesi&&ids.includes(x.id)&&x.hasil!=null)){
        if((q.remedy_ke||0)>=3){if(a.p_pid!=null)E('remedy_maks');continue}
        if(!q.percobaan)q.percobaan=[];
        q.percobaan.push({ke:(q.remedy_ke||0)+1,hasil:q.hasil,nilai_guru:q.nilai_guru==null?null:q.nilai_guru,viol:int(q.state&&q.state.viol,0),masuk:q.masuk,selesai:q.terakhir,diarsipkan:now});
        q.remedy_ke=(q.remedy_ke||0)+1;q.remedy_baru=true;q.hasil=null;q.nilai_guru=null;q.state={};q.snap=null;q.status='masuk';q.terkunci=false;
        q.tambah_menit=0;q.paksa_akhir=false;q.viol_dasar=0;q.pesan=[];q.unduh_sampai=0;q.reset_login=false;q.secret=id()+id();n++}
      if(n===0&&a.p_pid!=null)E('belum_ada_hasil')}
    else if(t==='remedy_batal'){if(a.p_pid==null)E('pid_wajib');const q=S.peserta.find(x=>x.sesi_id===a.p_sesi&&x.id===a.p_pid);if(!q)E('peserta_tidak_ada');
      if(!q.remedy_baru||!(q.percobaan&&q.percobaan.length))E('remedy_sudah_mulai');
      const l=q.percobaan.pop();q.hasil=l.hasil;q.nilai_guru=l.nilai_guru==null?null:l.nilai_guru;q.state={viol:l.viol,phase:'done'};q.status='selesai';
      q.remedy_ke=Math.max(0,(q.remedy_ke||0)-1);q.remedy_baru=false;q.secret=id()+id();n=1}
    else if(t==='unduh'){if(a.p_pid==null)E('pid_wajib');const q=S.peserta.find(p=>p.sesi_id===a.p_sesi&&p.id===a.p_pid&&p.hasil!=null);if(!q)E('belum_ada_hasil');
      q.unduh_sampai=now+Math.min(120,Math.max(5,int(d.menit,30)))*60000;n=1}
    else if(t==='unduh_cabut'){if(a.p_pid==null)E('pid_wajib');const q=S.peserta.find(p=>p.sesi_id===a.p_sesi&&p.id===a.p_pid);if(q){q.unduh_sampai=0;n=1}}
    else E('aksi_tidak_dikenal');
    return{n}}
  case 'guru_detail':{guru();const p=S.peserta.find(x=>x.id===a.p_pid);if(!p)E('peserta_tidak_ada');
    return{server_ms:now,peserta:{id:p.id,nama:p.nama,kelas:p.kelas,absen:p.absen,nis:p.nis,status:p.status,terkunci:p.terkunci,tambah_menit:p.tambah_menit,masuk:p.masuk,terakhir:p.terakhir,state:p.state,nilai_guru:p.nilai_guru==null?null:p.nilai_guru},snap:p.snap==null?null:p.snap,hasil:p.hasil==null?null:p.hasil,remedy_ke:p.remedy_ke||0,percobaan:JSON.parse(JSON.stringify(p.percobaan||[]))}}
  case 'guru_nilai':{guru();const p=S.peserta.find(x=>x.id===a.p_pid);if(!p)E('peserta_tidak_ada');if(p.hasil==null)E('belum_ada_hasil');
    const n=a.p_nilai;if(!isObj(n))E('nilai_tidak_valid');
    const o={};let tot=0;
    for(const[k,mx]of[['rancangan',10],['analisis',8],['dokumentasi',7],['sikap',5]]){
      if(typeof n[k]!=='number'||!isFinite(n[k]))E('nilai_tidak_valid');
      const v=Math.round(n[k]*10)/10;if(v<0||v>mx)E('nilai_tidak_valid');o[k]=v;tot+=v}
    o.total=Math.round(tot*10)/10;o.catatan=String(n.catatan==null?'':n.catatan).slice(0,500);o.waktu=now;
    p.nilai_guru=o;return{ok:true,total:o.total}}
  case 'siswa_gabung':{
    const nm=String(a.p_nama==null?'':a.p_nama).trim(),kl=String(a.p_kelas==null?'':a.p_kelas).trim().toUpperCase(),ns=String(a.p_nis==null?'':a.p_nis).trim();
    if(nm.length<3||nm.length>60)E('nama_tidak_valid');
    if(kl.length<1||kl.length>20)E('kelas_tidak_valid');
    const ab=a.p_absen;if(!Number.isInteger(ab)||ab<1||ab>99)E('absen_tidak_valid');
    const s=S.sesi.find(x=>x.token===String(a.p_token==null?'':a.p_token).trim().toUpperCase());if(!s)E('token_salah');
    if(!kelasOK(s.policy,kl))E('kelas_tidak_diizinkan');
    if(s.policy.reqNIS===true&&ns.length<4)E('nis_wajib');
    const p=S.peserta.find(x=>x.sesi_id===s.id&&x.kelas===kl&&x.absen===ab);
    if(p){
      if(a.p_rid!=null&&a.p_rid===p.secret){p.terakhir=now;return{pid:p.id,secret:p.secret,policy:polP(s,p),judul:s.judul,sesi_id:s.id,masuk:p.masuk,server_ms:now,lanjut:true}}
      if((p.unduh_sampai||0)>now&&p.hasil!=null){
        if(p.nama.trim().toUpperCase()!==nm.toUpperCase())E('data_tidak_cocok');
        if(p.nis&&String(p.nis).trim().toUpperCase()!==ns.toUpperCase())E('data_tidak_cocok');
        return{unduh:true,judul:s.judul,nama:p.nama,kelas:p.kelas,absen:p.absen,hasil:JSON.parse(JSON.stringify(p.hasil)),sampai:p.unduh_sampai,server_ms:now}}
      if(p.remedy_baru){
        if(p.nama.trim().toUpperCase()!==nm.toUpperCase())E('data_tidak_cocok');
        if(p.nis&&String(p.nis).trim().toUpperCase()!==ns.toUpperCase())E('data_tidak_cocok');
        const sec3=(typeof a.p_rid==='string'&&/^[0-9a-f]{32,128}$/.test(a.p_rid))?a.p_rid:id()+id();
        p.secret=sec3;p.remedy_baru=false;p.masuk=now;p.terakhir=now;
        const pl=Object.assign({},s.policy);delete pl.tanggal;
        return{pid:p.id,secret:sec3,policy:pl,judul:s.judul,sesi_id:s.id,masuk:now,server_ms:now,lanjut:false,remedy:true,remedy_ke:p.remedy_ke}}
      if(p.reset_login){
        const sec2=(typeof a.p_rid==='string'&&/^[0-9a-f]{32,128}$/.test(a.p_rid))?a.p_rid:id()+id();
        p.secret=sec2;p.reset_login=false;p.terakhir=now;
        return{pid:p.id,secret:sec2,policy:polP(s,p),judul:s.judul,sesi_id:s.id,masuk:p.masuk,server_ms:now,lanjut:true,reset:true,
          viol:Math.max(0,int(p.state.viol,0)),viol_dasar:p.viol_dasar||0,tambah_menit:p.tambah_menit||0,sisa:p.state.phase==='run'?Math.max(0,int(p.state.sisa,0)):null}}
      E('sudah_masuk');
    }
    if(s.status==='tutup')E('sesi_tutup');
    const sec=(typeof a.p_rid==='string'&&/^[0-9a-f]{32,128}$/.test(a.p_rid))?a.p_rid:id()+id();
    const np={id:id(),sesi_id:s.id,nama:nm,kelas:kl,absen:ab,nis:ns,secret:sec,masuk:now,terakhir:now,status:'masuk',terkunci:false,tambah_menit:0,paksa_akhir:false,pesan:[],viol_dasar:0,state:{},snap:null,hasil:null};
    S.peserta.push(np);
    return{pid:np.id,secret:sec,policy:s.policy,judul:s.judul,sesi_id:s.id,masuk:now,server_ms:now,lanjut:false}}
  case 'siswa_ping':{
    const p=S.peserta.find(x=>x.id===a.p_pid);if(!p)E('peserta_tidak_ada');
    if(p.secret!==a.p_secret)E('rahasia_salah');
    const s=S.sesi.find(x=>x.id===p.sesi_id);
    const st=isObj(a.p_state)&&JSON.stringify(a.p_state).length<20000?a.p_state:p.state;
    const v=int(st.viol,0),mx=int(s.policy.maxViol,0);
    const lock=p.terkunci||(mx>0&&v-p.viol_dasar>=mx&&p.hasil==null);
    p.state=st;p.terakhir=now;p.terkunci=lock;
    p.status=p.hasil!=null?'selesai':(st.phase==='run'?'mengerjakan':'masuk');
    if(a.p_snap!=null&&String(a.p_snap).length<400000)p.snap=String(a.p_snap);
    return{server_ms:now,terkunci:lock,tambah_menit:p.tambah_menit,paksa_akhir:p.paksa_akhir,pesan:p.pesan,sesi_status:s.status,terkirim:p.hasil!=null,masuk:p.masuk,durasi:/^\d+$/.test(String(s.policy.durasi))?+s.policy.durasi:null,tanggal:p.remedy_ke>0?'':(s.policy.tanggal==null?null:String(s.policy.tanggal)),aturan:s.policy.aturan==null?null:String(s.policy.aturan)}}
  case 'siswa_kirim':{
    const p=S.peserta.find(x=>x.id===a.p_pid);if(!p)E('peserta_tidak_ada');
    if(p.secret!==a.p_secret)E('rahasia_salah');
    if(!isObj(a.p_hasil)||a.p_hasil.format!=='tjkt-asesmen-v1')E('hasil_tidak_valid');
    if(JSON.stringify(a.p_hasil).length>800000)E('terlalu_besar');
    p.hasil=a.p_hasil;p.status='selesai';p.terakhir=now;return{ok:true,server_ms:now}}
  /* ---------- fungsi admin v3 (cermin dari supabase_admin_v3.sql) ---------- */
  case 'catat_kunjungan':{
    if(!S.akses)S.akses=[];const dv=String(a.p_dev==null?'':a.p_dev),jn=a.p_jenis==null?'kunjungan':a.p_jenis;
    if(!/^[0-9a-f]{24}$/.test(dv)||!['kunjungan','siswa','guru'].includes(jn))return{ok:false};
    if(S.akses.some(x=>x.dev===dv&&x.jenis===jn&&x.waktu>now-300000))return{ok:true,dup:true};
    if(S.akses.filter(x=>x.waktu>now-60000).length>=600)return{ok:true,batas:true};
    S.akses.push({waktu:now,dev:dv,jenis:jn});if(S.akses.length>5000)S.akses.splice(0,S.akses.length-5000);return{ok:true}}
  case 'admin_stat':{admin();if(!S.akses)S.akses=[];const m=Math.max(1,Math.min(int(a.p_menit,5),120)),ak=p=>p.terakhir>now-m*60000&&p.status!=='selesai';
    const uniq=(j,t)=>new Set(S.akses.filter(x=>x.jenis===j&&x.waktu>t).map(x=>x.dev)).size;
    const kl={};S.peserta.forEach(p=>{const k=kl[p.kelas]=kl[p.kelas]||{kelas:p.kelas,peserta:0,aktif:0};k.peserta++;if(ak(p))k.aktif++});
    const hr={};S.akses.filter(x=>x.jenis==='kunjungan'&&x.waktu>now-14*86400000).forEach(x=>{const d=new Date(x.waktu+7*3600000).toISOString().slice(0,10);(hr[d]=hr[d]||new Set()).add(x.dev)});
    return{server_ms:now,menit:m,sesi_total:S.sesi.length,sesi_buka:S.sesi.filter(x=>x.status==='buka').length,peserta_total:S.peserta.length,
      peserta_aktif:S.peserta.filter(ak).length,peserta_selesai:S.peserta.filter(p=>p.status==='selesai').length,peserta_terkunci:S.peserta.filter(p=>p.terkunci).length,
      guru_total:S.guru.length,guru_aktif:S.guru.filter(g=>g.aktif).length,kunjungan_hari_ini:uniq('kunjungan',now-86400000),kunjungan_7_hari:uniq('kunjungan',now-7*86400000),
      kunjungan_menit:uniq('kunjungan',now-m*60000),ukuran_db:JSON.stringify(S).length,
      per_sesi:S.sesi.slice().sort((x,y)=>y.dibuat-x.dibuat).slice(0,30).map(s=>{const ps=S.peserta.filter(p=>p.sesi_id===s.id);return{id:s.id,token:s.token,judul:s.judul,status:s.status,dibuat:s.dibuat,peserta:ps.length,aktif:ps.filter(ak).length,selesai:ps.filter(p=>p.status==='selesai').length}}),
      per_kelas:Object.values(kl).sort((x,y)=>x.kelas<y.kelas?-1:1),harian:Object.keys(hr).sort().map(h=>({hari:h,pengguna:hr[h].size}))}}
  case 'admin_sesi_daftar':admin();return S.sesi.slice().sort((x,y)=>y.dibuat-x.dibuat).map(s=>{const ps=S.peserta.filter(p=>p.sesi_id===s.id);return{id:s.id,token:s.token,judul:s.judul,status:s.status,dibuat:s.dibuat,peserta:ps.length,selesai:ps.filter(p=>p.status==='selesai').length}});
  case 'admin_peserta_daftar':admin();return S.peserta.filter(p=>p.sesi_id===a.p_sesi).sort((x,y)=>x.kelas<y.kelas?-1:x.kelas>y.kelas?1:x.absen-y.absen).map(p=>({id:p.id,nama:p.nama,kelas:p.kelas,absen:p.absen,nis:p.nis,status:p.status,masuk:p.masuk,terakhir:p.terakhir,terkunci:p.terkunci,sudah_hasil:!!p.hasil}));
  case 'admin_peserta_hapus':{admin();const i=S.peserta.findIndex(x=>x.id===a.p_pid);if(i<0)E('peserta_tidak_ada');const p=S.peserta[i];S.peserta.splice(i,1);audit('hapus_peserta',p.nama+' / '+p.kelas);return{ok:true}}
  case 'admin_sesi_hapus_lama':{admin();const h=a.p_hari==null?-1:int(a.p_hari,-1);if(h<0||h>3650)E('hari_tidak_valid');
    const ids=S.sesi.filter(s=>s.dibuat<now-h*86400000).map(s=>s.id);S.sesi=S.sesi.filter(s=>!ids.includes(s.id));S.peserta=S.peserta.filter(p=>!ids.includes(p.sesi_id));
    audit('hapus_sesi_lama',ids.length+' sesi lebih tua dari '+h+' hari');return{ok:true,dihapus:ids.length}}
  case 'admin_sesi_hapus':{admin();const s=S.sesi.find(x=>x.id===a.p_sesi);if(!s)E('sesi_tidak_ada');S.sesi=S.sesi.filter(x=>x!==s);S.peserta=S.peserta.filter(p=>p.sesi_id!==s.id);audit('hapus_sesi',s.token);return{ok:true}}
  case 'admin_ekspor':{admin();const all=a.p_sesi==null;audit('ekspor',all?'semua sesi':'satu sesi');
    return{format:'simnet-cadangan',versi:3,waktu:now,sesi:S.sesi.filter(s=>all||s.id===a.p_sesi).map(s=>JSON.parse(JSON.stringify(s))),
      peserta:S.peserta.filter(p=>all||p.sesi_id===a.p_sesi).map(p=>{const o=JSON.parse(JSON.stringify(p));delete o.secret;delete o.snap;return o})}}
  case 'admin_pulihkan':{admin();const d=a.p_data;if(!isObj(d)||d.format!=='simnet-cadangan'||!Array.isArray(d.sesi)||!Array.isArray(d.peserta))E('berkas_tidak_valid');
    if(d.sesi.length>500||d.peserta.length>5000)E('terlalu_besar');let ns=0,np=0;
    for(const s of d.sesi){if(!s||typeof s.id!=='string'||!/^[A-Za-z0-9]{4,10}$/.test(String(s.token||'')))continue;const t=String(s.token).toUpperCase();
      if(S.sesi.some(x=>x.id===s.id||x.token===t))continue;S.sesi.push({id:s.id,token:t,judul:String(s.judul||'').slice(0,200),status:s.status==='buka'?'buka':'tutup',policy:isObj(s.policy)?s.policy:{},dibuat:+s.dibuat||now});ns++}
    for(const p of d.peserta){if(!p||typeof p.id!=='string'||!S.sesi.some(x=>x.id===p.sesi_id))continue;if(S.peserta.some(x=>x.id===p.id||(x.sesi_id===p.sesi_id&&x.kelas===p.kelas&&x.absen===p.absen)))continue;
      S.peserta.push(Object.assign({},p,{secret:rnd(),nama:String(p.nama||'').slice(0,60),kelas:String(p.kelas||'').slice(0,30),state:isObj(p.state)?p.state:{},pesan:Array.isArray(p.pesan)?p.pesan:[],status:['masuk','mengerjakan','selesai'].includes(p.status)?p.status:'masuk'}));np++}
    audit('pulihkan',ns+' sesi, '+np+' peserta');return{ok:true,sesi:ns,peserta:np}}
  case 'admin_retensi':{admin();const h=a.p_hari==null?-1:int(a.p_hari,-1);if(h<0||h>3650)E('hari_tidak_valid');S.retensi=h;audit('atur_retensi',h+' hari');return{ok:true}}
  case 'admin_bersih':{admin();if(!S.akses)S.akses=[];let ns=0;const r=S.retensi||0;
    if(r>0){const ids=S.sesi.filter(s=>s.dibuat<now-r*86400000).map(s=>s.id);ns=ids.length;S.sesi=S.sesi.filter(s=>!ids.includes(s.id));S.peserta=S.peserta.filter(p=>!ids.includes(p.sesi_id))}
    const b=S.akses.length;S.akses=S.akses.filter(x=>x.waktu>=now-90*86400000);let nl=0;for(const k of Object.keys(S.dev))if(S.dev[k].terakhir<now-86400000){delete S.dev[k];nl++}
    audit('bersih',ns+' sesi, '+(b-S.akses.length)+' akses, '+nl+' percobaan gagal');return{ok:true,sesi:ns,akses:b-S.akses.length,login_gagal:nl}}
  case 'admin_kesehatan':{admin();if(!S.akses)S.akses=[];if(!S.audit)S.audit=[];
    return{server_ms:now,pin_default:!S.admin_pin_hash,terkunci_sampai:S.kunci_sampai,gagal_berturut:S.gagal,retensi_hari:S.retensi||0,ukuran_db:JSON.stringify(S).length,
      baris:{sesi:S.sesi.length,peserta:S.peserta.length,akses_log:S.akses.length,audit_log:S.audit.length,login_gagal:Object.keys(S.dev).length},
      ukuran_tabel:{peserta:JSON.stringify(S.peserta).length,sesi:JSON.stringify(S.sesi).length,akses_log:JSON.stringify(S.akses).length},
      gagal_24j:Object.values(S.dev).filter(d=>d.terakhir>now-86400000).reduce((t,d)=>t+d.gagal,0),guru_nonaktif:S.guru.filter(g=>!g.aktif).length,
      guru_belum_pernah:S.guru.filter(g=>!g.terakhir).length,sesi_buka_lama:S.sesi.filter(s=>s.status==='buka'&&s.dibuat<now-7*86400000).length}}
  case 'admin_log':{admin();if(!S.akses)S.akses=[];if(!S.audit)S.audit=[];const b=Math.max(1,Math.min(int(a.p_batas,100),500));
    return{audit:S.audit.slice(-b).reverse(),akses:S.akses.slice(-b).reverse().map(x=>({waktu:x.waktu,dev:x.dev.slice(0,6),jenis:x.jenis}))}}
  case 'admin_putar_kunci':{admin();/* mode lokal: kunci admin tetap 'lokal' agar aplikasi utama tetap jalan */S.guru.forEach(g=>{g.kunci=rnd()});audit('putar_kunci','semua sesi login guru dicabut');return{ok:true}}
  }
  E('fungsi_tidak_ada');
}
if(typeof module!=='undefined')module.exports={cbtEngine,cbtNewStore};
