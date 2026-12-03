/* App shell: tab switching, diary status bar, service worker, boot. */
function switchTab(tab){
  const order=['forecast','diary','settings'];
  document.querySelectorAll('.tab').forEach((t,i)=>{
    const on=order[i]===tab;
    t.classList.toggle('active',on);
    t.setAttribute('aria-selected',on?'true':'false');
  });
  document.getElementById('forecastTab').style.display=tab==='forecast'?'block':'none';
  const dt=document.getElementById('diaryTab');
  dt.style.display=tab==='diary'?'block':'none';
  dt.classList.toggle('active',tab==='diary');
  document.getElementById('settingsTab').style.display=tab==='settings'?'block':'none';
  if(tab==='diary'){initDiary();renderStreakBar();}
  if(tab==='settings')fillSettingsForm();
}

function switchDiaryTab(sub){
  document.querySelectorAll('.dst').forEach((t,i)=>t.classList.toggle('active',['log','history','trends'][i]===sub));
  document.getElementById('diaryLog').style.display=sub==='log'?'block':'none';
  document.getElementById('diaryHistory').style.display=sub==='history'?'block':'none';
  document.getElementById('diaryTrends').style.display=sub==='trends'?'block':'none';
  if(sub==='history')renderHistory();
  if(sub==='trends')renderTrends();
}

async function renderStreakBar(){
  const dot=document.getElementById('streakDot');
  const msg=document.getElementById('streakMsg');
  try{
    const entries=await getAllEntries();
    if(!entries.length){
      dot.style.background='var(--muted)';
      msg.textContent='No diary entries yet — log your first day!';
      return;
    }
    const latestDate=entries[0].date; // getAllEntries sorts newest first
    const today=todayStr();
    const alreadyToday=latestDate===today;
    const daysAgo=Math.round((new Date(today+'T12:00:00')-new Date(latestDate+'T12:00:00'))/(1000*60*60*24));

    if(alreadyToday){
      dot.style.background='var(--low)';
      msg.textContent='✅ Logged today — great job!';
    } else if(daysAgo===1){
      dot.style.background='var(--mod)';
      msg.textContent="Last logged: yesterday. Don't forget to log today!";
    } else if(daysAgo<=3){
      dot.style.background='var(--high)';
      msg.textContent=`Last logged: ${daysAgo} days ago. Time to catch up!`;
    } else {
      dot.style.background='var(--severe)';
      msg.textContent=`Last logged: ${daysAgo} days ago.`;
    }
  }catch(e){
    dot.style.background='var(--muted)';
    msg.textContent='Could not load diary status.';
  }
}

// ── Boot ────────────────────────────────────────────────────────────────
(async()=>{
  if('serviceWorker' in navigator&&location.protocol!=='file:'){
    navigator.serviceWorker.register('./sw.js').catch(()=>{});
  }
  const fallback=Settings.get().defaultCity||'London, United Kingdom';
  let city=fallback;
  try{city=localStorage.getItem('paincast_city')||fallback;}catch(e){}
  try{
    document.getElementById('cityInput').value=city;
    await runForecast(await geocode(city));
  }catch(e){
    console.error('Boot error:',e);
    if(city!==fallback){
      try{
        document.getElementById('cityInput').value=fallback;
        await runForecast(await geocode(fallback));
      }catch(e2){setError(e2.message||'Could not load the forecast.');}
    }else setError(e.message||'Could not load the forecast.');
  }
})();
