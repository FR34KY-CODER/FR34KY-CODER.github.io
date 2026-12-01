import {updateLibrary} from "./musicCollections";
import {sleeve,type Track} from "./music";

let opening:Promise<IDBDatabase>|undefined;
function database(){
 if(!opening)opening=new Promise<IDBDatabase>((resolve,reject)=>{
  const req=indexedDB.open("portfolio-imports",1);
  req.onupgradeneeded=()=>{req.result.createObjectStore("tracks",{keyPath:"src"});req.result.createObjectStore("audio");};
  req.onerror=()=>{opening=undefined;reject(req.error);};
  req.onsuccess=()=>resolve(req.result);
 });
 return opening;
}
async function read<T>(store:string,query:(s:IDBObjectStore)=>IDBRequest<T>){
 const db=await database();
 return new Promise<T>((resolve,reject)=>{
  const req=query(db.transaction(store).objectStore(store));
  req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
 });
}
export const readImports=()=>read<Track[]>("tracks",s=>s.getAll());
export const readAudio=(src:string)=>read<Blob|undefined>("audio",s=>s.get(src));
export type Draft={track:Track;file?:File};
export async function saveImports(rows:Draft[]){
 const db=await database();
 await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(["audio","tracks"],"readwrite");
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);
  for(const {track,file} of rows){
   tx.objectStore("tracks").put({...track,credit:track.artist});
   if(file)tx.objectStore("audio").put(file,track.src);
  }
 });
 window.dispatchEvent(new Event("portfolio:imports"));
}
export async function inspectFile(file:File):Promise<Draft>{
 const track:Track={src:"device:"+crypto.randomUUID(),title:file.name.replace(/\.mp3$/i,""),artist:"Unknown artist",credit:"",album:"Unknown album",art:sleeve,seconds:0,year:"",url:"",kind:"Library"};
 const {parseBlob}=await import("music-metadata");
 const {common,format}=await parseBlob(file,{duration:true});
 if(!format.codec?.includes("Layer 3")&&!format.codec?.includes("Layer Ⅲ")&&!format.container?.includes("MPEG"))throw Error("Unsupported recording");
 Object.assign(track,{title:common.title||track.title,artist:common.artist||track.artist,album:common.album||track.album,year:String(common.year||""),seconds:Math.round(format.duration||0),number:common.trackNumber||0,disc:common.discNumber||1});
 const pic=common.picture?.find(p=>["image/jpeg","image/png","image/webp"].includes(p.format));
 if(pic)track.art=await new Promise<string>((resolve,reject)=>{
  const reader=new FileReader();reader.onload=()=>resolve(String(reader.result));reader.onerror=()=>reject(reader.error);reader.readAsDataURL(new Blob([new Uint8Array(pic.data)],{type:pic.format}));
 });
 return {file,track};
}

export async function removeImport(src:string){
 if(!src.startsWith("device:"))throw Error("Only imported tracks can be removed");
 const db=await database();
 await new Promise<void>((resolve,reject)=>{
  const tx=db.transaction(["audio","tracks"],"readwrite");
  tx.oncomplete=()=>resolve();tx.onabort=()=>reject(tx.error);
  tx.objectStore("tracks").delete(src);tx.objectStore("audio").delete(src);
 });
 updateLibrary(v=>({...v,queue:v.queue.filter(id=>id!==src),favourites:v.favourites.filter(id=>id!==src),
  moods:v.moods?.map(m=>({...m,songs:m.songs.filter(id=>id!==src)})),
  playlists:v.playlists.map(p=>({...p,songs:p.songs.filter(id=>id!==src)}))}));
 window.dispatchEvent(new CustomEvent("portfolio:removed-track",{detail:src}));
 window.dispatchEvent(new Event("portfolio:imports"));
}
