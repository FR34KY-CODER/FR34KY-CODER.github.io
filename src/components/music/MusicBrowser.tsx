"use client";

import Image from "next/image";
import {useMemo,useState,useEffect,useRef} from "react";
import {ArrowLeft,Heart,ListMusic as ListMusicIcon,ListEnd,ListStart,Library,Music2,DiscAlbum,Users,House,MoreHorizontal,X, Disc3,Play,Search} from "lucide-react";
import {clock,normalize,playTrack,sleeve,type Track} from "@/lib/music";
import {useCatalog} from "@/context/Catalog";
import {useMusicLibrary,updateLibrary} from "@/lib/musicCollections";
import {removeImport} from "@/lib/deviceMusic";
import {ImportMusic} from "./ImportMusic";
import portraitMap from "@/data/artist-art.json";
import favorites from "@/data/listening.json";

const portraits=new Map(Object.entries(portraitMap).map(([key,url])=>[normalize(key),url]));
favorites.forEach(a=>portraits.set(normalize(a.name),a.art));
type Tab="Home"|"Songs"|"Albums"|"Artists"|"Saved";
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
export function MusicBrowser({compact=false,onChoose,initialTab,children}:{children?:React.ReactNode;compact?:boolean;onChoose?:()=>void;initialTab?:Tab}){
 const {tracks}=useCatalog();
 const [tab,setTab]=useState<Tab>(initialTab??(compact?"Songs":"Home")),[query,setQuery]=useState(""),[detail,setDetail]=useState(""),[limit,setLimit]=useState(compact?24:18);
 const library=useMusicLibrary();
 const [letter,setLetter]=useState("All");
 const [collection,setCollection]=useState(""),[editing,setEditing]=useState(""),[name,setName]=useState(""),[notice,setNotice]=useState("");
 const mobileLibrary=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const narrow=matchMedia("(max-width:720px)");
  const resize=()=>{if(!narrow.matches)mobileLibrary.current?.close();};
  narrow.addEventListener("change",resize);return ()=>narrow.removeEventListener("change",resize);
 },[]);
 const [restored,setRestored]=useState(false);
 useEffect(()=>{
  if(compact)return;
  try{const v=JSON.parse(sessionStorage.getItem("listening.view")||"null");
   if(v){setTab(v.tab);setQuery(v.query);setDetail(v.detail);setCollection(v.collection);setLetter(v.letter);setLimit(v.limit);}
  }catch{}setRestored(true);
 },[compact]);
 useEffect(()=>{if(restored&&!compact)try{sessionStorage.setItem("listening.view",JSON.stringify({tab,query,detail,collection,letter,limit}));}catch{}},[restored,compact,tab,query,detail,collection,letter,limit]);
 function navigate(next:Tab,list=""){mobileLibrary.current?.close();setTab(next);setCollection(list);setQuery("");setDetail("");setLetter("All");setLimit(24);setEditing("");}
 const actionSheet=useRef<HTMLDialogElement>(null);
 useEffect(()=>{
  const dialog=actionSheet.current;
  if(dialog&&!dialog.open)dialog.showModal();
 },[editing]);
 const songs=useMemo(()=>tracks.map((t,i)=>({t,i,text:normalize([t.title,t.artist,t.credit,t.album].join(" "))})).sort((a,b)=>cmp(a.t.title,b.t.title)||cmp(a.t.artist,b.t.artist)),[tracks]);
 const bins=useMemo(()=>tab==="Artists"||tab==="Albums"?groups(songs,tab):[],[songs,tab]);
 const group=detail?bins.find(b=>b.key===detail):undefined;
 const words=normalize(query).split(" ").filter(Boolean);
 const lookup=useMemo(()=>new Map(songs.map(row=>[row.t.src,row])),[songs]);
 const ids=tab==="Saved"?(collection?library.playlists.find(p=>p.name===collection)?.songs||[]:library.favourites):null;
 const rows=ids?ids.flatMap(src=>lookup.has(src)?[lookup.get(src)!]:[]):group?.items||songs;
 const filtered=rows.filter(r=>words.every(w=>r.text.includes(w)));
 if(group)filtered.sort((a,b)=>cmp(a.t.album,b.t.album)||(a.t.disc||1)-(b.t.disc||1)||(a.t.number||999)-(b.t.number||999)||cmp(a.t.title,b.t.title));
 const matchingGroups=bins.filter(g=>words.every(w=>normalize(g.name+" "+g.by).includes(w)||g.items.some(r=>r.text.includes(w))));
 const initial=(group:Group)=>/^[a-z]/i.test(group.key)?group.key[0].toUpperCase():"#";
 const available=new Set(matchingGroups.map(initial));
 const visibleGroups=tab==="Artists"&&letter!=="All"?matchingGroups.filter(g=>initial(g)===letter):matchingGroups;
 const showSongs=tab==="Songs"||tab==="Saved"||!!group,items=showSongs?filtered:visibleGroups;
 function choose(i:number){playTrack(i,filtered.map(r=>r.i));onChoose?.();}
 const libraryNavigation=<>
<h2><Library size={18}/> Your library</h2>
   {([["Home",House],["Songs",Music2],["Albums",DiscAlbum],["Artists",Users]] as const).map(([v,Icon])=><button key={v} aria-pressed={tab===v} onClick={()=>navigate(v)}><Icon size={17}/>{v}</button>)}
   <h3>Collections</h3><button aria-pressed={tab==="Saved"&&!collection} onClick={()=>navigate("Saved")}><Heart size={17}/> Liked songs <small>{library.favourites.length}</small></button>
   {library.playlists.map(p=><button key={p.name} aria-pressed={tab==="Saved"&&collection===p.name} onClick={()=>navigate("Saved",p.name)}><ListMusicIcon/>{p.name}<small>{p.songs.length}</small></button>)}
   </>;
 return <div className={"record-browser "+(compact?"finder-browser":"room-browser")}>
  {!compact&&<><aside className="room-side">{libraryNavigation}</aside>
  <dialog className="library-drawer" ref={mobileLibrary} aria-label="Music library navigation" onClick={e=>{if(e.currentTarget===e.target)e.currentTarget.close();}}>
   <nav><button className="drawer-close" aria-label="Close library navigation" onClick={()=>mobileLibrary.current?.close()}><X size={19}/></button>{libraryNavigation}</nav>
  </dialog></>}<div className="room-content">
  <div className="record-tools">{!compact&&<button className="library-drawer-trigger" aria-label="Open library navigation" aria-haspopup="dialog" onClick={()=>mobileLibrary.current?.showModal()}><Library size={19}/><span>Library</span></button>}<label><Search size={17}/><input data-song-search type="search" aria-label="Search music" placeholder={group?"Search this collection":"Find a song, artist or album"} value={query} onChange={e=>{if(tab==="Home")setTab("Songs");setQuery(e.target.value);setLetter("All");setLimit(24);}} onKeyDown={e=>{if(e.key==="Enter"&&showSongs&&filtered.length){e.preventDefault();choose(filtered[0].i);}}}/></label>
  {compact&&<nav aria-label="Browse music by">{(["Songs","Albums","Artists","Saved"] as const).map(v=><button key={v} aria-pressed={tab===v} onClick={()=>navigate(v)}>{v}</button>)}</nav>}<ImportMusic onSaved={t=>{navigate("Songs");setQuery(t.title);}}/></div>
  {tab==="Home"?children:<>
  {!compact&&!group&&<h2 className="browse-title">{tab==="Saved"?collection||"Liked songs":tab}</h2>}
  {tab==="Artists"&&!group&&<nav className="artist-index" aria-label="Artist initials">{["All",..."ABCDEFGHIJKLMNOPQRSTUVWXYZ","#"].map(key=><button key={key} disabled={key!=="All"&&!available.has(key)} aria-pressed={letter===key} onClick={()=>{setLetter(key);setLimit(24);}}>{key}</button>)}</nav>}
  {compact&&tab==="Saved"&&<label className="saved-selector">Collection <select value={collection} onChange={e=>setCollection(e.target.value)}><option value="">Favourites</option>{library.playlists.map(p=><option key={p.name}>{p.name}</option>)}</select></label>}
  <span className="sr-only" role="status">{notice}</span>
  {group&&<div className={"release-heading "+(tab==="Artists"?"artist-banner":"")} style={tab==="Artists"&&group.art?{backgroundImage:"linear-gradient(90deg,#14131bef 12%,#14131b45), url("+JSON.stringify(group.art)+")"}:undefined}><button aria-label={"Back to "+tab} onClick={()=>{setDetail("");setQuery("");}}><ArrowLeft/></button>{group.art&&<Image src={group.art} alt="" width={74} height={74}/>}<div><h3>{group.name}</h3><small>{group.by||"Artist library"} · {group.items.length} tracks</small></div><button disabled={!filtered.length} aria-label={"Play "+group.name} onClick={()=>choose(filtered[0].i)}><Play/></button></div>}
  {group&&tab==="Artists"&&<section className="artist-releases"><h4>Albums</h4><div>{groups(group.items,"Albums").map(album=><button key={album.key} onClick={()=>{navigate("Albums");setDetail(album.key);}}><Image src={album.art||sleeve} width={68} height={68} alt=""/><span>{album.name}</span></button>)}</div><h4>Tracks</h4></section>}
  <div className="record-results" key={tab+detail}>
   {showSongs?<div className="record-list">{filtered.slice(0,limit).map(({t,i},pos)=><div className="song-entry" key={t.src+pos}><button onClick={()=>{

    choose(i);
   }}><Image src={t.art||sleeve} width={44} height={44} alt=""/><span><b>{t.title}</b><small>{t.credit||t.artist}</small></span><em>{t.album}</em><small>{t.kind==="Preview"?"Preview":clock(t.seconds)}</small></button>
   <button className="song-more" aria-label={"Options for "+t.title} aria-expanded={editing===t.src} onClick={()=>{setEditing(editing===t.src?"":t.src);setName("");}}><MoreHorizontal size={19}/></button>
   {editing===t.src&&<dialog className="song-actions" aria-label={"Track options for "+t.title} ref={actionSheet} onClose={()=>setEditing("")} onClick={e=>{if(e.target===e.currentTarget)e.currentTarget.close();}}><div className="track-menu-body"><header><Image src={t.art||sleeve} width={46} height={46} alt=""/><span><b>{t.title}</b><small>{t.artist}</small></span><button aria-label="Close options" onClick={()=>actionSheet.current?.close()}><X size={17}/></button></header>
   <button onClick={()=>{updateLibrary(v=>({...v,favourites:v.favourites.includes(t.src)?v.favourites.filter(src=>src!==t.src):[...v.favourites,t.src]}));}}><Heart size={17}/>{library.favourites.includes(t.src)?"Remove favourite":"Add favourite"}</button>
   {(["Play next","Add to queue"] as const).map(action=><button key={action} onClick={()=>{updateLibrary(v=>({...v,queue:action==="Play next"?[t.src,...v.queue.filter(src=>src!==t.src)]:[...v.queue.filter(src=>src!==t.src),t.src]}));setNotice(t.title+" queued");setEditing("");}}>{action==="Play next"?<ListStart size={17}/>:<ListEnd size={17}/>}{action}</button>)}
   {collection&&tab==="Saved"&&<button onClick={()=>updateLibrary(v=>({...v,playlists:v.playlists.map(p=>p.name===collection?{...p,songs:p.songs.filter(src=>src!==t.src)}:p)}))}>Remove from playlist</button>}
   <ImportMusic existing={t} onSaved={()=>setEditing("")}/>
   {t.src.startsWith("device:")&&<button className="remove-import" onClick={async()=>{
    if(!window.confirm("Remove “"+t.title+"” from this browser’s library and playlists?"))return;
    try{await removeImport(t.src);setEditing("");}catch{window.alert("The track could not be removed. Please try again.");}
   }}>Remove from this device</button>}
   <form onSubmit={e=>{e.preventDefault();const title=name.trim();if(!title)return;updateLibrary(v=>({...v,playlists:[...v.playlists.filter(p=>p.name!==title),{name:title,songs:Array.from(new Set([...(v.playlists.find(p=>p.name===title)?.songs||[]),t.src]))}]}));setNotice("Saved to "+title);setEditing("");}}>
    <input aria-label="Playlist name" list={compact?"finder-playlists":"room-playlists"} value={name} placeholder="Choose or name a playlist" onChange={e=>setName(e.target.value)} required/><datalist id={compact?"finder-playlists":"room-playlists"}>{library.playlists.map(p=><option value={p.name} key={p.name}/>)}</datalist><button disabled={!name.trim()}>Save to playlist</button></form></div></dialog>}</div>)}</div>
   :<div className={"record-grid "+(tab==="Artists"?"portraits":"")}>{visibleGroups.slice(0,limit).map(g=><button key={g.key} onClick={()=>{setDetail(g.key);setQuery("");setLimit(24);}}>
    {g.art?<Image src={g.art} alt="" width={200} height={200}/>:<span className="artist-monogram">{g.name.split(/\s+/).slice(0,2).map(w=>w[0]).join("")}</span>}
    <b>{g.name}</b><small>{g.by?g.by+" · ":""}{g.items.length} tracks</small></button>)}</div>}
   {!items.length&&<p className="record-empty"><Disc3/> {query?"No matches for “"+query+"”":tab==="Saved"?"No saved tracks yet.":"No tracks available."}</p>}
   {items.length>limit&&<button className="record-more" onClick={()=>setLimit(limit+48)}>Show more · {items.length-limit} remaining</button>}
  </div></>}</div></div>;
}
