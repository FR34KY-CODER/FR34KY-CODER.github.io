"use client";
import {FeaturedAlbums} from "@/components/music/FeaturedAlbums";
import Image from "next/image";
import {Play} from "lucide-react";
import {useCatalog} from "@/context/Catalog";
import artists from "@/data/listening.json";
import {registerRoomAura} from "@/components/music/roomAura";
import {MoodShelf} from "@/components/music/MoodShelf";
import {MusicBrowser} from "@/components/music/MusicBrowser";
import {normalize,playTrack,sleeve} from "@/lib/music";
const favorites=[
 {name:"Bollywood",artists:["Sonu Nigam","Shreya Ghoshal","Mohit Chauhan","Vishal Mishra"]},
 {name:"Indian indie",artists:["The Local Train","Dream Note"]},
 {name:"English",artists:["LINKIN PARK","NEFFEX","Eminem","Bruno Mars","Ed Sheeran"]},
];
export function ListeningRoom(){
 const {tracks}=useCatalog();
 const featured=["Meteora","Changes","Rockstar","El Dorado","21st Century Breakdown"].map(name=>tracks.find(t=>t.album.includes(name)&&t.art!==sleeve)).filter(t=>!!t);
 return <section id="listening" className="listening">
 <div ref={registerRoomAura} id="room-aura" aria-hidden="true"/><MusicBrowser><header className="room-heading"><h1>Listening Room</h1><span>{tracks.length} tracks</span></header>
 <FeaturedAlbums tracks={tracks}/>
 <MoodShelf/><section className="room-releases"><h2>From the collection</h2><div>{featured.map(t=><button key={t.src} onClick={()=>{const order=tracks.flatMap((row,i)=>row.album===t.album?[i]:[]);playTrack(order[0],order);}}><Image src={t.art} width={220} height={220} alt=""/><strong>{t.album}</strong><small>{t.artist}</small></button>)}</div></section>
 <details className="favorite-credits"><summary>Favourite artists</summary>{favorites.map(group=><section key={group.name}><h3>{group.name}</h3><div className="artist-grid">{group.artists.map(name=>{
  const a=artists.find(a=>a.name===name);if(!a)return null;const queue=tracks.flatMap((t,i)=>normalize(t.artist)===normalize(name)?[i]:[]);
  return <article className="artist" key={name}><button disabled={!queue.length} onClick={()=>playTrack(queue[0],queue)}><Image src={a.art} alt="" width={160} height={160}/><b>{name} <Play size={12}/></b></button><div className="artist-tracks"><a href={a.source}>Top songs ↗</a><ol>{a.tracks.map(t=><li key={t.url}><a href={t.url}>{t.title}</a></li>)}</ol></div></article>;
 })}</div></section>)}</details></MusicBrowser></section>;
}
