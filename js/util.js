/* Shared constants and helpers (no DOM access except show/hide). */
const DAYS=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'];
const MONTHS=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
const LEVEL_LABELS=['','Minimal','Moderate','High Risk','Severe'];
const LEVEL_COLORS=['','var(--low)','var(--mod)','var(--high)','var(--severe)'];
const SYMPTOM_TAGS=['Joint stiffness','Muscle aches','Back pain','Knee pain','Shoulder pain',
  'Neck pain','Fatigue','Brain fog','Sensitivity to light','Nausea','Throbbing headache',
  'Migraine','Tension headache','Mood dip','Poor sleep','Exercise helped','Rest needed',
  'Heat needed','Cold needed','Neck tension'];
const ISO_DATE=/^\d{4}-\d{2}-\d{2}$/;

/** Escape text for safe use inside innerHTML. */
function esc(v){
  return String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
}

function fmtDate(s){
  if(!s)return'?';
  const str=String(s).trim();
  // Always extract just the YYYY-MM-DD part before any T, regardless of timezone
  const datePart=str.includes('T')?str.split('T')[0]:str;
  const [y,m,d]=datePart.split('-').map(Number);
  if(!y||!m||!d)return esc(str);
  const dt=new Date(y,m-1,d); // local constructor — no timezone shift
  return `${DAYS[dt.getDay()]}, ${dt.getDate()} ${MONTHS[dt.getMonth()]} ${dt.getFullYear()}`;
}
function fmtDateShort(s){const d=new Date(s+'T12:00:00');return `${d.getDate()} ${MONTHS[d.getMonth()]}`;}
function todayStr(){const n=new Date();return `${n.getFullYear()}-${String(n.getMonth()+1).padStart(2,'0')}-${String(n.getDate()).padStart(2,'0')}`;}
function isToday(s){return s===todayStr();}
function show(el){el.classList.add('visible');}
function hide(el){el.classList.remove('visible');}
function pressureLabel(p){if(p<995)return'Very low';if(p<1005)return'Low';if(p<1013)return'Below avg';if(p<1020)return'Normal';return'High';}
function pressureColor(p){if(p<1005)return'var(--high)';if(p<1013)return'var(--mod)';return'var(--muted)';}
function wmoIcon(c){if(c===0)return'☀️';if(c<=2)return'⛅';if(c<=3)return'☁️';if(c<=49)return'🌫️';if(c<=59)return'🌦️';if(c<=69)return'🌧️';if(c<=79)return'🌨️';if(c<=84)return'🌧️';if(c<=89)return'⛈️';return'🌩️';}

if(typeof module!=='undefined')module.exports={esc,fmtDate,fmtDateShort,todayStr,pressureLabel,wmoIcon,DAYS,MONTHS};
