"use client";
import Image from "next/image";
import {useEffect,useMemo,useRef,useState} from "react";
import {updateLibrary,useMusicLibrary,type Mood} from "@/lib/musicCollections";
import {Pencil,Play,Plus,X} from "lucide-react";
import {useCatalog} from "@/context/Catalog";
import {normalize,playTrack,sleeve} from "@/lib/music";

const mixes=[
 {name:"After hours",genre:"Acoustic pop",titles:["Talking To The Moon","Photograph","Afterglow","Tenerife Sea","Lego House","Dive","Afterglow","Perfect","Kiss Me","Little Bird","Happier","Afire Love","Thinking out Loud","Supermarket Flowers","Give Me Love","Count On Me","When I Was Your Man","Save Myself","English Rose","Love In Slow Motion"],tone:"#836c96"},
 {name:"Good company",genre:"Pop & funk",titles:["Treasure","24K Magic","Finesse","Uptown Funk","Runaway Baby","Chunky","Marry You","The Lazy Song","Just the Way You Are","Locked out of Heaven","Galway Girl","Barcelona","Sing","Shivers","2step","Shape of You","Overpass Graffiti","Bad Habits","Bibia Be Ye Ye"],tone:"#ae6548"},
 {name:"Full throttle",genre:"Hip-hop",titles:["Lose Yourself","Rap God","Venom","Godzilla","Not Afraid","'Till I Collapse","Without Me","Business","Mockingbird","Berzerk","My Name Is","Like Toy Soldiers","The Real Slim Shady","Lucky You","Sing For The Moment","Stan","Just Lose It","Darkness","Gnat","The Monster"],tone:"#455c81"},
 {name:"Headphones on",genre:"Alternative rock",titles:["Numb","In the End","Somewhere I Belong","21 Guns","Boulevard of Broken Dreams","Faint","Breaking the Habit","Crawling","What I\u2019ve Done","One Step Closer","Castle of Glass","New Divide","Burn It Down","Lost","Waiting for the End","Given Up","Bleed It Out","Holiday","American Idiot","Basket Case","Wake Me Up When September Ends","Demons","Radioactive","Believer","Thunder","Natural","Whatever It Takes","Centuries","Immortals","The Phoenix","My Songs Know What You Did In The Dark"],tone:"#5c786d"},
 {name:"Long drive",genre:"Hindi film music",titles:["Dooriyan","Abhi Kuch Dino Se","Tum Tak","Kaise Hua","Abhi Mujh Mein Kahin","Tere Liye","Piya O Re Piya","Phir Mohabbat","Khuda Jaane","Judaai","Ishq Mubarak","Raat Bhar","Tujhe Kitna Chahne Lage","Tum Hi Ho","Kabira","Ilahi","Kun Faya Kun","Nadaan Parinde","Sadda Haq","Tum Se Hi","Hawayein","Agar Tum Saath Ho","Channa Mereya","Zaalima","Gerua","Raabta"],tone:"#947448"},
];
export function MoodShelf(){
 const {tracks}=useCatalog();
 const library=useMusicLibrary();
 const defaults=useMemo(()=>mixes.map(mix=>{
  const songs=[...new Set(mix.titles.map(title=>tracks.find(t=>t.kind==="Library"&&normalize(t.title)===normalize(title))?.src).filter((id):id is string=>!!id))];
  return {id:mix.name,name:mix.name,genre:mix.genre,tone:mix.tone,songs};
 }),[tracks]);
 const saved=library.moods||[];
 const shelves=[...defaults.map(m=>saved.find(s=>s.id===m.id)||m),...saved.filter(m=>!defaults.some(d=>d.id===m.id))];
 const [draft,setDraft]=useState<Mood|null>(null),[query,setQuery]=useState("");
 const dialog=useRef<HTMLDialogElement>(null);
 useEffect(()=>{if(draft&&!dialog.current?.open)dialog.current?.showModal();},[draft]);
 function edit(mood:Mood){setQuery("");setDraft({...mood,songs:[...mood.songs]});}
 const bySource=useMemo(()=>new Map(tracks.map((t,i)=>[t.src,i])),[tracks]);
 return <section className="mix-section"><header><h2>Choose a mood</h2><button onClick={()=>edit({id:crypto.randomUUID(),name:"",genre:"Personal mix",tone:"#41797d",songs:[]})}><Plus size={16}/> New mood</button></header>
 <div className="mix-grid">{shelves.map((mix,index)=>{
  const order=mix.songs.flatMap(src=>{const i=bySource.get(src);return i===undefined?[]:[i];});
  const art=order.map(i=>tracks[i].art).find(src=>src&&src!==sleeve);
  return <article className="mix-tile" key={mix.id} style={{backgroundColor:mix.tone,"--mix-speed":(13+index%5*2)+"s"} as React.CSSProperties}>
   {art&&<Image alt="" src={art} width={280} height={280}/>}<div className="mix-light" aria-hidden="true"/>
   <button className="mix-start" disabled={!order.length} aria-label={"Play "+mix.name+", "+order.length+" tracks"} onClick={()=>playTrack(order[0],order)}><small>{mix.genre}</small><strong>{mix.name}</strong><span><Play size={15}/> {order.length} tracks</span></button>
   <button className="mix-edit" aria-label={"Edit "+mix.name} onClick={()=>edit(mix)}><Pencil size={16}/></button></article>;
 })}</div>
 <dialog ref={dialog} className="record-finder mood-editor" aria-label="Mood editor" onClose={()=>setDraft(null)}>{draft&&<><header><h2>{shelves.some(m=>m.id===draft.id)?"Edit mood":"New mood"}</h2><button aria-label="Close editor" onClick={()=>dialog.current?.close()}><X/></button></header>
 <label>Mood name<input value={draft.name} onChange={e=>setDraft({...draft,name:e.target.value})}/></label>
 <label>Find tracks<input type="search" value={query} onChange={e=>setQuery(e.target.value)} placeholder="Title, artist or album"/></label>
 <div className="mood-picker">{tracks.filter(t=>normalize([t.title,t.artist,t.album].join(" ")).includes(normalize(query))).map(t=><label key={t.src}><input type="checkbox" checked={draft.songs.includes(t.src)} onChange={e=>setDraft({...draft,songs:e.target.checked?[...draft.songs,t.src]:draft.songs.filter(src=>src!==t.src)})}/><span>{t.title}<small>{t.artist}</small></span></label>)}</div>
 <button className="import-save" disabled={!draft.name.trim()||!draft.songs.length} onClick={()=>{updateLibrary(v=>({...v,moods:[...(v.moods||[]).filter(m=>m.id!==draft.id),{...draft,name:draft.name.trim()}]}));dialog.current?.close();}}>Save mood · {draft.songs.length} tracks</button></>}</dialog></section>;
}
