/* Diary tab: logging form, history, trends chart and insights. */
let diaryState={pain:0,fatigue:0,migraine:0,tags:[],pills:{},owala:0,elektro:false,sodaOnly:false,sleep:'',activity:'',medicationHelped:''};

function onSlider(key,sliderId,valId,color){
  const val=Number(document.getElementById(sliderId).value);
  diaryState[key]=val;
  const label=document.getElementById(valId);
  label.textContent=val+'/10';
  label.style.color=color;
  // Update slider track fill
  const slider=document.getElementById(sliderId);
  const pct=(val-Number(slider.min))/(Number(slider.max)-Number(slider.min))*100;
  slider.style.background=`linear-gradient(to right,${color} ${pct}%,var(--surface) ${pct}%)`;
}

function buildTagBtns(){
  const c=document.getElementById('tagButtons');c.innerHTML='';
  SYMPTOM_TAGS.forEach(t=>{
    const b=document.createElement('button');b.className='diary-tag';b.textContent=t;
    b.onclick=()=>{b.classList.toggle('selected');
      if(b.classList.contains('selected')){if(!diaryState.tags.includes(t))diaryState.tags.push(t);}
      else diaryState.tags=diaryState.tags.filter(x=>x!==t);};
    c.appendChild(b);
  });
}

function selectSleep(val,cls,btn){
  diaryState.sleep=val;
  document.querySelectorAll('#sleepBtns .quick-btn').forEach(b=>{b.className='quick-btn';});
  btn.classList.add(cls);
}

function selectActivity(val,cls,btn){
  diaryState.activity=val;
  document.querySelectorAll('#activityBtns .quick-btn').forEach(b=>{b.className='quick-btn';});
  btn.classList.add(cls);
}

function selectHelped(val,btn){
  diaryState.medicationHelped=val;
  btn.closest('.quick-row').querySelectorAll('.quick-btn').forEach(b=>{b.className='quick-btn';});
  const clsMap={'Yes':'sel-sleep-great','Partially':'sel-sleep-okay','No':'sel-sleep-bad'};
  btn.classList.add(clsMap[val]);
}

function updateHelpedBox(){
  const anyPill=getPills().some(p=>(diaryState.pills[p]||0)>0);
  const box=document.getElementById('helpedBox');
  box.classList.toggle('visible',anyPill);
  if(!anyPill){
    diaryState.medicationHelped='';
    box.querySelectorAll('.quick-btn').forEach(b=>b.className='quick-btn');
  }
}

function buildPillList(){
  const c=document.getElementById('pillList');c.innerHTML='';
  const pills=getPills();
  if(!pills.length){c.innerHTML='<div class="save-status">No medications configured - add some in Settings.</div>';return;}
  pills.forEach((p,i)=>{
    if(!diaryState.pills[p])diaryState.pills[p]=0;
    const row=document.createElement('div');row.className='pill-row';
    row.innerHTML=`
      <span class="pill-name">${esc(p)}</span>
      <div class="pill-counter">
        <button class="pill-btn" data-act="down" aria-label="Fewer ${esc(p)}" disabled>−</button>
        <span class="pill-count">${diaryState.pills[p]}</span>
        <button class="pill-btn" data-act="up" aria-label="More ${esc(p)}">+</button>
      </div>`;
    const count=row.querySelector('.pill-count'),down=row.querySelector('[data-act=down]');
    const change=delta=>{
      diaryState.pills[p]=Math.max(0,(diaryState.pills[p]||0)+delta);
      count.textContent=diaryState.pills[p];
      down.disabled=diaryState.pills[p]===0;
      updateHelpedBox();
    };
    down.addEventListener('click',()=>change(-1));
    row.querySelector('[data-act=up]').addEventListener('click',()=>change(1));
    c.appendChild(row);
  });
}

function changeOwala(delta){
  diaryState.owala=Math.max(0,diaryState.owala+delta);
  document.getElementById('owalaCount').textContent=diaryState.owala;
  document.getElementById('owalaDown').disabled=diaryState.owala===0;
}

function toggleElektro(){
  diaryState.elektro=!diaryState.elektro;
  const btn=document.getElementById('elektroToggle');
  btn.classList.toggle('on',diaryState.elektro);
  btn.classList.toggle('off',!diaryState.elektro);
}

function initDiary(){
  document.getElementById('diaryDate').value=todayStr();
  document.getElementById('bottleLabel').textContent=`🫙 ${Settings.get().bottleLabel||'Bottles'} (${Settings.get().bottleMl||500} ml each)`;
  // Reset sliders
  ['painSlider','fatigueSlider','migraineSlider'].forEach(id=>{
    const el=document.getElementById(id);
    if(el){el.value=0;el.style.background='var(--surface)';}
  });
  ['painVal','fatigueVal','migraineVal'].forEach(id=>{
    const el=document.getElementById(id);if(el)el.textContent='—';
  });
  buildTagBtns();
  diaryState={pain:0,fatigue:0,migraine:0,tags:[],pills:{},owala:0,elektro:false,sodaOnly:false,sleep:'',activity:'',medicationHelped:''};
  buildPillList();
  document.getElementById('owalaCount').textContent='0';
  document.getElementById('owalaDown').disabled=true;
  document.getElementById('elektroToggle').className='elektro-toggle off';
  document.getElementById('sodaCheck').checked=false;
  document.querySelectorAll('#sleepBtns .quick-btn').forEach(b=>b.className='quick-btn');
  document.querySelectorAll('#activityBtns .quick-btn').forEach(b=>b.className='quick-btn');
  document.getElementById('helpedBox').classList.remove('visible');
}

async function saveEntry(){
  const date=document.getElementById('diaryDate').value;
  const notes=document.getElementById('diaryNotes').value.trim();
  if(!date){alert('Please select a date.');return;}
  const status=document.getElementById('saveStatus');
  status.textContent='Saving…';

  let wxData={};
  if(currentLocation){
    try{
      // Open-Meteo's forecast endpoint can look back up to 92 days; older dates get no weather data.
      const daysBack=Math.round((new Date(todayStr()+'T12:00:00')-new Date(date+'T12:00:00'))/86400000);
      const w=await fetchWeather(currentLocation.lat,currentLocation.lon,Math.max(3,daysBack+1));
      const allDays=buildDays(w);
      const match=allDays.find(d=>d.date===date);
      if(match)wxData={
        PressureAvg:match.pressure,
        PressureMin:match.pressureMin,
        Humidity:match.humidity,
        Rain:match.rain,
        TempMin:match.tempMin,
        TempMax:match.tempMax,
        Wind:match.wind,
        PainScore:match.score,
        MigraineScore:match.migraineScore
      };
    }catch(e){}
  }

  // Build pill summary string e.g. "Zomig×2; Excedrin×1"
  const pillSummary=getPills().filter(p=>diaryState.pills[p]>0)
    .map(p=>`${p}×${diaryState.pills[p]}`).join('; ');
  diaryState.sodaOnly=document.getElementById('sodaCheck').checked;

  const entry={
    Date:date,
    Pain:diaryState.pain,
    Fatigue:diaryState.fatigue,
    Migraine:diaryState.migraine,
    Tags:diaryState.tags.join(';'),
    Notes:notes,
    Sleep:diaryState.sleep,
    Activity:diaryState.activity,
    Medication:pillSummary,
    MedicationHelped:diaryState.medicationHelped,
    OwalBottles:diaryState.owala,
    Electrolytes:diaryState.elektro?'Yes':'No',
    SodaOnly:diaryState.sodaOnly?'Yes':'No',
    ...wxData
  };

  try{
    await Store.add(entry);
    status.textContent='✅ Saved!';
    document.getElementById('diaryNotes').value='';
    initDiary();
    renderStreakBar();
  }catch(e){
    // keep the form filled in so nothing is lost
    status.textContent='⚠️ Not saved: '+e.message;
  }
  setTimeout(()=>status.textContent='',4000);
}

async function getAllEntries(){
  const entries=await Store.getAll();
  // Free-text values are HTML-escaped here because every consumer renders them through innerHTML.
  const s=v=>esc(v??'');
  return entries.map(e=>({
    date:String(e.Date||e.date||'').split('T')[0],
    pain:Number(e.Pain||e.pain||0),
    fatigue:Number(e.Fatigue||e.fatigue||0),
    migraine:Number(e.Migraine||e.migraine||0),
    tags:String(e.Tags||e.tags||''), // kept raw: split on ';' first, escaped per tag when rendered
    notes:s(e.Notes||e.notes),
    pressure:Number(e.PressureAvg||e.pressure||0),
    pressureMin:Number(e.PressureMin||0),
    humidity:Number(e.Humidity||e.humidity||0),
    rain:Number(e.Rain||e.rain||0),
    tempMin:Number(e.TempMin||e.tempMin||0),
    tempMax:Number(e.TempMax||e.tempMax||0),
    wind:Number(e.Wind||e.wind||0),
    painScore:Number(e.PainScore||e.painScore||0),
    migraineScore:Number(e.MigraineScore||e.migraineScore||0),
    medication:s(e.Medication),
    medicationHelped:s(e.MedicationHelped),
    owala:Number(e.OwalBottles||e.owala||0)||'',
    electrolytes:s(e.Electrolytes),
    sodaOnly:s(e.SodaOnly),
    sleep:s(e.Sleep),
    activity:s(e.Activity),
  })).filter(e=>ISO_DATE.test(e.date))
    .sort((a,b)=>b.date.localeCompare(a.date));
}

function getMonthOptions(entries){
  const seen=new Set();
  entries.forEach(e=>{
    if(e.date){const [y,m]=e.date.split('-');seen.add(`${y}-${m}`);}
  });
  return [...seen].sort().reverse();
}

function populateMonthPicker(pickerId,entries){
  const sel=document.getElementById(pickerId);
  const current=sel.value;
  // Keep the "All" option, rebuild the rest
  while(sel.options.length>1)sel.remove(1);
  getMonthOptions(entries).forEach(ym=>{
    const [y,m]=ym.split('-');
    const label=`${MONTHS[parseInt(m)-1]} ${y}`;
    const opt=document.createElement('option');
    opt.value=ym;opt.textContent=label;
    sel.appendChild(opt);
  });
  // Restore selection if still valid
  if([...sel.options].some(o=>o.value===current))sel.value=current;
}

function filterByMonth(entries,pickerId){
  const val=document.getElementById(pickerId)?.value||'all';
  if(val==='all')return entries;
  return entries.filter(e=>e.date&&e.date.startsWith(val));
}

async function renderHistory(){
  const dot=document.getElementById('histSyncDot');
  const msg=document.getElementById('histSyncMsg');
  dot.className='sync-dot loading';msg.textContent='Loading entries…';
  const c=document.getElementById('entryList');c.innerHTML='';
  try{
    const allEntries=await getAllEntries();
    populateMonthPicker('histMonthPicker',allEntries);
    const entries=filterByMonth(allEntries,'histMonthPicker');
    dot.className='sync-dot ok';msg.textContent=`${entries.length} entries`;
    if(!entries.length){c.innerHTML='<div class="no-entries">No entries for this period.</div>';return;}
    let openDec=null,openBody=null;
    entries.forEach(e=>{
      const {date,pain,fatigue,migraine,tags,notes,pressure,pressureMin,humidity,rain,
             tempMin,tempMax,painScore,migraineScore,medication,medicationHelped,
             owala,electrolytes,sodaOnly,sleep,activity}=e;

      // Pressure context label
      const presLabel=pressure<1000?'Very low — likely trigger':pressure<1008?'Low':pressure<1015?'Normal':'High';
      const presColor=pressure<1000?'var(--severe)':pressure<1008?'var(--high)':pressure<1015?'var(--muted)':'var(--low)';

      const card=document.createElement('div');card.className='dec';
      const summary=document.createElement('div');summary.className='dec-summary';
      summary.innerHTML=`
        <div class="dec-summary-left">
          <div class="dec-date">${fmtDate(date)}</div>
          <div class="dec-scores">
            ${pain>0?`<span class="score-pill sp-pain">💢 ${pain}/10</span>`:''}
            ${fatigue>0?`<span class="score-pill sp-fatigue">😴 ${fatigue}/10</span>`:''}
            ${migraine>0?`<span class="score-pill sp-migraine">🌀 ${migraine}/10</span>`:''}
          </div>
          <div class="dec-quick">
            ${sleep?`<span class="dqs">😴 <span>${sleep}</span></span>`:''}
            ${activity?`<span class="dqs">🏃 <span>${activity}</span></span>`:''}
            ${pressure?`<span class="dqs">🔽 <span style="color:${presColor}">${pressure} hPa</span></span>`:''}
          </div>
        </div>
        <span class="dec-chevron">▼</span>`;

      const body=document.createElement('div');body.className='dec-body';
      body.innerHTML=`
        ${(pain||fatigue||migraine)?`
        <div class="dec-section" style="margin-top:12px">
          <div class="dec-section-title">Scores</div>
          <div class="dec-grid">
            ${pain>0?`<div class="dec-cell"><div class="dc-label">Joint & muscle pain</div><div class="dc-value" style="color:var(--severe)">${pain}/10</div></div>`:''}
            ${fatigue>0?`<div class="dec-cell"><div class="dc-label">Fatigue</div><div class="dc-value" style="color:var(--mod)">${fatigue}/10</div></div>`:''}
            ${migraine>0?`<div class="dec-cell"><div class="dc-label">Migraine</div><div class="dc-value" style="color:var(--migraine)">${migraine}/10</div></div>`:''}
          </div>
        </div>`:``}
        ${(sleep||activity)?`
        <div class="dec-section">
          <div class="dec-section-title">Day overview</div>
          <div class="dec-grid">
            ${sleep?`<div class="dec-cell"><div class="dc-label">Sleep quality</div><div class="dc-value">${sleep}</div></div>`:''}
            ${activity?`<div class="dec-cell"><div class="dc-label">Activity level</div><div class="dc-value">${activity}</div></div>`:''}
          </div>
        </div>`:``}
        ${tags?`
        <div class="dec-section">
          <div class="dec-section-title">Symptoms & triggers</div>
          <div class="dec-tags">${tags.split(';').filter(Boolean).map(t=>`<span class="dec-tag">${esc(t)}</span>`).join('')}</div>
        </div>`:``}
        ${notes?`
        <div class="dec-section">
          <div class="dec-section-title">Notes</div>
          <div class="dec-notes">${notes}</div>
        </div>`:``}
        ${medication?`
        <div class="dec-section">
          <div class="dec-section-title">Medication</div>
          <div class="dec-grid">
            <div class="dec-cell" style="grid-column:1/-1"><div class="dc-label">Pills taken</div><div class="dc-value" style="font-size:.82rem">${medication}</div></div>
            ${medicationHelped?`<div class="dec-cell"><div class="dc-label">Did it help?</div><div class="dc-value" style="color:${medicationHelped==='Yes'?'var(--low)':medicationHelped==='Partially'?'var(--mod)':'var(--severe)'}">${medicationHelped}</div></div>`:''}
          </div>
        </div>`:``}
        ${(owala||electrolytes||sodaOnly)?`
        <div class="dec-section">
          <div class="dec-section-title">Hydration</div>
          <div class="dec-grid">
            ${owala?`<div class="dec-cell"><div class="dc-label">${esc(Settings.get().bottleLabel||'Bottles')}</div><div class="dc-value">${owala} × ${esc(Settings.get().bottleMl||500)} ml</div></div>`:''}
            ${electrolytes?`<div class="dec-cell"><div class="dc-label">Electrolytes</div><div class="dc-value">${electrolytes}</div></div>`:''}
            ${sodaOnly?`<div class="dec-cell"><div class="dc-label">Sodas only</div><div class="dc-value" style="color:${sodaOnly==='Yes'?'var(--high)':'var(--low)'}">${sodaOnly}</div></div>`:''}
          </div>
        </div>`:``}
        ${pressure?`
        <div class="dec-section">
          <div class="dec-section-title">Weather that day</div>
          <div class="dec-grid">
            <div class="dec-cell">
              <div class="dc-label">Pressure</div>
              <div class="dc-value" style="color:${presColor}">${pressure} hPa</div>
              <div style="font-size:.68rem;color:${presColor};margin-top:2px">${presLabel}</div>
            </div>
            <div class="dec-cell"><div class="dc-label">Humidity</div><div class="dc-value">${humidity}%</div></div>
            <div class="dec-cell"><div class="dc-label">Rain</div><div class="dc-value">${rain}mm</div></div>
            <div class="dec-cell"><div class="dc-label">Temperature</div><div class="dc-value">${tempMin}–${tempMax}°C</div></div>
            ${painScore?`<div class="dec-cell"><div class="dc-label">Weather pain score</div><div class="dc-value">${painScore}/100</div></div>`:''}
            ${migraineScore?`<div class="dec-cell"><div class="dc-label">Migraine score</div><div class="dc-value" style="color:var(--migraine)">${migraineScore}/100</div></div>`:''}
          </div>
        </div>`:``}
        <button class="dec-del">🗑 Delete entry</button>`;
      body.querySelector('.dec-del').addEventListener('click',ev=>{ev.stopPropagation();deleteEntry(date,ev.currentTarget);});

      summary.addEventListener('click',()=>{
        const isOpen=body.classList.contains('open');
        if(openBody&&openBody!==body){openBody.classList.remove('open');openDec.classList.remove('open-dec');}
        body.classList.toggle('open',!isOpen);
        card.classList.toggle('open-dec',!isOpen);
        openDec=!isOpen?card:null;
        openBody=!isOpen?body:null;
      });
      card.appendChild(summary);card.appendChild(body);c.appendChild(card);
    });
  }catch(e){dot.className='sync-dot err';msg.textContent='Error: '+e.message;}
}

async function deleteEntry(date,btn){
  if(!confirm('Delete this entry?'))return;
  btn.textContent='Deleting…';
  try{
    await Store.remove(date);
    btn.closest('.dec').remove();
  }catch(e){
    btn.textContent='⚠️ '+e.message;
  }
}

function drawChart(canvasId,days,painData,fatigueData,migraineData,weatherScoreData){
  requestAnimationFrame(()=>{
    const canvas=document.getElementById(canvasId);
    if(!canvas)return;
    const W=canvas.parentElement.offsetWidth;
    const H=160;
    canvas.width=W*2;canvas.height=H*2;
    canvas.style.width=W+'px';canvas.style.height=H+'px';
    const ctx=canvas.getContext('2d');
    ctx.scale(2,2);
    const pad={t:10,r:12,b:28,l:28};
    const cw=W-pad.l-pad.r;
    const ch=H-pad.t-pad.b;
    const n=days.length;
    if(n<2)return;
    const xp=i=>pad.l+i*(cw/(n-1));
    const yp=v=>pad.t+ch-(v/10)*ch;

    // Grid lines
    ctx.strokeStyle='rgba(255,255,255,0.05)';ctx.lineWidth=1;
    [0,2,4,6,8,10].forEach(v=>{
      const y=yp(v);
      ctx.beginPath();ctx.moveTo(pad.l,y);ctx.lineTo(pad.l+cw,y);ctx.stroke();
      ctx.fillStyle='rgba(255,255,255,0.2)';ctx.font='9px DM Sans,sans-serif';
      ctx.fillText(v,2,y+3);
    });

    // X axis day labels
    ctx.fillStyle='rgba(255,255,255,0.25)';ctx.font='8px DM Sans,sans-serif';ctx.textAlign='center';
    days.forEach((d,i)=>{
      if(n<=14||i%2===0){
        const [,m,dy]=d.split('-');
        ctx.fillText(`${parseInt(dy)}/${parseInt(m)}`,xp(i),H-pad.b+12);
      }
    });
    ctx.textAlign='left';

    function drawLine(data,color,dash=[]){
      const pts=data.map((v,i)=>({x:xp(i),y:yp(v)})).filter((_,i)=>data[i]>0);
      if(pts.length<2)return;
      ctx.beginPath();ctx.setLineDash(dash);ctx.strokeStyle=color;ctx.lineWidth=2;ctx.lineJoin='round';
      pts.forEach((p,i)=>i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y));
      ctx.stroke();ctx.setLineDash([]);
    }

    function drawArea(data,color){
      const pts=data.map((v,i)=>({x:xp(i),y:yp(v),v}));
      ctx.beginPath();
      pts.forEach((p,i)=>i===0?ctx.moveTo(p.x,p.y):ctx.lineTo(p.x,p.y));
      ctx.lineTo(xp(n-1),yp(0));ctx.lineTo(xp(0),yp(0));ctx.closePath();
      ctx.fillStyle=color;ctx.fill();
    }

    // Weather score in background (converted 0-100 → 0-10)
    if(weatherScoreData&&weatherScoreData.some(v=>v>0)){
      drawArea(weatherScoreData.map(v=>v/10),'rgba(126,159,201,0.08)');
      drawLine(weatherScoreData.map(v=>v/10),'rgba(126,159,201,0.35)',[4,3]);
    }
    // Migraine
    if(migraineData&&migraineData.some(v=>v>0))drawLine(migraineData,'rgba(155,114,207,0.7)');
    // Fatigue
    if(fatigueData&&fatigueData.some(v=>v>0))drawLine(fatigueData,'rgba(232,198,106,0.7)');
    // Pain (most prominent)
    drawLine(painData,'rgba(201,79,79,0.9)');
    // Dots for pain
    painData.forEach((v,i)=>{
      if(v<=0)return;
      ctx.beginPath();ctx.arc(xp(i),yp(v),3,0,Math.PI*2);
      ctx.fillStyle=v>=7?'#c94f4f':v>=4?'#e8c66a':'#5bb88a';ctx.fill();
    });
  });
}

async function renderTrends(){
  const dot=document.getElementById('trendSyncDot');
  const msg=document.getElementById('trendSyncMsg');
  dot.className='sync-dot loading';msg.textContent='Loading…';
  const c=document.getElementById('trendsContent');c.innerHTML='';
  try{
    const allEntries=await getAllEntries();
    populateMonthPicker('trendMonthPicker',allEntries);
    const entries=filterByMonth(allEntries,'trendMonthPicker');
    const isAllTime=document.getElementById('trendMonthPicker')?.value==='all';

    dot.className='sync-dot ok';msg.textContent=`${entries.length} entries`;
    if(entries.length<3){c.innerHTML='<div class="no-entries">Log at least 3 days to see trends.</div>';return;}

    // Sort oldest→newest for charts
    const chronological=[...entries].sort((a,b)=>a.date.localeCompare(b.date));

    // Stats
    const painEntries=entries.filter(e=>e.pain>0);
    const fatEntries=entries.filter(e=>e.fatigue>0);
    const migEntries=entries.filter(e=>e.migraine>0);
    const ap=painEntries.length?(painEntries.reduce((s,e)=>s+e.pain,0)/painEntries.length).toFixed(1):'—';
    const af=fatEntries.length?(fatEntries.reduce((s,e)=>s+e.fatigue,0)/fatEntries.length).toFixed(1):'—';
    const am=migEntries.length?(migEntries.reduce((s,e)=>s+e.migraine,0)/migEntries.length).toFixed(1):'—';
    const highPainDays=entries.filter(e=>e.pain>=7).length;
    const migraineDays=entries.filter(e=>e.migraine>=5).length;
    const medDays=entries.filter(e=>e.medication).length;
    const helpedDays=entries.filter(e=>e.medicationHelped==='Yes').length;
    const partialDays=entries.filter(e=>e.medicationHelped==='Partially').length;

    // Day-of-week worst pain
    const dowPain={};const dowCount={};
    entries.forEach(e=>{if(e.pain>0){const d=new Date(e.date+'T12:00:00').getDay();dowPain[d]=(dowPain[d]||0)+e.pain;dowCount[d]=(dowCount[d]||0)+1;}});
    const dowAvg=Object.entries(dowPain).map(([d,s])=>({day:parseInt(d),avg:s/dowCount[d],n:dowCount[d]})).sort((a,b)=>b.avg-a.avg);
    const worstDow=dowAvg[0];
    const bestDow=[...dowAvg].reverse()[0];

    // Sleep correlation
    const sleepMap={'Great':4,'Okay':3,'Poor':2,'Bad':1,'Very bad':1};
    const sleepCorr=entries.filter(e=>e.sleep&&e.pain>0);
    const poorSleepHighPain=sleepCorr.filter(e=>(sleepMap[e.sleep]||3)<=2&&e.pain>=6).length;

    // Pressure correlation
    const wxEntries=entries.filter(e=>e.pressure>0&&e.pain>0);
    let corrNote='';
    if(wxEntries.length>=3){
      const hlp=wxEntries.filter(e=>e.pain>=6&&e.pressure<1010).length;
      if(hlp>=2)corrNote=`On <strong>${hlp} days</strong> with pain ≥6, pressure was below 1010 hPa — pressure is likely a trigger.`;
      const hhh=wxEntries.filter(e=>e.pain>=6&&e.humidity>75).length;
      if(hhh>=2&&!corrNote)corrNote=`On <strong>${hhh} days</strong> with high pain, humidity exceeded 75%.`;
    }

    // Tag frequency
    const tagFreq={};
    entries.forEach(e=>(e.tags||'').split(';').filter(Boolean).forEach(t=>{tagFreq[t]=(tagFreq[t]||0)+1;}));
    const topTags=Object.entries(tagFreq).sort((a,b)=>b[1]-a[1]).slice(0,5);

    // Hydration on good vs bad days
    const goodHydration=entries.filter(e=>e.pain>0&&e.pain<=4&&Number(e.owala)>=2).length;
    const badHydration=entries.filter(e=>e.pain>=7&&Number(e.owala)<=1).length;

    // Build insights list
    const insights=[];
    if(ap!=='—'){
      const apNum=Number(ap);
      insights.push({icon:'💢',text:`Average pain: <strong>${ap}/10</strong> — ${apNum>=7?'consistently severe, worth discussing with your doctor':apNum>=5?'moderately elevated':apNum>=3?'manageable':'well-controlled'}.`});
    }
    if(af!=='—')insights.push({icon:'😴',text:`Average fatigue: <strong>${af}/10</strong>.`});
    if(am!=='—'&&Number(am)>0)insights.push({icon:'🌀',text:`Average migraine severity: <strong>${am}/10</strong> on days with migraines.`});
    if(highPainDays>0)insights.push({icon:'🔴',text:`<strong>${highPainDays}</strong> ${highPainDays===1?'day':'days'} with severe pain (≥7/10) in this period.`});
    if(migraineDays>0)insights.push({icon:'🌀',text:`<strong>${migraineDays}</strong> ${migraineDays===1?'day':'days'} with significant migraines (≥5/10).`});
    if(corrNote)insights.push({icon:'🔽',text:corrNote});
    if(worstDow&&worstDow.n>=2)insights.push({icon:'📅',text:`<strong>${DAYS[worstDow.day]}</strong> tends to be the hardest day (avg pain ${worstDow.avg.toFixed(1)}/10).`});
    if(bestDow&&bestDow.n>=2&&bestDow.day!==worstDow?.day)insights.push({icon:'✨',text:`<strong>${DAYS[bestDow.day]}</strong> tends to be the easiest day (avg pain ${bestDow.avg.toFixed(1)}/10).`});
    if(poorSleepHighPain>=2)insights.push({icon:'😴',text:`On <strong>${poorSleepHighPain} days</strong> with poor/bad sleep, pain was ≥6 — sleep quality appears to affect pain levels.`});
    if(medDays>0)insights.push({icon:'💊',text:`Medication taken on <strong>${medDays}</strong> ${medDays===1?'day':'days'}. Helped on ${helpedDays}, partially on ${partialDays}.`});
    if(goodHydration>=2)insights.push({icon:'🫙',text:`On days with ≥2 bottles of water, pain tended to be lower — hydration may help.`});
    if(topTags.length)insights.push({icon:'🏷️',text:`Most frequent symptoms: <strong>${topTags.map(([t,n])=>`${esc(t)} (${n}×)`).join(', ')}</strong>.`});

    // Chart data
    const days=chronological.map(e=>e.date);
    const painData=chronological.map(e=>e.pain);
    const fatigueData=chronological.map(e=>e.fatigue);
    const migraineData=chronological.map(e=>e.migraine);
    const weatherData=chronological.map(e=>e.painScore); // 0-100 scale, drawn at /10

    c.innerHTML=`
      <div class="trends-card">
        <h3>📊 Summary${isAllTime?'':`  — ${document.getElementById('trendMonthPicker').options[document.getElementById('trendMonthPicker').selectedIndex].text}`}</h3>
        <div class="dec-grid" style="margin-bottom:0">
          <div class="dec-cell"><div class="dc-label">Avg pain</div><div class="dc-value" style="color:var(--severe)">${ap}/10</div></div>
          <div class="dec-cell"><div class="dc-label">Avg fatigue</div><div class="dc-value" style="color:var(--mod)">${af}/10</div></div>
          <div class="dec-cell"><div class="dc-label">Avg migraine</div><div class="dc-value" style="color:var(--migraine)">${am}/10</div></div>
          <div class="dec-cell"><div class="dc-label">High pain days</div><div class="dc-value">${highPainDays}</div></div>
          <div class="dec-cell"><div class="dc-label">Migraine days</div><div class="dc-value">${migraineDays}</div></div>
          <div class="dec-cell"><div class="dc-label">Entries logged</div><div class="dc-value">${entries.length}</div></div>
        </div>
      </div>

      <div class="trends-card">
        <h3>📈 Pain, fatigue &amp; migraine over time</h3>
        <div class="chart-wrap"><canvas id="mainChart" style="height:160px"></canvas></div>
        <div class="chart-legend">
          <div class="cl-item"><div class="cl-dot" style="background:#c94f4f"></div>Pain</div>
          <div class="cl-item"><div class="cl-dot" style="background:#e8c66a"></div>Fatigue</div>
          <div class="cl-item"><div class="cl-dot" style="background:#9b72cf"></div>Migraine</div>
          <div class="cl-item"><div class="cl-dot" style="background:rgba(126,159,201,0.5);border:1px dashed rgba(126,159,201,0.5)"></div>Weather pain forecast</div>
        </div>
      </div>

      <div class="trends-card">
        <h3>💡 Insights</h3>
        ${insights.map(t=>`<div class="trend-item"><div class="trend-icon">${t.icon}</div><div class="trend-text">${t.text}</div></div>`).join('')}
      </div>`;

    drawChart('mainChart',days,painData,fatigueData,migraineData,weatherData);

  }catch(e){dot.className='sync-dot err';msg.textContent='Error: '+e.message;console.error(e);}
}
