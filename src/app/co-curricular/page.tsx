"use client";

import Image from "next/image";
import {useEffect,useRef,useState} from "react";
import {ExternalLink,X} from "lucide-react";
import ratings from "@/data/anime-ratings.json";
import {seedFilms,seedSeries} from "./screen";
import {PosterDrum} from "./PosterDrum";
import cast from "@/data/screen-cast.json";
import {Saiyan} from "./Saiyan";
import {Studio} from "./Studio";
import {SceneChange} from "./SceneChange";
import {ListeningRoom} from "./ListeningRoom";

import {useCatalog} from "@/context/Catalog";
function posterSource(key:string){return /^(https:|\/)/.test(key)?key:'/images/screen/'+key+'.webp';}
export default function CulturePage(){
 const extra=useCatalog(), films=[...seedFilms,...extra.movies],series=[...seedSeries,...extra.series];
 const root=useRef<HTMLDivElement>(null),ticket=useRef<HTMLDialogElement>(null);
 const [movie,setMovie]=useState(films[0]),[tv,setTV]=useState(false),[inspecting,setInspecting]=useState(false);
 const titles=tv?series:films;
 const source=useRef<HTMLElement|null>(null);
 const animation=useRef<Animation|null>(null);
 const closing=useRef(false);
 function openTitle(title:string[], trigger:HTMLElement){
   source.current=trigger;
   setMovie(title);setInspecting(true);
 }
 function fly(reverse:boolean){
   const poster=ticket.current?.querySelector(".ticket-poster"), origin=source.current?.querySelector("img");
   if(!poster||!origin||matchMedia("(prefers-reduced-motion:reduce)").matches)return null;
   const a=origin.getBoundingClientRect(), b=poster.getBoundingClientRect();
   if(!a.width||!b.width)return null;
   const frames=[{transform:`translate(${a.left-b.left}px,${a.top-b.top}px) scale(${a.width/b.width},${a.height/b.height})`},{transform:"none"}];
   return poster.animate(reverse?frames.reverse():frames,{duration:430,easing:"cubic-bezier(.22,.68,.2,1)",fill:"both"});
 }
 useEffect(()=>{if(inspecting){ticket.current?.showModal();animation.current=fly(false);}},[inspecting]);
 function closeTitle(scrollStep=0){
   if(closing.current)return;
   closing.current=true;animation.current?.cancel();
   const motion=fly(true);
   const done=()=>{ticket.current?.close();closing.current=false;setInspecting(false);if(scrollStep)window.scrollBy({top:scrollStep,behavior:"instant"});};
   if(motion)motion.onfinish=done;else done();
 }
 return <div className="culture" data-night="" ref={root}>
  <div className="crt-intro" aria-hidden="true"><div className="crt-glass"><i/></div></div>
  <section id="cinema" className="cinema"><header className="culture-heading"><div><p className="culture-kicker">Co-curricular · Film & television</p><h1>On screen<span>.</span></h1></div>
    <nav aria-label="Jump to section"><a href="#studio">Studio</a><a href="#listening">Music</a><a href="#anime">Anime</a></nav></header>
    <div className="program-controls"><div className="shelf-controls"><button aria-pressed={!tv} onClick={()=>setTV(false)}>Movies <small>{films.length}</small></button><button aria-pressed={tv} onClick={()=>setTV(true)}>Series <small>{series.length}</small></button></div>
    </div>
    <PosterDrum key={String(tv)} titles={titles} paused={inspecting} posterSource={posterSource} onOpen={openTitle}/>
    <div className="screen-library"><section><h2>{tv?"Series":"Movies"}</h2><div className="screen-grid">{titles.map(t=><button key={t[2]} onClick={e=>openTitle(t,e.currentTarget)}><Image src={posterSource(t[1])} width={240} height={360} alt=""/><b>{t[0]}</b><small>{t[3]} · {t[4]}</small></button>)}</div></section></div>
    <dialog className="movie-ticket" ref={ticket} onWheel={e=>{const el=e.currentTarget;if(!e.ctrlKey&&e.deltaY>0&&el.scrollTop+el.clientHeight>=el.scrollHeight-1)closeTitle(Math.min(innerHeight*.65,e.deltaY));}} onCancel={e=>{e.preventDefault();closeTitle();}} aria-label={movie[0]+' ticket'}><button aria-label="Close ticket" onClick={()=>closeTitle()}><X size={18}/></button><Image className="ticket-poster" src={posterSource(movie[1])} width={240} height={360} alt={movie[0]+" poster"}/><div className="ticket-copy"><p className="culture-kicker">Admit one · {movie[6]}</p><h3>{movie[0]}</h3><small>{movie[3]} · {movie[4]}</small><p>{movie[5]}</p>{(cast as Record<string,string>)[movie[2]]&&<p><strong>Cast</strong><br/>{(cast as Record<string,string>)[movie[2]]}</p>}<a href={'https://www.imdb.com/title/'+movie[2]+'/'} target="_blank" rel="noreferrer">Open IMDb ↗</a></div></dialog>
  </section>
  <Studio/>
  <ListeningRoom/><SceneChange/>
  <section id="anime" className="anime"><header className="culture-heading"><div className="anime-name"><Saiyan/><div><p className="culture-kicker">Anime log · Scores out of 100</p><h2>My AniList</h2></div></div><a href="https://anilist.co/user/ANIM3FR34K/animelist">@ANIM3FR34K <ExternalLink size={15}/></a></header>
   {(["highest","ovas"] as const).map(group=><div className="anime-shelf" key={group}><h3>{group==="highest"?"Highest rated":"OVAs"}</h3><div className="anime-row">{ratings[group].map(a=><a key={a.url} href={a.url}><Image src={a.art} sizes="(max-width:600px) 42vw, 180px" width={240} height={350} alt=""/><b>{a.title}</b><span>{a.score}/100</span><div className="anime-info"><strong>{a.title}</strong><small>{a.year} · {a.format} · {a.episodes??"—"} episodes</small><p>{a.genres.join(" · ")}</p></div></a>)}</div></div>)}
  <div className="anime-marquee"><div className="anime-belt">{[0,1].map(copy=><div key={copy} aria-hidden={copy?true:undefined}>{[...ratings.highest,...ratings.ovas].map(a=><a tabIndex={copy?-1:0} key={a.url} href={a.url}><Image src={a.art} width={105} height={150} alt={a.title}/></a>)}</div>)}</div></div>
  </section></div>;
}



