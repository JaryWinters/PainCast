/* Forecast tab: summary card, day lists, warning banner. */
function renderDayBody(day,isPast){
  return`
    <div class="detail-grid">
      <div class="detail-item">
        <div class="di-label">Pain risk</div>
        <div class="di-value" style="color:${LEVEL_COLORS[day.level]}">${LEVEL_LABELS[day.level]}</div>
        <div class="di-sub">${day.score}/100</div>
      </div>
      <div class="detail-item">
        <div class="di-label">Migraine risk</div>
        <div class="di-value" style="color:var(--migraine)">${migraineLevelLabel(day.migraineScore)||'Low'}</div>
        <div class="di-sub">${day.migraineScore}/100</div>
      </div>
      <div class="detail-item">
        <div class="di-label">Temperature</div>
        <div class="di-value">${day.tempMin}–${day.tempMax}°C</div>
        <div class="di-sub" style="color:${day.swing>10?'var(--high)':'var(--muted)'}">${day.swing}° swing</div>
      </div>
      <div class="detail-item">
        <div class="di-label">Rain / Wind</div>
        <div class="di-value">${day.rain}mm / ${day.wind}km/h</div>
      </div>
      <div class="detail-item">
        <div class="di-label">Pressure</div>
        <div class="di-value" style="color:${day.pressure<1005?'var(--high)':day.pressure<1013?'var(--mod)':'var(--muted)'}">${day.pressure} hPa</div>
        <div class="di-sub" style="color:${day.pressure<1005?'var(--high)':day.pressure<1013?'var(--mod)':'var(--muted)'}">
          ${day.pressureDrop>3?`↓ dropped ${day.pressureDrop} hPa`:day.pressureRise>3?`↑ rose ${day.pressureRise} hPa`:pressureLabel(day.pressure)}
        </div>
      </div>
    </div>
    ${isPast
      ?`<div class="advice-box ab-past">📅 ${painAdvice(day,day.level)}</div>`
      :`<div class="advice-box ab-pain">💢 ${painAdvice(day,day.level)}</div>`}
    ${day.migraineScore>=20&&!isPast?`<div class="advice-box ab-migraine">🌀 ${migraineAdvice(day)}</div>`:''}
  `;
}

function renderDaysList(containerId,days,isPast){
  const container=document.getElementById(containerId);
  container.innerHTML='';
  let openRow=null,openBody=null;

  days.forEach(day=>{
    const wrapper=document.createElement('div');

    const rowCls=isPast?`day-row past-row`:`day-row level-${day.level}`;
    const chipColor=isPast?'var(--past)':LEVEL_COLORS[day.level];
    const chipBg=isPast?'rgba(74,127,168,.18)':LEVEL_COLORS[day.level]+'22';
    const chipBorder=isPast?'1px solid rgba(74,127,168,.35)':`1px solid ${LEVEL_COLORS[day.level]}44`;
    const chipLabel=isPast?'Past':LEVEL_LABELS[day.level];

    const header=document.createElement('div');
    header.className=rowCls;

    header.innerHTML=`
      <div class="day-header">
        <div>
          <div class="day-name">${isToday(day.date)?'Today':DAYS[new Date(day.date+'T12:00:00').getDay()]}</div>
          <div class="day-date-sub">${fmtDate(day.date)}</div>
        </div>
        <div class="day-chips">
          <div class="dm">${day.icon}</div>
          <div class="dm">🌡️ <span class="v">${day.tempMin}–${day.tempMax}°C</span></div>
          ${day.rain>0?`<div class="dm">🌧️ <span class="v">${day.rain}mm</span></div>`:''}
          ${!isPast&&day.migraineScore>=40?`<div class="dm">🌀 <span class="v" style="color:var(--migraine)">Migraine</span></div>`:''}
        </div>
        <div style="display:flex;align-items:center;gap:5px">
          <div class="pain-chip" style="background:${chipBg};color:${chipColor};border:${chipBorder}">${chipLabel}</div>
          <span class="chevron">▼</span>
        </div>
      </div>`;

    const body=document.createElement('div');
    body.className='day-body';
    body.innerHTML=renderDayBody(day,isPast);

    header.addEventListener('click',()=>{
      const isOpen=body.classList.contains('open');
      if(openBody&&openBody!==body){openBody.classList.remove('open');openRow.classList.remove('open-row');}
      body.classList.toggle('open',!isOpen);
      header.classList.toggle('open-row',!isOpen);
      openRow=!isOpen?header:null;
      openBody=!isOpen?body:null;
    });

    wrapper.appendChild(header);
    wrapper.appendChild(body);
    container.appendChild(wrapper);
  });

  container.classList.add('visible');
}

// ════════════════════════════════════════════════════════════════════
//  RENDER SUMMARY (today)
// ════════════════════════════════════════════════════════════════════
function renderSummary(location,day){
  document.getElementById('locName').textContent=location.name+(location.country?', '+location.country:'');
  const badge=document.getElementById('todayBadge');
  badge.className=`today-badge level-${day.level}`;
  document.getElementById('todayLabel').textContent=LEVEL_LABELS[day.level]+' Pain Risk';
  const ml=migraineLevelLabel(day.migraineScore);
  const mb=document.getElementById('migraineBadge');
  if(ml&&day.migraineScore>=20){mb.style.display='inline-flex';document.getElementById('migraineLabel').textContent=ml;}
  else mb.style.display='none';

  document.getElementById('todayMetrics').innerHTML=`
    <div class="metric"><div class="metric-icon">🌡️</div><div class="metric-value">${day.tempMin}–${day.tempMax}°C</div>
      <div class="metric-label">Temperature</div><div class="metric-note" style="color:${day.swing>10?'var(--high)':'var(--muted)'}">${day.swing}° swing</div></div>
    <div class="metric"><div class="metric-icon">🌧️</div><div class="metric-value">${day.rain} mm</div>
      <div class="metric-label">Rain</div><div class="metric-note" style="color:${day.rain>5?'var(--high)':day.rain>0?'var(--mod)':'var(--muted)'}">${day.rain>10?'Heavy':day.rain>5?'Moderate':day.rain>0?'Light':'None'}</div></div>
    <div class="metric"><div class="metric-icon">💨</div><div class="metric-value">${day.wind} km/h</div>
      <div class="metric-label">Wind</div><div class="metric-note" style="color:${day.wind>40?'var(--high)':'var(--muted)'}">${day.wind>60?'Strong':day.wind>40?'Gusty':day.wind>20?'Breezy':'Calm'}</div></div>
    <div class="metric"><div class="metric-icon">🔽</div><div class="metric-value" style="color:${day.pressure<1005?'var(--high)':day.pressure<1013?'var(--mod)':'var(--muted)'}">${day.pressure} hPa</div>
      <div class="metric-label">Pressure</div>
      <div class="metric-note" style="color:${day.pressure<1005?'var(--high)':day.pressure<1013?'var(--mod)':'var(--muted)'}">
        ${day.pressureDrop>3?`↓ −${day.pressureDrop} hPa`:day.pressureRise>3?`↑ +${day.pressureRise} hPa`:pressureLabel(day.pressure)}
      </div></div>
    <div class="score-bar-wrap" style="grid-column:1/-1">
      <div class="score-bar-labels"><span>Joint &amp; muscle pain risk</span><span style="color:var(--text);font-weight:500">${day.score}/100</span></div>
      <div class="score-bar-track"><div class="score-bar-fill" style="width:${day.score}%;background:${LEVEL_COLORS[day.level]}"></div></div>
      <div class="score-bar-labels" style="margin-top:6px"><span>Migraine risk</span><span style="color:var(--text);font-weight:500">${day.migraineScore}/100</span></div>
      <div class="score-bar-track"><div class="score-bar-fill" style="width:${day.migraineScore}%;background:var(--migraine)"></div></div>
    </div>`;

  document.getElementById('todayTip').innerHTML=`<strong>💡 Joint &amp; muscle:</strong> ${painAdvice(day,day.level)}`;
  const mt=document.getElementById('migraineTip');
  if(day.migraineScore>=20){mt.style.display='block';mt.innerHTML=`<strong>🌀 Migraine:</strong> ${migraineAdvice(day)}`;}
  else mt.style.display='none';
  show(document.getElementById('summaryCard'));
}

// ════════════════════════════════════════════════════════════════════
//  MAIN FLOW
// ════════════════════════════════════════════════════════════════════
let currentLocation=null;

function setLoading(on){const b=document.getElementById('loadingBox');on?show(b):hide(b);}
function setError(msg){document.getElementById('errorMsg').textContent=msg;show(document.getElementById('errorBox'));}
function clearResults(){
  const qlb=document.getElementById('quickLogBtn');if(qlb)qlb.style.display='none';
  const wb=document.getElementById('warningBanner');if(wb)wb.classList.remove('visible');
  ['errorBox','summaryCard','legend'].forEach(id=>{const el=document.getElementById(id);if(el)hide(el);});
  ['pastLabel','futureLabel'].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.remove('visible');});
  ['pastList','futureList'].forEach(id=>{const el=document.getElementById(id);if(el)el.classList.remove('visible');});
}

async function runForecast(location){
  currentLocation=location;
  clearResults();setLoading(true);
  try{
    const w=await fetchWeather(location.lat,location.lon);
    const allDays=buildDays(w);
    const today=todayStr();
    const past=allDays.filter(d=>d.date<today).slice(-3);
    const todayDay=allDays.find(d=>isToday(d.date));
    const future=allDays.filter(d=>d.date>today);
    setLoading(false);
    if(todayDay)renderSummary(location,todayDay);
    if(past.length){
      renderDaysList('pastList',[...past].reverse(),true);
      document.getElementById('pastLabel').classList.add('visible');
    }
    if(future.length){
      renderDaysList('futureList',future,false);
      document.getElementById('futureLabel').classList.add('visible');
    }
    show(document.getElementById('legend'));
    renderWarningBanner(allDays);
    document.getElementById('quickLogBtn').style.display='flex';
  }catch(e){setLoading(false);setError(e.message||'Failed to load weather.');}
}

async function searchCity(){
  const city=document.getElementById('cityInput').value.trim();
  if(!city)return;
  clearResults();setLoading(true);
  try{
    const loc=await geocode(city);
    localStorage.setItem('paincast_city',city);
    await runForecast(loc);
  }catch(e){setLoading(false);setError(e.message);}
}

document.getElementById('searchBtn').addEventListener('click',searchCity);
document.getElementById('cityInput').addEventListener('keydown',e=>{if(e.key==='Enter')searchCity();});
document.getElementById('geoBtn').addEventListener('click',()=>{
  if(!navigator.geolocation){setError('Geolocation not supported.');return;}
  clearResults();setLoading(true);
  navigator.geolocation.getCurrentPosition(async pos=>{
    const{latitude:lat,longitude:lon}=pos.coords;
    await runForecast({lat,lon,name:`${lat.toFixed(2)}°N, ${lon.toFixed(2)}°E`,country:'',region:''});
  },()=>{setLoading(false);setError('Could not get location. Try searching by city name.');});
});

function renderWarningBanner(allDays){
  const banner=document.getElementById('warningBanner');
  const today=todayStr();
  // Look at tomorrow and the day after
  const upcoming=allDays.filter(d=>d.date>today).slice(0,2);
  const worst=upcoming.reduce((best,d)=>{
    const s=Math.max(d.score,d.migraineScore);
    return s>Math.max(best.score,best.migraineScore)?d:best;
  },upcoming[0]);
  if(!worst){banner.classList.remove('visible');return;}

  const painBad=worst.score>=65;
  const migraineBad=worst.migraineScore>=65;
  const anyBad=worst.score>=40||worst.migraineScore>=40;

  if(!anyBad){banner.classList.remove('visible');return;}

  const dayName=DAYS[new Date(worst.date+'T12:00:00').getDay()];
  let cls='wb-high',icon='⚠️',title='',text='';

  if(painBad&&migraineBad){
    cls='wb-severe';icon='🔴';
    title=`Rough day expected ${dayName}`;
    text=`Both joint pain and migraine risk are high. Consider resting, staying hydrated and having medication nearby.`;
  } else if(migraineBad){
    cls='wb-migraine';icon='🌀';
    title=`High migraine risk ${dayName}`;
    text=`${migraineAdvice(worst)}`;
  } else if(painBad){
    cls='wb-severe';icon='🔴';
    title=`High pain risk ${dayName}`;
    text=`${painAdvice(worst,worst.level)}`;
  } else if(worst.migraineScore>=40){
    cls='wb-migraine';icon='🌀';
    title=`Moderate migraine risk ${dayName}`;
    text=`Pressure changes may trigger a migraine. Stay rested and watch your triggers.`;
  } else {
    cls='wb-high';icon='⚠️';
    title=`Moderate pain risk ${dayName}`;
    text=`${painAdvice(worst,worst.level)}`;
  }

  banner.className=`warning-banner ${cls} visible`;
  banner.innerHTML=`<div class="wb-icon">${icon}</div><div class="wb-body"><div class="wb-title">${title}</div><div class="wb-text">${text}</div></div>`;
}
