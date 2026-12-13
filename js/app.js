import {observe,hex} from './model.js';
import {Scanner,capabilities} from './scanner.js';
const $=id=>document.getElementById(id);
const records=new Map(),rows=new Map();
let selected,dirty=false;
const scanner=new Scanner(event=>{
  const id=event.device.id;
  if(!records.has(id)&&records.size>=500)return;
  records.set(id,observe(records.get(id),event));dirty=true;
});
const status=message=>$('status').textContent=message;
function render(){
  const query=$('filter').value.toLowerCase();
  const threshold=Number($('threshold').value);
  let visible=0;
  for(const record of records.values()){
    let row=rows.get(record.id);
    if(!row){row=document.createElement('details');row.append(document.createElement('summary'),document.createElement('pre'));rows.set(record.id,row);$('devices').append(row);}
    row.hidden=(record.rssi!==null&&record.rssi<threshold)||!(record.name+' '+record.uuids.join(' ')).toLowerCase().includes(query);
    if(!row.hidden)visible++;
    row.firstChild.textContent=record.name+' · '+(record.rssi??'—')+' dBm · '+record.count+' packets';
    const {id,sum,samples,...details}=record;
    row.lastChild.textContent=JSON.stringify(details,null,2);
  }
  $('count').textContent=visible+' / '+records.size;dirty=false;
}
$('capabilities').textContent=JSON.stringify(capabilities(),null,2);
$('start').onclick=async()=>{
  $('start').disabled=true;
  try{await scanner.start();$('stop').disabled=false;status('Scanning — maximum 500 devices per session');}
  catch(error){status(error.name+': '+error.message);$('start').disabled=false;}
};
function stop(){scanner.stop();$('start').disabled=false;$('stop').disabled=true;status('Scan stopped');}
$('stop').onclick=stop;
document.addEventListener('visibilitychange',()=>{if(document.hidden&&scanner.scan)stop();});
$('clear').onclick=()=>{records.clear();rows.clear();$('devices').replaceChildren();render();};
$('filter').oninput=render;$('threshold').oninput=render;
setInterval(()=>{if(dirty)render();if(scanner.scan&&!scanner.scan.active)stop();},500);
$('export').onclick=()=>{
  const data=Array.from(records.values(),({id,sum,samples,...rest})=>rest);
  const url=URL.createObjectURL(new Blob([JSON.stringify(data,null,2)],{type:'application/json'}));
  const a=document.createElement('a');a.href=url;a.download='ble-lab.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);
};
$('inspect').onclick=async()=>{
  if(!confirm('I own or have permission to inspect the selected device.'))return;
  stop();$('inspect').disabled=true;
  try{
    selected?.gatt.disconnect();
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