"use client";

import Image from "next/image";
import {useMemo,useState} from "react";
import {ArrowLeft, Disc3,Play,Search} from "lucide-react";
import {clock,normalize,playTrack,sleeve,type Track} from "@/lib/music";
import {useCatalog} from "@/context/Catalog";
import portraitMap from "@/data/artist-art.json";
import favorites from "@/data/listening.json";

const portraits=new Map(Object.entries(portraitMap).map(([key,url])=>[normalize(key),url]));
favorites.forEach(a=>portraits.set(normalize(a.name),a.art));
type Tab="Songs"|"Albums"|"Artists";
const cmp=new Intl.Collator(undefined,{sensitivity:"base",numeric:true}).compare;
type Song={t:Track;i:number;text:string};
type Group={key:string;name:string;art:string;by:string;items:Song[]};
function groups(songs:Song[],tab:Tab){
 const map=new Map<string,Group>();
 for(const row of songs){
  const {t}=row,album=tab==="Albums",name=(album?t.album:t.artist)||"Unknown",key=normalize(name);
  const group=map.get(key)??{key,name,art:album?t.art:portraits.get(key)||"",by:album?t.artist:"",items:[]};
  if(album&&group.by!==t.artist)group.by="Various artists";
  if(album&&group.art===sleeve&&t.art!==sleeve)group.art=t.art;
  group.items.push(row);map.set(key,group);
 }
 return Array.from(map.values()).sort((a,b)=>cmp(a.name,b.name));
}
export function MusicBrowser({compact=false,onChoose}:{compact?:boolean;onChoose?:()=>void}){
 const {tracks}=useCatalog();
 const [tab,setTab]=useState<Tab>(compact?"Songs":"Albums"),[query,setQuery]=useState(""),[detail,setDetail]=useState(""),[limit,setLimit]=useState(compact?24:18);
 const songs=useMemo(()=>tracks.map((t,i)=>({t,i,text:normalize([t.title,t.artist,t.credit,t.album].join(" "))})).sort((a,b)=>cmp(a.t.title,b.t.title)||cmp(a.t.artist,b.t.artist)),[tracks]);
 const bins=useMemo(()=>tab==="Songs"?[]:groups(songs,tab),[songs,tab]);
 const group=detail?bins.find(b=>b.key===detail):undefined;
 const words=normalize(query).split(" ").filter(Boolean);
 const filtered=(group?.items||songs).filter(r=>words.every(w=>r.text.includes(w)));
 if(group)filtered.sort((a,b)=>cmp(a.t.album,b.t.album)||(a.t.disc||1)-(b.t.disc||1)||(a.t.number||999)-(b.t.number||999)||cmp(a.t.title,b.t.title));
 const visibleGroups=bins.filter(g=>words.every(w=>normalize(g.name+" "+g.by).includes(w)||g.items.some(r=>r.text.includes(w))));
 const showSongs=tab==="Songs"||!!group,items=showSongs?filtered:visibleGroups;
 function choose(i:number){playTrack(i,filtered.map(r=>r.i));onChoose?.();}
 return <div className={"record-browser "+(compact?"finder-browser":"room-browser")}>
  <div className="record-tools"><label><Search size={17}/><input data-song-search type="search" aria-label="Search music" placeholder={group?"Search this collection":"Find a song, artist or album"} value={query} onChange={e=>{setQuery(e.target.value);setLimit(24);}} onKeyDown={e=>{if(e.key==="Enter"&&showSongs&&filtered.length){e.preventDefault();choose(filtered[0].i);}}}/></label>
  <nav aria-label="Browse music by">{(["Songs","Albums","Artists"] as const).map(v=><button key={v} aria-pressed={tab===v} onClick={()=>{setTab(v);setDetail("");setLimit(24);}}>{v}</button>)}</nav></div>
  {group&&<div className="release-heading"><button aria-label={"Back to "+tab} onClick={()=>{setDetail("");setQuery("");}}><ArrowLeft/></button>{group.art&&<Image src={group.art} alt="" width={74} height={74}/>}<div><h3>{group.name}</h3><small>{group.by||"Artist library"} · {group.items.length} tracks</small></div><button disabled={!filtered.length} aria-label={"Play "+group.name} onClick={()=>choose(filtered[0].i)}><Play/></button></div>}
  <div className="record-results" key={tab+detail}>
   {showSongs?<div className="record-list">{filtered.slice(0,limit).map(({t,i})=><button key={i} onClick={()=>choose(i)}><Image src={t.art||sleeve} width={44} height={44} alt=""/><span><b>{t.title}</b><small>{t.credit||t.artist}</small></span><em>{t.album}</em><small>{t.kind==="Preview"?"Preview":clock(t.seconds)}</small></button>)}</div>
   :<div className={"record-grid "+(tab==="Artists"?"portraits":"")}>{visibleGroups.slice(0,limit).map(g=><button key={g.key} onClick={()=>{setDetail(g.key);setQuery("");setLimit(24);}}>
   {g.art?<Image src={g.art} alt="" width={200} height={200} loading="lazy"/>:<span className="artist-monogram">{g.name.split(/\s+/).slice(0,2).map(w=>w[0]).join("")}</span>}
   <b>{g.name}</b><small>{g.by?g.by+" · ":""}{g.items.length} {g.items.length===1?"track":"tracks"}</small></button>)}</div>}
   {!items.length&&<p className="record-empty"><Disc3/> No matches for “{query}”</p>}
   {items.length>limit&&<button className="record-more" onClick={()=>setLimit(limit+48)}>Show more · {items.length-limit} remaining</button>}
  </div></div>;
}
