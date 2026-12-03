/* Default adapter: diary entries live in this browser's localStorage.
 * Entries are one object per date (Date = YYYY-MM-DD), saving the same date again replaces it. */
const LocalAdapter=(()=>{
  const KEY='paincast_entries';
  function read(){
    try{const v=JSON.parse(localStorage.getItem(KEY)||'[]');return Array.isArray(v)?v:[];}
    catch(e){return[];}
  }
  function write(list){
    try{localStorage.setItem(KEY,JSON.stringify(list));}
    catch(e){throw new Error('Could not save: browser storage is full or disabled.');}
  }
  const byDateDesc=(a,b)=>String(b.Date).localeCompare(String(a.Date));
  return{
    name:'local',
    async getAll(){return read().sort(byDateDesc);},
    async add(entry){
      const list=read().filter(e=>e.Date!==entry.Date);
      list.push(entry);write(list);
    },
    async remove(date){write(read().filter(e=>e.Date!==date));},
    async replaceAll(entries){write(entries);}
  };
})();
