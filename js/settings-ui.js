/* Settings tab: personal defaults, storage backend, data export/import/erase. */
const CSV_COLUMNS=['Date','Pain','Fatigue','Migraine','Tags','Notes','Sleep','Activity','Medication',
  'MedicationHelped','OwalBottles','Electrolytes','SodaOnly','PressureAvg','PressureMin','Humidity',
  'Rain','TempMin','TempMax','Wind','PainScore','MigraineScore'];

const $id=id=>document.getElementById(id);
function setMsg(text,ok=true){const m=$id('settingsMsg');m.textContent=text;m.style.color=ok?'var(--low)':'var(--severe)';clearTimeout(setMsg.t);setMsg.t=setTimeout(()=>m.textContent='',5000);}

function fillSettingsForm(){
  const s=Settings.get();
  $id('setCity').value=(()=>{try{return localStorage.getItem('paincast_city')||s.defaultCity;}catch(e){return s.defaultCity;}})();
  $id('setMeds').value=getPills().join('\n');
  $id('setBottleLabel').value=s.bottleLabel||'';
  $id('setBottleMl').value=s.bottleMl||500;
  $id('setStorage').value=s.storage==='sheets'?'sheets':'local';
  $id('setSheetsUrl').value=s.sheetsUrl||'';
  $id('setSheetsToken').value=s.sheetsToken||'';
  toggleSheetsFields();
}
function toggleSheetsFields(){
  $id('sheetsFields').style.display=$id('setStorage').value==='sheets'?'block':'none';
}

function saveSettings(){
  const storage=$id('setStorage').value;
  const sheetsUrl=$id('setSheetsUrl').value.trim();
  if(storage==='sheets'){
    try{
      const u=new URL(sheetsUrl);
      if(u.protocol!=='https:')throw new Error();
    }catch(e){setMsg('Enter a valid https:// Apps Script URL, or switch back to "This browser".',false);return;}
  }
  const meds=[...new Set($id('setMeds').value.split('\n').map(x=>x.trim()).filter(Boolean))];
  const bottleMl=Math.max(50,Math.min(5000,parseInt($id('setBottleMl').value,10)||500));
  Settings.set({
    defaultCity:$id('setCity').value.trim()||window.PAINCAST_CONFIG.defaultCity,
    medications:meds,
    bottleLabel:$id('setBottleLabel').value.trim()||'Water bottles',
    bottleMl,
    storage,sheetsUrl,
    sheetsToken:$id('setSheetsToken').value.trim()
  });
  try{localStorage.setItem('paincast_city',Settings.get().defaultCity);}catch(e){}
  setMsg('Settings saved. Reload to refresh the forecast for a new city.');
}

function download(name,text,type){
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text],{type}));
  a.download=name;document.body.appendChild(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(a.href),1000);
}
function csvCell(v){
  let s=String(v??'');
  // neutralise spreadsheet formula injection in exported files
  if(/^[=+\-@\t\r]/.test(s)&&isNaN(Number(s)))s="'"+s;
  return /[",\n\r]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
}
async function exportData(kind){
  try{
    const entries=await Store.getAll();
    if(!entries.length){setMsg('Nothing to export yet.',false);return;}
    const stamp=todayStr();
    if(kind==='json')download(`paincast-diary-${stamp}.json`,JSON.stringify({app:'PainCast',version:1,entries},null,2),'application/json');
    else{
      const rows=[CSV_COLUMNS.join(',')].concat(entries.map(e=>CSV_COLUMNS.map(c=>csvCell(e[c])).join(',')));
      download(`paincast-diary-${stamp}.csv`,rows.join('\r\n'),'text/csv');
    }
  }catch(e){setMsg('Export failed: '+e.message,false);}
}
async function importData(file){
  if(!file)return;
  try{
    const parsed=JSON.parse(await file.text());
    const list=Array.isArray(parsed)?parsed:parsed.entries;
    if(!Array.isArray(list))throw new Error('This file is not a PainCast export.');
    const valid=list.filter(e=>e&&ISO_DATE.test(String(e.Date||'').split('T')[0])).map(e=>({...e,Date:String(e.Date).split('T')[0]}));
    if(!valid.length)throw new Error('No valid entries found.');
    if(!confirm(`Import ${valid.length} entries? Entries with the same date will be replaced.`))return;
    for(const e of valid)await Store.add(e);
    setMsg(`Imported ${valid.length} entries.`);
  }catch(e){setMsg('Import failed: '+e.message,false);}
  finally{$id('importFile').value='';}
}
function eraseLocalData(){
  if(!confirm('Delete ALL diary entries stored in this browser? This cannot be undone. (Entries in a Google Sheet are not touched.)'))return;
  try{localStorage.removeItem('paincast_entries');}catch(e){}
  setMsg('Local diary data deleted.');
}

document.addEventListener('DOMContentLoaded',()=>{
  $id('setStorage').addEventListener('change',toggleSheetsFields);
  $id('saveSettingsBtn').addEventListener('click',saveSettings);
  $id('exportJsonBtn').addEventListener('click',()=>exportData('json'));
  $id('exportCsvBtn').addEventListener('click',()=>exportData('csv'));
  $id('importFile').addEventListener('change',e=>importData(e.target.files[0]));
  $id('eraseBtn').addEventListener('click',eraseLocalData);
});
