"use client";
import Image from "next/image";
import {Music2,Play} from "lucide-react";
import {useCatalog} from "@/context/Catalog";
import artists from "@/data/listening.json";
import {MusicBrowser} from "@/components/music/MusicBrowser";
import {normalize,playTrack,sleeve} from "@/lib/music";
const favorites=[
 {name:"Bollywood",artists:["Sonu Nigam","Shreya Ghoshal","Mohit Chauhan","Vishal Mishra"]},
 {name:"Indian indie",artists:["The Local Train","Dream Note"]},
 {name:"English",artists:["LINKIN PARK","NEFFEX","Eminem","Bruno Mars","Ed Sheeran"]},
];
export function ListeningRoom(){
 const {tracks}=useCatalog();
 const featured=["Meteora","Changes","Rockstar"].map(name=>tracks.find(t=>t.album.includes(name)&&t.art!==sleeve)).filter(t=>!!t);
 return <section id="listening" className="listening">
 <header className="music-mast"><div className="album-stack" aria-hidden="true">{featured.map(t=><Image src={t.art} width={210} height={210} key={t.src} alt=""/>)}</div>
 <div><p className="culture-kicker"><Music2 size={14}/> Apple Music · Lossless listener</p><h2>Listening room</h2><p>{tracks.filter(t=>t.kind==="Library").length} full tracks · {tracks.filter(t=>t.kind==="Preview").length} previews</p></div></header>
 <div className="music-library complete-library"><MusicBrowser/></div>
 <details className="favorite-credits"><summary>Favourite artists</summary>{favorites.map(group=><section key={group.name}><h3>{group.name}</h3><div className="artist-grid">{group.artists.map(name=>{
  const a=artists.find(a=>a.name===name);if(!a)return null;const queue=tracks.flatMap((t,i)=>normalize(t.artist)===normalize(name)?[i]:[]);
  return <article className="artist" key={name}><button disabled={!queue.length} onClick={()=>playTrack(queue[0],queue)}><Image src={a.art} alt="" width={160} height={160}/><b>{name} <Play size={12}/></b></button><div className="artist-tracks"><a href={a.source}>Top songs ↗</a><ol>{a.tracks.map(t=><li key={t.url}><a href={t.url}>{t.title}</a></li>)}</ol></div></article>;
 })}</div></section>)}</details></section>;
}
