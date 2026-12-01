"use client";
import {useEffect,useRef,useState} from "react";
import {FolderOpen,X} from "lucide-react";
import {inspectFile,saveImports,type Draft} from "@/lib/deviceMusic";
import type {Track} from "@/lib/music";

export function ImportMusic({existing,onSaved}:{existing?:Track;onSaved?:(track:Track)=>void}){
 const input=useRef<HTMLInputElement>(null),dialog=useRef<HTMLDialogElement>(null);
 const [rows,setRows]=useState<Draft[]>([]),[error,setError]=useState(""),[busy,setBusy]=useState(false);
 useEffect(()=>{if(rows.length&&!dialog.current?.open)dialog.current?.showModal();},[rows]);
 async function review(files:File[]){
  setBusy(true);setError("");
  try{const drafts=[];for(const file of files)drafts.push(await inspectFile(file));setRows(drafts);}
  catch{setError("Could not read the selected MP3 files.");}finally{setBusy(false);}
 }
 return <><button className="open-device-mp3" disabled={busy} onClick={()=>existing?setRows([{track:existing}]):input.current?.click()}><FolderOpen size={17}/>{existing?"Edit metadata":busy?"Reading music…":"Import music"}</button>
 <input ref={input} type="file" accept=".mp3,audio/mpeg" multiple hidden aria-label="Choose MP3 files" onChange={e=>{const files=Array.from(e.target.files||[]);e.target.value="";if(files.length)void review(files);}}/>
 {error&&!rows.length&&<p role="alert">{error}</p>}
 <dialog className="import-review record-finder" ref={dialog} onClose={()=>{setRows([]);setError("");}} onCancel={e=>{if(busy)e.preventDefault();}}>
 <header><h2>{existing?"Edit metadata":"Import music"}</h2><button disabled={busy} aria-label="Cancel" onClick={()=>dialog.current?.close()}><X/></button></header>
 <form onSubmit={async e=>{e.preventDefault();setBusy(true);try{await saveImports(rows);dialog.current?.close();onSaved?.(rows[0].track);}catch{setError("Could not save to this browser. Check available storage and try again.");}finally{setBusy(false);}}}>
 {rows.map(({track,file},i)=><fieldset key={track.src}><legend>{file?.name||track.title}</legend>{(["title","artist","album","year"] as const).map(key=><label key={key}>{key}<input required={key!=="year"} value={track[key]} onChange={e=>setRows(prev=>prev.map((row,j)=>i===j?{...row,track:{...row.track,[key]:e.target.value}}:row))}/></label>)}</fieldset>)}
 {error&&<p role="alert">{error}</p>}<button className="import-save" disabled={busy}>{existing?"Save changes":"Add to library"}</button></form></dialog></>;
}
