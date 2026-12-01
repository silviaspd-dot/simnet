'use strict';
/* ================= MODEL ================= */
const TYPES={pc:{label:'PC',cls:'A',host:1},laptop:{label:'Laptop',cls:'A',host:1},server:{label:'Server',cls:'A',host:1},printer:{label:'Printer',cls:'A',host:1},switch:{label:'Switch',cls:'B'},router:{label:'Router',cls:'A'},ap:{label:'Access Point',cls:'A'}};
const CABLES={
  straight:{label:'Straight-through',media:'copper'},
  cross:{label:'Crossover',media:'copper'},
  console:{label:'Console (rollover)',media:'console'},
  fiber:{label:'Fiber optik',media:'fiber'},
  wifi:{label:'Nirkabel',media:'wireless'}
};
const MEDIA_NAME={copper:'port tembaga RJ-45',fiber:'port fiber (SFP)',console:'port console',wireless:'radio nirkabel'};
const S={devices:[],links:[],uid:0,lid:0,settings:{strict:true,snap:true,labels:true}};
const RT={arp:{},cli:{},term:{},undo:[],redo:[]};
const isHost=t=>!!(TYPES[t]&&TYPES[t].host);
const dev=id=>S.devices.find(d=>d.id===id);
const clsOf=t=>TYPES[t].cls;
const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
const short=n=>String(n).replace('GigabitEthernet','Gi').replace('FastEthernet','Fa').replace('Wireless','Wl').replace('Console','Con');
const mkMac=n=>{const h=(0x1A00+n*0x2F1).toString(16).toUpperCase().padStart(4,'0').slice(-4);const g=(0x5C00+n*0x1B7).toString(16).toUpperCase().padStart(4,'0').slice(-4);return '00D0.'+h+'.'+g};
function mkPorts(t){
  const P=(n,m,multi)=>({n,m,multi:!!multi});
  if(t==='pc')return[P('FastEthernet0','copper'),P('RS232','console')];
  if(t==='laptop')return[P('FastEthernet0','copper'),P('Wireless0','wireless'),P('RS232','console')];
  if(t==='server'||t==='printer')return[P('FastEthernet0','copper')];
  if(t==='switch'){const a=[];for(let i=1;i<=8;i++)a.push(P('FastEthernet0/'+i,'copper'));a.push(P('GigabitEthernet0/1','copper'),P('GigabitEthernet0/2','fiber'),P('Console','console'));return a}
  if(t==='router')return[P('GigabitEthernet0/0','copper'),P('GigabitEthernet0/1','copper'),P('GigabitEthernet0/2','fiber'),P('Console','console')];
  return[P('Port0','copper'),P('Wireless0','wireless',true)];
}
function blankDevice(t,id,n){
  const d={id,type:t,name:t,x:0,y:0,power:true,ports:mkPorts(t),ifaces:{},mac:mkMac(n)};
  for(const p of d.ports)if(p.m==='copper'||p.m==='fiber')d.ifaces[p.n]={ip:'',mask:'',shut:t==='router',mode:'access',vlan:1,desc:'',allowed:null,native:1};
  if(isHost(t))d.host={ip:'',mask:'',gw:'',dns:''};
  if(t==='switch'){d.vlans={1:'default'};d.svi={ip:'',mask:'',shut:false};d.gw=''}
  if(t==='router'){d.routes=[];d.subs={};d.rip=null}
  if(t==='server')d.http={on:true,page:'Halo! Ini halaman web dari Server.'};
  if(t==='ap')d.ssid='TJKT-LAB';
  return d;
}
function autoName(t){const base={pc:'PC',laptop:'Laptop',server:'Server',printer:'Printer',switch:'Switch',router:'Router',ap:'AP'}[t];let i=0;while(S.devices.some(d=>d.name===base+i))i++;return base+i}
function newDevice(t,x,y,name){const n=++S.uid;const d=blankDevice(t,'d'+n,n);d.x=x;d.y=y;d.name=name||autoName(t);S.devices.push(d);return d}
const linksAt=(did,pn)=>S.links.filter(l=>(l.a.dev===did&&l.a.port===pn)||(l.b.dev===did&&l.b.port===pn));
const linkAt=(did,pn)=>linksAt(did,pn)[0];
const otherEnd=(l,did,pn)=>(l.a.dev===did&&l.a.port===pn)?l.b:l.a;
function removeLink(id){S.links=S.links.filter(l=>l.id!==id)}
function removeDevice(id){S.links=S.links.filter(l=>l.a.dev!==id&&l.b.dev!==id);S.devices=S.devices.filter(d=>d.id!==id);delete RT.cli[id];delete RT.arp[id]}
function freePort(d,media){return d.ports.find(p=>p.m===media&&(p.multi||!linksAt(d.id,p.n).length))}

function cableOK(l){
  if(l.cable!=='straight'&&l.cable!=='cross')return true;
  if(!S.settings.strict)return true;
  const same=clsOf(dev(l.a.dev).type)===clsOf(dev(l.b.dev).type);
  return l.cable==='cross'?same:!same;
}
function portAdmin(d,pn){if(!d.power)return false;const f=d.ifaces[pn];if(f&&!isHost(d.type)&&f.shut)return false;return true}
function linkUp(l){const a=dev(l.a.dev),b=dev(l.b.dev);return !!a&&!!b&&l.plugged!==false&&cableOK(l)&&portAdmin(a,l.a.port)&&portAdmin(b,l.b.port)}
function linkState(l){
  const a=dev(l.a.dev),b=dev(l.b.dev);
  if(l.plugged===false)return 'unplugged';
  if(!cableOK(l))return 'badcable';
  if(!(portAdmin(a,l.a.port)&&portAdmin(b,l.b.port)))return 'down';
  return 'up';
}
const ifaceUp=(d,pn)=>linksAt(d.id,pn).some(linkUp)&&portAdmin(d,pn);
/* subinterface router (router-on-a-stick): d.subs[nama]={parent,vlan,ip,mask,shut,desc} */
const ifObj=(d,pn)=>(d.ifaces&&d.ifaces[pn])||(d.subs&&d.subs[pn])||null;
const isSub=(d,pn)=>!!(d.subs&&d.subs[pn]);
function ifUp(d,pn){
  const s=d.subs&&d.subs[pn];
  if(s){const pf=d.ifaces[s.parent];return !!pf&&!pf.shut&&!s.shut&&s.vlan>0&&ifaceUp(d,s.parent)}
  return ifaceUp(d,pn);
}
const ifNames=d=>d.ports.filter(p=>d.ifaces[p.n]).map(p=>p.n).concat(d.subs?Object.keys(d.subs).sort():[]);
/* daftar VLAN yang diizinkan di trunk: null = semua, {inc:[..]} atau {exc:[..]} */
function vlanOK(f,v){const a=f.allowed;if(!a)return true;if(a.inc)return a.inc.includes(v);if(a.exc)return !a.exc.includes(v);return true}
function vlanRange(list){
  const a=[...new Set(list)].sort((x,y)=>x-y),o=[];
  for(let i=0;i<a.length;){let j=i;while(j+1<a.length&&a[j+1]===a[j]+1)j++;o.push(j>i?a[i]+'-'+a[j]:String(a[i]));i=j+1}
  return o.join(',')||'none';
}
function allowedText(f){
  const a=f.allowed;if(!a)return'1-4094';
  if(a.inc)return vlanRange(a.inc);
  const ex=new Set(a.exc),l=[];for(let i=1;i<=4094;i++)if(!ex.has(i))l.push(i);return vlanRange(l);
}
function connectPorts(cable,a,b){
  const da=dev(a.dev),db=dev(b.dev);
  if(!da||!db)return{ok:false,msg:'Perangkat tidak ditemukan.'};
  if(da.id===db.id)return{ok:false,msg:'Kabel tidak bisa menghubungkan perangkat ke dirinya sendiri.'};
  const pa=da.ports.find(p=>p.n===a.port),pb=db.ports.find(p=>p.n===b.port);
  if(!pa||!pb)return{ok:false,msg:'Port tidak ada.'};
  const media=CABLES[cable].media;
  for(const [d,p] of [[da,pa],[db,pb]]){
    if(p.m!==media)return{ok:false,mistake:1,msg:CABLES[cable].label+' tidak cocok dengan '+short(p.n)+' di '+d.name+': itu '+MEDIA_NAME[p.m]+', sedangkan kabel ini untuk '+MEDIA_NAME[media]+'.'};
    if(!p.multi&&linksAt(d.id,p.n).length)return{ok:false,msg:short(p.n)+' di '+d.name+' sudah terpakai. Cabut kabelnya dulu.'};
  }
  if(cable==='console'){
    const ok=(pa.n==='RS232'&&pb.n==='Console')||(pa.n==='Console'&&pb.n==='RS232');
    if(!ok)return{ok:false,mistake:1,msg:'Kabel console menghubungkan port RS232 komputer ke port Console milik switch atau router.'};
  }
  if(cable==='wifi'){
    const ok=(da.type==='ap')!==(db.type==='ap');
    if(!ok)return{ok:false,mistake:1,msg:'Koneksi nirkabel di simulator ini menghubungkan Laptop ke Access Point.'};
  }
  const l={id:'l'+(++S.lid),a:{dev:da.id,port:pa.n},b:{dev:db.id,port:pb.n},cable,plugged:true};
  S.links.push(l);
  let warn=null;
  if(!cableOK(l)){
    const same=clsOf(da.type)===clsOf(db.type);
    warn=(same?da.name+' dan '+db.name+' sejenis, sehingga butuh kabel crossover.':da.name+' dan '+db.name+' berbeda jenis, sehingga butuh kabel straight-through.')+' Link merah sampai jenis kabel diganti.';
  }
  return{ok:true,link:l,warn};
}

/* ================= IP ================= */
function ip2n(s){const m=/^(\d{1,3})\.(\d{1,3})\.(\d{1,3})\.(\d{1,3})$/.exec(String(s||'').trim());if(!m)return null;const o=m.slice(1).map(Number);if(o.some(x=>x>255))return null;return((o[0]*16777216)+(o[1]<<16)+(o[2]<<8)+o[3])>>>0}
const n2ip=n=>[(n>>>24)&255,(n>>>16)&255,(n>>>8)&255,n&255].join('.');
function maskOK(m){const n=ip2n(m);if(n===null)return false;const inv=(~n)>>>0;return((inv&(inv+1))>>>0)===0}
function cidr(m){const n=ip2n(m);let c=0;for(let i=31;i>=0;i--){if((n>>>i)&1)c++;else break}return c}
const maskFromCidr=c=>c<=0?'0.0.0.0':n2ip((0xFFFFFFFF<<(32-c))>>>0);
function sameNet(a,b,m){const x=ip2n(a),y=ip2n(b),k=ip2n(m);if(x===null||y===null||k===null)return false;return((x&k)>>>0)===((y&k)>>>0)}
const netOf=(ip,m)=>n2ip((ip2n(ip)&ip2n(m))>>>0);

/* ================= L2 / L3 ENGINE ================= */
function egressPorts(d){return d.ports.filter(p=>(p.m==='copper'||p.m==='wireless')&&linksAt(d.id,p.n).some(linkUp)).map(p=>p.n)}
function l2Reach(sid,sport){
  const out=[],seen=new Set(),q=[];
  const S0=dev(sid);if(!S0||!S0.power)return out;
  const push=(from,fport,tag,path)=>{
    for(const l of linksAt(from,fport)){
      if(!linkUp(l)||l.cable==='console')continue;
      const o=otherEnd(l,from,fport);
      q.push({dev:o.dev,port:o.port,tag,path:path.concat(o.dev),lk:l.id});
    }
  };
  if(sport==='Vlan1'){
    if(!S0.vlans||!S0.vlans[1])return out;
    for(const p of S0.ports){if(p.m==='console')continue;const f=S0.ifaces[p.n];if(!f)continue;
      if(f.mode==='trunk'){if(vlanOK(f,1))push(sid,p.n,(f.native||1)===1?null:1,[sid])}else if(f.vlan===1)push(sid,p.n,null,[sid])}
  }else if(S0.type==='router'&&S0.subs&&S0.subs[sport]){const sb=S0.subs[sport];push(sid,sb.parent,sb.vlan,[sid])}
  else push(sid,sport,null,[sid]);
  let guard=0;
  while(q.length&&guard++<4000){
    const it=q.shift(),d=dev(it.dev);if(!d||!d.power)continue;
    const key=it.dev+'|'+it.port+'|'+it.tag+'|'+it.lk;if(seen.has(key))continue;seen.add(key);
    if(d.type==='router'){
      if(d.id===sid)continue;
      if(it.tag==null)out.push({dev:d.id,port:it.port,path:it.path});
      else{const sn=Object.keys(d.subs||{}).find(n=>d.subs[n].parent===it.port&&d.subs[n].vlan===it.tag);if(sn)out.push({dev:d.id,port:sn,path:it.path})}
      continue;
    }
    if(isHost(d.type)){if(it.tag==null&&d.id!==sid)out.push({dev:d.id,port:it.port,path:it.path});continue}
    if(d.type==='switch'){
      const ing=d.ifaces[it.port];if(!ing)continue;
      let v;
      if(ing.mode==='trunk'){v=(it.tag==null?(ing.native||1):it.tag);if(!vlanOK(ing,v))continue}else{if(it.tag!=null)continue;v=ing.vlan}
      if(!d.vlans[v])continue;
      if(v===1&&d.svi.ip&&!d.svi.shut&&d.id!==sid)out.push({dev:d.id,port:'Vlan1',path:it.path});
      for(const p of d.ports){
        if(p.n===it.port||p.m==='console')continue;
        const f=d.ifaces[p.n];if(!f)continue;
        let t;if(f.mode==='trunk'){if(!vlanOK(f,v))continue;t=(v===(f.native||1)?null:v)}else if(f.vlan===v)t=null;else continue;
        push(d.id,p.n,t,it.path);
      }
    }else if(d.type==='ap'){
      for(const p of d.ports)for(const l of linksAt(d.id,p.n)){
        if(l.id===it.lk||!linkUp(l)||l.cable==='console')continue;
        const o=otherEnd(l,d.id,p.n);
        q.push({dev:o.dev,port:o.port,tag:it.tag,path:it.path.concat(o.dev),lk:l.id});
      }
    }
  }
  return out;
}
function ownsIpAt(d,port,ip){
  if(!d||ip2n(ip)===null)return false;
  if(isHost(d.type))return d.host.ip===ip;
  if(d.type==='router'){const f=ifObj(d,port);if(!f||f.ip!==ip||f.shut)return false;if(isSub(d,port)&&d.ifaces[f.parent].shut)return false;return true}
  if(d.type==='switch')return port==='Vlan1'&&d.svi.ip===ip&&!d.svi.shut;
  return false;
}
function ownsIp(d,ip){
  if(ip2n(ip)===null)return false;
  if(isHost(d.type))return d.host.ip===ip;
  if(d.type==='router')return ifNames(d).some(n=>{const f=ifObj(d,n);return f&&f.ip===ip&&!f.shut&&ifUp(d,n)});
  if(d.type==='switch')return d.svi.ip===ip&&!d.svi.shut;
  return false;
}
function ipAt(d,port){
  if(isHost(d.type))return d.host.ip;
  if(d.type==='router'){const f=ifObj(d,port);return f?f.ip:''}
  if(d.type==='switch')return d.svi.ip;
  return '';
}
function connected(d,ip){
  let best=null;
  for(const n of ifNames(d)){
    const f=ifObj(d,n);
    if(!f||ip2n(f.ip)===null||!maskOK(f.mask)||f.shut||!ifUp(d,n))continue;
    if(sameNet(f.ip,ip,f.mask)){const len=cidr(f.mask);if(!best||len>best.len)best={port:n,len}}
  }
  return best;
}
function routeFor(d,dst){
  if(isHost(d.type)){
    const h=d.host;
    if(ip2n(h.ip)===null||!maskOK(h.mask))return{err:'IP address atau subnet mask belum diisi dengan benar',local:true};
    if(sameNet(h.ip,dst,h.mask))return{next:dst,direct:true};
    if(ip2n(h.gw)!==null&&sameNet(h.ip,h.gw,h.mask))return{next:h.gw,direct:false};
    return{err:'tujuan berbeda subnet dan default gateway belum diisi atau salah',local:true};
  }
  if(d.type==='router'){
    const c=connected(d,dst);
    if(c)return{port:c.port,next:dst,direct:true};
    let rb=null;
    for(const r of d.routes)if(sameNet(r.net,dst,r.mask)){const len=cidr(r.mask);if(!rb||len>rb.len)rb={via:r.via,len,ad:1}}
    for(const r of ripRoutesFor(d))if(sameNet(r.net,dst,r.mask)){const len=cidr(r.mask);if(!rb||len>rb.len||(len===rb.len&&rb.ad>120))rb={via:r.via,len,ad:120}}
    if(!rb)return{err:'tidak ada rute ke jaringan tujuan di tabel routing'};
    const c2=connected(d,rb.via);
    if(!c2)return{err:'next-hop '+rb.via+' tidak berada di jaringan yang terhubung langsung'};
    return{port:c2.port,next:rb.via,direct:false};
  }
  if(d.type==='switch'){
    const s=d.svi;
    if(ip2n(s.ip)===null||!maskOK(s.mask)||s.shut)return{err:'interface VLAN 1 belum punya IP atau masih shutdown',local:true};
    if(sameNet(s.ip,dst,s.mask))return{port:'Vlan1',next:dst,direct:true};
    if(ip2n(d.gw)!==null&&sameNet(s.ip,d.gw,s.mask))return{port:'Vlan1',next:d.gw,direct:false};
    return{err:'default gateway belum diisi',local:true};
  }
  return{err:'perangkat ini tidak bisa mengirim paket IP',local:true};
}
/* ================= RIP v1/v2 (routing dinamis) ================= */
const classfulMask=ip=>{const a=(ip2n(ip)||0)>>>24;return a<128?'255.0.0.0':a<192?'255.255.0.0':'255.255.255.0'};
const classfulNet=ip=>netOf(ip,classfulMask(ip));
const RIPC={key:null,tbl:{}};
function ripKey(){return JSON.stringify([S.links.map(l=>[l.a,l.b,l.plugged,l.cable]),S.devices.filter(d=>d.type==='router'||d.type==='switch'||d.type==='ap').map(d=>[d.id,d.power,d.ifaces,d.subs,d.rip,d.vlans])])}
function ripCompute(){
  const rs=S.devices.filter(d=>d.type==='router'&&d.power&&d.rip&&d.rip.on),T={},part={},conn={};
  for(const r of rs){
    T[r.id]={};part[r.id]=[];conn[r.id]=new Set();
    for(const n of ifNames(r)){
      const f=ifObj(r,n);
      if(!f||ip2n(f.ip)===null||!maskOK(f.mask)||f.shut||!ifUp(r,n))continue;
      conn[r.id].add(netOf(f.ip,f.mask)+'/'+cidr(f.mask));
      if(!r.rip.networks.some(x=>ip2n(x)!==null&&classfulNet(f.ip)===classfulNet(x)))continue;
      part[r.id].push({n,f,passive:(r.rip.passive||[]).includes(n)});
    }
  }
  const edges=[];
  for(const a of rs)for(const pa of part[a.id]){
    if(pa.passive)continue;
    for(const e of l2Reach(a.id,pa.n)){
      const b=dev(e.dev);if(!b||!T[b.id]||b.id===a.id)continue;
      const pb=part[b.id].find(p=>p.n===e.port);if(!pb||pb.passive)continue;
      if(!(pa.f.mask===pb.f.mask&&sameNet(pa.f.ip,pb.f.ip,pa.f.mask)))continue;
      edges.push({a:a.id,pa,b:b.id,pb});
    }
  }
  const adv=(bid,pb)=>{
    const B=dev(bid),m=new Map(),sum=B.rip.version===1||B.rip.autoSum!==false;
    const add=(net,mask,metric)=>{
      if(sum&&classfulNet(net)!==classfulNet(pb.f.ip)&&cidr(mask)>cidr(classfulMask(net))){mask=classfulMask(net);net=classfulNet(net)}
      const k=net+'/'+cidr(mask),o=m.get(k);if(!o||metric<o.metric)m.set(k,{net,mask,metric});
    };
    for(const p of part[bid])add(netOf(p.f.ip,p.f.mask),p.f.mask,0);
    for(const r of Object.values(T[bid]))if(r.ifn!==pb.n)add(r.net,r.mask,r.metric);
    return[...m.values()];
  };
  for(let round=0;round<17;round++){
    let ch=false;
    for(const e of edges){
      for(const x of adv(e.b,e.pb)){
        const metric=x.metric+1;if(metric>=16)continue;
        const k=x.net+'/'+cidr(x.mask);
        if(conn[e.a].has(k))continue;
        const cur=T[e.a][k];
        if(!cur||metric<cur.metric){T[e.a][k]={net:x.net,mask:x.mask,metric,via:e.pb.f.ip,ifn:e.pa.n,from:e.b};ch=true}
      }
    }
    if(!ch)break;
  }
  return T;
}
function ripTables(){const k=ripKey();if(RIPC.key!==k){RIPC.tbl=ripCompute();RIPC.key=k}return RIPC.tbl}
function ripRoutesFor(d){if(d.type!=='router'||!d.rip||!d.rip.on)return[];return Object.values(ripTables()[d.id]||{})}
function deliver(sid,dst,noArp){
  const R={ok:false,path:[sid],hops:[],srcIp:null,arpMiss:false,routers:0};
  let cur=dev(sid);
  for(let g=0;g<14;g++){
    if(ownsIp(cur,dst)){R.ok=true;R.dst=cur.id;if(!R.srcIp&&cur.id===sid)R.srcIp=dst;return R}
    if(cur.id!==sid&&cur.type!=='router'){R.kind='drop';R.where=cur.id;return R}
    const r=routeFor(cur,dst);
    if(r.err){R.kind=r.local?'local':'noroute';R.where=cur.id;R.err=r.err;return R}
    const ports=r.port?[r.port]:egressPorts(cur);
    let ep=null,outp=null;
    for(const p of ports){const eps=l2Reach(cur.id,p);ep=eps.find(e=>ownsIpAt(dev(e.dev),e.port,r.next));if(ep){outp=p;break}}
    if(!ep){R.kind=cur.id===sid?'arp-local':'arp';R.where=cur.id;R.err='tidak ada balasan ARP dari '+r.next;return R}
    const myIp=cur.type==='router'?ifObj(cur,outp).ip:ipAt(cur,outp);
    if(cur.id===sid)R.srcIp=myIp;
    const nd=dev(ep.dev);
    if(!noArp){
      const A=RT.arp;
      A[cur.id]=A[cur.id]||{};A[nd.id]=A[nd.id]||{};
      if(!A[cur.id][r.next]){R.arpMiss=true;A[cur.id][r.next]=nd.mac}
      A[nd.id][myIp]=cur.mac;
    }
    R.path=R.path.concat(ep.path.slice(1));
    R.hops.push({dev:nd.id,ip:ipAt(nd,ep.port)});
    if(cur.type==='router'&&cur.id!==sid)R.routers++;
    cur=nd;
  }
  R.kind='ttl';R.where=cur.id;return R;
}
function failText(sid,f){
  const s=dev(sid);
  if(f.kind==='local'){const ip=isHost(s.type)?s.host.ip:'';return ip2n(ip)!==null?'Reply from '+ip+': Destination host unreachable.':'Request timed out.'}
  if(f.kind==='noroute'||f.kind==='arp'){
    if(f.hops.length)return'Reply from '+f.hops[f.hops.length-1].ip+': Destination host unreachable.';
    return'Request timed out.';
  }
  return'Request timed out.';
}
function pingOnce(sid,dst,noArp){
  const f=deliver(sid,dst,noArp);
  if(!f.ok)return{ok:false,f,text:failText(sid,f),kind:f.kind};
  if(f.dst===sid)return{ok:true,f,b:f,ttl:128,ms:0,text:'Reply from '+dst+': bytes=32 time<1ms TTL=128'};
  const dd=dev(f.dst),b=deliver(dd.id,f.srcIp,noArp);
  if(!b.ok)return{ok:false,f,b,text:'Request timed out.',kind:'noreturn'};
  if(!noArp&&(f.arpMiss||b.arpMiss))return{ok:false,f,b,text:'Request timed out.',kind:'arpmiss'};
  const init=(dd.type==='router'||dd.type==='switch')?255:128;
  const hops=f.path.length-1,ms=hops<=2?0:(hops-1)*2+(hops%2);
  const ttl=init-b.routers;
  return{ok:true,f,b,ttl,ms,text:'Reply from '+dst+': bytes=32 time'+(ms===0?'<1ms':'='+ms+'ms')+' TTL='+ttl};
}
function firstIp(d){
  if(isHost(d.type))return ip2n(d.host.ip)!==null?d.host.ip:null;
  if(d.type==='router'){for(const n of ifNames(d)){const f=ifObj(d,n);if(f&&ip2n(f.ip)!==null&&!f.shut&&ifUp(d,n))return f.ip}return null}
  if(d.type==='switch')return ip2n(d.svi.ip)!==null&&!d.svi.shut?d.svi.ip:null;
  return null;
}
function canPing(aId,bId){const a=dev(aId),b=dev(bId);if(!a||!b)return false;const ip=firstIp(b);if(!ip)return false;return pingOnce(a.id,ip,true).ok}
function failReason(f){
  const nm=id=>(dev(id)||{name:'?'}).name;
  switch(f.kind){
    case 'local':return nm(f.where)+': '+f.err+'. Paket tidak dikirim.';
    case 'noroute':return nm(f.where)+': '+f.err+'. Router membuang paket dan mengirim "Destination unreachable".';
    case 'arp-local':return 'ARP gagal: '+nm(f.where)+' tidak mendapat balasan dari perangkat berikutnya. Periksa kabel, lampu link, VLAN, dan alamat IP.';
    case 'arp':return 'ARP gagal di '+nm(f.where)+': tujuan akhir tidak menjawab. Periksa kabel dan IP di sisi tujuan.';
    case 'drop':return nm(f.where)+' bukan router, jadi paket yang bukan untuknya dibuang. Cek default gateway.';
    case 'ttl':return 'TTL habis, kemungkinan routing berputar (loop).';
  }
  return 'Gagal.';
}
function describe(sid,dst,res){
  const f=res.f,steps=[],path=f.path,nm=id=>dev(id).name;
  path.forEach((id,i)=>{
    const d=dev(id);let t;
    if(i===0){
      const r=routeFor(d,dst);
      t=nm(id)+' membuat paket ICMP echo ke '+dst+'. '+(r.err?'':(r.direct?'Tujuan satu subnet: kirim langsung lewat ARP dan frame Ethernet.':'Tujuan beda subnet: paket dikirim ke default gateway '+r.next+'.'));
    }else if(d.type==='switch')t=nm(id)+' (switch) meneruskan frame berdasarkan MAC dan VLAN, Layer 2.';
    else if(d.type==='ap')t=nm(id)+' (access point) menjembatani frame nirkabel ke jaringan kabel, Layer 2.';
    else if(d.type==='router'&&!(f.ok&&id===f.dst&&i===path.length-1))t=nm(id)+' (router) membaca IP tujuan, mencari rute, menurunkan TTL, lalu meneruskan, Layer 3.';
    else t=nm(id)+' menerima paket'+(f.ok&&id===f.dst?' dan membalas dengan echo reply.':'.');
    steps.push({dev:id,txt:t,ok:true});
  });
  if(!f.ok)steps.push({dev:f.where||sid,txt:failReason(f),ok:false});
  else if(!res.ok&&res.kind==='noreturn')steps.push({dev:f.dst,txt:'Balasan tidak bisa kembali: tidak ada jalur pulang. Cek tabel routing atau gateway di sisi tujuan.',ok:false});
  else if(!res.ok&&res.kind==='arpmiss')steps.push({dev:f.dst,txt:'Paket pertama hilang karena tabel ARP masih kosong. Kirim ulang, kali ini berhasil.',ok:false});
  return steps;
}
function runPing(sid,dst,count){
  count=count||4;const res=[];
  for(let i=0;i<count;i++)res.push(pingOnce(sid,dst,false));
  return res;
}

/* ================= SERIALIZE ================= */
const str=(v,n)=>String(v==null?'':v).slice(0,n||40);
function serialize(){return JSON.stringify({v:1,uid:S.uid,lid:S.lid,settings:S.settings,devices:S.devices,links:S.links})}
function resetState(){S.devices=[];S.links=[];S.uid=0;S.lid=0;RT.arp={};RT.cli={};RT.term={}}
function loadJSON(txt){let o;try{o=JSON.parse(txt)}catch(e){return{ok:false,msg:'Teks bukan JSON yang valid.'}}return loadObj(o)}
function normAllowed(a){
  if(!a||typeof a!=='object')return null;
  const L=v=>Array.isArray(v)?[...new Set(v.map(n=>parseInt(n)).filter(n=>n>=1&&n<=4094))].slice(0,4094):[];
  if(Array.isArray(a.inc))return{inc:L(a.inc)};
  if(Array.isArray(a.exc))return{exc:L(a.exc)};
  return null;
}
function loadObj(o){
  if(!o||!Array.isArray(o.devices)||!Array.isArray(o.links))return{ok:false,msg:'Format proyek tidak dikenali.'};
  if(o.devices.length>60)return{ok:false,msg:'Terlalu banyak perangkat (maksimal 60).'};
  const devs=[],seen=new Set();let i=0,maxN=0;
  for(const x of o.devices){
    i++;
    if(!x||!TYPES[x.type])return{ok:false,msg:'Ada perangkat dengan jenis yang tidak dikenal.'};
    const id=str(x.id,16)||('d'+i);if(seen.has(id))return{ok:false,msg:'ID perangkat ganda.'};seen.add(id);
    const num=parseInt(String(id).replace(/\D/g,''))||i;maxN=Math.max(maxN,num);
    const d=blankDevice(x.type,id,num);
    d.name=str(x.name,24)||x.type;d.x=clamp(+x.x||0,-4000,4000);d.y=clamp(+x.y||0,-4000,4000);d.power=x.power!==false;
    if(x.mac)d.mac=str(x.mac,16);
    if(d.host&&x.host)for(const k of['ip','mask','gw','dns'])d.host[k]=str(x.host[k],20);
    if(x.ifaces)for(const p of d.ports){const s=x.ifaces[p.n],f=d.ifaces[p.n];if(s&&f){f.ip=str(s.ip,20);f.mask=str(s.mask,20);f.shut=!!s.shut;f.mode=s.mode==='trunk'?'trunk':'access';f.vlan=clamp(parseInt(s.vlan)||1,1,4094);f.desc=str(s.desc,60);f.native=clamp(parseInt(s.native)||1,1,4094);f.allowed=normAllowed(s.allowed)}}
    if(d.type==='switch'){
      if(x.vlans&&typeof x.vlans==='object'){d.vlans={};for(const k of Object.keys(x.vlans)){const n=parseInt(k);if(n>=1&&n<=4094)d.vlans[n]=str(x.vlans[k],32)}if(!d.vlans[1])d.vlans[1]='default'}
      if(x.svi){d.svi.ip=str(x.svi.ip,20);d.svi.mask=str(x.svi.mask,20);d.svi.shut=!!x.svi.shut}
      d.gw=str(x.gw,20);
    }
    if(d.type==='router'&&x.subs&&typeof x.subs==='object'){
      for(const k of Object.keys(x.subs).slice(0,60)){
        const m=/^((?:FastEthernet|GigabitEthernet)\d+(?:\/\d+)*)\.(\d{1,4})$/.exec(k),sb=x.subs[k];
        if(!m||!d.ifaces[m[1]]||!sb)continue;
        d.subs[k]={parent:m[1],vlan:clamp(parseInt(sb.vlan)||0,0,4094),ip:str(sb.ip,20),mask:str(sb.mask,20),shut:!!sb.shut,desc:str(sb.desc,60)};
      }
    }
    if(d.type==='router'&&x.rip&&typeof x.rip==='object'&&x.rip.on!==false){
      d.rip={on:true,version:+x.rip.version===1?1:2,networks:(Array.isArray(x.rip.networks)?x.rip.networks:[]).slice(0,20).map(v=>str(v,20)).filter(v=>ip2n(v)!==null),passive:(Array.isArray(x.rip.passive)?x.rip.passive:[]).slice(0,40).map(v=>str(v,40)),autoSum:x.rip.autoSum!==false};
    }
    if(d.type==='router'&&Array.isArray(x.routes))d.routes=x.routes.slice(0,40).map(r=>({net:str(r.net,20),mask:str(r.mask,20),via:str(r.via,20)}));
    if(d.type==='server'&&x.http){d.http={on:x.http.on!==false,page:str(x.http.page,600)}}
    if(d.type==='ap')d.ssid=str(x.ssid,32)||'TJKT-LAB';
    devs.push(d);
  }
  const links=[];
  for(const l of o.links){
    if(!l||!CABLES[l.cable]||!l.a||!l.b)continue;
    const a=devs.find(d=>d.id===l.a.dev),b=devs.find(d=>d.id===l.b.dev);
    if(!a||!b||!a.ports.some(p=>p.n===l.a.port)||!b.ports.some(p=>p.n===l.b.port))continue;
    links.push({id:str(l.id,16)||('l'+(links.length+1)),a:{dev:a.id,port:l.a.port},b:{dev:b.id,port:l.b.port},cable:l.cable,plugged:l.plugged!==false});
  }
  resetState();
  S.devices=devs;S.links=links;S.uid=Math.max(+o.uid||0,maxN,devs.length);
  S.lid=Math.max(+o.lid||0,links.length+5);
  if(o.settings){S.settings.strict=o.settings.strict!==false;S.settings.snap=o.settings.snap!==false;S.settings.labels=o.settings.labels!==false}
  return{ok:true};
}

