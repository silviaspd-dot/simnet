'use strict';
/* ================= ASESMEN PRAKTIK PjBL ================= */
const AS_KEY='tjkt-asesmen-v1',AS_SALT='tjkt-asesmen-2026';
const AS={phase:'idle',id:{sekolah:'SMKN 1 Cikarang Utara',mapel:'Dasar-dasar TJKT',nama:'',kelas:'',absen:'',nis:'',paket:'auto',durasi:90,tanggal:'',aturanAt:0},
  start:0,end:0,notes:{tujuan:'',kebutuhan:'',topologi:'',ip:'',kendala:'',kesimpulan:''},checks:0,lastCheck:null,tests:[],webBy:[],agree:false,result:null,err:'',saved:{pdf:false,json:false},over:false,rules:false};
let ROLE='tamu';
const NAMEPFX={pc:'PC',laptop:'LPT',server:'SRV',printer:'PRN',switch:'SW',router:'RTR',ap:'AP'};
const NOTE_FIELDS=[
  ['tujuan','Rancang: tujuan jaringan','Untuk apa jaringan ini dibangun dan siapa penggunanya?'],
  ['kebutuhan','Rancang: kebutuhan perangkat','Perangkat apa saja yang dibutuhkan dan berapa jumlahnya?'],
  ['topologi','Rancang: topologi dan jenis kabel','Mengapa memilih topologi ini dan kabel apa untuk tiap sambungan?'],
  ['ip','Rancang: rencana pengalamatan IP','Tuliskan alamat jaringan, mask, gateway, dan pembagian IP tiap perangkat.'],
  ['kendala','Uji: kendala dan solusi','Kendala apa yang muncul saat pengujian dan bagaimana Anda memperbaikinya?'],
  ['kesimpulan','Dokumentasi: kesimpulan dan refleksi','Apa hasil akhirnya dan apa yang Anda pelajari?']
];
function saveAses(){try{localStorage.setItem(AS_KEY,JSON.stringify({phase:AS.phase,id:AS.id,start:AS.start,end:AS.end,notes:AS.notes,checks:AS.checks,tests:AS.tests,webBy:AS.webBy,agree:AS.agree,result:AS.result,over:AS.over}))}catch(e){}}
function loadAses(){
  try{
    const o=JSON.parse(localStorage.getItem(AS_KEY)||'null');if(!o)return;
    AS.phase=['idle','run','done'].includes(o.phase)?o.phase:'idle';
    if(o.id)for(const k of Object.keys(AS.id))if(o.id[k]!=null)AS.id[k]=o.id[k];
    AS.start=+o.start||0;AS.end=+o.end||0;AS.checks=clamp(+o.checks||0,0,GP.maxCek);
    if(o.notes)for(const k of Object.keys(AS.notes))AS.notes[k]=str(o.notes[k],2000);
    AS.tests=Array.isArray(o.tests)?o.tests.slice(0,60):[];AS.webBy=Array.isArray(o.webBy)?o.webBy.slice(0,10):[];
    AS.agree=!!o.agree;AS.result=o.result&&typeof o.result==='object'?o.result:null;AS.over=!!o.over;
    if(AS.phase==='done'&&!AS.result)AS.phase='idle';
  }catch(e){}
}
const asesActive=()=>AS.phase==='run'&&ROLE!=='guru';
function asesX(){return parseInt(AS.id.absen)||0}
function asesPaket(){
  const p=AS.id.paket;if(['A','B','C','D','E','F'].includes(p))return p;
  return asesX()%2===1?'A':'B';
}
function fmt1(n){return(Math.round(n*10)/10).toFixed(1).replace('.',',')}
/* ---------- deskripsi paket ---------- */
function paketInfo(p,x){
  const nA='192.168.'+x+'.0/24',nB='192.168.'+(x+100)+'.0/24';
  const web='Halaman web server memuat nama Anda.';
  const I={
   A:{title:'Jaringan Lab Komputer',tingkat:'Dasar',
     skenario:'Sekolah membangun lab komputer kecil. Empat PC, satu server web, dan satu printer berbagi satu switch. Dua PC tambahan dihubungkan langsung berpasangan untuk keperluan uji.',
     ketentuan:['Jaringan lab: '+nA+', mask 255.255.255.0 (tanpa gateway).','Sambungan langsung PC-05 dan PC-06: '+nB+'.','Tata nama: PC-01 sampai PC-06, SRV-01, PRN-01, SW-01.',web],
     tugas:[['Pasang perangkat','1 switch, 6 PC, 1 server, 1 printer.'],['Pasang kabel','Straight dari PC-01 sampai PC-04, server, dan printer ke switch. Crossover antara PC-05 dan PC-06.'],['Konfigurasi','IP unik untuk semua perangkat. Ubah isi halaman web server.'],['Uji','Semua PC ping server, PC ping printer, PC ke PC lewat switch, PC-05 ping PC-06, buka halaman web dari PC.']]},
   B:{title:'Jaringan Kantor Kabel dan Nirkabel',tingkat:'Dasar',
     skenario:'Kantor kecil memakai PC berkabel dan laptop Wi-Fi yang berbagi satu switch dan satu access point, dengan satu server web.',
     ketentuan:['Semua perangkat memakai '+nA+', mask 255.255.255.0.','SSID access point: LAB-'+x+'.','Tata nama: PC-01 sampai PC-03, LPT-01 dan LPT-02, SRV-01, SW-01, AP-01.',web],
     tugas:[['Pasang perangkat','1 switch, 1 access point, 3 PC, 2 laptop, 1 server.'],['Pasang kabel','Straight dari PC, server, dan access point ke switch. Nirkabel dari laptop ke access point.'],['Konfigurasi','IP unik untuk semua perangkat, SSID, dan halaman web server.'],['Uji','Laptop ping server, laptop ping PC, PC ping server, buka halaman web dari laptop.']]},
   C:{title:'Dua Gedung dengan Router',tingkat:'Pengayaan',
     skenario:'Sekolah punya gedung A dan gedung B. Tiap gedung punya satu switch dan dua PC, dihubungkan satu router. Tidak perlu routing dinamis atau rute statis karena router terhubung langsung ke kedua jaringan.',
     ketentuan:['Gedung A: '+nA+', gateway 192.168.'+x+'.1 (Gi0/0).','Gedung B: '+nB+', gateway 192.168.'+(x+100)+'.1 (Gi0/1).','Tata nama: RTR-01, SW-01, SW-02, PC-01 sampai PC-04.'],
     tugas:[['Pasang perangkat','1 router, 2 switch, 4 PC.'],['Pasang kabel','Straight untuk semua sambungan. Gi0/0 ke switch gedung A, Gi0/1 ke switch gedung B.'],['Konfigurasi','Nyalakan Gi0/0 dan Gi0/1, beri IP router, lalu IP dan gateway tiap PC.'],['Uji','Semua pasangan PC saling ping, termasuk lintas gedung.']]},
   D:{title:'Pemisahan Ruang Admin dan Tamu (VLAN)',tingkat:'Pengayaan',
     skenario:'Satu switch dipakai dua ruangan, admin dan tamu. Lalu lintas kedua ruangan harus terpisah.',
     ketentuan:['Semua PC memakai '+nA+', mask 255.255.255.0.','VLAN 10 bernama ADMIN untuk dua PC, VLAN 20 bernama TAMU untuk dua PC lainnya.','Tata nama: PC-01 sampai PC-04, SW-01.'],
     tugas:[['Pasang perangkat','1 switch dan 4 PC.'],['Pasang kabel','Straight dari tiap PC ke switch.'],['Konfigurasi','IP unik, buat VLAN 10 dan 20, pasang dua port ke tiap VLAN.'],['Uji','PC satu VLAN saling ping berhasil. PC beda VLAN tidak bisa ping dan Anda membuktikannya.']]},
   E:{title:'VLAN Antar-Switch, Trunk, dan Router-on-a-Stick',tingkat:'Tantangan',
     skenario:'Dua lantai gedung memakai VLAN yang sama: ADMIN dan TAMU. Switch lantai satu dan dua dihubungkan trunk, dan satu router menghubungkan kedua VLAN lewat satu kabel (router-on-a-stick).',
     ketentuan:['VLAN 10 ADMIN: '+nA+'/24, gateway 192.168.'+x+'.1.','VLAN 20 TAMU: '+nB+'/24, gateway 192.168.'+(x+100)+'.1.','Trunk antar-switch memakai native VLAN 99 dan mengizinkan VLAN 10, 20, dan 99. Switch ke router juga trunk.','Router memakai subinterface dengan encapsulation dot1q 10 dan 20.','Tata nama: RTR-01, SW-01, SW-02, PC-01 sampai PC-04.'],
     tugas:[['Pasang perangkat','1 router, 2 switch, 4 PC.'],['Pasang kabel','Straight dari PC ke switch dan dari switch ke router. Crossover antara SW-01 dan SW-02.'],['Konfigurasi switch','Buat VLAN 10 ADMIN dan 20 TAMU di kedua switch. Satu PC VLAN 10 dan satu PC VLAN 20 di tiap switch. Atur port trunk, native VLAN, dan allowed VLAN.'],['Konfigurasi router','Nyalakan interface induk tanpa IP, buat subinterface dot1q 10 dan 20 dengan IP gateway. Lalu IP dan gateway tiap PC.'],['Uji','PC satu VLAN beda switch saling ping (bukti trunk). PC beda VLAN saling ping (bukti router-on-a-stick).']]},
   F:{title:'Routing Dinamis RIP Tiga Router',tingkat:'Tantangan',
     skenario:'Dua kantor cabang dihubungkan lewat router pusat. Rute antar-kantor tidak boleh ditulis manual. Semua router harus belajar rute dengan RIP.',
     ketentuan:['LAN kantor A: 10.'+x+'.10.0/24, gateway 10.'+x+'.10.1 di RTR-01.','LAN kantor B: 10.'+x+'.20.0/24, gateway 10.'+x+'.20.1 di RTR-03.','Link RTR-01 ke RTR-02: 192.168.'+x+'.0/30. Link RTR-02 ke RTR-03: 192.168.'+x+'.4/30.','RIP versi 2 dan no auto-summary. Kedua LAN sama-sama berawalan 10.x dan dipisahkan jaringan 192.168, sehingga auto-summary membuat rute bentrok.','Tanpa rute statis. LAN dibuat passive-interface. Tata nama: RTR-01 sampai RTR-03, SW-01, SW-02, PC-01, PC-02.'],
     tugas:[['Pasang perangkat','3 router, 2 switch, 2 PC.'],['Pasang kabel','Straight untuk PC ke switch dan switch ke router. Crossover untuk router ke router.'],['Konfigurasi interface','Nyalakan semua interface router dan beri IP sesuai tabel (mask /24 untuk LAN, /30 untuk link). IP dan gateway PC.'],['Konfigurasi RIP','router rip, version 2, network (jaringan yang terhubung), no auto-summary, passive-interface pada LAN.'],['Uji','show ip route memuat entri R. PC-01 dan PC-02 saling ping.']]}
  };
  return I[p];
}
/* ---------- penilaian otomatis ---------- */
const AS_GROUPS=[['dev','Perangkat',8],['cab','Kabel',14],['ip','IP dan konfigurasi',20],['uji','Pengujian',20],['nama','Tata nama',4],['bukti','Bukti uji',4]];
function nameOK(d){const m=new RegExp('^'+NAMEPFX[d.type]+'-\\d{2}$','i');return m.test(d.name)}
function dupIpFree(){
  const seen={};let n=0;
  const note=ip=>{if(ip2n(ip)!==null){seen[ip]=(seen[ip]||0)+1;n++}};
  for(const d of S.devices){
    if(isHost(d.type))note(d.host.ip);
    else if(d.type==='router'){for(const p of d.ports){const f=d.ifaces[p.n];if(f)note(f.ip)}for(const k of Object.keys(d.subs||{}))note(d.subs[k].ip)}
    else if(d.type==='switch')note(d.svi.ip);
  }
  return n>=2&&Object.keys(seen).every(k=>seen[k]===1);
}
const stripName=s=>String(s||'').toLowerCase();
function nameInPage(ctx,d){
  if(!d||!d.http||!d.http.on)return false;
  const page=stripName(d.http.page),toks=stripName(ctx.nama).split(/\s+/).filter(t=>t.length>=3);
  return toks.length>0&&toks.some(t=>page.includes(t));
}
function netIn(h,net){return ipOK(h)&&h.host.mask==='255.255.255.0'&&sameNet(h.host.ip,net,'255.255.255.0')}
function linkedTo(d,t){return S.links.some(l=>{if(!linkUp(l)||l.cable==='console')return false;const o=l.a.dev===d.id?dev(l.b.dev):(l.b.dev===d.id?dev(l.a.dev):null);return !!o&&o.type===t})}
function upLinks(t1,t2,cable){return S.links.filter(l=>{if(l.cable!==cable||!linkUp(l))return false;const a=dev(l.a.dev),b=dev(l.b.dev);return(a.type===t1&&b.type===t2)||(a.type===t2&&b.type===t1)}).length}
function upLinksAny(types,t2,cable){let n=0;for(const t of types)n+=upLinks(t,t2,cable);return n}
const clip=v=>clamp(v,0,1);
function vlanMap(){
  const g={};
  for(const sw of byT('switch'))for(const p of sw.ports){
    const f=sw.ifaces[p.n];if(!f||f.mode!=='access'||f.vlan===1)continue;
    for(const l of linksAt(sw.id,p.n)){const o=dev(otherEnd(l,sw.id,p.n).dev);if(o&&o.type==='pc'&&linkUp(l))(g[f.vlan]=g[f.vlan]||[]).push(o)}
  }
  return g;
}

function swOf(h){for(const l of S.links){if(!linkUp(l))continue;const o=l.a.dev===h.id?dev(l.b.dev):(l.b.dev===h.id?dev(l.a.dev):null);if(o&&o.type==='switch')return o}return null}
function swLinks(){return S.links.filter(l=>{if(!linkUp(l))return false;const a=dev(l.a.dev),b=dev(l.b.dev);return a.type==='switch'&&b.type==='switch'})}
function trunkOK(l,pred){const fa=dev(l.a.dev).ifaces[l.a.port],fb=dev(l.b.dev).ifaces[l.b.port];return !!fa&&!!fb&&fa.mode==='trunk'&&fb.mode==='trunk'&&pred(fa,fb)}
function swRtLinks(){return S.links.filter(l=>{if(!linkUp(l))return false;const a=dev(l.a.dev),b=dev(l.b.dev);return(a.type==='switch'&&b.type==='router')||(a.type==='router'&&b.type==='switch')})}
function subHas(r,v,net){return Object.values(r.subs||{}).some(s=>s.vlan===v&&!s.shut&&ip2n(s.ip)!==null&&s.mask==='255.255.255.0'&&sameNet(s.ip,net,'255.255.255.0')&&s.ip===net.replace(/\.0$/,'.1'))}
function ripHas(r,net){return ripRoutesFor(r).some(q=>sameNet(q.net,net,'255.255.255.0')&&q.mask==='255.255.255.0')}
function pairFrac(list,pairs){if(!pairs.length)return 0;return pairs.filter(p=>canPing(p[0].id,p[1].id)).length/pairs.length}
function asesItems(p,ctx){
  const x=ctx.x,nA='192.168.'+x+'.0',nB='192.168.'+(x+100)+'.0';
  const pcs=byT('pc'),sw=byT('switch'),srv=byT('server')[0],prn=byT('printer')[0],lap=byT('laptop'),rt=byT('router'),ap=byT('ap')[0];
  const T={dev:[],cab:[],ip:[],uji:[],nama:[]};
  const add=(g,t,w,f)=>T[g].push({t,w,f});
  const pcSw=pcs.filter(d=>linkedTo(d,'switch'));
  if(p==='A'){
    const direct=pcs.filter(d=>!linkedTo(d,'switch')&&S.links.some(l=>l.cable==='cross'&&linkUp(l)&&(l.a.dev===d.id||l.b.dev===d.id)));
    add('dev','1 switch',1,()=>sw.length>=1);add('dev','6 PC',2,()=>clip(pcs.length/6));add('dev','1 server',1,()=>byT('server').length>=1);add('dev','1 printer',1,()=>byT('printer').length>=1);
    add('cab','PC, server, dan printer ke switch dengan straight, link hijau',3,()=>clip((upLinks('pc','switch','straight')+upLinks('server','switch','straight')+upLinks('printer','switch','straight'))/6));
    add('cab','Sambungan langsung dua PC memakai crossover',3,()=>upLinks('pc','pc','cross')>=1);
    add('cab','Tidak ada kabel yang link-nya mati',2,()=>S.links.length>0?S.links.filter(l=>l.cable==='console'||linkUp(l)).length/S.links.length:0);
    const lanHosts=S.devices.filter(d=>isHost(d.type)&&linkedTo(d,'switch'));
    add('ip','Host LAN berada di '+nA+'/24 dengan mask 255.255.255.0',5,()=>clip(lanHosts.filter(d=>netIn(d,nA)).length/6));
    add('ip','PC sambungan langsung berada di '+nB+'/24',4,()=>{const L=pcs.filter(d=>!linkedTo(d,'switch'));return clip(L.filter(d=>netIn(d,nB)).length/2)});
    add('ip','Tidak ada IP ganda',3,()=>dupIpFree());
    add('ip','Web server aktif dan halaman memuat nama siswa',4,()=>nameInPage(ctx,srv));
    add('uji','Setiap PC LAN dapat ping server',6,()=>srv?clip(pcSw.filter(d=>canPing(d.id,srv.id)).length/4):0);
    add('uji','PC dapat ping printer',4,()=>prn?clip(pcSw.filter(d=>canPing(d.id,prn.id)).length/4):0);
    add('uji','PC dapat ping PC lain lewat switch',3,()=>{const pr=[];for(let i=1;i<pcSw.length&&pr.length<3;i++)pr.push([pcSw[0],pcSw[i]]);return clip(pairFrac(pcSw,pr)*pr.length/3)});
    add('uji','Dua PC sambungan langsung saling ping',3,()=>{const L=pcs.filter(d=>!linkedTo(d,'switch'));return L.length>=2&&canPing(L[0].id,L[1].id)&&canPing(L[1].id,L[0].id)});
    add('uji','Halaman web berhasil dibuka dari PC',4,()=>ctx.webBy.includes('pc'));
  }else if(p==='B'){
    const hs=S.devices.filter(d=>isHost(d.type));
    add('dev','1 switch',1,()=>sw.length>=1);add('dev','1 access point',1,()=>!!ap);add('dev','3 PC',2,()=>clip(pcs.length/3));add('dev','2 laptop',2,()=>clip(lap.length/2));add('dev','1 server',1,()=>!!srv);
    add('cab','PC dan server ke switch dengan straight, link hijau',4,()=>clip((upLinks('pc','switch','straight')+upLinks('server','switch','straight'))/4));
    add('cab','Access point ke switch dengan straight',3,()=>upLinks('ap','switch','straight')>=1);
    add('cab','Dua laptop terhubung nirkabel ke access point',4,()=>clip(upLinks('laptop','ap','wifi')/2));
    add('ip','Semua host berada di '+nA+'/24 dengan mask 255.255.255.0',8,()=>clip(hs.filter(d=>netIn(d,nA)).length/6));
    add('ip','SSID access point LAB-'+x,3,()=>!!ap&&String(ap.ssid).toLowerCase()==='lab-'+x);
    add('ip','Tidak ada IP ganda',3,()=>dupIpFree());
    add('ip','Web server aktif dan halaman memuat nama siswa',4,()=>nameInPage(ctx,srv));
    add('uji','Laptop dapat ping server',5,()=>srv?clip(lap.filter(d=>canPing(d.id,srv.id)).length/2):0);
    add('uji','Laptop dapat ping PC',4,()=>pcs.length?clip(lap.filter(d=>canPing(d.id,pcs[0].id)).length/2):0);
    add('uji','PC dapat ping server',5,()=>srv?clip(pcs.filter(d=>canPing(d.id,srv.id)).length/3):0);
    add('uji','Halaman web berhasil dibuka dari laptop',4,()=>ctx.webBy.includes('laptop'));
  }else if(p==='C'){
    const r=rt[0];
    add('dev','1 router',2,()=>rt.length>=1);add('dev','2 switch',3,()=>clip(sw.length/2));add('dev','4 PC',3,()=>clip(pcs.length/4));
    add('cab','PC ke switch dengan straight, link hijau',4,()=>clip(upLinks('pc','switch','straight')/4));
    add('cab','Switch ke router dengan straight, link hijau',4,()=>clip(upLinks('switch','router','straight')/2));
    add('ip','Router: dua interface aktif, IP .1 pada '+nA+'/24 dan '+nB+'/24',6,()=>{if(!r)return 0;const up=ifUpWithIp(r).map(q=>r.ifaces[q.n]);return clip(((up.some(f=>f.ip==='192.168.'+x+'.1'&&f.mask==='255.255.255.0')?1:0)+(up.some(f=>f.ip==='192.168.'+(x+100)+'.1'&&f.mask==='255.255.255.0')?1:0))/2)});
    add('ip','PC memakai gateway yang benar',6,()=>clip(pcs.filter(gwMatches).length/4));
    add('ip','Dua PC pada tiap jaringan',5,()=>clip((Math.min(2,pcs.filter(d=>netIn(d,nA)).length)+Math.min(2,pcs.filter(d=>netIn(d,nB)).length))/4));
    add('ip','Tidak ada IP ganda',3,()=>dupIpFree());
    add('uji','PC satu gedung saling ping',5,()=>{const a=pcs.filter(d=>netIn(d,nA)),b=pcs.filter(d=>netIn(d,nB));const pr=[];if(a.length>=2)pr.push([a[0],a[1]]);if(b.length>=2)pr.push([b[0],b[1]]);return pr.length?clip(pairFrac(pcs,pr)*pr.length/2):0});
    add('uji','PC lintas gedung saling ping',10,()=>{const a=pcs.filter(d=>netIn(d,nA)),b=pcs.filter(d=>netIn(d,nB));let ok=0;for(const i of a)for(const j of b)if(canPing(i.id,j.id))ok++;return clip(ok/4)});
  }else if(p==='E'){
    const r=rt[0],vm=vlanMap(),v10=vm[10]||[],v20=vm[20]||[],nA2='192.168.'+x+'.0',nB2='192.168.'+(x+100)+'.0';
    add('dev','1 router',2,()=>rt.length>=1);add('dev','2 switch',3,()=>clip(sw.length/2));add('dev','4 PC',3,()=>clip(pcs.length/4));
    add('cab','PC ke switch dengan straight, link hijau',4,()=>clip(upLinks('pc','switch','straight')/4));
    add('cab','SW-01 ke SW-02 dengan crossover',3,()=>upLinks('switch','switch','cross')>=1);
    add('cab','Switch ke router dengan straight',3,()=>upLinks('switch','router','straight')>=1);
    add('ip','VLAN 10 ADMIN dan VLAN 20 TAMU ada di kedua switch',4,()=>sw.length?clip(sw.slice(0,2).reduce((a,s)=>a+((s.vlans[10]&&String(s.vlans[10]).toUpperCase()==='ADMIN'?1:0)+(s.vlans[20]&&String(s.vlans[20]).toUpperCase()==='TAMU'?1:0))/2,0)/2):0);
    add('ip','Dua PC pada VLAN 10 dan dua PC pada VLAN 20',3,()=>clip((Math.min(2,v10.length)+Math.min(2,v20.length))/4));
    add('ip','Port antar-switch dan port ke router berstatus trunk',4,()=>{const a=swLinks().some(l=>trunkOK(l,()=>true));const b=swRtLinks().some(l=>{const s=dev(l.a.dev).type==='switch'?l.a:l.b;return dev(s.dev).ifaces[s.port].mode==='trunk'});return((a?1:0)+(b?1:0))/2});
    add('ip','Trunk antar-switch: native VLAN 99, VLAN 10, 20, 99 diizinkan',5,()=>swLinks().some(l=>trunkOK(l,(fa,fb)=>fa.native===99&&fb.native===99&&[10,20,99].every(v=>vlanOK(fa,v)&&vlanOK(fb,v)))));
    add('ip','Router: subinterface dot1q 10 dan 20 dengan IP gateway',6,()=>!r?0:((subHas(r,10,nA2)?1:0)+(subHas(r,20,nB2)?1:0))/2);
    add('ip','PC memakai IP satu jaringan VLAN dan gateway yang benar',5,()=>clip((v10.filter(h=>netIn(h,nA2)&&gwMatches(h)).length+v20.filter(h=>netIn(h,nB2)&&gwMatches(h)).length)/4));
    add('ip','Tidak ada IP ganda',2,()=>dupIpFree());
    add('uji','PC satu VLAN beda switch saling ping (bukti trunk)',8,()=>{const pr=[];for(const L of[v10,v20])for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++)if(swOf(L[i])&&swOf(L[j])&&swOf(L[i]).id!==swOf(L[j]).id)pr.push([L[i],L[j]]);return pr.length?clip(pairFrac(pcs,pr.slice(0,2))):0});
    add('uji','PC beda VLAN saling ping lewat router (bukti router-on-a-stick)',10,()=>{let ok=0,n=0;for(const i of v10.slice(0,2))for(const j of v20.slice(0,2)){n++;if(canPing(i.id,j.id))ok++}return n?ok/n:0});
    add('uji','PC dapat ping gateway subinterface',2,()=>{let ok=0,n=0;for(const h of[...v10.slice(0,1),...v20.slice(0,1)]){n++;if(r&&h.host.gw&&pingOnce(h.id,h.host.gw,true).ok)ok++}return n?ok/n:0});
  }else if(p==='F'){
    const R3=rt.slice(0,3),sp=byT('router').every(d=>!d.routes.length);
    const lA='10.'+x+'.10.0',lB='10.'+x+'.20.0',pa=pcs.filter(h=>netIn(h,lA)),pb=pcs.filter(h=>netIn(h,lB)),isLan=d=>ifNames(d).some(n=>{const f=ifObj(d,n);return f&&f.ip.indexOf('10.')===0});
    add('dev','3 router',3,()=>clip(rt.length/3));add('dev','2 switch',2,()=>clip(sw.length/2));add('dev','2 PC',3,()=>clip(pcs.length/2));
    add('cab','PC ke switch dan switch ke router dengan straight',5,()=>clip((upLinks('pc','switch','straight')+upLinks('switch','router','straight'))/4));
    add('cab','Router ke router dengan crossover (2 link)',5,()=>clip(upLinks('router','router','cross')/2));
    add('cab','Tidak ada kabel yang link-nya mati',2,()=>S.links.length>0?S.links.filter(l=>l.cable==='console'||linkUp(l)).length/S.links.length:0);
    add('ip','Semua interface router yang dipakai aktif dan ber-IP',5,()=>R3.length?clip(R3.reduce((a,d)=>a+ifUpWithIp(d).length,0)/6):0);
    add('ip','LAN A dan LAN B memakai gateway router yang benar',4,()=>clip((pa.filter(gwMatches).length>0?1:0)/2+(pb.filter(gwMatches).length>0?1:0)/2));
    add('ip','RIP aktif di ketiga router',4,()=>R3.length?clip(R3.filter(d=>d.rip&&d.rip.on&&d.rip.networks.length).length/3):0);
    add('ip','RIP versi 2 dan no auto-summary di semua router',5,()=>R3.length?clip(R3.filter(d=>d.rip&&d.rip.on&&d.rip.version===2&&d.rip.autoSum===false).length/3):0);
    add('ip','LAN dibuat passive-interface di RTR-01 dan RTR-03',2,()=>{const E=R3.filter(isLan);return E.length?clip(E.filter(d=>d.rip&&(d.rip.passive||[]).length>0).length/2):0});
    add('ip','Tidak memakai rute statis dan tidak ada IP ganda',3,()=>sp&&dupIpFree());
    add('uji','Tabel rute ujung memuat entri R ke LAN seberang',6,()=>{let ok=0;for(const d of R3.filter(isLan)){if(ripRoutesFor(d).some(q=>q.net.indexOf('10.')===0))ok++}return clip(ok/2)});
    add('uji','PC kantor A ping PC kantor B',8,()=>pa.length&&pb.length?canPing(pa[0].id,pb[0].id):0);
    add('uji','PC kantor B ping PC kantor A',6,()=>pa.length&&pb.length?canPing(pb[0].id,pa[0].id):0);
  }else{
    const vm=vlanMap(),v10=vm[10]||[],v20=vm[20]||[];
    add('dev','1 switch',2,()=>sw.length>=1);add('dev','4 PC',4,()=>clip(pcs.length/4));
    add('cab','PC ke switch dengan straight, link hijau',6,()=>clip(upLinks('pc','switch','straight')/4));
    add('cab','Tidak ada kabel yang link-nya mati',2,()=>S.links.length>0?S.links.filter(l=>l.cable==='console'||linkUp(l)).length/S.links.length:0);
    add('ip','VLAN 10 bernama ADMIN dan VLAN 20 bernama TAMU',5,()=>{const s=sw[0];if(!s)return 0;return((s.vlans[10]&&String(s.vlans[10]).toUpperCase()==='ADMIN'?1:0)+(s.vlans[20]&&String(s.vlans[20]).toUpperCase()==='TAMU'?1:0))/2});
    add('ip','Dua PC pada VLAN 10 dan dua PC pada VLAN 20',6,()=>clip((Math.min(2,v10.length)+Math.min(2,v20.length))/4));
    add('ip','Semua PC berada di '+nA+'/24, mask benar, IP unik',5,()=>dupIpFree()?clip(pcs.filter(d=>netIn(d,nA)).length/4):0);
    add('uji','Dua PC dalam VLAN 10 saling ping',6,()=>v10.length>=2&&canPing(v10[0].id,v10[1].id));
    add('uji','Dua PC dalam VLAN 20 saling ping',6,()=>v20.length>=2&&canPing(v20[0].id,v20[1].id));
    add('uji','PC beda VLAN tidak saling ping',8,()=>{if(!v10.length||!v20.length)return 0;let bad=0,n=0;for(const i of v10.slice(0,2))for(const j of v20.slice(0,2)){n++;if(!canPing(i.id,j.id))bad++}return n?bad/n:0});
  }
  add('nama','Nama perangkat sesuai konvensi dan unik',1,()=>{if(!S.devices.length)return 0;const seen={};let ok=0;for(const d of S.devices){if(nameOK(d)&&!seen[d.name.toLowerCase()])ok++;seen[d.name.toLowerCase()]=1}return ok/S.devices.length});
  T.nama=T.nama||[];
  return T;
}
function evalAses(ctx){
  const T=asesItems(ctx.paket,ctx),groups=[];let total=0;
  T.nama=T.nama||[];
  for(const[key,label,max]of AS_GROUPS){
    let items;
    if(key==='bukti'){
      const n=ctx.tests.length,s=ctx.tests.filter(t=>t.ok).length;
      items=[{t:'Minimal tiga pengujian tercatat, dua berhasil',w:1,f:0.5*clip(n/3)+0.5*clip(s/2)}];
    }else items=(T[key]||[]).map(i=>({t:i.t,w:i.w,f:(()=>{try{const v=i.f();return typeof v==='number'?clip(v):(v?1:0)}catch(e){return 0}})()}));
    const sw=items.reduce((a,b)=>a+b.w,0)||1;
    const earned=items.reduce((a,b)=>a+max*(b.w/sw)*b.f,0);
    groups.push({key,label,max,earned,items});total+=earned;
  }
  return{groups,total,max:70};
}
function asesCtx(){return{x:asesX(),paket:asesPaket(),nama:AS.id.nama,tests:AS.tests,webBy:AS.webBy}}
/* ---------- kaitan dengan simulator ---------- */
function asesLog(from,to,ok){
  if(!asesActive())return;
  AS.tests.unshift({t:new Date().toLocaleTimeString('id-ID',{hour:'2-digit',minute:'2-digit',second:'2-digit'}),dari:from,ke:to,ok:!!ok});
  if(AS.tests.length>40)AS.tests.pop();saveAses();
}
function asesWeb(d){if(!asesActive()||!d)return;if(!AS.webBy.includes(d.type))AS.webBy.push(d.type);saveAses()}
function asesLeft(){return AS.id.durasi*60000-(Date.now()-AS.start)}
function fmtT(ms){const s=Math.max(0,Math.floor(ms/1000));return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')}
function asesTick(){
  const b=$('#as-badge');
  if(AS.phase==='run'){
    const left=asesLeft();
    if(b){b.hidden=false;b.textContent='Asesmen '+(left>=0?fmtT(left):'lewat '+fmtT(-left))}
    const t=$('#as-timer');if(t){t.textContent=left>=0?fmtT(left):'Waktu habis, lewat '+fmtT(-left);t.style.color=left<0?'var(--bad)':(left<600000?'var(--warn)':'')}
    const bar=$('#as-bar');if(bar)bar.style.width=clamp(100-left/(AS.id.durasi*600),0,100)+'%';
    if(left<0&&!AS.over){AS.over=true;saveAses();toast('Waktu pengerjaan habis. Segera tekan Selesai dan simpan.','warn')}
  }else if(b)b.hidden=true;
}
/* ---------- panel ---------- */
const ASF=(k,label,type,extra)=>'<div class="fld"><label for="asf-'+k+'">'+label+'</label><input id="asf-'+k+'" type="'+(type||'text')+'" data-in="asf" data-ch="asf" data-k="'+k+'" value="'+esc(AS.id[k])+'" autocomplete="off" '+(ROLE==='siswa'?'readonly ':'')+(extra||'')+'></div>';
function panelAses(){
  const id=(typeof cbIdCard==='function')?cbIdCard():'';
  if(AS.phase==='run')return id+asRun();
  if(AS.phase==='done')return id+asDone();
  return asIdle();
}

function asesAturan(){
  const L=[];
  L.push('Kerjakan sendiri. Bekerja sama, menyontek, atau meminta bantuan orang lain selama asesmen berlangsung adalah pelanggaran.');
  L.push('Waktu pengerjaan <b><span id="as-dur">'+GP.durasi+'</span> menit</b>, dihitung sejak tombol Mulai asesmen ditekan. Guru dapat mengubah durasi sewaktu-waktu dan perubahannya langsung berlaku di layar Anda.');
  if(GP.alarmMenit>0)L.push('Alarm, getar, dan efek api muncul '+GP.alarmMenit+' menit sebelum waktu habis. Setelah waktu habis segera tekan Selesai dan simpan.');
  if(GP.wajibFS)L.push('Layar penuh wajib. Keluar dari layar penuh, berpindah tab, atau membuka aplikasi lain dicatat sebagai pelanggaran.');
  if(GP.blokirSalin)L.push('Salin, tempel, dan klik kanan diblokir selama asesmen.');
  if(GP.maxViol>0)L.push('Setelah '+GP.maxViol+' pelanggaran layar Anda terkunci otomatis. Hanya guru atau pengawas yang dapat membukanya.');
  if(GP.alarmViol)L.push('Setiap pelanggaran memunculkan alarm dan getaran, dan terlihat oleh guru di Ruang Pantau.');
  L.push('Cek mandiri hanya '+GP.maxCek+' kali dan hanya menunjukkan butir yang sudah sesuai.');
  L.push('Templat, aktivitas latihan, diagnosa otomatis, dan pemuatan proyek dikunci. Tab Materi boleh dibuka.');
  if(!GP.allow3D)L.push('Tampilan 3D tidak diperbolehkan.');
  if(!GP.allowCLI)L.push('CLI router dan switch tidak diperbolehkan.');
  L.push('Pekerjaan tersimpan otomatis. Jangan menutup atau memuat ulang halaman. Bila terputus, masuk lagi dengan token dan identitas yang sama.');
  L.push('Setelah selesai, simpan laporan PDF dan berkas JSON, lalu kumpulkan sesuai arahan guru.');
  for(const x of String(GP.aturan||'').split(/\r?\n/).map(s=>s.trim()).filter(Boolean).slice(0,15))L.push(esc(x));
  return L;
}
function asTodayStr(){return new Date(Date.now()+((typeof CB!=='undefined'&&CB.skew)||0)).toLocaleDateString('sv-SE',{timeZone:'Asia/Jakarta'})}
function asTglFmt(s){const m=/^(\d{4})-(\d{2})-(\d{2})$/.exec(s||'');if(!m)return '';return new Date(Date.UTC(+m[1],+m[2]-1,+m[3],12)).toLocaleDateString('id-ID',{weekday:'long',day:'numeric',month:'long',year:'numeric',timeZone:'UTC'})}
function asIdle(){
  let h='<div class="card"><h3>Asesmen praktik akhir semester</h3><p class="small">Kerjakan satu proyek jaringan dari awal sampai akhir, mengikuti enam tahap alur kerja: rancang, pasang perangkat, pasang kabel, konfigurasi, uji, dokumentasi. Hasilnya disimpan sebagai berkas untuk diunggah ke Google Classroom.</p><ul class="small" style="margin:6px 0 0;padding-left:18px"><li>Kanvas dikosongkan saat asesmen dimulai.</li><li>Templat, aktivitas, dan diagnosa otomatis dikunci selama asesmen.</li><li>Tab Materi tetap boleh dipakai sebagai referensi.</li></ul></div>';
  h+='<div class="card"><h3>Identitas siswa</h3><div class="g2">'+ASF('nama','Nama lengkap','text','maxlength="60"')+ASF('kelas','Kelas','text','maxlength="20" placeholder="X TJKT 1"')+ASF('absen','Nomor absen','number','min="1" max="99"')+ASF('nis','NIS (opsional)','text','maxlength="20"')+'</div>';
  h+='<p class="small muted" style="margin:8px 0 0">Paket: '+(GP.paket==='auto'?'ditentukan dari nomor absen':'Paket '+GP.paket)+' · Cek mandiri '+GP.maxCek+' kali.</p>';
  if(GP.tanggal)h+='<p class="small" style="margin:6px 0 0">Tanggal pelaksanaan: <b>'+esc(asTglFmt(GP.tanggal))+'</b></p>';
  h+='</div><div class="card"><h3>Tata tertib asesmen</h3><p class="small muted" style="margin:0 0 6px">Baca seluruhnya sebelum mulai.</p><ol class="small" style="margin:0;padding-left:20px;display:flex;flex-direction:column;gap:5px">'+asesAturan().map(x=>'<li>'+x+'</li>').join('')+'</ol><label class="row" style="align-items:flex-start;margin-top:10px"><input type="checkbox" id="as-rules" data-ch="asrules" '+(AS.rules?'checked':'')+'> <span class="small">Saya sudah membaca dan menyetujui tata tertib asesmen ini.</span></label>';
  if(AS.err)h+='<p class="small" style="color:var(--bad);margin:8px 0 0" role="alert">'+esc(AS.err)+'</p>';
  h+='<div class="row" style="margin-top:10px"><button class="btn pri" data-act="asstart">Mulai asesmen</button></div></div>';
  return h;
}
function asRun(){
  const x=asesX(),p=asesPaket(),info=paketInfo(p,x);
  let h='<div class="card"><div class="row" style="justify-content:space-between"><b>Sisa waktu</b><span class="pill">Paket '+p+'</span></div><div id="as-timer" style="font:600 26px var(--ff-head)">'+fmtT(asesLeft())+'</div><div class="bar" style="margin:6px 0"><i id="as-bar" style="width:0"></i></div><div class="small muted">'+esc(AS.id.nama)+' · '+esc(AS.id.kelas)+' · absen '+esc(AS.id.absen)+'</div></div>';
  h+='<div class="card"><h3>'+esc(info.title)+' <span class="pill">'+esc(info.tingkat)+'</span></h3><p class="small">'+esc(info.skenario)+'</p><b class="small">Ketentuan</b><ul class="small" style="margin:4px 0 8px;padding-left:18px">'+info.ketentuan.map(k=>'<li>'+esc(k)+'</li>').join('')+'</ul><b class="small">Tugas</b><ol class="flow" style="margin-top:6px">'+info.tugas.map(t=>'<li><b>'+esc(t[0])+'</b><span class="small">'+esc(t[1])+'</span></li>').join('')+'</ol></div>';
  h+='<div class="card"><h3>Cek mandiri</h3><p class="small muted">Menampilkan butir yang sudah sesuai tanpa petunjuk perbaikan. Tersisa '+(GP.maxCek-AS.checks)+' dari '+GP.maxCek+' kali.</p><button class="btn sm" data-act="ascheck" '+(AS.checks>=GP.maxCek?'disabled':'')+'>Cek pekerjaan saya</button>';
  if(AS.lastCheck)h+='<ul class="ck" style="margin-top:8px">'+AS.lastCheck.map(g=>'<li class="'+(g.pass===g.n?'ok':'bad')+'"><span class="m">'+(g.pass===g.n?'✓':'!')+'</span><span style="min-width:0"><b>'+esc(g.label)+'</b><span class="small muted">'+g.pass+' dari '+g.n+' butir sesuai</span></span></li>').join('')+'</ul>';
  h+='</div>';
  h+='<div class="card"><h3>Jawaban tertulis</h3><p class="small muted">Dinilai guru (30 poin). Tersimpan otomatis.</p>'+NOTE_FIELDS.map(f=>'<div class="fld" style="margin-top:8px"><label for="asn-'+f[0]+'">'+esc(f[1])+'</label><textarea id="asn-'+f[0]+'" rows="3" maxlength="1500" data-in="asn" data-k="'+f[0]+'" placeholder="'+esc(f[2])+'">'+esc(AS.notes[f[0]])+'</textarea></div>').join('')+'</div>';
  h+='<div class="card"><h3>Selesai</h3><label class="row" style="align-items:flex-start"><input type="checkbox" data-ch="asagree" '+(AS.agree?'checked':'')+' id="as-agree"> <span class="small">Saya menyatakan pekerjaan ini hasil kerja saya sendiri.</span></label>';
  if(AS.err)h+='<p class="small" style="color:var(--bad);margin:8px 0 0" role="alert">'+esc(AS.err)+'</p>';
  h+='<div class="row" style="margin-top:10px"><button class="btn pri" data-act="asfinish">Selesai dan simpan</button>'+(ROLE==='siswa'?'':'<button class="btn sm bad" data-act="asabort">Batalkan asesmen</button>')+'</div></div>';
  return h;
}
function asDone(){
  const r=AS.result,sv=AS.saved;
  let h=(typeof cbSendCard==='function'?cbSendCard():'')+'<div class="card" style="border-color:var(--good)"><h3>Asesmen selesai</h3><p style="font:600 28px var(--ff-head);margin:2px 0">'+fmt1(r.skor.otomatis)+' <span class="muted" style="font-size:15px">dari 70 (otomatis)</span></p><p class="small muted">Nilai 30 poin sisanya diberikan guru setelah membaca laporan. Kode verifikasi: <span class="mono">'+esc(r.kode)+'</span></p>';
  h+='<div class="row"><button class="btn pri" data-act="assavepdf">'+(sv.pdf?'✓ ':'')+'Simpan laporan PDF</button><button class="btn pri" data-act="assavejson">'+(sv.json?'✓ ':'')+'Simpan berkas proyek (JSON)</button></div>';
  h+='<p class="small" id="as-dlmsg" style="margin:8px 0 0"></p></div>';
  h+='<div class="card"><h3>Mengunggah ke Google Classroom</h3><ol class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px"><li>Simpan kedua berkas dengan tombol di atas.</li><li>Buka tugas asesmen di Google Classroom.</li><li>Pilih Tambahkan atau buat, lalu File, dan pilih kedua berkas.</li><li>Tekan Serahkan.</li></ol></div>';
  h+='<div class="card"><h3>Rincian nilai otomatis</h3><table class="t">'+r.skor.kelompok.map(g=>'<tr><td>'+esc(g.label)+'</td><td style="text-align:right" class="mono">'+fmt1(g.poin)+' / '+g.maks+'</td></tr>').join('')+'</table></div>';
  if(ROLE!=='siswa')h+='<div class="row"><button class="btn sm bad" data-act="asredo">Ulangi asesmen</button></div>';
  return h;
}
/* ---------- aksi ---------- */
function asValidate(){
  AS.id.sekolah=GP.sekolah;AS.id.mapel=GP.mapel;AS.id.paket=GP.paket;AS.id.durasi=GP.durasi;AS.id.tanggal=GP.tanggal||'';
  const i=AS.id,a=parseInt(i.absen),d=parseInt(i.durasi);
  if(String(i.nama).trim().length<3)return 'Isi nama lengkap (minimal 3 huruf).';
  if(!String(i.kelas).trim())return 'Isi kelas, misalnya X TJKT 1.';
  if(GP.reqNIS&&String(i.nis).trim().length<4)return 'Isi NIS.';
  if(!(a>=1&&a<=99))return 'Nomor absen harus antara 1 dan 99.';
  if(!(d>=10&&d<=300))return 'Durasi harus antara 10 dan 300 menit.';
  if(GP.tanggal&&asTodayStr()<GP.tanggal)return 'Asesmen ini dijadwalkan pada '+asTglFmt(GP.tanggal)+'. Belum bisa dimulai.';
  if(!AS.rules)return 'Centang persetujuan tata tertib terlebih dahulu.';
  return '';
}
PA.asstart=()=>{
  if(AS.phase==='run'&&Date.now()-(AS._t0||0)<4000)return;
  AS.err=asValidate();
  if(AS.err){renderPanel();return}
  AS.id.nama=String(AS.id.nama).trim();AS.id.nis=String(AS.id.nis).trim();AS.id.kelas=String(AS.id.kelas).trim();AS.id.absen=parseInt(AS.id.absen);AS.id.durasi=parseInt(AS.id.durasi);AS.id.aturanAt=Date.now();
  pushUndo();resetState();S.settings.strict=true;
  P.cur=null;saveProfile();UI.sel=null;UI.events=[];UI.diag=null;
  AS._t0=Date.now();AS.rules=false;AS.phase='run';AS.start=Date.now();AS.end=0;AS.checks=0;AS.lastCheck=null;AS.tests=[];AS.webBy=[];AS.agree=false;AS.result=null;AS.over=false;AS.saved={pdf:false,json:false};AS.err='';
  for(const k of Object.keys(AS.notes))AS.notes[k]='';
  saveAses();UI.tab='ases';markTabs();afterChange();asesTick();
  requestAnimationFrame(()=>fitView());
  toast('Asesmen dimulai. Selamat bekerja.','good');
};
PA.ascheck=()=>{
  if(AS.checks>=GP.maxCek)return;
  const ev=evalAses(asesCtx());AS.checks++;
  AS.lastCheck=ev.groups.filter(g=>g.items.length).map(g=>({label:g.label,n:g.items.length,pass:g.items.filter(i=>i.f>=0.999).length}));
  saveAses();renderPanel();
};
PCH.asf=el=>{
  const k=el.dataset.k;if(!(k in AS.id))return;
  AS.id[k]=el.value;AS.err='';saveAses();
};
PCH.asn=el=>{const k=el.dataset.k;if(k in AS.notes){AS.notes[k]=el.value;saveAses()}};
PCH.asrules=el=>{AS.rules=el.checked;AS.err=''};
PCH.asagree=el=>{AS.agree=el.checked;AS.err='';saveAses()};
PA.asabort=()=>{
  showDlg(dlgShell('Batalkan asesmen?','<p>Semua pekerjaan asesmen ini dihapus dan Anda kembali ke formulir identitas.</p><div class="row"><button class="btn bad" data-g="asabort2">Ya, batalkan</button><button class="btn" data-g="close">Kembali</button></div>'),true);
};
PA.asredo=()=>{
  showDlg(dlgShell('Ulangi asesmen?','<p>Hasil asesmen yang tersimpan di browser ini dihapus. Pastikan berkas PDF dan JSON sudah Anda simpan dan unggah.</p><div class="row"><button class="btn bad" data-g="asabort2">Ya, ulangi</button><button class="btn" data-g="close">Kembali</button></div>'),true);
};
function asReset(){
  AS.rules=false;AS.phase='idle';AS.start=0;AS.end=0;AS.checks=0;AS.lastCheck=null;AS.tests=[];AS.webBy=[];AS.agree=false;AS.result=null;AS.over=false;AS.saved={pdf:false,json:false};AS.err='';
  for(const k of Object.keys(AS.notes))AS.notes[k]='';
  saveAses();asesTick();
}
PA.asfinish=()=>{
  if(!AS.agree){AS.err='Centang pernyataan kejujuran terlebih dulu.';renderPanel();return}
  const empty=NOTE_FIELDS.filter(f=>String(AS.notes[f[0]]).trim().length<10).length;
  if(empty&&!AS.confirmEmpty){AS.confirmEmpty=true;AS.err=empty+' jawaban tertulis masih kosong atau sangat singkat. Tekan Selesai dan simpan sekali lagi bila tetap ingin melanjutkan.';renderPanel();return}
  AS.confirmEmpty=false;AS.err='';
  AS.end=Date.now();
  const ev=evalAses(asesCtx());
  const core=buildCore(ev);
  AS.result={skor:core.skor,kode:core.kode,selesai:AS.end,proyek:core.proyek};
  AS.phase='done';saveAses();asesTick();renderPanel();
  toast('Asesmen selesai. Simpan laporan PDF dan berkas JSON.','good');
};
function asDlgActions(){
  $('#dlg').addEventListener('click',e=>{
    const t=e.target.closest('[data-g]');if(!t)return;
    if(t.dataset.g==='asabort2'){
      pushUndo();resetState();UI.sel=null;asReset();closeDlg();afterChange();fitView();UI.tab='ases';markTabs();renderPanel();
    }
  });
  $('#dlg').addEventListener('input',e=>{
    if(e.target.dataset&&e.target.dataset.gs)asVerifyTotal();
  });
}
