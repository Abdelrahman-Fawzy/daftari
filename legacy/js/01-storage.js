/* ---------- storage ---------- */
const LS='daftari-v1';
function lsave(){try{localStorage.setItem(LS,JSON.stringify(Object.fromEntries(M)))}catch{}}
function flush(k){lsave();yMark(k)}
function put(k,v){if(!ready)return;M.set(k,{...v,k});render();flush(k)}
function del(k,label){if(!ready)return;const old=M.get(k);M.delete(k);render();flush(k);if(old){undo=()=>put(k,old);toast('اتمسح: '+label,true)}}
function localInit(note){try{M=new Map(Object.entries(JSON.parse(localStorage.getItem(LS)||'{}')))}catch{}ready=true;window.__local=note;try{appMigr()}catch(e){}render()}
(async()=>{await null;localInit(true)})();
