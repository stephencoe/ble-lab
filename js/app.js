import {observe,hex} from './model.js';
import {Scanner,capabilities} from './scanner.js';
import {describe,chart,changes} from './dashboard.js';
import {decode,bytes} from './decoders.js';
import {Diagnostics,compare} from './diagnostics.js?v=05';
const radar=new Diagnostics();
let baseline=null;
const $=id=>document.getElementById(id);
const records=new Map(),rows=new Map();
let selected,dirty=false;
const scanner=new Scanner(event=>{
  const id=event.device.id;
  if(!records.has(id)&&records.size>=500)return;
  const previous=records.get(id);
  const next=observe(previous,event);
  next.signal=[...(previous?.signal??[]),...(next.rssi===null?[]:[next.rssi])].slice(-60);
  next.timedSignal=[...(previous?.timedSignal??[]),...(next.rssi===null?[]:[{t:Date.now(),v:next.rssi}])].filter(p=>Date.now()-p.t<=60000).slice(-300);
  next.intervals=previous?[...(previous.intervals??[]),Math.max(0,next.lastSeen-previous.lastSeen)].slice(-60):[];
  const diff=previous?[...changes(previous.manufacturerData,next.manufacturerData).map(c=>({...c,field:'Manufacturer '+c.field})),...changes(previous.serviceData,next.serviceData).map(c=>({...c,field:'Service '+c.field}))]:[];
  next.changeCount=(previous?.changeCount??0)+diff.length;
  // Retain only the latest change, not a historical tracking log.
  next.latestChange=diff.length?diff:previous?.latestChange??[];
  records.set(id,next);dirty=true;
});
const status=message=>$('status').textContent=message;
function render(){
  radar.render(records,!!scanner.scan?.active);
  const query=$('filter').value.toLowerCase();
  const threshold=Number($('threshold').value);
  let visible=0;
  const sorted=[...records.values()].sort((a,b)=>$('sort').value==='stable'?0:$('sort').value==='packets'?b.count-a.count:$('sort').value==='recent'?b.lastSeen-a.lastSeen:(b.average??-127)-(a.average??-127));
  $('total').textContent=records.size;
  $('packets').textContent=sorted.reduce((n,r)=>n+r.count,0);
  $('active').textContent=sorted.filter(r=>Date.now()-r.lastSeen<10000).length;
  for(const record of sorted){
    let row=rows.get(record.id);
    if(!row){row=document.createElement('details');row.addEventListener('toggle',()=>{if(row.open){delete row.dataset.count;render();}});row.append(document.createElement('summary'),document.createElement('div'),document.createElement('pre'));rows.set(record.id,row);$('devices').append(row);}
    row.hidden=(record.rssi!==null&&record.rssi<threshold)||!(record.name+' '+describe(record)+' '+record.uuids.join(' ')).toLowerCase().includes(query);
    if(!row.hidden)visible++;
    row.firstChild.textContent=record.name+' · '+(record.rssi??'—')+' dBm · '+(Date.now()-record.lastSeen<10000?'active':'stale');
    if(!row.open||row.hidden)continue;
    if(row.dataset.count===String(record.count))continue;
    row.dataset.count=String(record.count);
    const panel=row.children[1];
    const caption=document.createElement('p');
    caption.textContent=(describe(record)||'Unclassified')+' | '+record.count+' packets | mean observed gap '+(record.intervals.length?Math.round(record.intervals.reduce((a,b)=>a+b,0)/record.intervals.length)+' ms':'—')+' | '+record.changeCount+' payload changes | last seen '+Math.floor((Date.now()-record.lastSeen)/1000)+'s ago';
    panel.replaceChildren(caption,chart(record.signal));
    if(row.open){
      for(const match of decode(record)){
        const p=document.createElement('p');p.textContent=match.label+' · '+match.confidence+(match.note?' · '+match.note:'');panel.append(p);
      }
      for(const change of record.latestChange??[]){
        const label=document.createElement('p');label.textContent=change.field+' · latest payload change';panel.append(label);
        const grid=document.createElement('div');grid.className='hexgrid';
        const before=bytes(change.before),after=bytes(change.after);
        for(let i=0;i<Math.max(before.length,after.length);i++){
          const cell=document.createElement('span');
          cell.textContent=after[i]===undefined?'--':after[i].toString(16).padStart(2,'0');
          cell.title='Offset '+i+' · previous '+(before[i]??'absent')+' · current '+(after[i]??'absent')+' (decimal)';
          if(before[i]!==after[i])cell.className='changed';
          grid.append(cell);
        }
        panel.append(grid);
      }
    }
    const {id,sum,samples,signal,...details}=record;
    details.firstSeen=new Date(record.firstSeen).toISOString();
    details.lastSeen=new Date(record.lastSeen).toISOString();
    if(details.txPower===-128)details.txPower=null;
    row.lastChild.textContent=JSON.stringify(details,null,2);
  }
  if($('sort').value!=='stable'&&![...rows.values()].some(r=>r.open)){let cursor=$('devices').firstElementChild;for(const r of sorted){const el=rows.get(r.id);if(el!==cursor)$('devices').insertBefore(el,cursor);else cursor=cursor.nextElementSibling;}}
  $('count').textContent=visible+' / '+records.size;dirty=false;
}
$('capabilities').textContent=JSON.stringify(capabilities(),null,2);
$('start').onclick=async()=>{
  $('start').disabled=true;
  try{await scanner.start();$('stop').disabled=false;status('Scanning — maximum 500 devices per session');}
  catch(error){status(error.name+': '+error.message);$('start').disabled=false;}
};
function stop(){radar.silence();scanner.stop();$('start').disabled=false;$('stop').disabled=true;status('Scan stopped');}
$('stop').onclick=stop;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scanner.scan)stop();});
$('clear').onclick=()=>{records.clear();radar.reset();rows.clear();$('devices').replaceChildren();render();};
$('baseline').onclick=()=>{baseline=new Map(records);$('clear').click();$('comparison-result').textContent='Baseline saved: '+baseline.size+' devices. Collect a new scan.';};
$('compare').onclick=()=>{$('comparison-result').textContent=baseline?JSON.stringify(compare(baseline,records),null,2):'Save a baseline first.';};
$('filter').oninput=render;$('threshold').oninput=render;$('sort').onchange=render;
setInterval(()=>{if(dirty||records.size)render();if(scanner.scan&&!scanner.scan.active)stop();},750);
$('export').onclick=()=>{
  const data=Array.from(records.values(),({id,sum,samples,timedSignal,...rest})=>rest);
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='ble-lab.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('inspect').onclick=async()=>{
  if(!confirm('I own or have permission to inspect the selected device.'))return;
  stop();$('inspect').disabled=true;
  try{
    selected?.gatt.disconnect();$('gatt').replaceChildren();
    const extra=$('services').value.split(',').map(s=>s.trim()).filter(Boolean).map(s=>/^[0-9a-f]{4}$/i.test(s)?parseInt(s,16):s);
    selected=await navigator.bluetooth.requestDevice({acceptAllDevices:true,optionalServices:[0x1800,0x180a,0x180f,0x181a,...extra]});
    const server=await selected.gatt.connect();
    const lines=[selected.name||'Unknown device'];
    for(const service of await server.getPrimaryServices()){
      lines.push(service.uuid);
      for(const c of await service.getCharacteristics()){
        lines.push('  '+c.uuid+' '+(c.properties.read?'R ':'')+(c.properties.write?'W ':'')+(c.properties.notify?'N':''));
        if(c.properties.read){
          const button=document.createElement('button');button.textContent='Read '+c.uuid;
          button.onclick=async()=>{button.disabled=true;try{button.textContent=c.uuid+' = '+hex(await c.readValue());}catch(e){button.textContent=e.message;}finally{button.disabled=false;}};
          $('gatt').append(button,document.createTextNode('\n'));
        }
      }
    }
    $('gatt').prepend(document.createTextNode(lines.join('\n')+'\n'));
  }catch(error){$('gatt').append(document.createTextNode(error.name+': '+error.message+'\n'));}
  finally{$('inspect').disabled=false;}
};
$('disconnect').onclick=()=>{selected?.gatt.disconnect();$('gatt').replaceChildren();};
render();