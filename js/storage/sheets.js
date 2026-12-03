/* Optional adapter: a Google Sheet behind your own Apps Script web app (apps-script/Code.gs).
 * POSTs are sent as text/plain so the browser does not need a CORS preflight (Apps Script cannot answer one).
 * No third-party proxy is involved: the browser talks to script.google.com directly. */
const SheetsAdapter=(()=>{
  const cfg=()=>Settings.get();
  function getUrl(){
    const u=new URL(cfg().sheetsUrl);
    u.searchParams.set('action','get');
    if(cfg().sheetsToken)u.searchParams.set('token',cfg().sheetsToken);
    return u.toString();
  }
  async function post(body){
    const r=await fetch(cfg().sheetsUrl,{method:'POST',body:JSON.stringify({...body,token:cfg().sheetsToken||undefined})});
    if(!r.ok)throw new Error('Sheet backend returned HTTP '+r.status);
    let d;try{d=await r.json();}catch(e){throw new Error('Sheet backend gave an unreadable answer - is the script deployed for "Anyone"?');}
    if(d.error)throw new Error(d.error);
    return d;
  }
  return{
    name:'sheets',
    async getAll(){
      const r=await fetch(getUrl());
      if(!r.ok)throw new Error('Sheet backend returned HTTP '+r.status);
      const d=await r.json();
      if(d.error)throw new Error(d.error);
      return d.entries||[];
    },
    add:entry=>post({action:'add',entry}),
    remove:date=>post({action:'delete',date})
  };
})();
