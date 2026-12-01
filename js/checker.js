'use strict';
/* ================= PEMERIKSA ================= */
const byT=t=>S.devices.filter(d=>d.type===t);
const hostsAll=()=>S.devices.filter(d=>isHost(d.type));
const ipOK=d=>ip2n(d.host.ip)!==null&&maskOK(d.host.mask);
const between=(t1,t2,cb)=>S.links.some(l=>{const a=dev(l.a.dev),b=dev(l.b.dev);return((a.type===t1&&b.type===t2)||(a.type===t2&&b.type===t1))&&(!cb||cb(l,a,b))});
const countBetween=(t1,t2)=>S.links.filter(l=>{const a=dev(l.a.dev),b=dev(l.b.dev);return(a.type===t1&&b.type===t2)||(a.type===t2&&b.type===t1)}).length;
const allUp=()=>S.links.length>0&&S.links.filter(l=>l.cable!=='console').every(linkUp);
function sameSubnetAll(list){
  if(!list.length||!list.every(ipOK))return false;
  const f=list[0].host;
  return list.every(p=>sameNet(f.ip,p.host.ip,f.mask))&&new Set(list.map(p=>p.host.ip)).size===list.length;
}
function ifUpWithIp(d){return d.ports.filter(p=>{const f=d.ifaces[p.n];return f&&!f.shut&&ip2n(f.ip)!==null&&maskOK(f.mask)&&ifaceUp(d,p.n)})}
function gwMatches(h){
  if(!ipOK(h))return false;
  return S.devices.some(r=>r.type==='router'&&(r.ports.some(p=>{const f=r.ifaces[p.n];return f&&!f.shut&&f.ip===h.host.gw&&sameNet(f.ip,h.host.ip,h.host.mask)})||Object.values(r.subs||{}).some(f=>!f.shut&&f.ip===h.host.gw&&sameNet(f.ip,h.host.ip,h.host.mask))));
}
function vlanGroups(){
  const g={};
  for(const sw of byT('switch'))for(const p of sw.ports){
    const f=sw.ifaces[p.n];if(!f||f.mode!=='access'||f.vlan===1)continue;
    for(const l of linksAt(sw.id,p.n)){const o=dev(otherEnd(l,sw.id,p.n).dev);if(o&&isHost(o.type)&&linkUp(l)){(g[f.vlan]=g[f.vlan]||[]).push(o)}}
  }
  return Object.keys(g).map(k=>g[k]).filter(a=>a.length>=2);
}
const refD=k=>P.cur&&P.cur.ref?dev(P.cur.ref[k]):null;
const ACTS=[
{id:'a1',lv:0,title:'Hubungkan dua PC',goal:'Buat jaringan terkecil: dua PC yang saling ping.',concept:'Kabel crossover untuk perangkat sejenis. Alamat IP harus satu subnet.',
 starter:{dev:[{k:'a',t:'pc',n:'PC0',x:100,y:150},{k:'b',t:'pc',n:'PC1',x:400,y:150}]},
 items:[
 {t:'Letakkan 2 PC di kanvas',how:'Klik ikon PC di palet kiri dua kali, atau seret ikonnya ke kanvas.',tip:'Tombol Siapkan perangkat akan meletakkannya untuk Anda.',rec:{devices:['pc']},ok:()=>byT('pc').length>=2},
 {t:'Sambungkan kedua PC dengan kabel Crossover',how:'Pilih Crossover di palet, klik PC pertama lalu pilih FastEthernet0, kemudian klik PC kedua dan pilih FastEthernet0.',tip:'PC dan PC itu sejenis, jadi butuh Crossover. Lampu link di kedua ujung harus hijau.',rec:{cables:['cross']},ok:()=>S.links.some(l=>l.cable==='cross'&&linkUp(l)&&dev(l.a.dev).type==='pc'&&dev(l.b.dev).type==='pc')},
 {t:'Beri IP 192.168.1.10 dan 192.168.1.11, mask 255.255.255.0',how:'Ketuk dua kali PC, buka tab Konfigurasi, isi IP address dan Subnet mask. Gateway boleh kosong.',tip:'Tiga angka pertama kedua IP harus sama (satu subnet), angka terakhir harus berbeda.',ok:()=>sameSubnetAll(byT('pc').filter(ipOK).slice(0,2))&&byT('pc').filter(ipOK).length>=2},
 {t:'Uji koneksi dengan ping',how:'Pakai alat Kirim PDU: klik PC pertama lalu PC kedua. Atau buka Desktop, Command Prompt, ketik ping 192.168.1.11.',tip:'Jika gagal, periksa lampu link dan pastikan kedua IP sudah tersimpan.',ok:()=>{const p=byT('pc');return p.length>=2&&canPing(p[0].id,p[1].id)&&P.cur.pings>0}}]},
{id:'a2',lv:0,title:'Satu LAN dengan switch',goal:'Hubungkan tiga PC lewat switch dan buktikan semuanya saling terjangkau.',concept:'Switch menghubungkan perangkat dalam satu jaringan lokal. PC ke switch memakai kabel straight-through.',
 starter:{dev:[{k:'s',t:'switch',n:'Switch0',x:225,y:60},{k:'a',t:'pc',n:'PC0',x:50,y:230},{k:'b',t:'pc',n:'PC1',x:225,y:230},{k:'c',t:'pc',n:'PC2',x:400,y:230}]},
 items:[
 {t:'Letakkan 1 switch dan 3 PC',how:'Klik Switch sekali, lalu PC tiga kali di palet kiri.',tip:'Gunakan Siapkan perangkat jika ingin langsung mulai dari kabel.',rec:{devices:['switch','pc']},ok:()=>byT('switch').length>=1&&byT('pc').length>=3},
 {t:'Sambungkan tiap PC ke switch dengan Straight-through',how:'Pilih Straight-through, klik PC, pilih FastEthernet0, klik Switch, pilih port FastEthernet0/1. Ulangi untuk PC lain (port 2 dan 3).',tip:'PC dan switch berbeda jenis, jadi pakai Straight-through. Tiga lampu hijau tanda sukses.',rec:{cables:['straight']},ok:()=>S.links.filter(l=>linkUp(l)&&l.cable==='straight'&&((dev(l.a.dev).type==='pc'&&dev(l.b.dev).type==='switch')||(dev(l.b.dev).type==='pc'&&dev(l.a.dev).type==='switch'))).length>=3},
 {t:'Beri tiga PC IP satu subnet (mis. 192.168.1.10, .11, .12 / 255.255.255.0)',how:'Buka tiap PC, tab Konfigurasi, isi IP dan mask. IP tidak boleh sama.',tip:'Dua PC dengan IP yang sama membuat konflik. Ubah angka terakhir.',ok:()=>sameSubnetAll(byT('pc').filter(ipOK))&&byT('pc').filter(ipOK).length>=3},
 {t:'Ping dari satu PC ke PC lain berhasil',how:'Kirim PDU dari PC0 ke PC2, atau ping dari Command Prompt.',tip:'Jika gagal, lihat tab Simulasi untuk melihat di langkah mana paket berhenti.',ok:()=>{const p=byT('pc');return p.length>=3&&p.some(a=>p.some(b=>a!==b&&canPing(a.id,b.id)))&&P.cur.pings>0}}]},
{id:'a3',lv:1,title:'Atur switch lewat kabel console',goal:'Hubungkan PC ke port Console switch, ganti hostname, dan beri IP manajemen.',concept:'Kabel console (rollover) dipakai untuk konfigurasi awal tanpa jaringan.',
 starter:{dev:[{k:'p',t:'pc',n:'PC0',x:100,y:150},{k:'s',t:'switch',n:'Switch0',x:380,y:150}]},
 items:[
 {t:'Letakkan 1 PC dan 1 switch',how:'Klik PC dan Switch di palet.',tip:'Gunakan Siapkan perangkat.',rec:{devices:['pc','switch']},ok:()=>byT('pc').length>=1&&byT('switch').length>=1},
 {t:'Pasang kabel Console dari RS232 PC ke Console switch',how:'Pilih Console, klik PC dan pilih RS232, klik switch dan pilih Console.',tip:'Kabel console hanya cocok dengan port RS232 dan Console. Port Ethernet menolaknya.',rec:{cables:['console']},ok:()=>between('pc','switch',l=>l.cable==='console'&&l.plugged!==false)},
 {t:'Buka Desktop, Terminal dan ubah hostname menjadi SW-LAB',how:'Ketuk dua kali PC, tab Desktop, pilih Terminal. Ketik: enable, configure terminal, hostname SW-LAB.',tip:'Prompt akan berubah menjadi SW-LAB(config)#.',ok:()=>byT('switch').some(d=>d.name==='SW-LAB')},
 {t:'Beri interface vlan 1 alamat 192.168.1.2/24 dan nyalakan',how:'Di terminal: interface vlan 1, ip address 192.168.1.2 255.255.255.0, no shutdown, lalu end.',tip:'Switch bekerja di Layer 2, jadi alamat IP dipasang di interface VLAN 1 (SVI).',ok:()=>byT('switch').some(d=>ip2n(d.svi.ip)!==null&&maskOK(d.svi.mask)&&!d.svi.shut)}]},
{id:'a4',lv:1,title:'Akses web server',goal:'Siapkan server web dan buka halamannya dari PC lewat browser.',concept:'Server punya IP statis dan layanan HTTP. Klien mengakses lewat alamat IP.',
 starter:{dev:[{k:'s',t:'switch',n:'Switch0',x:225,y:60},{k:'v',t:'server',n:'Server0',x:225,y:220},{k:'a',t:'pc',n:'PC0',x:60,y:220},{k:'b',t:'pc',n:'PC1',x:390,y:220}]},
 items:[
 {t:'Pasang server, switch, dan 2 PC dengan kabel yang benar (semua link hijau)',how:'Gunakan Straight-through dari setiap perangkat ke switch.',tip:'Ada lampu merah? Cek jenis kabel dan port yang dipakai.',rec:{cables:['straight']},ok:()=>byT('server').length>=1&&byT('switch').length>=1&&byT('pc').length>=2&&countBetween('server','switch')>=1&&countBetween('pc','switch')>=2&&allUp()},
 {t:'Beri IP server 192.168.1.10 dan IP PC satu subnet',how:'Buka tiap perangkat, tab Konfigurasi. Server 192.168.1.10, PC 192.168.1.11 dan .12, mask 255.255.255.0.',tip:'Mask harus sama di semua perangkat.',ok:()=>{const s=byT('server')[0];const p=byT('pc').filter(ipOK);return !!s&&ipOK(s)&&p.length>=2&&p.every(x=>sameNet(s.host.ip,x.host.ip,s.host.mask))}},
 {t:'Pastikan layanan HTTP server aktif',how:'Buka Server, tab Konfigurasi, centang Aktifkan web server. Anda bisa mengubah isi halamannya.',tip:'Layanan HTTP aktif secara bawaan. Pastikan tidak dimatikan.',ok:()=>byT('server').some(d=>d.http&&d.http.on)},
 {t:'Buka http://192.168.1.10 dari Web Browser PC',how:'Ketuk dua kali PC, tab Desktop, pilih Web Browser, ketik alamat server, tekan Buka.',tip:'Jika gagal, uji ping ke server terlebih dulu.',ok:()=>!!P.cur.web}]},
{id:'a5',lv:1,title:'Dua jaringan dengan router',goal:'Hubungkan dua LAN berbeda subnet lewat router dan buat PC saling ping.',concept:'Router menghubungkan subnet berbeda. PC memakai gateway untuk keluar dari subnetnya.',
 plan:'LAN 1: 192.168.1.0/24, gateway 192.168.1.1 (Gi0/0)\nLAN 2: 192.168.2.0/24, gateway 192.168.2.1 (Gi0/1)',
 starter:{dev:[{k:'r',t:'router',n:'Router0',x:250,y:40},{k:'s0',t:'switch',n:'Switch0',x:80,y:185},{k:'s1',t:'switch',n:'Switch1',x:420,y:185},{k:'p0',t:'pc',n:'PC0',x:50,y:330},{k:'p1',t:'pc',n:'PC1',x:450,y:330}]},
 items:[
 {t:'Letakkan 1 router, 2 switch, 2 PC',how:'Klik Router, Switch dua kali, PC dua kali.',tip:'Gunakan Siapkan perangkat.',rec:{devices:['router','switch','pc']},ok:()=>byT('router').length>=1&&byT('switch').length>=2&&byT('pc').length>=2},
 {t:'Pasang kabel PC–switch dan switch–router (link hijau semua)',how:'Gunakan Straight-through: PC ke switch, switch ke router (port Gi0/0 dan Gi0/1).',tip:'Link router baru hijau setelah interface-nya dinyalakan (no shutdown). Pasang kabel dulu, nyalakan di langkah berikut.',rec:{cables:['straight']},ok:()=>countBetween('pc','switch')>=2&&countBetween('router','switch')>=2},
 {t:'Nyalakan dua interface router dan beri IP 192.168.1.1/24 dan 192.168.2.1/24',how:'Buka Router, tab Konfigurasi. Centang Aktif pada Gi0/0 dan Gi0/1, isi IP dan mask. Atau lewat CLI: interface gi0/0, ip address, no shutdown.',tip:'Interface router mati secara bawaan. Tanpa Aktif, link tetap merah.',ok:()=>{const r=byT('router')[0];if(!r)return false;const u=ifUpWithIp(r);return u.length>=2&&netOf(r.ifaces[u[0].n].ip,r.ifaces[u[0].n].mask)!==netOf(r.ifaces[u[1].n].ip,r.ifaces[u[1].n].mask)}},
 {t:'Atur IP PC dan default gateway ke router',how:'PC0: 192.168.1.10, gateway 192.168.1.1. PC1: 192.168.2.10, gateway 192.168.2.1. Mask 255.255.255.0.',tip:'Gateway adalah alamat IP port router yang menghadap ke LAN PC itu.',ok:()=>{const p=byT('pc');return p.length>=2&&p.slice(0,2).every(gwMatches)}},
 {t:'Ping PC0 ke PC1 berhasil',how:'Kirim PDU dari PC0 ke PC1 dan perhatikan paket melewati router.',tip:'Gagal? Lihat tab Simulasi, di sana dijelaskan di perangkat mana paket berhenti.',ok:()=>{const p=byT('pc');return p.length>=2&&canPing(p[0].id,p[1].id)&&!sameNet(p[0].host.ip,p[1].host.ip,p[0].host.mask)&&P.cur.pings>0}}]},
{id:'a6',lv:1,title:'Pisahkan jaringan dengan VLAN',goal:'Bagi satu switch menjadi VLAN 10 dan VLAN 20 sehingga PC antar-VLAN tidak saling terjangkau.',concept:'VLAN memisahkan domain broadcast di Layer 2, meski perangkatnya satu switch.',
 starter:{dev:[{k:'s',t:'switch',n:'Switch0',x:225,y:60},{k:'a',t:'pc',n:'PC0',x:20,y:230},{k:'b',t:'pc',n:'PC1',x:150,y:230},{k:'c',t:'pc',n:'PC2',x:300,y:230},{k:'d',t:'pc',n:'PC3',x:430,y:230}]},
 items:[
 {t:'Sambungkan 4 PC ke switch (link hijau)',how:'Straight-through dari tiap PC ke switch, port Fa0/1 sampai Fa0/4.',tip:'Gunakan Siapkan perangkat, lalu pasang kabelnya.',rec:{cables:['straight']},ok:()=>countBetween('pc','switch')>=4&&allUp()},
 {t:'Beri 4 PC IP satu subnet (192.168.1.11 sampai .14)',how:'Mask 255.255.255.0 untuk semuanya. Gateway dikosongkan.',tip:'Semua IP berbeda tetapi satu subnet.',ok:()=>sameSubnetAll(byT('pc').filter(ipOK))&&byT('pc').filter(ipOK).length>=4},
 {t:'Buat VLAN 10 dan 20, pasang 2 PC pada masing-masing VLAN',how:'Buka Switch, tab Konfigurasi. Tambah VLAN 10 (GURU) dan 20 (SISWA). Pada tabel Port, ubah kolom VLAN: Fa0/1 dan Fa0/2 ke 10, Fa0/3 dan Fa0/4 ke 20.',tip:'Via CLI: interface range fa0/1 - 2, lalu switchport access vlan 10.',ok:()=>vlanGroups().length>=2},
 {t:'Buktikan: satu VLAN bisa ping, antar-VLAN tidak bisa',how:'Kirim PDU antara dua PC satu VLAN (berhasil), lalu antara PC VLAN 10 dan VLAN 20 (gagal).',tip:'Antar-VLAN gagal itu benar. Itulah tujuan VLAN.',ok:()=>{const g=vlanGroups();if(g.length<2)return false;const[a,b]=g;return canPing(a[0].id,a[1].id)&&canPing(b[0].id,b[1].id)&&!canPing(a[0].id,b[0].id)&&P.cur.pings>0}}]},
{id:'a7',lv:1,title:'Jaringan nirkabel dengan Access Point',goal:'Hubungkan dua laptop lewat Wi-Fi dan atur SSID.',concept:'Access point menjembatani klien nirkabel ke jaringan. SSID adalah nama jaringan Wi-Fi.',
 starter:{dev:[{k:'p',t:'ap',n:'AP0',x:225,y:60},{k:'a',t:'laptop',n:'Laptop0',x:100,y:230},{k:'b',t:'laptop',n:'Laptop1',x:350,y:230}]},
 items:[
 {t:'Hubungkan kedua laptop ke AP dengan kabel Nirkabel',how:'Pilih Nirkabel, klik Laptop lalu pilih Wireless0, klik AP lalu pilih Wireless0.',tip:'Jaringan nirkabel hanya cocok dengan port Wireless milik laptop dan AP.',rec:{cables:['wifi']},ok:()=>S.links.filter(l=>l.cable==='wifi'&&linkUp(l)).length>=2},
 {t:'Ganti SSID access point menjadi TJKT-WIFI',how:'Buka AP, tab Konfigurasi, ubah SSID.',tip:'Gunakan huruf besar dan tanda hubung persis seperti di soal.',ok:()=>byT('ap').some(d=>d.ssid==='TJKT-WIFI')},
 {t:'Beri IP satu subnet pada kedua laptop',how:'Mis. 192.168.10.11 dan 192.168.10.12 dengan mask 255.255.255.0.',tip:'Laptop punya dua port: pastikan IP diisi di tab Konfigurasi laptop.',ok:()=>sameSubnetAll(byT('laptop').filter(ipOK))&&byT('laptop').filter(ipOK).length>=2},
 {t:'Ping antar laptop berhasil',how:'Kirim PDU dari Laptop0 ke Laptop1.',tip:'Periksa kabel nirkabel dan IP.',ok:()=>{const l=byT('laptop');return l.length>=2&&canPing(l[0].id,l[1].id)&&P.cur.pings>0}}]},
{id:'a8',lv:2,title:'Dua router dan rute statis',goal:'Hubungkan dua LAN lewat dua router. Buat rute statis di kedua sisi.',concept:'Router hanya tahu jaringan yang terhubung langsung. Jaringan lain harus diberi tahu lewat rute statis, di kedua arah.',
 plan:'PC0 10.1.1.10/24 gw 10.1.1.1\nRouter0 Gi0/0 10.1.1.1/24, Gi0/1 172.16.0.1/30\nRouter1 Gi0/1 172.16.0.2/30, Gi0/0 10.2.2.1/24\nPC1 10.2.2.10/24 gw 10.2.2.1',
 starter:{dev:[{k:'r0',t:'router',n:'Router0',x:150,y:150},{k:'r1',t:'router',n:'Router1',x:400,y:150},{k:'a',t:'pc',n:'PC0',x:0,y:300},{k:'b',t:'pc',n:'PC1',x:550,y:300}]},
 items:[
 {t:'Pasang semua kabel dengan jenis yang benar',how:'Router ke router dan PC ke router sama-sama sejenis, jadi Crossover.',tip:'Router dan PC sama-sama perangkat ujung (Layer 3), perlu crossover.',rec:{cables:['cross']},ok:()=>countBetween('router','router')>=1&&countBetween('pc','router')>=2},
 {t:'Aktifkan interface dan beri IP sesuai rencana pada kedua router',how:'Router tab Konfigurasi atau CLI. Ingat no shutdown pada setiap interface.',tip:'Link antar-router harus hijau di kedua ujung.',ok:()=>{const r=byT('router');return r.length>=2&&r.every(x=>ifUpWithIp(x).length>=2)&&allUp()}},
 {t:'Atur IP dan gateway kedua PC',how:'PC0 gateway 10.1.1.1, PC1 gateway 10.2.2.1.',tip:'Gateway adalah IP router di LAN yang sama dengan PC.',ok:()=>{const p=byT('pc');return p.length>=2&&p.slice(0,2).every(gwMatches)}},
 {t:'Buat rute statis di kedua router',how:'CLI Router0: ip route 10.2.2.0 255.255.255.0 172.16.0.2. Router1: ip route 10.1.1.0 255.255.255.0 172.16.0.1.',tip:'Jika hanya satu arah yang dibuat, paket sampai tetapi balasan tidak bisa pulang.',ok:()=>{const r=byT('router');return r.length>=2&&r.every(x=>x.routes.length>=1)}},
 {t:'Ping PC0 ke PC1 berhasil',how:'Kirim PDU, lalu cek tracert dari Command Prompt.',tip:'Lihat tab Simulasi untuk menemukan sisi yang belum punya rute.',ok:()=>{const p=byT('pc');return p.length>=2&&canPing(p[0].id,p[1].id)&&P.cur.pings>0}}]},
{id:'a9',lv:2,title:'Perbaiki jaringan yang rusak',goal:'Jaringan ini rusak. Temukan masalahnya dan perbaiki sampai PC0 bisa ping PC3.',concept:'Troubleshooting: periksa dari bawah ke atas, yaitu kabel dan lampu link, lalu alamat IP dan gateway, lalu routing.',
 setup:()=>routersSpec(true),
 items:[
 {t:'Perbaiki link merah antara PC dan switch',how:'Periksa lampu link merah. Lihat jenis kabel dan jenis perangkat yang dihubungkan.',tip:'PC ke switch berbeda jenis, jadi bukan crossover. Klik kabelnya lalu ganti jenis kabel di panel Info.',ok:()=>{const a=refD('p0'),s=refD('s0');return !!a&&!!s&&S.links.some(l=>linkUp(l)&&((l.a.dev===a.id&&l.b.dev===s.id)||(l.b.dev===a.id&&l.a.dev===s.id)))}},
 {t:'Aktifkan interface router yang menuju LAN 2',how:'Buka Router0 dan periksa status tiap interface.',tip:'Interface Gi0/1 dalam keadaan shutdown. Centang Aktif atau ketik no shutdown.',ok:()=>{const r=refD('r');return !!r&&!r.ifaces[G('0/1')].shut}},
 {t:'Perbaiki default gateway pada salah satu PC',how:'Bandingkan gateway tiap PC dengan IP router di subnet-nya.',tip:'Gateway PC3 mestinya 192.168.2.1, sama dengan IP Gi0/1 router.',ok:()=>{const p=refD('p3');return !!p&&gwMatches(p)}},
 {t:'PC0 berhasil ping PC3',how:'Kirim PDU dari PC0 ke PC3.',tip:'Jika masih gagal, buka tab Simulasi untuk melihat langkah yang gagal.',ok:()=>{const a=refD('p0'),b=refD('p3');return !!a&&!!b&&canPing(a.id,b.id)&&P.cur.pings>0}}]},
{id:'a10',lv:2,title:'Rancang jaringan lab komputer',goal:'Rancang sendiri jaringan lab: satu router, dua switch, enam PC, dan satu server. Semua PC harus bisa mengakses server.',concept:'Mendesain topologi, rencana IP, dan konfigurasi dari nol tanpa langkah rinci.',
 items:[
 {t:'Perangkat: 1 router, 2 switch, 6 PC, 1 server',how:'Tambahkan dari palet.',tip:'Hitung jumlah tiap perangkat di kanvas.',rec:{devices:['router','switch','pc','server']},ok:()=>byT('router').length>=1&&byT('switch').length>=2&&byT('pc').length>=6&&byT('server').length>=1},
 {t:'Semua kabel terpasang dan semua link hijau',how:'PC dan server ke switch, switch ke router. Straight-through.',tip:'Link router hijau setelah interface dinyalakan.',ok:()=>S.links.length>=9&&allUp()&&countBetween('router','switch')>=1},
 {t:'Semua PC dan server punya IP, mask, dan gateway yang benar',how:'Rancang rencana IP dulu (tab Alur kerja). Gunakan satu atau dua subnet.',tip:'Gateway diisi bila tujuan berada di subnet lain.',ok:()=>hostsAll().length>=7&&hostsAll().every(h=>ipOK(h)&&(gwMatches(h)||ip2n(h.host.gw)===null))},
 {t:'Setiap PC berhasil ping server',how:'Kirim PDU dari tiap PC ke server.',tip:'Gunakan Diagnosa otomatis di tab Alur kerja untuk mencari masalahnya.',ok:()=>{const v=byT('server')[0];const p=byT('pc');return !!v&&p.length>=6&&p.every(x=>canPing(x.id,v.id))&&P.cur.pings>0}}]},
{id:'a11',lv:2,title:'VLAN di dua switch dengan trunk',goal:'Perluas VLAN 10 dan 20 ke dua switch lewat satu kabel trunk, lalu buktikan PC satu VLAN di switch berbeda saling terjangkau.',concept:'Port trunk membawa frame banyak VLAN dengan tag 802.1Q. Native VLAN lewat tanpa tag dan harus sama di kedua ujung. Daftar allowed VLAN membatasi VLAN yang boleh lewat.',
 starter:{dev:[{k:'s',t:'switch',n:'Switch0',x:100,y:60},{k:'t',t:'switch',n:'Switch1',x:380,y:60},{k:'a',t:'pc',n:'PC0',x:20,y:230},{k:'b',t:'pc',n:'PC1',x:170,y:230},{k:'c',t:'pc',n:'PC2',x:300,y:230},{k:'d',t:'pc',n:'PC3',x:450,y:230}]},
 items:[
 {t:'Sambungkan PC ke switch (straight) dan Switch0 ke Switch1 (crossover, Gi0/1)',how:'Dua PC ke tiap switch lewat Fa0/1 dan Fa0/2. Antar-switch pakai Crossover di Gi0/1 kedua switch.',tip:'Switch dan switch sejenis, jadi crossover.',ok:()=>countBetween('pc','switch')>=4&&upLinks('switch','switch','cross')>=1&&allUp()},
 {t:'Buat VLAN 10 dan 20 di KEDUA switch, tempatkan satu PC per VLAN di tiap switch',how:'Di tiap switch, tab Konfigurasi: tambah VLAN 10 dan 20. Fa0/1 ke VLAN 10, Fa0/2 ke VLAN 20.',tip:'VLAN harus dibuat di setiap switch, tidak otomatis menyebar.',ok:()=>byT('switch').length>=2&&byT('switch').every(w=>w.vlans[10]&&w.vlans[20])&&vlanGroups().length>=2},
 {t:'Ubah port Gi0/1 kedua switch menjadi trunk, native VLAN 99, allowed VLAN 10,20,99',how:'Tab Konfigurasi, tabel Port, mode trunk. Atau CLI: switchport mode trunk, switchport trunk native vlan 99, switchport trunk allowed vlan 10,20,99.',tip:'Cek dengan show interfaces trunk. Native VLAN beda di dua ujung membuat lalu lintas tanpa tag salah masuk VLAN.',ok:()=>swLinks().some(l=>trunkOK(l,(a,b)=>a.native===99&&b.native===99&&[10,20,99].every(v=>vlanOK(a,v)&&vlanOK(b,v))))},
 {t:'Beri IP satu subnet per VLAN',how:'VLAN 10: 192.168.10.x. VLAN 20: 192.168.20.x, mask 255.255.255.0.',tip:'Satu VLAN sama dengan satu subnet.',ok:()=>{const g=vlanGroups();return g.length>=2&&g.every(x=>sameSubnetAll(x.filter(ipOK))&&x.every(ipOK))}},
 {t:'Buktikan: satu VLAN beda switch bisa ping, beda VLAN tidak',how:'Kirim PDU antar PC satu VLAN yang beda switch (berhasil), lalu antar-VLAN (gagal karena belum ada router).',tip:'Coba ubah allowed VLAN menjadi 10 saja, lalu ping VLAN 20 gagal.',ok:()=>{const g=vlanGroups();if(g.length<2)return false;let cross=false;for(const x of g)for(const a of x)for(const b of x)if(a!==b&&swOf(a)&&swOf(b)&&swOf(a).id!==swOf(b).id&&canPing(a.id,b.id))cross=true;return cross&&!canPing(g[0][0].id,g[1][0].id)&&P.cur.pings>0}}]},
{id:'a12',lv:2,title:'Router-on-a-stick: routing antar-VLAN',goal:'Hubungkan VLAN 10 dan VLAN 20 lewat satu kabel ke router memakai subinterface.',concept:'PC beda VLAN butuh router. Satu kabel trunk ke router membawa semua VLAN, dan tiap VLAN punya satu subinterface dengan encapsulation dot1q dan IP gateway.',
 starter:{dev:[{k:'r',t:'router',n:'Router0',x:225,y:20},{k:'s',t:'switch',n:'Switch0',x:225,y:130},{k:'a',t:'pc',n:'PC0',x:100,y:260},{k:'b',t:'pc',n:'PC1',x:350,y:260}]},
 items:[
 {t:'Sambungkan PC ke switch (Fa0/1 dan Fa0/2) dan switch Fa0/8 ke router Gi0/0 dengan straight',how:'Semua kabel straight-through. Nyalakan Gi0/0 router (centang Aktif).',tip:'Interface induk harus aktif walau tanpa IP.',ok:()=>countBetween('pc','switch')>=2&&upLinks('switch','router','straight')>=1&&allUp()},
 {t:'Buat VLAN 10 dan 20, PC0 di VLAN 10 dan PC1 di VLAN 20, port ke router jadi trunk',how:'Switch tab Konfigurasi: VLAN, mode port Fa0/8 trunk.',tip:'Tanpa trunk, router hanya menerima VLAN native.',ok:()=>vlanGroups().length>=0&&(()=>{const w=byT('switch')[0];if(!w||!w.vlans[10]||!w.vlans[20])return false;const m=vlanMap();return(m[10]||[]).length>=1&&(m[20]||[]).length>=1&&swRtLinks().some(l=>{const e=dev(l.a.dev).type==='switch'?l.a:l.b;return dev(e.dev).ifaces[e.port].mode==='trunk'})})()},
 {t:'Buat subinterface Gi0/0.10 (dot1q 10, 192.168.10.1) dan Gi0/0.20 (dot1q 20, 192.168.20.1)',how:'Router tab Konfigurasi, kartu Subinterface. Atau CLI: interface gi0/0.10, encapsulation dot1q 10, ip address 192.168.10.1 255.255.255.0.',tip:'Urutannya: encapsulation dulu, baru ip address.',ok:()=>{const r=byT('router')[0];if(!r)return false;const q=Object.values(r.subs||{});return q.some(x=>x.vlan===10&&ip2n(x.ip)!==null&&!x.shut)&&q.some(x=>x.vlan===20&&ip2n(x.ip)!==null&&!x.shut)}},
 {t:'Beri PC IP dan gateway sesuai VLAN-nya',how:'PC0: 192.168.10.10, gateway 192.168.10.1. PC1: 192.168.20.10, gateway 192.168.20.1.',tip:'Gateway PC adalah IP subinterface VLAN-nya.',ok:()=>{const p=byT('pc');return p.length>=2&&p.every(gwMatches)}},
 {t:'Buktikan PC beda VLAN kini saling ping lewat router',how:'Kirim PDU PC0 ke PC1.',tip:'Mode Simulasi menunjukkan paket naik ke router lalu kembali lewat kabel yang sama.',ok:()=>{const p=byT('pc');return p.length>=2&&canPing(p[0].id,p[1].id)&&P.cur.pings>0}}]},
{id:'a13',lv:2,title:'Routing dinamis RIP',goal:'Hubungkan dua LAN lewat tiga router dan biarkan RIP mempelajari rute, tanpa rute statis.',concept:'RIP membuat router saling bertukar daftar jaringan. Versi 2 membawa mask. Auto-summary meringkas ke batas kelas dan bisa merusak jaringan yang terpisah, sehingga dimatikan.',
 starter:{dev:[{k:'a',t:'router',n:'Router0',x:20,y:60},{k:'b',t:'router',n:'Router1',x:225,y:60},{k:'c',t:'router',n:'Router2',x:430,y:60},{k:'s1',t:'switch',n:'Switch0',x:20,y:170},{k:'s2',t:'switch',n:'Switch1',x:430,y:170},{k:'p1',t:'pc',n:'PC0',x:20,y:270},{k:'p2',t:'pc',n:'PC1',x:430,y:270}]},
 items:[
 {t:'Pasang kabel: PC ke switch dan switch ke router (straight), router ke router (crossover)',how:'Router0 Gi0/0 ke switch, Gi0/1 ke Router1 Gi0/0. Router1 Gi0/1 ke Router2 Gi0/1. Router2 Gi0/0 ke switch.',tip:'Router dan router sejenis, jadi crossover.',ok:()=>upLinks('router','router','cross')>=2&&upLinks('switch','router','straight')>=2&&allUp()},
 {t:'Beri IP: LAN 10.1.1.0/24 dan 10.2.2.0/24, link 172.16.0.0/30 dan 172.16.0.4/30, lalu aktifkan interface',how:'Contoh: Router0 Gi0/0 10.1.1.1, Gi0/1 172.16.0.1/30 (mask 255.255.255.252). Router1 Gi0/0 172.16.0.2, Gi0/1 172.16.0.5. Router2 Gi0/1 172.16.0.6, Gi0/0 10.2.2.1. PC: IP dan gateway LAN-nya.',tip:'Link antar-router memakai mask /30.',ok:()=>{const r=byT('router');return r.length>=3&&r.every(d=>ifUpWithIp(d).length>=2)&&byT('pc').length>=2&&byT('pc').every(gwMatches)}},
 {t:'Aktifkan RIP versi 2 di ketiga router dengan network yang terhubung',how:'CLI tiap router: router rip, version 2, network 10.0.0.0, network 172.16.0.0 (router tengah hanya 172.16.0.0). Atau kartu RIP di tab Konfigurasi.',tip:'network memakai alamat kelas penuh, bukan subnet.',ok:()=>{const r=byT('router');return r.length>=3&&r.every(d=>d.rip&&d.rip.on&&d.rip.version===2&&d.rip.networks.length>0)}},
 {t:'Matikan auto-summary dan jadikan LAN passive-interface',how:'CLI: no auto-summary, lalu passive-interface gi0/0 di Router0 dan Router2. Kartu RIP punya kotak centang yang sama.',tip:'Kedua LAN berawalan 10.x dan dipisahkan jaringan 172.16. Dengan auto-summary keduanya diumumkan sebagai 10.0.0.0/8 dan router tengah bingung.',ok:()=>{const r=byT('router');return r.length>=3&&r.every(d=>d.rip&&d.rip.autoSum===false)&&r.filter(d=>d.rip&&d.rip.passive.length>0).length>=2}},
 {t:'Buktikan: show ip route memuat entri R dan PC kedua LAN saling ping',how:'Di CLI Router0 ketik show ip route, cari baris R. Lalu kirim PDU PC0 ke PC1.',tip:'Bila gagal: show ip protocols, cek network, versi, dan lampu link.',ok:()=>{const r=byT('router'),p=byT('pc');return r.length>=3&&p.length>=2&&r.every(d=>!d.routes.length)&&r.some(d=>ripRoutesFor(d).length>0)&&canPing(p[0].id,p[1].id)&&P.cur.pings>0}}]},
];
const actById=id=>ACTS.find(a=>a.id===id);
function safe(fn){try{return !!fn()}catch(e){return false}}
function evalItems(a){return a.items.map(it=>safe(it.ok))}
function curIdx(){if(!P.cur||P.cur.done)return -1;const a=actById(P.cur.id);return evalItems(a).findIndex(x=>!x)}
function recommended(){
  const out={devices:[],cables:[]};
  if(!P.cur||P.cur.done||effLevel()>1)return out;
  const a=actById(P.cur.id),i=curIdx();if(i<0)return out;
  const r=a.items[i].rec;if(r){out.devices=r.devices||[];out.cables=r.cables||[]}
  return out;
}
function startAct(id){
  if(typeof asesActive==='function'&&asesActive()){toast('Aktivitas latihan dikunci selama asesmen.','warn');return}
  const a=actById(id);if(!a)return;
  pushUndo();
  let m={};
  if(a.setup)m=build(a.setup());else resetState();
  const ref={};for(const k in m)ref[k]=m[k].id;
  P.cur={id,mist:0,hints:0,pings:0,web:false,done:false,hi:-1,ref};
  P.note='';saveProfile();UI.sel=null;UI.events=[];UI.tab='act';markTabs();
  afterChange();requestAnimationFrame(()=>{fitView();if(UI.view==='3d'&&window.fit3D)fit3D()});
}
function checkProgress(){
  if(!P.cur||P.cur.done){return}
  const a=actById(P.cur.id);if(!a)return;
  if(evalItems(a).every(Boolean)){
    const c=P.cur;c.done=true;
    const stars=(c.mist<=1&&c.hints<=1)?3:(c.mist<=4&&c.hints<=3)?2:1;
    P.done[a.id]={stars,mist:c.mist,hints:c.hints};
    if(P.level==='auto'){
      const before=P.auto;let d=0;
      if(c.mist<=1&&c.hints===0)d=1;else if(c.mist>=5||c.hints>=3)d=-1;
      P.auto=clamp(P.auto+d,0,2);
      P.note=P.auto>before?'Bagus. Bantuan dikurangi supaya aktivitas berikutnya lebih menantang.':P.auto<before?'Bantuan ditambah agar langkah berikutnya lebih rinci.':'Tingkat bantuan tetap.';
    }else P.note='Tingkat bantuan diatur manual, jadi tidak berubah.';
    saveProfile();toast('Aktivitas selesai: '+a.title,'good');
  }
  if(UI.tab==='act')renderPanel();
}
function nextAct(){
  const und=ACTS.filter(a=>!P.done[a.id]&&!(P.cur&&P.cur.id===a.id&&!P.cur.done));
  const lv=P.level==='auto'?P.auto:+P.level;
  return und.find(a=>a.lv<=lv+(und.some(x=>x.lv<=lv)?0:2))||und[0]||null;
}
/* ---------- panel aktivitas ---------- */
const stars=n=>'★'.repeat(n)+'☆'.repeat(3-n);
function panelAct(){
  if(typeof asesActive==='function'&&asesActive())return '<div class="card"><h3>Aktivitas dikunci</h3><p class="small muted">Selama asesmen berjalan, aktivitas latihan tidak tersedia. Buka tab Asesmen.</p></div>';
  const lv=effLevel(),done=ACTS.filter(a=>P.done[a.id]).length;
  let h='<div class="card"><div class="row" style="justify-content:space-between"><b>Kemajuan belajar</b><span class="pill">Bantuan: '+LVN[lv]+(P.level==='auto'?' · otomatis':'')+'</span></div><div class="bar" style="margin:8px 0 4px"><i style="width:'+Math.round(done/ACTS.length*100)+'%"></i></div><div class="small muted">'+done+' dari '+ACTS.length+' aktivitas selesai</div>';
  if(P.cur&&!P.cur.done&&P.level==='auto'&&P.cur.mist>=4&&P.auto>0)h+='<p class="small" style="margin-bottom:0"><span class="pill warn">Bantuan ditambah sementara</span> Beberapa percobaan belum tepat, jadi langkahnya diperjelas.</p>';
  h+='</div>';
  if(P.cur&&actById(P.cur.id))h+=P.cur.done?doneCard():curCard(lv);
  const nxt=nextAct();
  h+='<h3 style="font-size:14px;margin-top:2px">Daftar aktivitas</h3><div class="acts">'+ACTS.map(a=>{
    const d=P.done[a.id],cur=P.cur&&P.cur.id===a.id&&!P.cur.done;
    return '<button class="act'+(cur?' cur':'')+'" data-act="start" data-id="'+a.id+'"><span class="lv">'+LVN[a.lv]+'</span><span style="flex:1;min-width:0"><b>'+esc(a.title)+'</b><span class="small muted">'+esc(a.goal)+'</span></span>'+(d?'<span title="Selesai" aria-label="Selesai '+d.stars+' bintang">'+stars(d.stars)+'</span>':(nxt&&nxt.id===a.id&&!cur?'<span class="pill good">Disarankan</span>':(cur?'<span class="pill">Berjalan</span>':'')))+'</button>';
  }).join('')+'</div><p class="small muted">Memulai aktivitas mengosongkan kanvas, tetapi masih bisa diurungkan.</p>';
  h+='<h3 style="font-size:14px">Templat topologi</h3><div class="acts">'+Object.keys(TPL).map(k=>'<button class="act" data-act="tpl" data-id="'+k+'"><span style="flex:1;min-width:0"><b>'+esc(TPL[k].title)+'</b><span class="small muted">'+esc(TPL[k].desc)+'</span></span></button>').join('')+'</div>';
  return h;
}
function curCard(lv){
  const a=actById(P.cur.id),res=evalItems(a),ci=res.findIndex(x=>!x),c=P.cur;
  let h='<div class="card"><h3>'+esc(a.title)+'</h3><p class="small">'+esc(a.goal)+'</p><p class="small muted">Konsep: '+esc(a.concept)+'</p>';
  if(a.plan)h+='<pre class="mono small card" style="margin:6px 0;white-space:pre-wrap;background:var(--surface)">'+esc(a.plan)+'</pre>';
  h+='<ul class="ck">';
  a.items.forEach((it,i)=>{
    const ok=res[i];let extra='';
    if(!ok&&i===ci){
      const reveal=c.hi===i;
      if(lv===0)extra='<span class="small muted">'+esc(it.how)+'</span>'+(c.mist>=2||reveal?'<span class="tip">'+esc(it.tip)+'</span>':'');
      else if(lv===1){if(c.mist>=2||reveal)extra='<span class="small muted">'+esc(it.how)+'</span>';if(reveal)extra+='<span class="tip">'+esc(it.tip)+'</span>'}
      else if(reveal)extra='<span class="small muted">'+esc(it.how)+'</span><span class="tip">'+esc(it.tip)+'</span>';
    }
    h+='<li class="'+(ok?'ok':'')+'"><span class="m">'+(ok?'✓':(i===ci?'▸':''))+'</span><span style="min-width:0"><b>'+esc(it.t)+'</b>'+extra+'</span></li>';
  });
  h+='</ul><div class="row" style="margin-top:10px">';
  if(a.starter)h+='<button class="btn sm" data-act="starter">Siapkan perangkat</button>';
  h+='<button class="btn sm" data-act="hint" '+(ci<0?'disabled':'')+'>Petunjuk</button><button class="btn sm" data-act="restart">Ulangi</button><button class="btn sm" data-act="closeAct">Tutup</button></div>';
  h+='<p class="small muted" style="margin:8px 0 0">Percobaan keliru: '+c.mist+' · petunjuk dipakai: '+c.hints+'</p></div>';
  return h;
}
function doneCard(){
  const a=actById(P.cur.id),d=P.done[a.id]||{stars:1},n=nextAct();
  return '<div class="card" style="border-color:var(--good)"><h3>Selesai: '+esc(a.title)+'</h3><p style="font-size:20px;margin:2px 0;color:var(--warn)" aria-label="'+d.stars+' dari 3 bintang">'+stars(d.stars)+'</p><p class="small">Percobaan keliru: '+P.cur.mist+', petunjuk dipakai: '+P.cur.hints+'.</p>'+(P.note?'<p class="small"><b>'+esc(P.note)+'</b></p>':'')+'<div class="row">'+(n?'<button class="btn sm pri" data-act="start" data-id="'+n.id+'">Lanjut: '+esc(n.title)+'</button>':'')+'<button class="btn sm" data-act="closeAct">Tutup</button></div></div>';
}
PA.start=b=>startAct(b.dataset.id);
PA.starter=()=>{const a=P.cur&&actById(P.cur.id);if(!a||!a.starter)return;pushUndo();build(a.starter);UI.sel=null;afterChange();requestAnimationFrame(()=>{fitView();if(UI.view==='3d'&&window.fit3D)fit3D()})};
PA.hint=()=>{if(!P.cur||P.cur.done)return;const i=curIdx();if(i<0)return;if(P.cur.hi!==i){P.cur.hints++;P.cur.hi=i;saveProfile()}renderPanel()};
PA.restart=()=>{if(P.cur)startAct(P.cur.id)};
PA.closeAct=()=>{P.cur=null;saveProfile();renderPanel();markPalette()};
/* ================= PANEL ALUR KERJA ================= */
function diagnose(){
  const out=[];const nm=id=>dev(id).name;
  if(!S.devices.length)return[{sev:'warn',text:'Kanvas masih kosong. Tambahkan perangkat dulu.'}];
  for(const d of S.devices)if(!d.power)out.push({sev:'bad',text:nm(d.id)+' dalam keadaan mati. Nyalakan lewat tombol Nyalakan.'});
  for(const l of S.links){
    const st=linkState(l),a=dev(l.a.dev),b=dev(l.b.dev),lbl=a.name+' '+short(l.a.port)+' ↔ '+b.name+' '+short(l.b.port);
    if(st==='unplugged')out.push({sev:'warn',text:'Kabel '+lbl+' tercabut. Colok kembali di tab Fisik atau klik kabelnya.'});
    else if(st==='badcable')out.push({sev:'bad',text:'Kabel '+lbl+' salah jenis. '+(clsOf(a.type)===clsOf(b.type)?'Perangkat sejenis butuh Crossover.':'Perangkat berbeda jenis butuh Straight-through.')});
    else if(st==='down'){const off=[[a,l.a.port],[b,l.b.port]].filter(x=>!portAdmin(x[0],x[1]));out.push({sev:'bad',text:'Link '+lbl+' mati: '+off.map(x=>x[0].power?'port '+short(x[1])+' di '+x[0].name+' dimatikan (shutdown)':x[0].name+' mati').join(', ')+'.'})}
  }
  const lonely=S.devices.filter(d=>!S.links.some(l=>l.a.dev===d.id||l.b.dev===d.id));
  if(S.devices.length>1)for(const d of lonely)out.push({sev:'warn',text:d.name+' belum tersambung ke perangkat mana pun.'});
  const seen={};
  const note=(ip,who)=>{if(ip2n(ip)!==null)(seen[ip]=seen[ip]||[]).push(who)};
  for(const d of S.devices){
    if(isHost(d.type)){
      note(d.host.ip,d.name);
      if(!d.host.ip)out.push({sev:'warn',text:d.name+' belum diberi alamat IP.'});
      else if(ip2n(d.host.ip)===null)out.push({sev:'bad',text:d.name+': format IP tidak valid.'});
      else if(!maskOK(d.host.mask))out.push({sev:'bad',text:d.name+': subnet mask kosong atau tidak valid.'});
      else if(d.host.gw&&ip2n(d.host.gw)!==null&&!sameNet(d.host.ip,d.host.gw,d.host.mask))out.push({sev:'bad',text:d.name+': gateway '+d.host.gw+' tidak satu subnet dengan IP '+d.host.ip+'.'});
      else if(d.host.gw&&ip2n(d.host.gw)!==null&&!S.devices.some(x=>x!==d&&ownsIp(x,d.host.gw)))out.push({sev:'warn',text:d.name+': tidak ada perangkat dengan IP gateway '+d.host.gw+' (atau interface-nya mati).'});
    }
    if(d.type==='router'){
      for(const p of d.ports){const f=d.ifaces[p.n];if(!f)continue;note(f.ip,d.name+' '+short(p.n));
        if(linksAt(d.id,p.n).length&&f.shut)out.push({sev:'bad',text:d.name+' '+short(p.n)+' terhubung kabel tetapi shutdown. Gunakan no shutdown.'});
        else if(linksAt(d.id,p.n).length&&!f.shut&&ip2n(f.ip)===null)out.push({sev:'warn',text:d.name+' '+short(p.n)+' aktif tetapi belum punya IP.'});
      }
      if(!d.routes.length&&!(d.rip&&d.rip.on)&&ifUpWithIp(d).length&&byT('router').length>1)out.push({sev:'warn',text:d.name+' belum punya rute statis atau RIP. Router hanya mengenal jaringan yang terhubung langsung.'});
    }
    if(d.type==='switch')note(d.svi.ip,d.name+' VLAN1');
  }
  for(const ip in seen)if(seen[ip].length>1)out.push({sev:'bad',text:'IP '+ip+' dipakai ganda oleh '+seen[ip].join(' dan ')+'.'});
  if(!out.length)out.push({sev:'good',text:'Tidak ada masalah yang terdeteksi pada kabel, IP, dan interface. Uji dengan ping untuk memastikan.'});
  return out;
}
function flowSteps(){
  const n=S.devices.length,hs=hostsAll(),rs=byT('router');
  const linked=n>1&&S.devices.every(d=>S.links.some(l=>l.a.dev===d.id||l.b.dev===d.id));
  const conf=hs.length>0&&hs.every(ipOK)&&rs.every(r=>ifUpWithIp(r).length>0);
  return[
   {t:'Rancang',d:'Tentukan tujuan jaringan, daftar perangkat, dan rencana IP (subnet, gateway). Gambar topologi di kertas atau pada kanvas ini.',tool:'Tabel alamat IP di bawah dan kalkulator subnet di tab Materi.',ok:n>0},
   {t:'Pasang perangkat',d:'Letakkan PC, server, switch, router, dan access point sesuai rancangan. Beri nama yang jelas.',tool:'Palet perangkat di kiri. Ubah nama lewat tab Konfigurasi.',ok:n>=2},
   {t:'Pasang kabel',d:'Pilih jenis kabel sesuai perangkat dan port. Pastikan semua lampu link hijau.',tool:'Palet kabel. Cabut atau colok kembali lewat tab Fisik.',ok:linked&&allUp()},
   {t:'Konfigurasi',d:'Isi IP, mask, gateway. Nyalakan interface router, buat VLAN dan rute bila perlu.',tool:'Tab Konfigurasi dan CLI pada tiap perangkat.',ok:conf},
   {t:'Uji',d:'Ping dari dekat ke jauh: gateway dulu, lalu perangkat di subnet lain. Pakai tracert untuk melihat jalur.',tool:'Kirim PDU atau Command Prompt. Penjelasan ada di tab Simulasi.',ok:!!UI.pinged},
   {t:'Dokumentasi dan perbaikan',d:'Simpan proyek, catat rencana IP, dan perbaiki masalah yang ditemukan diagnosa.',tool:'Tombol Salin proyek di atas. Diagnosa otomatis di bawah.',ok:!!UI.exported}
  ];
}
function panelFlow(){
  const st=flowSteps(),cur=st.findIndex(s=>!s.ok);
  let h='<div class="card"><h3>Alur kerja membangun jaringan</h3><p class="small muted">Langkah menyala otomatis sesuai isi kanvas Anda.</p><ol class="flow">'+st.map((s,i)=>'<li class="'+(s.ok?'done':(i===cur?'now':''))+'"><b>'+esc(s.t)+'</b><span class="small">'+esc(s.d)+'</span>'+(i===cur?'<span class="small muted">Alat: '+esc(s.tool)+'</span>':'')+'</li>').join('')+'</ol></div>';
  h+='<div class="card"><h3>Diagnosa otomatis</h3><p class="small muted">Memeriksa kabel, interface, IP, gateway, dan rute.</p><button class="btn sm pri" data-act="diag">Periksa jaringan</button>';
  if(UI.diag)h+='<ul class="ck" style="margin-top:8px">'+UI.diag.map(x=>'<li class="'+(x.sev==='good'?'ok':'bad')+'"><span class="m">'+(x.sev==='good'?'✓':(x.sev==='warn'?'!':'✕'))+'</span><span style="min-width:0">'+esc(x.text)+'</span></li>').join('')+'</ul>';
  h+='</div>';
  const hs=hostsAll();
  h+='<div class="card"><h3>Tabel alamat IP</h3><p class="small muted">Edit langsung untuk PC, laptop, server, dan printer. Router dan switch diatur di perangkatnya.</p>';
  if(!S.devices.length)h+='<p class="small muted">Belum ada perangkat.</p>';
  else{
    h+='<div style="overflow-x:auto"><table class="t"><tr><th>Perangkat</th><th>IP</th><th>Mask</th><th>Gateway</th></tr>';
    for(const d of hs)h+='<tr><td>'+esc(d.name)+'</td>'+['ip','mask','gw'].map(k=>'<td><input type="text" style="min-width:104px" data-ch="ipedit" data-d="'+d.id+'" data-k="'+k+'" value="'+esc(d.host[k])+'" aria-label="'+k+' '+esc(d.name)+'" autocomplete="off" spellcheck="false"></td>').join('')+'</tr>';
    for(const d of byT('router'))for(const p of d.ports){const f=d.ifaces[p.n];if(f&&ip2n(f.ip)!==null)h+='<tr><td>'+esc(d.name)+' '+esc(short(p.n))+'</td><td class="mono">'+esc(f.ip)+'</td><td class="mono">'+esc(f.mask)+'</td><td class="muted">router</td></tr>'}
    for(const d of byT('switch'))if(ip2n(d.svi.ip)!==null)h+='<tr><td>'+esc(d.name)+' VLAN1</td><td class="mono">'+esc(d.svi.ip)+'</td><td class="mono">'+esc(d.svi.mask)+'</td><td class="mono">'+esc(d.gw)+'</td></tr>';
    h+='</table></div>';
  }
  return h+'</div>';
}
PA.diag=()=>{if(typeof asesActive==='function'&&asesActive()){toast('Diagnosa otomatis dimatikan selama asesmen. Gunakan Cek mandiri.','warn');return}UI.diag=diagnose();renderPanel()};
PCH.ipedit=el=>{
  const d=dev(el.dataset.d),k=el.dataset.k,v=el.value.trim();if(!d||!d.host)return;
  el.classList.remove('err');
  if(v&&((k!=='mask'&&ip2n(v)===null)||(k==='mask'&&!maskOK(v)))){el.classList.add('err');toast(k==='mask'?'Subnet mask tidak valid. Contoh: 255.255.255.0':'Format IP tidak valid. Contoh: 192.168.1.10','bad');noteMistake();return}
  commit(()=>{d.host[k]=v});
};
