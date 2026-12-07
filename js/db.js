'use strict';
/* ================= CBT: BASIS DATA, LOGIN, PEMANTAUAN ================= */
const DB_DEFAULT={url:'',key:''}; /* guru boleh mengisi url dan key Supabase di sini sebelum diunggah ke GitHub */
const DBC={url:'',key:'',gkey:''};
const URLOK=u=>/^https:\/\/[^\s]+$/.test(u)||/^http:\/\/(localhost|127\.0\.0\.1)(:\d+)?(\/[^\s]*)?$/.test(u);
const DBK='tjkt-db-cfg',SWK='tjkt-siswa-v1',GKK='tjkt-db-gkey',LDB='tjkt-cbt-db';
const CB={online:true,viol:0,base:0,events:[],busy:false,lastSnap:'',fails:0,locked:false,needFS:false,lastViol:0,sending:false,sendErr:'',auto:false,gateTab:'siswa',confirmFn:null};
let SW=null,BEAT=0,HD=false;
const ERRM={skema_belum_ada:'Fungsi basis data tidak ditemukan. Jalankan supabase_setup.sql di SQL Editor (lihat Panduan), tunggu 1 menit, lalu coba lagi. Periksa juga Project URL.',jaringan:'Tidak bisa terhubung ke basis data. Periksa koneksi internet.',respons_tidak_valid:'Respons basis data tidak valid. Periksa alamat dan kunci basis data.',penyimpanan:'Penyimpanan browser tidak bisa dipakai (jendela pribadi?).',
  token_salah:'Token tidak ditemukan. Periksa token dari guru.',sesi_tutup:'Sesi sudah ditutup guru.',sudah_masuk:'Akun ini sudah masuk di perangkat lain. Minta guru mereset login.',
  kelas_tidak_diizinkan:'Kelas Anda tidak terdaftar pada sesi ini.',nis_wajib:'NIS wajib diisi (minimal 4 karakter).',nama_tidak_valid:'Nama minimal 3 huruf.',kelas_tidak_valid:'Isi kelas.',absen_tidak_valid:'Nomor absen 1 sampai 99.',
  kunci_salah:'Akses guru tidak berlaku lagi. Keluar lalu masuk kembali dengan PIN.',pin_salah:'PIN salah.',terlalu_banyak:'Terlalu banyak percobaan. Tunggu 1 menit lalu coba lagi.',belum_ada_hasil:'Siswa belum mengirim hasil.',nilai_tidak_valid:'Nilai di luar rentang yang diizinkan.',bukan_admin:'Hanya admin yang dapat melakukan ini.',guru_tidak_ada:'Akun guru tidak ditemukan.',pin_tidak_valid:'PIN harus angka 8 sampai 12 digit.',pin_dipakai:'PIN itu sudah dipakai guru lain.',token_dipakai:'Token sudah dipakai sesi lain.',token_tidak_valid:'Token 4 sampai 10 huruf besar atau angka.',peserta_tidak_ada:'Data peserta tidak ditemukan.',rahasia_salah:'Sesi login tidak cocok.',
  remedy_maks:'Remedy sudah mencapai batas 3 kali.',remedy_sudah_mulai:'Siswa sudah memulai remedy; tidak bisa dibatalkan.',data_tidak_cocok:'Nama atau NIS tidak sama dengan data saat asesmen.',belum_ada_hasil:'Siswa belum mengirim hasil.',bukan_admin:'Halaman ini khusus admin. Masuk dengan PIN admin.',hari_tidak_valid:'Jumlah hari harus 0 sampai 3650.',berkas_tidak_valid:'Berkas cadangan tidak valid.',peserta_tidak_ada:'Peserta tidak ditemukan.',guru_tidak_ada:'Akun guru tidak ditemukan.',pin_tidak_valid:'PIN baru harus 8 sampai 12 angka.',pin_dipakai:'PIN itu sudah dipakai.',
  sesi_tidak_ada:'Sesi tidak ditemukan.',pesan_kosong:'Pesan tidak boleh kosong.',hasil_tidak_valid:'Hasil tidak valid.',terlalu_besar:'Berkas hasil terlalu besar.'};
const errMsg=c=>ERRM[c]||(/^server_/.test(c)?'Server basis data bermasalah ('+c.slice(7)+').':'Terjadi galat ('+c+').');
function devId(){let d='';try{d=localStorage.getItem('tjkt-dev')||''}catch(e){}
  if(!/^[0-9a-f]{24}$/.test(d)){const a=new Uint8Array(12);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);d=Array.from(a,b=>b.toString(16).padStart(2,'0')).join('');try{localStorage.setItem('tjkt-dev',d)}catch(e){}}
  return d}
const dbRemote=()=>!!(DBC.url&&DBC.key);
const gk=()=>dbRemote()?DBC.gkey:'lokal';
function loadDBC(){
  DBC.url=DB_DEFAULT.url;DBC.key=DB_DEFAULT.key;
  try{const o=JSON.parse(localStorage.getItem(DBK)||'null');if(o&&typeof o.url==='string'&&typeof o.key==='string'){DBC.url=o.url;DBC.key=o.key}}catch(e){}
  try{
    const m=/[#&]cfg=([^&]+)/.exec(location.hash||'');
    if(m){const o=JSON.parse(decodeURIComponent(escape(atob(decodeURIComponent(m[1])))));
      if(o&&URLOK(o.u||'')&&o.k){DBC.url=o.u;DBC.key=o.k;try{localStorage.setItem(DBK,JSON.stringify({url:o.u,key:o.k}))}catch(e){};history.replaceState(null,'',location.pathname+location.search)}}
  }catch(e){}
}
function saveDBC(){try{localStorage.setItem(DBK,JSON.stringify({url:DBC.url,key:DBC.key}))}catch(e){}}
let CFGP=Promise.resolve();
/* config.json di folder yang sama dengan index.html: cara termudah menghubungkan semua perangkat tanpa mengubah index.html */
async function loadCfgFile(){
  if(DBC.url||!/^https?:$/.test(location.protocol))return;
  try{
    const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),4000);
    const r=await fetch('config.json?t='+Date.now(),{cache:'no-store',signal:ctl.signal});clearTimeout(to);
    if(!r.ok)return;
    const o=await r.json();
    if(o&&typeof o.url==='string'&&typeof o.key==='string'&&URLOK(o.url)&&o.key&&!DBC.url){DBC.url=o.url.replace(/\/+$/,'');DBC.key=o.key}
  }catch(e){}
}
const HINT_DB=' Jika token/PIN sudah benar, perangkat ini belum terhubung ke basis data sekolah. Minta guru membagikan tautan perangkat.';
async function rpc(fn,args){
  await CFGP;
  if(!dbRemote())return localRpc(fn,args);
  const ctl=new AbortController(),to=setTimeout(()=>ctl.abort(),10000);
  let r,txt;
  try{
    r=await fetch(DBC.url.replace(/\/+$/,'')+'/rest/v1/rpc/'+fn,{method:'POST',headers:Object.assign({'Content-Type':'application/json',apikey:DBC.key},/^eyJ/.test(DBC.key)?{Authorization:'Bearer '+DBC.key}:{}),body:JSON.stringify(args||{}),signal:ctl.signal});
    txt=await r.text();
  }catch(e){throw new Error('jaringan')}finally{clearTimeout(to)}
  let j;try{j=JSON.parse(txt)}catch(e){j=undefined}
  if(!r.ok){if(r.status===404||(j&&/^PGRST20/.test(String(j.code||''))))throw new Error('skema_belum_ada');const m=j&&j.message?String(j.message):'';throw new Error(/^[a-z_]{3,30}$/.test(m)?m:'server_'+r.status)}
  if(j===undefined)throw new Error('respons_tidak_valid');
  return j;
}
function localRpc(fn,args){
  return new Promise((res,rej)=>{
    try{
      let S=null;try{S=JSON.parse(localStorage.getItem(LDB)||'null')}catch(e){}
      if(!S)S=cbtNewStore();
      const rid=()=>{const a=new Uint8Array(16);(window.crypto||{getRandomValues:x=>x.forEach((_,i)=>x[i]=Math.random()*256)}).getRandomValues(a);return Array.from(a,b=>b.toString(16).padStart(2,'0')).join('')};
      const v=cbtEngine(S,fn,args||{},Date.now(),rid);
      try{localStorage.setItem(LDB,JSON.stringify(S))}catch(e){throw new Error('penyimpanan')}
      res(JSON.parse(JSON.stringify(v===undefined?null:v)));
    }catch(e){rej(e)}
  });
}
