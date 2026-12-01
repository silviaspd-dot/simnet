'use strict';
/* ================= IOS CLI ================= */
function cliOf(d){return RT.cli[d.id]||(RT.cli[d.id]={mode:'user',ctx:null,range:false})}
const IFPAD=(s,n)=>String(s).padEnd(n);
function resolveIf(d,txt){
  const t=String(txt).toLowerCase().replace(/\s+/g,'');
  let m=/^vlan(\d+)$/.exec(t);
  if(m)return d.type==='switch'&&+m[1]===1?{svi:true}:null;
  m=/^(fastethernet|fa|f|gigabitethernet|gi|g)(\d+(?:\/\d+)*)(?:\.(\d{1,4}))?$/.exec(t);
  if(!m)return null;
  const full=(m[1][0]==='f'?'FastEthernet':'GigabitEthernet')+m[2];
  const p=d.ports.find(p=>p.n===full&&d.ifaces[p.n]);
  if(!p)return null;
  if(m[3]!==undefined){
    const num=parseInt(m[3]);if(d.type!=='router'||!(num>=1&&num<=4094))return null;
    return{port:full+'.'+num,sub:true,parent:full};
  }
  return{port:p.n};
}
function ifStatus(d,pn){
  if(isSub(d,pn)){const sb=d.subs[pn];if(sb.shut||d.ifaces[sb.parent].shut)return'administratively down';return ifUp(d,pn)?'up':'down'}
  if(pn==='Vlan1')return d.svi.shut?'administratively down':(d.vlans[1]&&d.ports.some(p=>d.ifaces[p.n]&&ifaceUp(d,p.n)&&(d.ifaces[p.n].mode==='trunk'||d.ifaces[p.n].vlan===1))?'up':'down');
  const f=d.ifaces[pn];if(f.shut)return'administratively down';
  return ifaceUp(d,pn)?'up':'down';
}
function nextWords(table,toks){
  const n=toks.length-1,out=new Set();
  for(const r of table){
    const pt=r[0].split(' ');if(pt.length<=n)continue;
    let ok=true;for(let i=0;i<n;i++){if(pt[i][0]==='<'||pt[i]==='<...>')continue;if(!pt[i].startsWith(toks[i].toLowerCase())){ok=false;break}}
    if(!ok)continue;
    const w=pt[n];if(w[0]==='<')out.add(w);else if(w.startsWith((toks[n]||'').toLowerCase()))out.add(w);
  }
  return[...out];
}
function matchCmd(table,toks){
  let incomplete=false;
  for(const r of table){
    const pt=r[0].split(' '),args=[];let ok=true,rest=false;
    for(let i=0;i<pt.length;i++){
      const p=pt[i];
      if(p==='<...>'){if(i>=toks.length){ok=false;incomplete=true}else{args.push(toks.slice(i).join(' '));rest=true}break}
      if(i>=toks.length){
        let pre=true;for(let j=0;j<toks.length;j++){if(pt[j][0]!=='<'&&!pt[j].startsWith(toks[j].toLowerCase()))pre=false}
        if(pre)incomplete=true;ok=false;break;
      }
      if(p[0]==='<'){args.push(toks[i]);continue}
      if(!p.startsWith(toks[i].toLowerCase())){ok=false;break}
    }
    if(ok&&(rest||toks.length===pt.length))return{fn:r[1],args};
  }
  return incomplete?{incomplete:true}:null;
}
function iosPrompt(d){
  const st=cliOf(d);
  return d.name+({user:'>',priv:'#',config:'(config)#',if:st.range?'(config-if-range)#':(st.sub?'(config-subif)#':'(config-if)#'),vlan:'(config-vlan)#',line:'(config-line)#',rip:'(config-router)#'}[st.mode]);
}
const BADIN="% Invalid input detected at '^' marker.";
/* handlers: (d,st,a,X) */
const c_enable=(d,st)=>{st.mode='priv'};
const c_disable=(d,st)=>{st.mode='user'};
function c_exit(d,st,a,X){
  const up={if:'config',vlan:'config',line:'config',rip:'config',config:'priv',priv:'user'};
  if(st.mode==='user'){X.out.push('(sudah di mode paling awal)');return}
  st.mode=up[st.mode];
}
function c_end(d,st){if(['config','if','vlan','line','rip'].includes(st.mode))st.mode='priv'}
function c_conf(d,st,a,X){st.mode='config';X.out.push('Enter configuration commands, one per line.  End with CNTL/Z.')}
function c_write(d,st,a,X){X.out.push('Building configuration...','[OK]')}
function c_reload(d,st,a,X){X.out.push('Reload simulasi: konfigurasi yang belum disimpan tetap dipertahankan di simulator ini.')}
function c_hostname(d,st,a){d.name=str(a[0],24)}
function c_do(d,st,a,X){const t=tableFor(d,Object.assign({},st,{mode:'priv'}));const m=matchCmd(t,a[0].split(/\s+/));if(!m||m.incomplete){X.out.push(BADIN);return}m.fn(d,st,m.args,X)}
function c_interface(d,st,a,X){
  const r=resolveIf(d,a[0]);
  if(!r){X.out.push('% Invalid interface. Contoh: interface fa0/1, interface gi0/0'+(d.type==='switch'?', interface vlan 1':''));return}
  if(r.sub&&!d.subs[r.port])d.subs[r.port]={parent:r.parent,vlan:0,ip:'',mask:'',shut:false,desc:''};
  st.mode='if';st.range=false;st.sub=!!r.sub;st.ctx=[r.svi?'Vlan1':r.port];
}
function c_nointerface(d,st,a,X){
  const r=resolveIf(d,a[0]);
  if(!r||!r.sub||!d.subs[r.port]){X.out.push('% Hanya subinterface yang dapat dihapus, contoh: no interface gi0/0.10');return}
  delete d.subs[r.port];
}
function c_encap(d,st,a,X){
  const pn=st.ctx[0],sb=d.subs&&d.subs[pn];
  if(!sb){X.out.push('% encapsulation hanya untuk subinterface, misalnya interface gi0/0.10');return}
  const n=parseInt(a[0]);if(!(n>=1&&n<=4094)){X.out.push(BADIN);return}
  for(const k of Object.keys(d.subs))if(k!==pn&&d.subs[k].parent===sb.parent&&d.subs[k].vlan===n){X.out.push('% Encapsulation VLAN '+n+' sudah dipakai oleh '+k);return}
  sb.vlan=n;
}
/* ---- RIP ---- */
function c_router_rip(d,st){if(!d.rip)d.rip={on:true,version:2,networks:[],passive:[],autoSum:true};d.rip.on=true;st.mode='rip';st.ctx=null}
function c_norip(d){d.rip=null}
function c_rip_version(d,st,a,X){const v=parseInt(a[0]);if(v!==1&&v!==2){X.out.push(BADIN);return}d.rip.version=v}
function c_rip_network(d,st,a,X,del){
  if(ip2n(a[0])===null){X.out.push(BADIN);return}
  const n=classfulNet(a[0]),i=d.rip.networks.indexOf(n);
  if(del){if(i>=0)d.rip.networks.splice(i,1);return}
  if(i<0)d.rip.networks.push(n);
}
function c_rip_passive(d,st,a,X,del){
  const r=resolveIf(d,a[0]);
  if(!r||r.svi||(!d.ifaces[r.port]&&!(d.subs&&d.subs[r.port]))){X.out.push(BADIN);return}
  const i=d.rip.passive.indexOf(r.port);
  if(del){if(i>=0)d.rip.passive.splice(i,1)}else if(i<0)d.rip.passive.push(r.port);
}
function c_rip_autosum(d,st,a,X,on){d.rip.autoSum=on}
/* ---- trunk ---- */
function parseVlanList(s){
  const set=new Set();
  for(const part of String(s).split(',')){
    const m=/^(\d+)(?:-(\d+))?$/.exec(part.trim());if(!m)return null;
    const lo=+m[1],hi=m[2]?+m[2]:lo;if(lo<1||hi>4094||lo>hi)return null;
    for(let i=lo;i<=hi;i++)set.add(i);
  }
  return[...set];
}
function c_trunk_allowed(d,st,a,X){
  const w=String(a[0]).trim().split(/\s+/),k=w[0].toLowerCase();
  let mode='set',txt=w.join('');
  if(k==='all'){for(const pn of st.ctx)if(d.ifaces[pn])d.ifaces[pn].allowed=null;return}
  if(k==='none'){for(const pn of st.ctx)if(d.ifaces[pn])d.ifaces[pn].allowed={inc:[]};return}
  if(k==='add'||k==='remove'||k==='except'){mode=k;txt=w.slice(1).join('')}
  const L=parseVlanList(txt);if(!L){X.out.push(BADIN);return}
  for(const pn of st.ctx){
    const f=d.ifaces[pn];if(!f)continue;const A=f.allowed;
    if(mode==='set')f.allowed={inc:L};
    else if(mode==='except')f.allowed={exc:L};
    else if(mode==='add'){if(!A)continue;if(A.inc)f.allowed={inc:[...new Set(A.inc.concat(L))]};else f.allowed={exc:A.exc.filter(v=>!L.includes(v))};if(f.allowed.exc&&!f.allowed.exc.length)f.allowed=null}
    else if(mode==='remove'){if(!A)f.allowed={exc:L};else if(A.inc)f.allowed={inc:A.inc.filter(v=>!L.includes(v))};else f.allowed={exc:[...new Set(A.exc.concat(L))]}}
  }
}
function c_trunk_native(d,st,a,X){
  const n=parseInt(a[0]);if(!(n>=1&&n<=4094)){X.out.push(BADIN);return}
  for(const pn of st.ctx)if(d.ifaces[pn])d.ifaces[pn].native=n;
}
function c_trunk_reset(d,st,a,X,what){for(const pn of st.ctx){const f=d.ifaces[pn];if(!f)continue;if(what==='allowed')f.allowed=null;else f.native=1}}
function c_noswvlan(d,st){for(const pn of st.ctx)if(d.ifaces[pn])d.ifaces[pn].vlan=1}
function c_range(d,st,a,X){
  const s=a[0].toLowerCase().replace(/\s+/g,'');
  const m=/^(fastethernet|fa|f|gigabitethernet|gi|g)(\d+)\/(\d+)-(?:[a-z]*\d+\/)?(\d+)$/.exec(s);
  if(!m){X.out.push(BADIN);return}
  const pre=m[1][0]==='f'?'FastEthernet':'GigabitEthernet',lo=+m[3],hi=+m[4],ports=[];
  for(let i=lo;i<=hi;i++){const n=pre+m[2]+'/'+i;if(d.ifaces[n])ports.push(n)}
  if(!ports.length||lo>hi){X.out.push('% Port range tidak valid.');return}
  st.mode='if';st.range=true;st.ctx=ports;
}
function c_vlan(d,st,a,X){
  const n=parseInt(a[0]);if(!(n>=1&&n<=4094)){X.out.push(BADIN);return}
  if(!d.vlans[n])d.vlans[n]='VLAN'+String(n).padStart(4,'0');
  st.mode='vlan';st.ctx=[n];
}
function c_novlan(d,st,a,X){
  const n=parseInt(a[0]);if(n===1){X.out.push('% Default VLAN 1 tidak bisa dihapus.');return}
  delete d.vlans[n];
}
function c_vname(d,st,a){d.vlans[st.ctx[0]]=str(a[0],32)}
function c_route(d,st,a,X,del){
  const[n,m,v]=a;
  if(ip2n(n)===null||!maskOK(m)||ip2n(v)===null){X.out.push(BADIN);return}
  const i=d.routes.findIndex(r=>r.net===n&&r.mask===m&&r.via===v);
  if(del){if(i>=0)d.routes.splice(i,1);return}
  if(i<0)d.routes.push({net:n,mask:m,via:v});
}
function c_gw(d,st,a,X){if(ip2n(a[0])===null){X.out.push(BADIN);return}d.gw=a[0]}
function c_ipaddr(d,st,a,X){
  const[ip,mask]=a;
  if(ip2n(ip)===null){X.out.push(BADIN);return}
  if(!maskOK(mask)){X.out.push('% Bad mask '+mask+' for address '+ip);return}
  for(const pn of st.ctx){
    if(pn==='Vlan1'){d.svi.ip=ip;d.svi.mask=mask;continue}
    if(d.type!=='router'){X.out.push(BADIN+' (port switch bekerja di Layer 2, beri IP lewat interface vlan 1)');return}
    if(isSub(d,pn)&&!d.subs[pn].vlan){X.out.push('% Configuring IP routing on a LAN subinterface is only allowed if that subinterface is already configured as part of an IEEE 802.10, IEEE 802.1Q, or ISL vLAN.','  (isi dulu: encapsulation dot1q <nomor-vlan>)');return}
    for(const n of ifNames(d)){
      const o=ifObj(d,n);if(!o||n===pn||ip2n(o.ip)===null||!maskOK(o.mask))continue;
      const k=maskFromCidr(Math.min(cidr(o.mask),cidr(mask)));
      if(sameNet(o.ip,ip,k)){X.out.push('% '+netOf(ip,mask)+' overlaps with '+n);return}
    }
    const f=ifObj(d,pn);f.ip=ip;f.mask=mask;
  }
}
function c_noipaddr(d,st){for(const pn of st.ctx){if(pn==='Vlan1'){d.svi.ip='';d.svi.mask=''}else if(d.type==='router'){const f=ifObj(d,pn);f.ip='';f.mask=''}}}
function c_shut(d,st,a,X,on){
  for(const pn of st.ctx){
    const full=pn==='Vlan1'?'Vlan1':pn;
    if(pn==='Vlan1'){
      const was=d.svi.shut;d.svi.shut=!on;
      if(on&&was)X.out.push('%LINK-5-CHANGED: Interface Vlan1, changed state to up','%LINEPROTO-5-UPDOWN: Line protocol on Interface Vlan1, changed state to up');
      if(!on&&!was)X.out.push('%LINK-5-CHANGED: Interface Vlan1, changed state to administratively down');
      continue;
    }
    const f=ifObj(d,pn),was=f.shut;f.shut=!on;
    if(!on&&!was)X.out.push('%LINK-5-CHANGED: Interface '+full+', changed state to administratively down','%LINEPROTO-5-UPDOWN: Line protocol on Interface '+full+', changed state to down');
    if(on&&was&&ifUp(d,pn))X.out.push('%LINK-5-CHANGED: Interface '+full+', changed state to up','%LINEPROTO-5-UPDOWN: Line protocol on Interface '+full+', changed state to up');
  }
}
function c_desc(d,st,a){for(const pn of st.ctx){const f=ifObj(d,pn);if(f)f.desc=str(a[0],60)}}
function c_swmode(d,st,a,X){
  const m=a[0].toLowerCase();
  if(!(m==='access'||m==='trunk'||'access'.startsWith(m)||'trunk'.startsWith(m))){X.out.push(BADIN);return}
  for(const pn of st.ctx)if(d.ifaces[pn])d.ifaces[pn].mode=(m[0]==='t')?'trunk':'access';
}
function c_swvlan(d,st,a,X){
  const n=parseInt(a[0]);if(!(n>=1&&n<=4094)){X.out.push(BADIN);return}
  if(!d.vlans[n]){d.vlans[n]='VLAN'+String(n).padStart(4,'0');X.out.push('% Access VLAN does not exist. Creating vlan '+n)}
  for(const pn of st.ctx)if(d.ifaces[pn]){d.ifaces[pn].vlan=n;d.ifaces[pn].mode='access'}
}
const c_noop=()=>{};
function c_ping(d,st,a,X){
  const ip=a[0].trim().split(/\s+/)[0];
  if(ip2n(ip)===null){X.out.push('% Unrecognized host or address, or protocol not running.');return}
  const rs=runPing(d.id,ip,5);
  let line='',ok=0;
  rs.forEach(r=>{if(r.ok){line+='!';ok++}else line+=(r.kind==='noroute'||r.kind==='arp'&&r.f.hops.length)?'U':'.'});
  X.out.push('Type escape sequence to abort.','Sending 5, 100-byte ICMP Echos to '+ip+', timeout is 2 seconds:',line,'Success rate is '+Math.round(ok*20)+' percent ('+ok+'/5)'+(ok?', round-trip min/avg/max = 1/1/'+(rs.find(r=>r.ok).ms||1)+' ms':''));
  X.slow=true;
}
/* show */
function showRun(d,st,a,X){
  const o=['Building configuration...','','Current configuration : '+(300+d.ports.length*40)+' bytes','!','version 15.1','!','hostname '+d.name,'!'];
  if(d.type==='switch')for(const k of Object.keys(d.vlans).map(Number).sort((a,b)=>a-b))if(k!==1)o.push('vlan '+k,' name '+d.vlans[k],'!');
  for(const p of d.ports){
    const f=d.ifaces[p.n];if(!f)continue;
    o.push('interface '+p.n);
    if(f.desc)o.push(' description '+f.desc);
    if(d.type==='switch'){
      if(f.mode==='trunk'){
        o.push(' switchport mode trunk');
        if((f.native||1)!==1)o.push(' switchport trunk native vlan '+f.native);
        if(f.allowed)o.push(' switchport trunk allowed vlan '+allowedText(f));
      }else{if(f.vlan!==1)o.push(' switchport access vlan '+f.vlan);o.push(' switchport mode access')}
    }else{
      if(ip2n(f.ip)!==null&&maskOK(f.mask))o.push(' ip address '+f.ip+' '+f.mask);else o.push(' no ip address');
      o.push(' duplex auto',' speed auto');
    }
    if(f.shut)o.push(' shutdown');
    o.push('!');
  }
  if(d.type==='router')for(const sn of Object.keys(d.subs||{}).sort()){
    const sb=d.subs[sn];
    o.push('interface '+sn);
    if(sb.desc)o.push(' description '+sb.desc);
    o.push(sb.vlan?' encapsulation dot1Q '+sb.vlan:' no encapsulation');
    if(ip2n(sb.ip)!==null&&maskOK(sb.mask))o.push(' ip address '+sb.ip+' '+sb.mask);else o.push(' no ip address');
    if(sb.shut)o.push(' shutdown');
    o.push('!');
  }
  if(d.type==='switch'){
    o.push('interface Vlan1');
    if(ip2n(d.svi.ip)!==null)o.push(' ip address '+d.svi.ip+' '+d.svi.mask);else o.push(' no ip address');
    if(d.svi.shut)o.push(' shutdown');
    o.push('!');
    if(ip2n(d.gw)!==null)o.push('ip default-gateway '+d.gw,'!');
  }
  if(d.type==='router'&&d.rip){
    o.push('router rip',' version '+d.rip.version);
    for(const pn of d.rip.passive)o.push(' passive-interface '+pn);
    for(const n of d.rip.networks)o.push(' network '+n);
    if(d.rip.autoSum===false&&d.rip.version===2)o.push(' no auto-summary');
    o.push('!');
  }
  if(d.type==='router'){for(const r of d.routes)o.push('ip route '+r.net+' '+r.mask+' '+r.via);if(d.routes.length)o.push('!')}
  o.push('end');X.out.push(...o);
}
function showIpBrief(d,st,a,X){
  X.out.push('Interface              IP-Address      OK? Method Status                Protocol');
  const rows=ifNames(d);
  if(d.type==='switch')rows.push('Vlan1');
  for(const pn of rows){
    const ip=pn==='Vlan1'?d.svi.ip:ifObj(d,pn).ip;
    const stt=ifStatus(d,pn);
    X.out.push(IFPAD(pn,23)+IFPAD(ip2n(ip)!==null?ip:'unassigned',16)+'YES '+IFPAD(ip2n(ip)!==null?'manual':'unset',7)+IFPAD(stt,22)+' '+(stt==='up'?'up':'down'));
  }
}
function showRoute(d,st,a,X){
  const o=['Codes: C - connected, S - static, R - RIP','',''];
  const def=d.routes.find(r=>r.net==='0.0.0.0'&&r.mask==='0.0.0.0');
  o[2]=def?'Gateway of last resort is '+def.via+' to network 0.0.0.0':'Gateway of last resort is not set';
  o.push('');
  for(const n of ifNames(d)){
    const f=ifObj(d,n);
    if(!f||ip2n(f.ip)===null||!maskOK(f.mask)||f.shut||!ifUp(d,n))continue;
    o.push('C    '+netOf(f.ip,f.mask)+'/'+cidr(f.mask)+' is directly connected, '+n);
  }
  for(const r of d.routes)o.push('S    '+r.net+'/'+cidr(r.mask)+' [1/0] via '+r.via);
  for(const r of ripRoutesFor(d).sort((x,y)=>ip2n(x.net)-ip2n(y.net)))o.push('R    '+r.net+'/'+cidr(r.mask)+' [120/'+r.metric+'] via '+r.via+', 00:00:'+String(10+r.metric*7).padStart(2,'0')+', '+r.ifn);
  X.out.push(...o);
}
function showProtocols(d,st,a,X){
  if(!d.rip||!d.rip.on){X.out.push('*** IP Routing is NSF aware ***','','Tidak ada protokol routing dinamis yang aktif. Gunakan: router rip');return}
  const R=d.rip,rt=ripRoutesFor(d);
  const o=['Routing Protocol is "rip"','  Outgoing update filter list for all interfaces is not set','  Incoming update filter list for all interfaces is not set','  Sending updates every 30 seconds, next due in 12 seconds','  Invalid after 180 seconds, hold down 180, flushed after 240','  Redistributing: rip','  Default version control: send version '+R.version+', receive version '+R.version,'    Interface             Send  Recv  Triggered RIP  Key-chain'];
  for(const n of ifNames(d)){const f=ifObj(d,n);if(f&&ip2n(f.ip)!==null&&!f.shut&&R.networks.some(x=>classfulNet(f.ip)===classfulNet(x))&&!R.passive.includes(n))o.push('    '+IFPAD(n,22)+IFPAD(R.version,6)+IFPAD(R.version,6))}
  o.push('  Automatic network summarization is '+((R.autoSum!==false||R.version===1)?'in effect':'not in effect'),'  Maximum path: 4','  Routing for Networks:');
  for(const n of R.networks)o.push('    '+n);
  if(R.passive.length){o.push('  Passive Interface(s):');for(const n of R.passive)o.push('    '+n)}
  o.push('  Routing Information Sources:','    Gateway         Distance      Last Update');
  for(const g of [...new Set(rt.map(r=>r.via))])o.push('    '+IFPAD(g,16)+IFPAD(120,14)+'00:00:12');
  o.push('  Distance: (default is 120)');
  X.out.push(...o);
}
function showIfs(d,st,a,X){
  const list=a&&a[0]?(()=>{const r=resolveIf(d,a[0]);return r&&(r.svi||ifObj(d,r.port))?[r.svi?'Vlan1':r.port]:null})():ifNames(d);
  if(!list){X.out.push('% Invalid interface.');return}
  for(const pn of list){
    const stt=ifStatus(d,pn);
    X.out.push(pn+' is '+stt+', line protocol is '+(stt==='up'?'up':'down'));
    X.out.push('  Hardware is '+(pn==='Vlan1'?'EtherSVI':(pn.startsWith('Gig')?'Gigabit Ethernet':'Fast Ethernet'))+', address is '+d.mac.toLowerCase());
    const ip=pn==='Vlan1'?d.svi:ifObj(d,pn);
    if(ip2n(ip.ip)!==null&&maskOK(ip.mask))X.out.push('  Internet address is '+ip.ip+'/'+cidr(ip.mask));
    if(isSub(d,pn)){X.out.push('  Encapsulation '+(ip.vlan?'802.1Q Virtual LAN, Vlan ID  '+ip.vlan:'belum diatur (encapsulation dot1q <vlan>)'));continue}
    if(pn!=='Vlan1'){
      const l=linksAt(d.id,pn)[0];
      X.out.push('  MTU 1500 bytes, BW '+(pn.startsWith('Gig')?'1000000':'100000')+' Kbit'+(l?', cable: '+CABLES[l.cable].label:', tidak ada kabel'));
      if(d.type==='switch')X.out.push('  Port mode: '+d.ifaces[pn].mode+(d.ifaces[pn].mode==='access'?', VLAN '+d.ifaces[pn].vlan:', native VLAN '+(d.ifaces[pn].native||1)+', allowed '+allowedText(d.ifaces[pn])));
    }
  }
}
function showVlan(d,st,a,X){
  X.out.push('VLAN Name                             Status    Ports','---- -------------------------------- --------- -------------------------------');
  for(const k of Object.keys(d.vlans).map(Number).sort((x,y)=>x-y)){
    const ports=d.ports.filter(p=>{const f=d.ifaces[p.n];return f&&f.mode==='access'&&f.vlan===k}).map(p=>short(p.n).replace('Fa','Fa').replace('Gi','Gi'));
    X.out.push(IFPAD(k,5)+IFPAD(d.vlans[k],33)+IFPAD('active',10)+ports.join(', '));
  }
}
function showTrunk(d,st,a,X){
  const tp=d.ports.filter(p=>d.ifaces[p.n]&&d.ifaces[p.n].mode==='trunk');
  if(!tp.length){X.out.push('(tidak ada port trunk)');return}
  const act=f=>Object.keys(d.vlans).map(Number).filter(v=>vlanOK(f,v));
  X.out.push('Port        Mode         Encapsulation  Status        Native vlan');
  for(const p of tp){const f=d.ifaces[p.n];X.out.push(IFPAD(short(p.n),12)+IFPAD('on',13)+IFPAD('802.1q',15)+IFPAD(ifaceUp(d,p.n)?'trunking':'not-trunking',14)+(f.native||1))}
  X.out.push('','Port        Vlans allowed on trunk');
  for(const p of tp)X.out.push(IFPAD(short(p.n),12)+allowedText(d.ifaces[p.n]));
  X.out.push('','Port        Vlans allowed and active in management domain');
  for(const p of tp)X.out.push(IFPAD(short(p.n),12)+vlanRange(act(d.ifaces[p.n])));
}
function showMac(d,st,a,X){
  X.out.push('          Mac Address Table','-------------------------------------------','','Vlan    Mac Address       Type        Ports','----    -----------       --------    -----');
  const seen=new Set();
  for(const p of d.ports){
    const f=d.ifaces[p.n];if(!f||!ifaceUp(d,p.n))continue;
    for(const e of l2Reach(d.id,p.n)){
      if(e.port==='Vlan1')continue;
      const key=e.dev;if(seen.has(key))continue;seen.add(key);
      X.out.push(IFPAD(f.mode==='trunk'?1:f.vlan,8)+IFPAD(dev(e.dev).mac.toLowerCase(),18)+IFPAD('DYNAMIC',12)+short(p.n));
    }
  }
}
function showArp(d,st,a,X){
  X.out.push('Protocol  Address          Age (min)  Hardware Addr   Type   Interface');
  const A=RT.arp[d.id]||{};
  for(const ip of Object.keys(A))X.out.push('Internet  '+IFPAD(ip,17)+IFPAD('0',11)+IFPAD(A[ip].toLowerCase(),16)+'ARPA');
}
function showCdp(d,st,a,X){
  X.out.push('Device ID    Local Intrfce   Port ID');
  for(const p of d.ports){
    for(const l of linksAt(d.id,p.n)){
      if(!linkUp(l)||l.cable==='console')continue;
      const o=otherEnd(l,d.id,p.n),od=dev(o.dev);
      if(od.type!=='switch'&&od.type!=='router')continue;
      X.out.push(IFPAD(od.name,13)+IFPAD(short(p.n),16)+short(o.port));
    }
  }
}
function showVer(d,st,a,X){
  X.out.push(d.type==='switch'?'Cisco IOS Software, C2960 Software (C2960-LANBASEK9-M), Version 15.0(2)SE4':'Cisco IOS Software, C2900 Software (C2900-UNIVERSALK9-M), Version 15.1(4)M4','Technical Support: http://www.cisco.com/techsupport','',d.name+' uptime is 0 hours, 42 minutes','Simulasi untuk pembelajaran TJKT.');
}
const SHOWS=[
  ['show running-config',showRun],['show startup-config',showRun],
  ['show ip interface brief',showIpBrief],['show ip route',showRoute,'router'],
  ['show interfaces trunk',showTrunk,'switch'],['show interfaces',showIfs],['show interfaces <...>',showIfs],['show ip protocols',showProtocols,'router'],
  ['show vlan brief',showVlan,'switch'],['show vlan',showVlan,'switch'],
  ['show mac address-table',showMac,'switch'],['show arp',showArp],['show cdp neighbors',showCdp],['show version',showVer]
];
function tableFor(d,st){
  let T;
  const sw=d.type==='switch';
  switch(st.mode){
    case 'user':T=[['enable',c_enable],['exit',c_exit],['ping <...>',c_ping]].concat(SHOWS);break;
    case 'priv':T=[['enable',c_enable],['configure terminal',c_conf],['disable',c_disable],['exit',c_exit],['ping <...>',c_ping],['write memory',c_write],['write',c_write],['copy running-config startup-config',c_write],['reload',c_reload]].concat(SHOWS);break;
    case 'config':T=[
      ['hostname <n>',c_hostname],['interface range <...>',c_range,'switch'],['interface <...>',c_interface],
      ['vlan <n>',c_vlan,'switch'],['no vlan <n>',c_novlan,'switch'],
      ['router rip',c_router_rip,'router'],['no router rip',c_norip,'router'],['no interface <...>',c_nointerface,'router'],
      ['ip route <a> <b> <c>',(d,s,a,X)=>c_route(d,s,a,X,false),'router'],['no ip route <a> <b> <c>',(d,s,a,X)=>c_route(d,s,a,X,true),'router'],
      ['ip default-gateway <ip>',c_gw,'switch'],['ip routing',c_noop],['ip domain-name <...>',c_noop],['no ip domain-lookup',c_noop],
      ['enable secret <...>',c_noop],['enable password <...>',c_noop],['service password-encryption',c_noop],['banner motd <...>',c_noop],
      ['username <...>',c_noop],['spanning-tree <...>',c_noop],
      ['line console <n>',(d,s)=>{s.mode='line'}],['line vty <a> <b>',(d,s)=>{s.mode='line'}],
      ['do <...>',c_do],['exit',c_exit],['end',c_end]];break;
    case 'if':T=[
      ['ip address <ip> <mask>',c_ipaddr],['no ip address',c_noipaddr],['shutdown',(d,s,a,X)=>c_shut(d,s,a,X,false)],['no shutdown',(d,s,a,X)=>c_shut(d,s,a,X,true)],
      ['description <...>',c_desc],['switchport mode <m>',c_swmode,'switch'],['switchport access vlan <n>',c_swvlan,'switch'],['switchport trunk allowed vlan <...>',c_trunk_allowed,'switch'],['switchport trunk native vlan <n>',c_trunk_native,'switch'],['switchport trunk encapsulation <x>',c_noop,'switch'],['switchport nonegotiate',c_noop,'switch'],
      ['no switchport trunk allowed vlan',(d,s,a,X)=>c_trunk_reset(d,s,a,X,'allowed'),'switch'],['no switchport trunk native vlan',(d,s,a,X)=>c_trunk_reset(d,s,a,X,'native'),'switch'],['no switchport access vlan',c_noswvlan,'switch'],
      ['encapsulation dot1q <n>',c_encap,'router'],
      ['duplex <x>',c_noop],['speed <x>',c_noop],['do <...>',c_do],['exit',c_exit],['end',c_end]];break;
    case 'rip':T=[['version <n>',c_rip_version],['network <ip>',(d,s,a,X)=>c_rip_network(d,s,a,X,false)],['no network <ip>',(d,s,a,X)=>c_rip_network(d,s,a,X,true)],
      ['passive-interface <i>',(d,s,a,X)=>c_rip_passive(d,s,a,X,false)],['no passive-interface <i>',(d,s,a,X)=>c_rip_passive(d,s,a,X,true)],
      ['auto-summary',(d,s,a,X)=>c_rip_autosum(d,s,a,X,true)],['no auto-summary',(d,s,a,X)=>c_rip_autosum(d,s,a,X,false)],['default-information originate',c_noop],['redistribute <...>',c_noop],
      ['do <...>',c_do],['exit',c_exit],['end',c_end]];break;
    case 'vlan':T=[['name <n>',c_vname],['do <...>',c_do],['exit',c_exit],['end',c_end]];break;
    default:T=[['password <...>',c_noop],['login',c_noop],['exec-timeout <a> <b>',c_noop],['logging synchronous',c_noop],['do <...>',c_do],['exit',c_exit],['end',c_end]];
  }
  return T.filter(r=>!r[2]||r[2]===d.type);
}
function iosExec(d,raw){
  const st=cliOf(d),X={out:[],slow:false},line=raw.trim();
  if(!line)return X;
  const toks=line.split(/\s+/),table=tableFor(d,st);
  if(toks[toks.length-1]==='?'||line.endsWith('?')){
    const t2=toks.map(x=>x.replace(/\?$/,'')).filter((x,i,a)=>x!==''||i<a.length-1);
    if(!t2.length||(t2.length===1&&t2[0]===''))t2.splice(0,t2.length,'');
    const w=nextWords(table,t2.length?t2:['']);
    X.out.push(...(w.length?w.map(x=>'  '+x):['% Tidak ada pilihan.']));
    return X;
  }
  let m=matchCmd(table,toks);
  if((!m||m.incomplete)&&['if','vlan','line','rip'].includes(st.mode)){
    /* IOS: perintah global boleh diketik langsung dari sub-mode */
    const g=matchCmd(tableFor(d,Object.assign({},st,{mode:'config'})),toks);
    if(g&&!g.incomplete){st.mode='config';m=g}
  }
  if(!m){X.out.push(BADIN);return X}
  if(m.incomplete){X.out.push('% Incomplete command.');return X}
  m.fn(d,st,m.args,X);
  return X;
}
function iosComplete(d,raw){
  const st=cliOf(d),table=tableFor(d,st),toks=raw.split(/\s+/);
  const last=toks[toks.length-1];if(!last)return raw;
  const c=nextWords(table,toks).filter(w=>w[0]!=='<');
  if(c.length>=1){const pre=c.reduce((a,b)=>{let i=0;while(i<a.length&&a[i]===b[i])i++;return a.slice(0,i)});return toks.slice(0,-1).concat(c.length===1?c[0]+' ':pre).join(' ')}
  return raw;
}
/* ================= HOST CLI ================= */
function hostIpconfig(d,all){
  const h=d.host,ok=ip2n(h.ip)!==null;
  const o=['FastEthernet0 Connection:(default port)',''];
  if(all)o.push('   Physical Address................: '+d.mac.replace(/\./g,'-'));
  o.push('   IPv4 Address....................: '+(ok?h.ip:'0.0.0.0'),'   Subnet Mask.....................: '+(ok?h.mask:'0.0.0.0'),'   Default Gateway.................: '+(ip2n(h.gw)!==null?h.gw:'0.0.0.0'));
  if(all)o.push('   DNS Servers.....................: '+(ip2n(h.dns)!==null?h.dns:'0.0.0.0'));
  return o;
}
function hostExec(d,raw){
  const X={out:[],slow:false},t=raw.trim().split(/\s+/),c=(t[0]||'').toLowerCase();
  if(!c)return X;
  if(c==='help'||c==='?'){X.out.push('Perintah yang tersedia: ipconfig [/all], ping <ip>, tracert <ip>, arp -a, hostname, cls','Contoh: ping 192.168.1.1');return X}
  if(c==='cls'){X.cls=true;return X}
  if(c==='hostname'){X.out.push(d.name);return X}
  if(c==='ipconfig'){X.out.push(...hostIpconfig(d,(t[1]||'').toLowerCase()==='/all'));return X}
  if(c==='arp'){
    const A=RT.arp[d.id]||{},k=Object.keys(A);
    if(!k.length){X.out.push('No ARP Entries Found');return X}
    X.out.push('  Internet Address      Physical Address      Type');
    for(const ip of k)X.out.push('  '+IFPAD(ip,22)+IFPAD(A[ip].toLowerCase().replace(/\./g,'-'),22)+'dynamic');
    return X;
  }
  if(c==='ping'){
    const ip=t[1];
    if(!ip||ip2n(ip)===null){X.out.push('Ping request could not find host '+(ip||'')+'. Please check the name and try again.');return X}
    const rs=runPing(d.id,ip,4);
    X.out.push('Pinging '+ip+' with 32 bytes of data:','');
    rs.forEach(r=>X.out.push(r.text));
    const rc=rs.filter(r=>r.ok).length;
    X.out.push('','Ping statistics for '+ip+':','    Packets: Sent = 4, Received = '+rc+', Lost = '+(4-rc)+' ('+((4-rc)*25)+'% loss),');
    if(rc){const ms=rs.filter(r=>r.ok).map(r=>r.ms);X.out.push('Approximate round trip times in milli-seconds:','    Minimum = '+Math.min(...ms)+'ms, Maximum = '+Math.max(...ms)+'ms, Average = '+Math.round(ms.reduce((a,b)=>a+b,0)/ms.length)+'ms')}
    X.slow=true;return X;
  }
  if(c==='tracert'){
    const ip=t[1];
    if(!ip||ip2n(ip)===null){X.out.push('Unable to resolve target system name '+(ip||'')+'.');return X}
    const f=deliver(d.id,ip,true);
    X.out.push('Tracing route to '+ip+' over a maximum of 30 hops:','');
    f.hops.forEach((h,i)=>X.out.push('  '+IFPAD(i+1,4)+IFPAD(i%2?'1 ms':'0 ms',9)+IFPAD('0 ms',9)+IFPAD(i%2?'1 ms':'0 ms',9)+h.ip));
    if(!f.ok)X.out.push('  '+IFPAD(f.hops.length+1,4)+'*        *        *        Request timed out.');
    X.out.push('','Trace complete.');X.slow=true;return X;
  }
  X.out.push("'"+t[0]+"' is not recognized as an internal or external command, operable program or batch file.");
  return X;
}
function findOwner(ip){return S.devices.find(d=>ownsIp(d,ip))}
function httpGet(d,url){
  const m=/^(?:https?:\/\/)?([0-9.]+)(?:\/.*)?$/i.exec(url.trim());
  if(!m||ip2n(m[1])===null)return{ok:false,msg:'Masukkan alamat IP server, misalnya http://192.168.1.10 (DNS belum disimulasikan).'};
  const o=findOwner(m[1]);
  if(!o)return{ok:false,msg:'Tidak ditemukan perangkat dengan IP '+m[1]+' di jaringan ini.'};
  const r=pingOnce(d.id,m[1],true);
  if(!r.ok)return{ok:false,msg:'Tidak bisa terhubung ke '+m[1]+'. Uji dengan ping dulu: '+(r.f&&!r.f.ok?failReason(r.f):'jalur pulang bermasalah.')};
  if(o.type!=='server'||!o.http||!o.http.on)return{ok:false,msg:'Host '+m[1]+' aktif, tetapi layanan HTTP tidak berjalan di '+o.name+'.'};
  return{ok:true,page:o.http.page,host:o.name};
}
