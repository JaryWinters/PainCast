/* Storage facade: picks the adapter from Settings. Adapters expose getAll() / add(entry) / remove(date)
 * and return entries as flat objects with the diary's column names (Date, Pain, Fatigue, ...). */
const Store={
  adapter(){
    const s=Settings.get();
    return(s.storage==='sheets'&&s.sheetsUrl)?SheetsAdapter:LocalAdapter;
  },
  getAll(){return this.adapter().getAll();},
  add(entry){return this.adapter().add(entry);},
  remove(date){return this.adapter().remove(date);}
};
