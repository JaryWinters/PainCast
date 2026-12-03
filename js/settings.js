/* User settings: config.js defaults overlaid with whatever the user saved in Settings. */
const Settings=(()=>{
  const KEY='paincast_settings';
  const defaults=()=>({...window.PAINCAST_CONFIG});
  function load(){
    try{return {...defaults(),...JSON.parse(localStorage.getItem(KEY)||'{}')};}
    catch(e){return defaults();}
  }
  let cur=load();
  return{
    get:()=>cur,
    set(patch){
      cur={...cur,...patch};
      try{localStorage.setItem(KEY,JSON.stringify(cur));}catch(e){}
    },
    reset(){
      try{localStorage.removeItem(KEY);}catch(e){}
      cur=defaults();
    }
  };
})();
function getPills(){
  const m=Settings.get().medications;
  return Array.isArray(m)?m.filter(Boolean):[];
}
