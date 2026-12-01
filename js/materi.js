'use strict';
/* ================= PANEL MATERI ================= */
const MKEY='simnet-materi';
function matLoad(){try{return JSON.parse(localStorage.getItem(MKEY)||'{}')||{}}catch(e){return{}}}
function matSave(){try{localStorage.setItem(MKEY,JSON.stringify(UI.matp))}catch(e){}}
function matP(id){UI.matp=UI.matp||matLoad();return UI.matp[id]||(UI.matp[id]={done:false,jw:{}})}
function matSkor(b){const p=matP(b.id);let n=0,j=0;b.kuis.forEach((q,i)=>{if(p.jw[i]!==undefined){j++;if(p.jw[i]===q.a)n++}});return{n,j,t:b.kuis.length}}
function panelMateri(){
  UI.mat=UI.mat||{bab:null};
  const b=MAT.find(x=>x.id===UI.mat.bab);
  if(!b){
    const sel=MAT.filter(x=>matP(x.id).done).length,pct=Math.round(sel/MAT.length*100);
    let h='<div class="card"><h3>Materi belajar</h3><p class="small muted">Belajar urut dari Bab 1. Setiap bab berisi penjelasan, contoh, tombol untuk mencoba di simulator, dan kuis singkat.</p><div class="mbar" role="progressbar" aria-valuenow="'+pct+'" aria-valuemin="0" aria-valuemax="100"><i style="width:'+pct+'%"></i></div><p class="small muted" style="margin:4px 0 0">'+sel+' dari '+MAT.length+' bab selesai</p></div>';
    h+=MAT.map((x,i)=>{const p=matP(x.id),s=matSkor(x);return'<button class="act" data-act="mbab" data-id="'+x.id+'"><span class="lv">'+x.ikon+'</span><span style="flex:1;min-width:0"><b>Bab '+(i+1)+'. '+esc(x.judul)+'</b><span class="small muted" style="display:block">'+(p.done?'✓ Selesai':'Belum selesai')+(s.j?' · kuis '+s.n+'/'+s.t:'')+'</span></span></button>'}).join('');
    h+='<div class="card" style="margin-top:10px"><h3>Referensi cepat</h3><p class="small muted">Klik perangkat atau kabel di kanvas untuk melihat penjelasannya di sini. Di bawah ada kalkulator subnet, tabel kabel, dan contekan CLI.</p></div>'+selCard();
    h+=infoSections().filter(x=>['cab','ip','cli'].includes(x[0])).map(x=>'<details class="acc" data-k="'+x[0]+'"'+(UI.open&&UI.open[x[0]]?' open':'')+'><summary>'+x[1]+'</summary><div class="in">'+x[2]+'</div></details>').join('');
    h+='<div class="card" style="margin-top:10px"><h3>Referensi tambahan</h3><p class="small muted">Glosarium, tabel, daftar perintah, dan sumber belajar lanjutan.</p></div>';
    h+=refSections().map(x=>'<details class="acc" data-k="'+x[0]+'"'+(UI.open&&UI.open[x[0]]?' open':'')+'><summary>'+x[1]+'</summary><div class="in">'+x[2]+'</div></details>').join('');
    return h;
  }
  const i=MAT.indexOf(b),p=matP(b.id),s=matSkor(b);
  let h='<div class="mat"><div class="row" style="margin-bottom:6px"><button class="btn sm" data-act="mbab" data-id="">← Daftar bab</button></div>';
  h+='<div class="card"><h3>'+b.ikon+' Bab '+(i+1)+'. '+esc(b.judul)+'</h3><p class="small" style="margin:0 0 4px"><b>Setelah bab ini, kamu bisa:</b></p><ul class="small" style="margin:0;padding-left:18px">'+b.tujuan.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>';
  h+='<div class="card mbody">'+b.isi+'</div>';
  h+='<details class="acc"><summary>Istilah penting ('+b.istilah.length+')</summary><div class="in"><table class="t">'+b.istilah.map(t=>'<tr><th>'+esc(t[0])+'</th><td>'+esc(t[1])+'</td></tr>').join('')+'</table></div></details>';
  if(b.coba&&b.coba.length){h+='<div class="card"><h3>Coba di simulator</h3><p class="small muted">Praktik membuat ilmu menempel. Pilih aktivitas:</p><div class="row">'+b.coba.map(id=>{const a=ACTS.find(x=>x.id===id);return a?'<button class="btn sm pri" data-act="mcoba" data-id="'+id+'">▶ '+esc(a.title)+'</button>':''}).join('')+'</div></div>'}
  h+='<div class="card"><h3>Cek pemahaman <span class="small muted" style="font-weight:400">('+s.n+'/'+s.t+' benar)</span></h3>';
  h+=b.kuis.map((q,qi)=>{
    const ans=p.jw[qi],done=ans!==undefined;
    return'<div class="mq"><p style="margin:0 0 6px"><b>'+(qi+1)+'.</b> '+esc(q.q)+'</p><div class="mopts">'+q.o.map((o,oi)=>{
      let c='';if(done){if(oi===q.a)c=' ok';else if(oi===ans)c=' bad'}
      return'<button class="mo'+c+'" data-act="mjawab" data-id="'+b.id+'" data-q="'+qi+'" data-o="'+oi+'"'+(done?' disabled':'')+'>'+esc(o)+'</button>'}).join('')+'</div>'
      +(done?'<p class="small mexp '+(ans===q.a?'ok':'bad')+'">'+(ans===q.a?'✓ Benar. ':'✕ Belum tepat. ')+esc(q.p)+'</p>':'')+'</div>'}).join('');
  if(s.j)h+='<button class="btn sm" data-act="mulang" data-id="'+b.id+'">↻ Ulangi kuis</button>';
  h+='</div>';
  h+='<div class="card"><h3>Rangkuman</h3><ul class="small" style="margin:0;padding-left:18px">'+b.ringkas.map(t=>'<li>'+esc(t)+'</li>').join('')+'</ul></div>';
  h+='<div class="row" style="margin:8px 0 14px">'+(p.done?'<button class="btn sm" data-act="mselesai" data-id="'+b.id+'">✓ Sudah selesai (batalkan)</button>':'<button class="btn sm pri" data-act="mselesai" data-id="'+b.id+'">Tandai bab selesai</button>')+(MAT[i+1]?'<button class="btn sm" data-act="mbab" data-id="'+MAT[i+1].id+'">Bab berikutnya →</button>':'')+'</div></div>';
  return h;
}
PA.mbab=b=>{UI.mat=UI.mat||{};UI.mat.bab=b.dataset.id||null;renderPanel();const p=$('#panel');if(p)p.scrollTop=0};
PA.mjawab=b=>{const m=MAT.find(x=>x.id===b.dataset.id);if(!m)return;const p=matP(m.id);const q=+b.dataset.q;if(p.jw[q]!==undefined)return;p.jw[q]=+b.dataset.o;matSave();renderPanel()};
PA.mulang=b=>{const p=matP(b.dataset.id);p.jw={};matSave();renderPanel()};
PA.mselesai=b=>{const p=matP(b.dataset.id);p.done=!p.done;matSave();renderPanel();if(p.done)toast('Bab ditandai selesai. Kerja bagus!')};
PA.mcoba=b=>{UI.tab='act';markTabs();startAct(b.dataset.id)};

/* ================= PANEL INFO ================= */
function calcHTML(){
  const c=UI.calc,ipn=ip2n(c.ip),p=parseInt(c.p);
  if(ipn===null||!(p>=0&&p<=32))return '<span class="muted small">Masukkan IP yang valid dan prefix 0 sampai 32.</span>';
  const mask=p===0?0:((0xFFFFFFFF<<(32-p))>>>0),net=(ipn&mask)>>>0,bc=(net|((~mask)>>>0))>>>0;
  const hosts=p===32?1:p===31?2:Math.pow(2,32-p)-2,first=p>=31?net:net+1,last=p>=31?bc:bc-1,o=ipn>>>24;
  const priv=(o===10)||(ipn>>>20)===0xAC1||(ipn>>>16)===0xC0A8;
  const rows=[['Subnet mask',n2ip(mask)],['Alamat jaringan',n2ip(net)+'/'+p],['Broadcast',n2ip(bc)],['Host pertama',n2ip(first)],['Host terakhir',n2ip(last)],['Jumlah host',hosts.toLocaleString('id-ID')],['Jenis',priv?'IP privat (dipakai di LAN)':'IP publik']];
  return '<table class="t">'+rows.map(r=>'<tr><th>'+r[0]+'</th><td class="mono">'+r[1]+'</td></tr>').join('')+'</table>';
}
function drawCalc(){const el=$('#calc-out');if(el)el.innerHTML=calcHTML()}
PCH.calc=el=>{UI.calc[el.dataset.k]=el.value;drawCalc()};
const T568=[['Putih-oranye','#f3c58f'],['Oranye','#e8801a'],['Putih-hijau','#b9e0b4'],['Biru','#2a63d6'],['Putih-biru','#a9c3f2'],['Hijau','#2f9e48'],['Putih-cokelat','#d9bd9c'],['Cokelat','#7a4a24']];
function infoSections(){
  return[
  ['cab','Jenis kabel dan kapan dipakai','<table class="t"><tr><th>Kabel</th><th>Untuk</th></tr><tr><td>Straight-through</td><td>Perangkat berbeda jenis: PC–switch, switch–router, switch–AP</td></tr><tr><td>Crossover</td><td>Perangkat sejenis: PC–PC, switch–switch, PC–router, router–router</td></tr><tr><td>Console</td><td>Konfigurasi lewat terminal: RS232 PC ke port Console</td></tr><tr><td>Fiber optik</td><td>Jarak jauh dan bebas gangguan listrik: port SFP</td></tr><tr><td>Nirkabel</td><td>Laptop ke access point (Wi-Fi)</td></tr></table><p class="small">Aturan mudah: <b>beda jenis → straight, sejenis → crossover</b>. Perangkat modern punya Auto-MDIX sehingga keduanya bekerja. Matikan <i>Periksa jenis kabel</i> di Pengaturan untuk meniru itu.</p><p class="small"><b>Urutan warna T568B</b> (pin 1 sampai 8):</p><div class="row">'+T568.map((c,i)=>'<span class="pill" title="'+c[0]+'"><i style="display:inline-block;width:12px;height:12px;border-radius:3px;background:'+c[1]+';border:1px solid var(--line)"></i>'+(i+1)+'</span>').join('')+'</div><p class="small muted">'+T568.map((c,i)=>(i+1)+'. '+c[0]).join(' · ')+'. Crossover: satu ujung T568B, ujung lain T568A (pasangan 1–3 dan 2–6 ditukar).</p>'],
  ['dev','Fungsi perangkat jaringan','<table class="t"><tr><th>Perangkat</th><th>Layer</th><th>Tugas</th></tr><tr><td>Hub</td><td>1</td><td>Mengulang sinyal ke semua port</td></tr><tr><td>Switch</td><td>2</td><td>Meneruskan frame berdasar MAC, bisa VLAN</td></tr><tr><td>Router</td><td>3</td><td>Meneruskan paket antar jaringan berdasar IP</td></tr><tr><td>Access point</td><td>2</td><td>Menjembatani Wi-Fi ke kabel</td></tr></table><p class="small">Lampu link: hijau berarti aktif, merah berarti mati, abu-abu berarti tidak ada kabel atau kabel dicabut.</p>'],
  ['ip','Alamat IP, subnet, gateway','<p class="small"><b>IP address</b> mengidentifikasi perangkat. <b>Subnet mask</b> menentukan bagian jaringan dan bagian host. <b>Default gateway</b> adalah router yang dituju untuk keluar dari subnet.</p><p class="small">Contoh: 192.168.1.10/24 → jaringan 192.168.1.0, host 1 sampai 254. IP di subnet berbeda hanya bisa berkomunikasi lewat router.</p><div class="g2"><div class="fld"><label for="c-ip">IP address</label><input type="text" id="c-ip" data-in="calc" data-k="ip" value="'+esc(UI.calc.ip)+'" autocomplete="off"></div><div class="fld"><label for="c-p">Prefix (/n)</label><input type="number" id="c-p" min="0" max="32" data-in="calc" data-k="p" value="'+esc(UI.calc.p)+'"></div></div><div id="calc-out" style="margin-top:8px">'+calcHTML()+'</div>'],
  ['vlan','VLAN','<p class="small">VLAN membagi satu switch menjadi beberapa jaringan logis. PC beda VLAN tidak bisa saling ping meski satu switch, kecuali lewat router. Port <b>access</b> membawa satu VLAN, port <b>trunk</b> membawa banyak VLAN dengan tag 802.1Q antar-switch atau ke router. Native VLAN lewat tanpa tag dan harus sama di kedua ujung, allowed VLAN membatasi yang boleh lewat. Untuk antar-VLAN pakai <b>router-on-a-stick</b>: satu kabel trunk ke router, satu subinterface (<span class="mono">encapsulation dot1q</span>) per VLAN.</p><pre class="mono small card" style="white-space:pre-wrap;margin:0">vlan 10\n name GURU\ninterface fa0/1\n switchport mode access\n switchport access vlan 10</pre>'],
  ['rt','Routing statis','<p class="small">Router otomatis mengenal jaringan yang terhubung langsung (C). Jaringan lain dibuat manual dengan rute statis, dan harus dibuat di <b>kedua arah</b> supaya balasan bisa pulang.</p><pre class="mono small card" style="white-space:pre-wrap;margin:0">ip route 10.2.2.0 255.255.255.0 172.16.0.2\nshow ip route</pre>'],
  ['rip','Routing dinamis RIP','<p class="small">RIP membuat router saling mengumumkan jaringan yang mereka kenal. Metrik adalah jumlah hop (maksimal 15). Distance statis 1 lebih diutamakan daripada RIP (120).</p><pre class="mono small card" style="white-space:pre-wrap;margin:6px 0">router rip\n version 2\n no auto-summary\n network 10.0.0.0\n passive-interface gi0/0</pre><ul class="small" style="margin:0;padding-left:18px"><li><b>network</b> memakai alamat berkelas dan menentukan interface yang ikut RIP.</li><li><b>passive-interface</b> mengumumkan LAN tetapi tidak mencari tetangga lewat LAN.</li><li><b>auto-summary</b> meringkas ke batas kelas dan merusak jaringan yang terpisah (discontiguous). Matikan di versi 2.</li><li>Periksa dengan <span class="mono">show ip route</span> (baris R) dan <span class="mono">show ip protocols</span>.</li></ul>'],
  ['osi','Model OSI dan TCP/IP','<table class="t"><tr><th>#</th><th>Layer OSI</th><th>Contoh</th></tr><tr><td>7</td><td>Application</td><td>HTTP, DNS</td></tr><tr><td>6</td><td>Presentation</td><td>Enkripsi, format data</td></tr><tr><td>5</td><td>Session</td><td>Sesi antar aplikasi</td></tr><tr><td>4</td><td>Transport</td><td>TCP, UDP</td></tr><tr><td>3</td><td>Network</td><td>IP, ICMP, router</td></tr><tr><td>2</td><td>Data link</td><td>Ethernet, MAC, switch</td></tr><tr><td>1</td><td>Physical</td><td>Kabel, port, sinyal</td></tr></table>'],
  ['ping','Bagaimana ping bekerja','<ol class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px"><li>PC membandingkan IP tujuan dengan subnet sendiri.</li><li>Satu subnet: kirim langsung. Beda subnet: kirim ke default gateway.</li><li>ARP mencari alamat MAC tujuan. Itu sebabnya balasan pertama sering <i>Request timed out</i>.</li><li>Switch meneruskan frame berdasar MAC dan VLAN.</li><li>Router membaca IP tujuan, menurunkan TTL, mencari rute, lalu meneruskan.</li><li>Tujuan membalas dengan ICMP echo reply lewat jalur yang sama atau jalur pulang.</li></ol>'],
  ['cli','Contekan perintah CLI','<table class="t"><tr><th>Perintah</th><th>Fungsi</th></tr><tr><td class="mono">enable</td><td>Masuk mode privileged</td></tr><tr><td class="mono">configure terminal</td><td>Masuk mode konfigurasi</td></tr><tr><td class="mono">hostname NAMA</td><td>Ganti nama perangkat</td></tr><tr><td class="mono">interface gi0/0</td><td>Pilih interface</td></tr><tr><td class="mono">ip address IP MASK</td><td>Beri IP pada interface</td></tr><tr><td class="mono">no shutdown</td><td>Nyalakan interface</td></tr><tr><td class="mono">show ip interface brief</td><td>Ringkasan status interface</td></tr><tr><td class="mono">show running-config</td><td>Tampilkan konfigurasi</td></tr><tr><td class="mono">show vlan brief</td><td>Daftar VLAN (switch)</td></tr><tr><td class="mono">ping IP</td><td>Uji koneksi</td></tr><tr><td class="mono">?</td><td>Bantuan, Tab melengkapi</td></tr></table>'],
  ['ts','Troubleshooting dari bawah ke atas','<ol class="small" style="margin:0;padding-left:18px;display:flex;flex-direction:column;gap:4px"><li><b>Fisik:</b> daya menyala, kabel terpasang, lampu link hijau, jenis kabel benar.</li><li><b>Interface:</b> port tidak shutdown, VLAN sesuai.</li><li><b>IP:</b> IP, mask, gateway benar dan tidak ganda.</li><li><b>Gateway:</b> ping gateway dulu.</li><li><b>Routing:</b> ada rute ke tujuan dan rute pulang.</li><li>Tab Simulasi menjelaskan di perangkat mana paket berhenti.</li></ol>']
  ];
}
function panelInfo(){
  let h='<div class="card"><h3>Papan informasi</h3><p class="small muted">Klik perangkat atau kabel di kanvas untuk melihat penjelasannya di bawah. Topik lain ada di daftar.</p></div>'+selCard();
  h+=infoSections().map(s=>'<details class="acc" data-k="'+s[0]+'"'+(UI.open&&UI.open[s[0]]?' open':'')+'><summary>'+s[1]+'</summary><div class="in">'+s[2]+'</div></details>').join('');
  return h;
}
function bindPanelExtras(){
  $('#panel').addEventListener('toggle',e=>{const d=e.target;if(d.tagName==='DETAILS'&&d.dataset.k){UI.open=UI.open||{};UI.open[d.dataset.k]=d.open}},true);
}
