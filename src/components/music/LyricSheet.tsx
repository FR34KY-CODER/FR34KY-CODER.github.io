"use client";
import {useEffect,useRef,useState} from "react";
import type {Track} from "@/lib/music";

type Line={at:number;text:string};
type Page={lines:Line[];plain?:string;message?:string};
const cache=new Map<string,Page>();
let cooldown=0;
export function LyricSheet({track,time,seek,children}:{children?:React.ReactNode;track:Track;time:number;seek:(n:number)=>void}){
 const [page,setPage]=useState<Page>({lines:[],message:"Finding lyrics…"});
 const sheet=useRef<HTMLDivElement>(null);
 useEffect(()=>{
  const controller=new AbortController();
  if(track.kind==="Preview"){setPage({lines:[],message:"Lyrics sync is available for full tracks."});return;}
  const key=track.src,prior=cache.get(key);
  if(prior){setPage(prior);return;}
  setPage({lines:[],message:"Finding lyrics…"});
  async function fetchLyrics(){
   if(Date.now()<cooldown){setPage({lines:[],message:"Lyrics service is busy. Try again shortly."});return;}
   const params=new URLSearchParams({track_name:track.title,artist_name:track.artist});
   if(track.album&&track.album!=="Unfiled recordings")params.set("album_name",track.album);
   if(track.seconds>0)params.set("duration",String(Math.round(track.seconds)));
   try{
    const response=await fetch("https://lrclib.net/api/get?"+params,{signal:controller.signal,headers:{"Lrclib-Client":"Ojasvi Portfolio Player 1.0 (https://github.com/FR34KY-CODER)"}});
    if(response.status===429)cooldown=Date.now()+1000*(Number(response.headers.get("retry-after"))||60);
    if(!response.ok){setPage({lines:[],message:response.status===404?"Lyrics haven’t been indexed for this recording.":"Lyrics service unavailable."});return;}
    const data=await response.json();
    const lines:Line[]=[];
    for(const raw of (data.syncedLyrics||"").split("\n")){
     const text=raw.replace(/\[\d+:\d+(?:\.\d+)?\]/g,"").trim();
     for(const stamp of raw.matchAll(/\[(\d+):(\d+(?:\.\d+)?)\]/g))lines.push({at:Number(stamp[1])*60+Number(stamp[2]),text});
    }
    lines.sort((a,b)=>a.at-b.at);
    const result={lines,plain:data.plainLyrics,message:data.instrumental?"Instrumental":undefined};
    if(!controller.signal.aborted){cache.set(key,result);setPage(result);}
   }catch{if(!controller.signal.aborted)setPage({lines:[],message:"Lyrics service unavailable."});}
  }
  void fetchLyrics();return ()=>controller.abort();
 },[track]);
 const active=page.lines.reduce((idx,line,i)=>line.at<=time?i:idx,-1);
 useEffect(()=>{const el=sheet.current?.querySelector<HTMLElement>('[aria-current="true"]');if(el&&sheet.current)sheet.current.scrollTo({top:el.offsetTop-sheet.current.clientHeight*.38,behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"instant":"smooth"});},[active,page]);
 return <section className="lyric-area"><header>Lyrics <small>LRCLIB</small></header><div ref={sheet} className="lyric-lines">{page.lines.length?page.lines.map((l,i)=><button key={i} aria-current={i===active} onClick={()=>seek(l.at)}>{l.text||"♪"}</button>):<p>{page.message||page.plain||"Lyrics unavailable for this recording."}</p>}</div>{(page.lines.length>0||Boolean(page.plain?.trim()))&&!page.message&&children}</section>;
}
