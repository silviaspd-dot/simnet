'use strict';
/* ================= LAPORAN PDF, BERKAS JSON, VERIFIKASI ================= */
function fnv(s){let h=0x811c9dc5;for(let i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,0x01000193)>>>0}return h.toString(16).padStart(8,'0').toUpperCase()}
function canon(v){return Array.isArray(v)?'['+v.map(canon).join(',')+']':(v&&typeof v==='object'?'{'+Object.keys(v).sort().map(k=>JSON.stringify(k)+':'+canon(v[k])).join(',')+'}':JSON.stringify(v===undefined?null:v))}
function codeFor(o,legacy){
  const pr=typeof o.proyek==='string'?o.proyek:JSON.stringify(o.proyek);
  const arr=[o.nama,o.kelas,o.absen,o.paket,o.mulai,o.selesai,Math.round(o.otomatis*100),o.notes,o.tests];
  if(legacy)return fnv(JSON.stringify(arr.concat([pr]))+AS_SALT);
  let po;try{po=JSON.parse(pr)}catch(e){po=pr}
  return fnv(canon(arr.concat([po]))+AS_SALT);
}
function buildCore(ev){
  const proyek=serialize();
  const skor={otomatis:ev.total,maks:70,kelompok:ev.groups.map(g=>({key:g.key,label:g.label,maks:g.max,poin:g.earned,butir:g.items.map(i=>({t:i.t,w:i.w,f:Math.round(i.f*1000)/1000}))}))};
  const kode=codeFor({nama:AS.id.nama,kelas:AS.id.kelas,absen:AS.id.absen,paket:asesPaket(),mulai:AS.start,selesai:AS.end,otomatis:ev.total,notes:AS.notes,tests:AS.tests,proyek});
  return{skor,kode,proyek};
}
function fileBase(){
  const c=s=>String(s).replace(/[^A-Za-z0-9]+/g,'_').replace(/^_+|_+$/g,'');
  return 'Asesmen_'+c(AS.id.kelas)+'_'+String(AS.id.absen).padStart(2,'0')+'_'+c(AS.id.nama);
}
function buildJSON(){
  const r=AS.result,id=AS.id;
  return JSON.stringify({format:'tjkt-asesmen-v1',identitas:{sekolah:id.sekolah,mapel:id.mapel,nama:id.nama,kelas:id.kelas,absen:id.absen,nis:id.nis},paket:asesPaket(),x:asesX(),
    waktu:{mulai:AS.start,selesai:r.selesai,alokasiMenit:id.durasi,tanggalPelaksanaan:id.tanggal||'',tataTertibDisetujui:id.aturanAt||0},skor:r.skor,jawaban:AS.notes,bukti:AS.tests,webBy:AS.webBy,proyek:JSON.parse(r.proyek),kode:r.kode},null,1);
}
/* ---------- penulis PDF sederhana (Helvetica, tanpa pustaka) ---------- */
const HWR=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const HWB=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
class Pdf{
  constructor(title){this.title=title;this.W=595.28;this.H=841.89;this.ML=44;this.MR=44;this.MT=48;this.MB=56;this.pages=[];this.newPage()}
  newPage(){this.ops=[];this.pages.push(this.ops);this.y=this.MT}
  get cw(){return this.W-this.ML-this.MR}
  san(s){
    s=String(s==null?'':(typeof tr==='function'?tr(s):s)).replace(/[–—]/g,'-').replace(/[‘’]/g,"'").replace(/[“”]/g,'"').replace(/…/g,'...').replace(/•/g,'-').replace(/→/g,'->').replace(/≥/g,'>=').replace(/≤/g,'<=').replace(/×/g,'x').replace(/[\t]/g,' ').replace(/\r/g,'');
    let o='';for(const ch of s){const c=ch.charCodeAt(0);o+=(c===10||(c>=32&&c<=126)||(c>=161&&c<=255))?ch:'?'}
    return o;
  }
  tw(s,size,bold){const t=bold?HWB:HWR;let w=0;for(const ch of s){const c=ch.charCodeAt(0);w+=(c>=32&&c<=126?t[c-32]:556)}return w*size/1000}
  rgb(hex){const h=hex.replace('#','');return [0,2,4].map(i=>(parseInt(h.substr(i,2),16)/255).toFixed(3)).join(' ')}
  pe(s){return s.replace(/\\/g,'\\\\').replace(/\(/g,'\\(').replace(/\)/g,'\\)')}
  text(x,y,s,size,o){
    o=o||{};s=this.san(s);if(s==='')return;
    const w=this.tw(s,size,o.bold);const X=o.align==='right'?x-w:(o.align==='center'?x-w/2:x);
    this.ops.push('BT /'+(o.bold?'F2':'F1')+' '+size+' Tf '+this.rgb(o.color||'#111111')+' rg '+X.toFixed(2)+' '+(this.H-y).toFixed(2)+' Td ('+this.pe(s)+') Tj ET');
  }
  line(x1,y1,x2,y2,o){
    o=o||{};
    this.ops.push((o.w||0.6)+' w '+this.rgb(o.color||'#888888')+' RG '+(o.dash?'['+o.dash+'] 0 d ':'[] 0 d ')+x1.toFixed(2)+' '+(this.H-y1).toFixed(2)+' m '+x2.toFixed(2)+' '+(this.H-y2).toFixed(2)+' l S [] 0 d');
  }
  rect(x,y,w,h,o){
    o=o||{};let op='S';
    if(o.fill&&o.stroke)op='B';else if(o.fill)op='f';
    this.ops.push((o.lw||0.6)+' w '+(o.fill?this.rgb(o.fill)+' rg ':'')+(o.stroke?this.rgb(o.stroke)+' RG ':(op==='S'?this.rgb('#888888')+' RG ':''))+x.toFixed(2)+' '+(this.H-y-h).toFixed(2)+' '+w.toFixed(2)+' '+h.toFixed(2)+' re '+op);
  }
  wrap(s,size,bold,width){
    s=this.san(s);const out=[];
    for(const para of s.split('\n')){
      const words=para.split(' ');let cur='';
      for(let w of words){
        while(this.tw(w,size,bold)>width){let k=w.length;while(k>1&&this.tw(w.slice(0,k),size,bold)>width)k--;if(cur){out.push(cur);cur=''}out.push(w.slice(0,k));w=w.slice(k)}
        const t=cur?cur+' '+w:w;
        if(this.tw(t,size,bold)<=width)cur=t;else{if(cur)out.push(cur);cur=w}
      }
      out.push(cur);
    }
    return out;
  }
  ensure(h){if(this.y+h>this.H-this.MB)this.newPage()}
  para(s,size,o){
    size=size||9.5;o=o||{};const lh=size*1.38,lines=this.wrap(s,size,o.bold,this.cw-(o.indent||0));
    for(const l of lines){this.ensure(lh);this.text(this.ML+(o.indent||0),this.y+size,l,size,o);this.y+=lh}
    this.y+=(o.after==null?4:o.after);
  }
  h1(s){this.ensure(30);this.text(this.ML,this.y+15,s,15,{bold:true,color:'#1b3a8a'});this.y+=24}
  h2(s){this.ensure(34);this.y+=6;this.text(this.ML,this.y+11,s,11.5,{bold:true,color:'#1b3a8a'});this.y+=15;this.line(this.ML,this.y,this.W-this.MR,this.y,{color:'#b8c2d4',w:0.7});this.y+=6}
  table(head,rows,widths,o){
    o=o||{};const size=o.size||8.5,lh=size*1.32,pad=3.5,x0=this.ML;
    const draw=(cells,style)=>{
      const lines=cells.map((c,i)=>this.wrap(c,size,style.bold||(o.boldFirst&&i===0),widths[i]-pad*2));
      const n=Math.max(1,...lines.map(l=>l.length)),h=n*lh+pad*2;
      this.ensure(h);
      if(style.fill)this.rect(x0,this.y,widths.reduce((a,b)=>a+b,0),h,{fill:style.fill});
      let x=x0;
      cells.forEach((c,i)=>{
        lines[i].forEach((l,k)=>this.text(x+pad+(o.align&&o.align[i]==='r'?widths[i]-pad*2:0),this.y+pad+size+k*lh-0.5,l,size,{bold:style.bold||(o.boldFirst&&i===0),color:style.color,align:o.align&&o.align[i]==='r'?'right':undefined}));
        x+=widths[i];
      });
      this.line(x0,this.y+h,x0+widths.reduce((a,b)=>a+b,0),this.y+h,{color:'#c9d1de',w:0.5});
      this.y+=h;
    };
    if(head)draw(head,{bold:true,fill:'#e8eefb'});
    for(const r of rows){if(Array.isArray(r))draw(r,{});else draw(r.cells,r)}
    this.y+=6;
  }
  build(footer){
    const n=this.pages.length;
    this.pages.forEach((ops,i)=>{
      const keep=this.ops;this.ops=ops;
      this.line(this.ML,this.H-40,this.W-this.MR,this.H-40,{color:'#c9d1de',w:0.5});
      this.text(this.ML,this.H-28,footer,7.5,{color:'#566578'});
      this.text(this.W-this.MR,this.H-28,'Halaman '+(i+1)+' dari '+n,7.5,{color:'#566578',align:'right'});
      this.ops=keep;
    });
    const objs=[];
    objs.push('<< /Type /Catalog /Pages 2 0 R >>');
    const kids=this.pages.map((_,i)=>(6+i*2)+' 0 R').join(' ');
    objs.push('<< /Type /Pages /Kids ['+kids+'] /Count '+n+' >>');
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica /Encoding /WinAnsiEncoding >>');
    objs.push('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica-Bold /Encoding /WinAnsiEncoding >>');
    objs.push('<< /Title ('+this.pe(this.san(this.title))+') /Producer (Simulator Jaringan TJKT) >>');
    this.pages.forEach((ops,i)=>{
      const c=ops.join('\n');
      objs.push('<< /Type /Page /Parent 2 0 R /MediaBox [0 0 '+this.W+' '+this.H+'] /Resources << /Font << /F1 3 0 R /F2 4 0 R >> >> /Contents '+(7+i*2)+' 0 R >>');
      objs.push('<< /Length '+c.length+' >>\nstream\n'+c+'\nendstream');
    });
    let out='%PDF-1.4\n';const offs=[];
    objs.forEach((o,i)=>{offs.push(out.length);out+=(i+1)+' 0 obj\n'+o+'\nendobj\n'});
    const xr=out.length;
    out+='xref\n0 '+(objs.length+1)+'\n0000000000 65535 f \n'+offs.map(o=>String(o).padStart(10,'0')+' 00000 n \n').join('')+'trailer\n<< /Size '+(objs.length+1)+' /Root 1 0 R /Info 5 0 R >>\nstartxref\n'+xr+'\n%%EOF\n';
    const u=new Uint8Array(out.length);for(let i=0;i<out.length;i++)u[i]=out.charCodeAt(i)&255;
    return u;
  }
}
const DEVLBL={pc:'PC',laptop:'Laptop',server:'Server',printer:'Printer',switch:'Switch',router:'Router',ap:'Access Point'};
const DEVABR={pc:'PC',laptop:'LP',server:'SV',printer:'PR',switch:'SW',router:'RT',ap:'AP'};
const DEVFILL={pc:'#dbe6fb',laptop:'#dbe6fb',server:'#d4efdf',printer:'#ececec',switch:'#e4defa',router:'#fde7c8',ap:'#d5eef1'};
const CABHEX={straight:'#2a6bdb',cross:'#d9731a',console:'#0e98a8',fiber:'#b58500',wifi:'#7a5ad0'};
function drawTopo(pdf,snap,h){
  pdf.ensure(h+10);
  const x0=pdf.ML,y0=pdf.y,w=pdf.cw;
  pdf.rect(x0,y0,w,h,{fill:'#f6f8fb',stroke:'#c9d1de'});
  const devs=snap.devices;
  if(!devs.length){pdf.text(x0+w/2,y0+h/2,'Kanvas kosong',9,{align:'center',color:'#566578'});pdf.y+=h+8;return}
  let mnx=1e9,mxx=-1e9,mny=1e9,mxy=-1e9;
  for(const d of devs){mnx=Math.min(mnx,d.x);mxx=Math.max(mxx,d.x);mny=Math.min(mny,d.y);mxy=Math.max(mxy,d.y)}
  const bw=Math.max(1,mxx-mnx),bh=Math.max(1,mxy-mny),padX=48,padT=26,padB=56;
  const s=Math.min((w-padX*2)/bw,(h-padT-padB)/bh,1.3);
  const ox=x0+w/2-((mnx+mxx)/2)*s,oy=y0+padT+(h-padT-padB)/2-((mny+mxy)/2)*s;
  const P2=id=>{const d=devs.find(q=>q.id===id);return d?[ox+d.x*s,oy+d.y*s]:null};
  for(const l of snap.links||[]){
    const a=P2(l.a.dev),b=P2(l.b.dev);if(!a||!b)continue;
    pdf.line(a[0],a[1],b[0],b[1],{w:1.4,color:l.plugged===false?'#8a95a4':CABHEX[l.cable],dash:(l.plugged===false||l.cable==='console'||l.cable==='wifi')?'2 3':(l.cable==='cross'?'5 3':null)});
  }
  for(const d of devs){
    const p=P2(d.id);
    pdf.rect(p[0]-17,p[1]-11,34,22,{fill:DEVFILL[d.type],stroke:'#333333',lw:0.8});
    pdf.text(p[0],p[1]+3,DEVABR[d.type],8,{bold:true,align:'center',color:'#222222'});
    pdf.text(p[0],p[1]+22,d.name,7,{align:'center',bold:true});
    const ip=d.host?d.host.ip:(d.type==='router'?((Object.values(d.ifaces).find(f=>f.ip)||{}).ip||''):(d.type==='ap'?d.ssid:''));
    if(ip)pdf.text(p[0],p[1]+30,ip,6.2,{align:'center',color:'#566578'});
  }
  let lx=x0+8;const ly=y0+h-7;
  for(const[k,lab]of[['straight','Straight'],['cross','Crossover'],['console','Console'],['fiber','Fiber'],['wifi','Nirkabel']]){
    pdf.line(lx,ly-2.5,lx+16,ly-2.5,{w:1.4,color:CABHEX[k],dash:k==='cross'?'5 3':(k==='console'||k==='wifi'?'2 3':null)});
    pdf.text(lx+20,ly,lab,6.8,{color:'#444444'});lx+=36+pdf.tw(lab,6.8);
  }
  pdf.y+=h+8;
}
function buildReport(){
  const r=AS.result,id=AS.id,p=asesPaket(),x=asesX(),info=paketInfo(p,x),snap=JSON.parse(r.proyek);
  const pdf=new Pdf('Laporan Asesmen Praktik - '+id.nama);
  const dur=Math.max(0,Math.round((r.selesai-AS.start)/60000));
  const dt=ms=>new Date(ms).toLocaleString('id-ID',{day:'2-digit',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'});
  pdf.text(pdf.ML,pdf.y+14,'LAPORAN ASESMEN PRAKTIK',17,{bold:true,color:'#1b3a8a'});pdf.y+=22;
  pdf.para('Sumatif Akhir Semester Ganjil - Kelas X - Pembelajaran Berbasis Proyek (PjBL)',10,{color:'#333333',after:1});
  pdf.para(id.sekolah+' - '+id.mapel,9.5,{color:'#566578',after:6});
  pdf.h2('Identitas');
  pdf.table(null,[['Nama',id.nama],['Kelas',id.kelas],['Nomor absen',String(id.absen)],['NIS',id.nis||'-'],['Paket proyek','Paket '+p+': '+info.title+' ('+info.tingkat+')'],['Jaringan siswa',p==='F'?'10.'+x+'.10.0/24, 10.'+x+'.20.0/24, link 192.168.'+x+'.0/30 dan .4/30':'192.168.'+x+'.0/24'+(['A','C','E'].includes(p)?' dan 192.168.'+(x+100)+'.0/24':'')],['Tanggal pelaksanaan',asTglFmt(id.tanggal)||'-'],['Tata tertib disetujui',id.aturanAt?dt(id.aturanAt):'-'],['Mulai',dt(AS.start)],['Selesai',dt(r.selesai)],['Waktu dipakai',dur+' menit dari alokasi '+id.durasi+' menit']],[110,pdf.cw-110],{boldFirst:true,size:9});
  pdf.h2('Ringkasan nilai');
  const bw=(pdf.cw-16)/3;pdf.ensure(54);
  [['Nilai otomatis',fmt1(r.skor.otomatis)+' / 70'],['Nilai guru','........ / 30'],['Nilai akhir','........ / 100']].forEach((b,i)=>{
    const bx=pdf.ML+i*(bw+8);pdf.rect(bx,pdf.y,bw,44,{fill:i===0?'#e8eefb':'#ffffff',stroke:'#b8c2d4'});
    pdf.text(bx+8,pdf.y+14,b[0],8.5,{color:'#566578'});pdf.text(bx+8,pdf.y+35,b[1],i===0?16:13,{bold:true,color:i===0?'#1b3a8a':'#222222'});
  });
  pdf.y+=52;
  pdf.para('Kode verifikasi: '+r.kode+'. Kode ini dicocokkan dengan berkas JSON saat guru memeriksa.',8.5,{color:'#566578'});
  pdf.h2('Rincian penilaian otomatis');
  const rows=[];
  for(const g of r.skor.kelompok){
    rows.push({cells:[g.label,'',fmt1(g.poin)+' / '+g.maks],bold:true,fill:'#f1f4fa'});
    for(const b of g.butir)rows.push(['   '+b.t,b.f>=0.999?'Sesuai':(b.f>0?'Sebagian':'Belum'),'']);
  }
  pdf.table(['Aspek dan butir','Hasil','Poin'],rows,[pdf.cw-150,70,80],{align:['l','l','r']});
  pdf.h2('Jawaban tertulis');
  for(const f of NOTE_FIELDS){pdf.para(f[1],9.5,{bold:true,after:1});pdf.para(String(AS.notes[f[0]]).trim()||'(tidak diisi)',9.5,{color:String(AS.notes[f[0]]).trim()?'#111111':'#8a95a4',after:7})}
  pdf.h2('Topologi jaringan');
  drawTopo(pdf,snap,270);
  pdf.h2('Daftar kabel');
  pdf.table(['Dari','Port','Ke','Port','Jenis','Keterangan'],snap.links.length?snap.links.map(l=>{const a=snap.devices.find(d=>d.id===l.a.dev),b=snap.devices.find(d=>d.id===l.b.dev);return[a.name,short(l.a.port),b.name,short(l.b.port),CABLES[l.cable].label,l.plugged===false?'Dicabut':'Terpasang']}):[['(tidak ada kabel)','','','','','']],[80,80,80,80,90,pdf.cw-410],{size:8});
  pdf.h2('Tabel alamat IP');
  const ipRows=[];
  for(const d of snap.devices){
    if(d.host)ipRows.push([d.name,DEVLBL[d.type],d.host.ip||'-',d.host.mask||'-',d.host.gw||'-']);
    else if(d.type==='router'){const fs=Object.keys(d.ifaces).filter(k=>d.ifaces[k].ip);if(!fs.length)ipRows.push([d.name,'Router','-','-','-']);for(const k of fs)ipRows.push([d.name+' '+short(k),'Router',d.ifaces[k].ip,d.ifaces[k].mask,d.ifaces[k].shut?'interface shutdown':'aktif']);for(const k of Object.keys(d.subs||{})){const q=d.subs[k];ipRows.push([d.name+' '+short(k),'Subinterface',q.ip||'-',q.mask||'-','dot1q '+q.vlan+(q.shut?', shutdown':'')])}if(d.rip&&d.rip.on)ipRows.push([d.name,'RIP','versi '+d.rip.version,'-','network '+(d.rip.networks.join(', ')||'-')+(d.rip.autoSum===false?'; no auto-summary':'')+((d.rip.passive||[]).length?'; passive '+d.rip.passive.map(short).join(', '):'')])}
    else if(d.type==='switch'){ipRows.push([d.name,'Switch',d.svi.ip||'-',d.svi.mask||'-',d.gw||'-']);const vs=Object.keys(d.vlans).filter(k=>k!=='1');for(const v of vs){const ps=Object.keys(d.ifaces).filter(k=>d.ifaces[k].mode==='access'&&d.ifaces[k].vlan===+v).map(short);ipRows.push([d.name+' VLAN '+v,'VLAN',d.vlans[v],'-',ps.join(', ')||'-'])}for(const k of Object.keys(d.ifaces).filter(k=>d.ifaces[k].mode==='trunk'))ipRows.push([d.name+' '+short(k),'Trunk','native '+(d.ifaces[k].native||1),'-','allowed '+allowedText(d.ifaces[k])])}
    else if(d.type==='ap')ipRows.push([d.name,'Access Point','SSID '+d.ssid,'-','-']);
  }
  pdf.table(['Perangkat','Jenis','IP address / info','Mask','Gateway / keterangan'],ipRows.length?ipRows:[['(kosong)','','','','']],[110,70,120,100,pdf.cw-400],{size:8});
  pdf.h2('Bukti pengujian');
  pdf.table(['Waktu','Dari','Ke','Hasil'],AS.tests.length?AS.tests.slice().reverse().map(t=>[t.t,t.dari,t.ke,t.ok?'Berhasil':'Gagal']):[['(belum ada pengujian)','','','']],[80,110,pdf.cw-270,80],{size:8});
  pdf.h2('Lembar penilaian guru');
  pdf.table(['Aspek','Maks','Skor','Catatan'],[['Rancangan','10','',''],['Analisis pengujian dan kendala','8','',''],['Dokumentasi dan refleksi','7','',''],['Sikap kerja (mandiri, jujur, tertib)','5','',''],{cells:['Jumlah nilai guru','30','',''],bold:true}],[200,45,60,pdf.cw-305],{size:9});
  pdf.para('Saya menyatakan bahwa pekerjaan ini adalah hasil kerja saya sendiri. - '+id.nama,9,{after:2});
  return pdf.build('Asesmen Praktik PjBL | '+id.nama+' | '+id.kelas+' | Paket '+p+' | Kode '+r.kode);
}
/* ---------- simpan berkas ---------- */
async function getDownloads(){try{return(window.claude&&claude.use)?await claude.use('downloads'):null}catch(e){return null}}
function nativeSave(name,data,mime){
  const blob=new Blob([data],{type:mime});
  if(navigator.msSaveBlob){navigator.msSaveBlob(blob,name);return true}
  const u=URL.createObjectURL(blob),a=document.createElement('a');
  a.href=u;a.download=name;a.rel='noopener';a.style.display='none';document.body.appendChild(a);a.click();
  setTimeout(()=>{URL.revokeObjectURL(u);a.remove()},4000);
  return true;
}
async function asSave(kind){
  if(!AS.result)return;
  const name=fileBase()+(kind==='pdf'?'.pdf':'.json');
  let data;
  try{data=kind==='pdf'?buildReport():buildJSON()}catch(e){AS.dlmsg='Berkas gagal dibuat: '+(e&&e.message||'galat');renderPanel();return}
  const dl=await getDownloads();
  try{
    if(dl)await dl.save({filename:name,data});
    else nativeSave(name,data,kind==='pdf'?'application/pdf':'application/json');
    AS.saved[kind]=true;AS.dlmsg=(AS.saved.pdf&&AS.saved.json)?'Kedua berkas sudah disimpan. Unggah ke Google Classroom.':'Berkas disimpan. Simpan juga berkas yang satunya lagi.';
    saveAses();toast('Berkas disimpan.','good');
  }catch(e){
    const c=e&&e.code;
    if(c==='declined')AS.dlmsg='Penyimpanan dibatalkan. Tekan tombolnya lagi bila ingin menyimpan.';
    else{
      try{nativeSave(name,data,kind==='pdf'?'application/pdf':'application/json');AS.saved[kind]=true;saveAses();AS.dlmsg='Berkas disimpan.'}
      catch(e2){
        AS.dlmsg='Berkas belum tersimpan. Coba lagi'+(kind==='json'?' atau salin teksnya.':'.');
        if(kind==='json')showDlg(dlgShell('Salin teks proyek','<p class="small muted">Simpan teks berikut ke berkas bernama '+esc(name)+', lalu unggah ke Classroom.</p><textarea id="iotxt" rows="12" readonly>'+esc(buildJSON())+'</textarea>'),true);
      }
    }
  }
  renderPanel();
}
PA.assavepdf=()=>asSave('pdf');
PA.assavejson=()=>asSave('json');
PA.asverify=()=>{
  if(AS.phase==='run'){toast('Selesaikan atau batalkan asesmen yang sedang berjalan dulu.','warn');return}
  const f=$('#as-file');if(f)f.click();
};
/* ---------- verifikasi berkas siswa (guru) ---------- */
const GURU=[['g1','Rancangan',10],['g2','Analisis pengujian dan kendala',8],['g3','Dokumentasi dan refleksi',7],['g4','Sikap kerja',5]];
async function verifyFile(file){
  let txt;try{txt=await file.text()}catch(e){toast('Berkas tidak bisa dibaca.','bad');return}
  let o;try{o=JSON.parse(txt)}catch(e){toast('Berkas bukan JSON yang valid.','bad');return}
  verifyObj(o);
}
function verifyObj(o){
  if(!o||o.format!=='tjkt-asesmen-v1'||!o.identitas||!o.proyek||!o.skor||!Array.isArray(o.skor.kelompok)){toast('Ini bukan berkas asesmen dari simulator ini.','bad');return}
  const id=o.identitas,notes=o.jawaban||{},tests=Array.isArray(o.bukti)?o.bukti:[],w=o.waktu||{};
  const kode=codeFor({nama:id.nama,kelas:id.kelas,absen:id.absen,paket:o.paket,mulai:w.mulai,selesai:w.selesai,otomatis:o.skor.otomatis,notes,tests,proyek:JSON.stringify(o.proyek)});
  pushUndo();
  const ld=loadObj(o.proyek);
  if(!ld.ok){RT.undo.pop();toast(ld.msg,'bad');return}
  UI.sel=null;afterChange();fitView();
  const ev=evalAses({x:parseInt(o.x)||0,paket:o.paket,nama:id.nama,tests,webBy:Array.isArray(o.webBy)?o.webBy:[]});
  AS.vtotal=ev.total;
  const utuh=kode===o.kode||codeFor({nama:id.nama,kelas:id.kelas,absen:id.absen,paket:o.paket,mulai:w.mulai,selesai:w.selesai,otomatis:o.skor.otomatis,notes,tests,proyek:JSON.stringify(o.proyek)},true)===o.kode,sama=Math.abs(ev.total-o.skor.otomatis)<0.06;
  const info=paketInfo(o.paket,parseInt(o.x)||0)||{title:'-'};
  const used=w.selesai&&w.mulai?Math.round((w.selesai-w.mulai)/60000):null;
  let h='<div class="row"><span class="pill '+(utuh?'good':'bad')+'">'+(utuh?'Kode verifikasi cocok':'Isi berkas berubah')+'</span><span class="pill '+(sama?'good':'bad')+'">'+(sama?'Skor hitung ulang sama':'Skor hitung ulang berbeda')+'</span></div>';
  h+='<table class="t"><tr><th>Nama</th><td>'+esc(id.nama)+'</td><th>Kelas</th><td>'+esc(id.kelas)+'</td></tr><tr><th>Absen</th><td>'+esc(id.absen)+'</td><th>NIS</th><td>'+esc(id.nis||'-')+'</td></tr><tr><th>Paket</th><td colspan="3">'+esc(o.paket)+': '+esc(info.title)+(used!=null?' · waktu dipakai '+used+' menit dari '+esc(w.alokasiMenit)+'':'')+'</td></tr></table>';
  h+='<table class="t"><tr><th>Aspek</th><th style="text-align:right">Tersimpan</th><th style="text-align:right">Hitung ulang</th></tr>'+ev.groups.map((g,i)=>{const sv=o.skor.kelompok[i];return'<tr><td>'+esc(g.label)+'</td><td class="mono" style="text-align:right">'+fmt1(sv?sv.poin:0)+'</td><td class="mono" style="text-align:right">'+fmt1(g.earned)+' / '+g.max+'</td></tr>'}).join('')+'<tr><th>Total otomatis</th><th class="mono" style="text-align:right">'+fmt1(o.skor.otomatis)+'</th><th class="mono" style="text-align:right">'+fmt1(ev.total)+' / 70</th></tr></table>';
  h+='<div class="card"><h3>Jawaban tertulis</h3>'+NOTE_FIELDS.map(f=>'<p class="small"><b>'+esc(f[1])+'</b><br>'+(esc(notes[f[0]]||'').replace(/\n/g,'<br>')||'<span class="muted">(tidak diisi)</span>')+'</p>').join('')+'</div>';
  h+='<div class="card"><h3>Bukti pengujian ('+tests.length+')</h3>'+(tests.length?'<table class="t">'+tests.slice(0,15).map(t=>'<tr><td class="mono">'+esc(t.t)+'</td><td>'+esc(t.dari)+' → '+esc(t.ke)+'</td><td>'+(t.ok?'Berhasil':'Gagal')+'</td></tr>').join('')+'</table>':'<p class="small muted">Tidak ada.</p>')+'</div>';
  h+='<div class="card"><h3>Nilai guru</h3><div class="g2">'+GURU.map(g=>'<div class="fld"><label for="gs-'+g[0]+'">'+g[1]+' (maks '+g[2]+')</label><input type="number" id="gs-'+g[0]+'" data-gs="'+g[0]+'" min="0" max="'+g[2]+'" step="0.5" value="0"></div>').join('')+'</div><p style="margin:8px 0 0"><b>Nilai akhir: <span id="as-gtotal" class="mono">'+fmt1(ev.total)+'</span> / 100</b></p><p class="small muted">Jaringan siswa sekarang tampil di kanvas dan bisa diuji. Tombol Urungkan mengembalikan kanvas Anda.</p></div>';
  showDlg(dlgShell('Periksa berkas: '+esc(id.nama),h));
}
function asVerifyTotal(){
  let s=0;for(const g of GURU){const el=$('#gs-'+g[0]);if(el){let v=parseFloat(el.value);if(!(v>=0))v=0;s+=Math.min(v,g[2])}}
  const t=$('#as-gtotal');if(t)t.textContent=fmt1((AS.vtotal||0)+s);
}
/* ---------- inisialisasi ---------- */
function asesInit(){
  loadGP();loadAses();
  asDlgActions();gpDialog();
  const rb=$('#b-role');if(rb)rb.onclick=exitGuru;
  const f=$('#as-file');if(f)f.addEventListener('change',e=>{const fl=e.target.files&&e.target.files[0];e.target.value='';if(fl)verifyFile(fl)});
  if(AS.phase==='run')UI.tab='ases';
  applyRole();
  setInterval(()=>{asesTick();const l=$('#gp-left');if(l&&AS.phase==='run')l.textContent=fmtT(asesLeft())},1000);asesTick();
}
