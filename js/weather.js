/* Open-Meteo access (https://open-meteo.com, CC BY 4.0, free for non-commercial use) and day-object building. */
async function geocode(city){
  const r=await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=1&language=en&format=json`);
  const d=await r.json();
  if(!d.results||!d.results.length)throw new Error(`City "${city}" not found.`);
  const res=d.results[0];
  return{lat:res.latitude,lon:res.longitude,name:res.name,country:res.country,region:res.admin1||''};
}

/** forecast_days=8 = today + the 7 days the UI promises. Open-Meteo allows past_days up to 92. */
async function fetchWeather(lat,lon,pastDays=3){
  const daily=[
    'temperature_2m_max','temperature_2m_min','precipitation_sum','rain_sum',
    'relative_humidity_2m_max','relative_humidity_2m_mean','surface_pressure_mean',
    'surface_pressure_min','windspeed_10m_max','weathercode'
  ].join(',');
  const url=`https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&daily=${daily}&forecast_days=8&past_days=${Math.min(92,Math.max(0,pastDays))}&timezone=auto`;
  const r=await fetch(url);
  if(!r.ok&&r.status>=500)throw new Error('Weather service unavailable ('+r.status+').');
  const d=await r.json();
  if(d.error)throw new Error(d.reason||'Weather API error');
  return d;
}

// ════════════════════════════════════════════════════════════════════
//  BUILD DAY OBJECTS
// ════════════════════════════════════════════════════════════════════
function buildDays(data){
  const dates=data.daily.time;
  const pressures=data.daily.surface_pressure_mean;
  return dates.map((date,i)=>{
    const swing=(data.daily.temperature_2m_max[i]??0)-(data.daily.temperature_2m_min[i]??0);
    const pressure=data.daily.surface_pressure_mean[i]??1013;
    const prevP=i>0?(pressures[i-1]??pressure):pressure;
    const pDrop=Math.max(0,prevP-pressure);
    const pRise=Math.max(0,pressure-prevP);
    const day={
      date,
      tempMax:Math.round(data.daily.temperature_2m_max[i]??0),
      tempMin:Math.round(data.daily.temperature_2m_min[i]??0),
      pressure:Math.round(pressure),
      pressureMin:Math.round(data.daily.surface_pressure_min[i]??pressure),
      prevPressure:Math.round(prevP),
      humidity:Math.round(data.daily.relative_humidity_2m_mean[i]??50),
      humidityMax:Math.round(data.daily.relative_humidity_2m_max[i]??50),
      rain:Math.round((data.daily.rain_sum[i]??0)*10)/10,
      wind:Math.round(data.daily.windspeed_10m_max[i]??0),
      swing:Math.round(swing),
      pressureDrop:Math.round(pDrop*10)/10,
      pressureRise:Math.round(pRise*10)/10,
      wmo:data.daily.weathercode[i]??0,
      icon:wmoIcon(data.daily.weathercode[i]??0),
    };
    day.score=painScore(day);
    day.level=levelFromScore(day.score);
    day.migraineScore=migraineScore(day);
    return day;
  });
}

