/* Weather -> risk scoring. Heuristic only: see docs/SCORING.md. Pure functions, unit-tested. */
function painScore(d){
  let s=0;
  if(d.pressure<995)s+=35;else if(d.pressure<1000)s+=28;else if(d.pressure<1005)s+=20;else if(d.pressure<1010)s+=12;else if(d.pressure<1015)s+=5;
  if(d.humidity>90)s+=25;else if(d.humidity>80)s+=18;else if(d.humidity>70)s+=10;else if(d.humidity>60)s+=4;
  if(d.rain>20)s+=20;else if(d.rain>10)s+=15;else if(d.rain>5)s+=10;else if(d.rain>1)s+=5;else if(d.rain>0)s+=2;
  if(d.swing>16)s+=10;else if(d.swing>12)s+=7;else if(d.swing>8)s+=4;else if(d.swing>4)s+=2;
  const pChange=d.pressureDrop||0;
  if(pChange>8)s+=10;else if(pChange>5)s+=7;else if(pChange>3)s+=4;else if(pChange>1)s+=2;
  return Math.min(s,100);
}
function migraineScore(d){
  let s=0;
  const pChange=Math.abs(d.pressureDrop||0)+Math.abs(d.pressureRise||0);
  if(pChange>10)s+=35;else if(pChange>7)s+=27;else if(pChange>5)s+=18;else if(pChange>3)s+=10;else if(pChange>1)s+=4;
  if(d.pressure<998)s+=20;else if(d.pressure<1005)s+=13;else if(d.pressure<1010)s+=7;else if(d.pressure<1015)s+=3;
  if(d.tempMax>30)s+=15;else if(d.tempMax>27)s+=10;else if(d.tempMax>24)s+=5;
  if(d.wind>60)s+=15;else if(d.wind>40)s+=10;else if(d.wind>25)s+=5;
  if(d.wmo>=95)s+=10;else if(d.wmo>=80)s+=5;
  if(d.humidity>88||d.humidity<30)s+=5;else if(d.humidity>80)s+=2;
  return Math.min(s,100);
}
function levelFromScore(s){if(s>=65)return 4;if(s>=40)return 3;if(s>=20)return 2;return 1;}
function migraineLevelLabel(s){if(s>=65)return'High Migraine Risk';if(s>=40)return'Moderate Migraine Risk';if(s>=20)return'Low Migraine Risk';return null;}

function painAdvice(d,level){
  const tips=[];
  if(d.pressure<1005)tips.push(`Low pressure (${d.pressure} hPa) — many people with joint pain report more symptoms at low pressure.`);
  if(d.humidity>80)tips.push('Very high humidity may amplify stiffness; stay warm and dry.');
  if(d.rain>5)tips.push('Significant rain — dress in layers, protect affected joints.');
  if(d.swing>10)tips.push(`Large temp swing (${d.swing}°C) — warm up gently before any activity.`);
  if((d.pressureDrop||0)>4)tips.push(`Pressure fell ${d.pressureDrop} hPa (${d.prevPressure}→${d.pressure}) — a rapid drop is a commonly reported flare trigger.`);
  if(level<=1)return'✅ Conditions look favourable today.';
  return tips.length?tips.join(' '):'Mild factors present. Listen to your body.';
}
function migraineAdvice(d){
  const tips=[];
  const pChange=Math.abs(d.pressureDrop||0)+(d.pressureRise||0);
  if(pChange>5)tips.push(`Significant pressure change (${pChange.toFixed(1)} hPa) — follow any preventive plan you have agreed with your doctor.`);
  if(d.tempMax>27)tips.push(`High temperature (${d.tempMax}°C) — stay hydrated.`);
  if(d.wind>40)tips.push('Strong winds — minimise outdoor exposure.');
  if(d.wmo>=95)tips.push('Thunderstorms are a reported trigger for some people.');
  if(d.humidity<30)tips.push('Very dry air — increase water intake.');
  return tips.length?tips.join(' '):'Moderate migraine factors. Stay rested and monitor triggers.';
}

if(typeof module!=='undefined')module.exports={painScore,migraineScore,levelFromScore,migraineLevelLabel,painAdvice,migraineAdvice};
