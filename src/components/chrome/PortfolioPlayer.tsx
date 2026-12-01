"use client";
import Image from "next/image";
import {useCallback,useEffect,useRef,useState} from "react";
import {ArrowDownLeft,Maximize2,Pause,Play,Search,SkipBack,SkipForward,Volume2,X} from "lucide-react";
import {useCatalog} from "@/context/Catalog";
import {sleeve} from "@/lib/music";
import {MusicBrowser} from "@/components/music/MusicBrowser";
import {Timeline} from "@/components/music/Timeline";
import {BeatRing} from "@/components/music/BeatRing";
import {LyricSheet} from "@/components/music/LyricSheet";
export {playTrack,clock} from "@/lib/music";

export function PortfolioPlayer(){
 const {tracks}=useCatalog();
 const local=useRef<HTMLAudioElement>(null),remote=useRef<HTMLAudioElement>(null);
 const graph=useRef<AudioContext|null>(null),analyser=useRef<AnalyserNode|null>(null);
 const finder=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDialogElement>(null);
 const order=useRef<number[]>([]),ownsFullscreen=useRef(false);
 const [index,setIndex]=useState<number|null>(null),[playing,setPlaying]=useState(false),[volume,setVolume]=useState(.8);
 const [time,setTime]=useState(0),[duration,setDuration]=useState(0),[error,setError]=useState(false);
 const [browse,setBrowse]=useState(false),[expanded,setExpanded]=useState(false);
 const track=index===null?null:tracks[index];
 const isLocal=track?.src.startsWith("/");
 const active=isLocal?local:remote;
 const enableMeter=useCallback(async()=>{
  const media=local.current;if(!media||!window.AudioContext)return;
  try{
   const ctx=graph.current??(graph.current=new AudioContext());
   if(ctx.state!=="running")await ctx.resume();
   if(!analyser.current&&ctx.state==="running"&&media===local.current){
    const node=ctx.createAnalyser();node.fftSize=1024;node.smoothingTimeConstant=.76;
    const src=ctx.createMediaElementSource(media);src.connect(node);node.connect(ctx.destination);analyser.current=node;
   }
  }catch{/* Audio playback remains available without visualisation. */}
 },[]);
 useEffect(()=>()=>{if(graph.current)void graph.current.close();},[]);
 const openFinder=useCallback(()=>{setBrowse(true);finder.current?.showModal();requestAnimationFrame(()=>finder.current?.querySelector("input")?.focus());},[]);
 useEffect(()=>{
  const key=(e:KeyboardEvent)=>{if((e.metaKey||e.ctrlKey)&&e.key.toLowerCase()==="k"){e.preventDefault();openFinder();}};
  document.addEventListener("keydown",key);return ()=>document.removeEventListener("keydown",key);
 },[openFinder]);
 function openStage(){
  setExpanded(true);stage.current?.showModal();
  if(isLocal)void enableMeter();
  if(!document.fullscreenElement && document.documentElement.requestFullscreen){
   void document.documentElement.requestFullscreen().then(()=>{ownsFullscreen.current=true;}).catch(()=>{});
  }
 }
 function dismissStage(){setExpanded(false);if(ownsFullscreen.current&&document.fullscreenElement)void document.exitFullscreen().catch(()=>{});ownsFullscreen.current=false;}
 function toggle(){
  const a=active.current;if(!a||!track)return;
  if(a.paused){if(isLocal)void enableMeter();void a.play().catch(()=>setError(true));}else a.pause();
 }
 function select(i:number){
  if(!tracks[i])return;
  active.current?.pause();setPlaying(false);setTime(0);setDuration(0);setError(false);setIndex(i);
 }
 function advance(step:number){
  if(index===null||!order.current.length)return;
  const list=order.current,next=list[(list.indexOf(index)+step+list.length)%list.length];
  if(next===index&&active.current){active.current.currentTime=0;void active.current.play().catch(()=>setError(true));}
  else select(next);
 }
 useEffect(()=>{
  const start=(e:Event)=>{
   const data=(e as CustomEvent<{index:number;order:number[]}>).detail;
   if(!tracks[data.index])return;
   order.current=data.order.filter(i=>!!tracks[i]);if(!order.current.includes(data.index))order.current=[data.index];
   if(tracks[data.index].src.startsWith("/"))void enableMeter();
   if(data.index===index)toggle();else select(data.index);
  };
  window.addEventListener("portfolio:play",start);return ()=>window.removeEventListener("portfolio:play",start);
 });
 useEffect(()=>{for(const a of [local.current,remote.current])if(a)a.volume=volume;},[volume]);
 const transport=<div className="record-transport"><button aria-label="Previous track" onClick={()=>advance(-1)}><SkipBack/></button><button className="record-play" aria-label={playing?"Pause track":"Play track"} onClick={toggle}>{playing?<Pause/>:<Play/>}</button><button aria-label="Next track" onClick={()=>advance(1)}><SkipForward/></button></div>;
 const level=<label className="record-volume"><Volume2 size={17}/><input aria-label="Volume" type="range" min={0} max={1} step=".01" value={volume} onChange={e=>setVolume(+e.target.value)}/></label>;
 function audioEvents(which:"local"|"remote"){
  const chosen=!!track&&(which==="local")===isLocal;
  return {onLoadedMetadata:(e:React.SyntheticEvent<HTMLAudioElement>)=>{if(chosen)setDuration(Number.isFinite(e.currentTarget.duration)?e.currentTarget.duration:track!.seconds);},
  onTimeUpdate:(e:React.SyntheticEvent<HTMLAudioElement>)=>{if(chosen)setTime(e.currentTarget.currentTime);},
  onPlay:()=>{if(chosen){setPlaying(true);setError(false);}},onPause:()=>{if(chosen)setPlaying(false);},
  onEnded:()=>{if(chosen)advance(1);},onError:()=>{if(chosen){setPlaying(false);setError(true);}}};
 }
 const art=track?.art||sleeve;
 return <>
 <audio ref={local} src={track&&isLocal?track.src:undefined} preload="metadata" autoPlay {...audioEvents("local")}/>
 <audio ref={remote} src={track&&!isLocal?track.src:undefined} preload="metadata" autoPlay {...audioEvents("remote")}/>
 <dialog ref={finder} aria-label="Find music" className="record-finder" onClose={()=>setBrowse(false)}><header><h2>Music library</h2><button aria-label="Close music library" onClick={()=>finder.current?.close()}><X/></button></header>{browse&&<MusicBrowser compact onChoose={()=>finder.current?.close()}/>}</dialog>
 {!track?<button className="record-launch" onClick={openFinder}><Search size={17}/> Find music <kbd>⌘ / Ctrl K</kbd></button>:<aside className="music-dock record-dock" aria-label="Now playing">
 <button className="dock-art" aria-label="Expand player" onClick={openStage}><Image src={art} width={54} height={54} alt=""/></button>
 <button className="mini-title" onClick={openStage}><b>{track.title}</b><small>{error?"Playback unavailable":track.artist}</small></button>
 {transport}<Timeline audio={active} time={time} duration={duration} playing={playing}/>{level}
 {isLocal&&playing&&!expanded&&<BeatRing analyser={analyser} playing={playing}/>}
 <button className="mini-find" aria-label="Search songs" onClick={openFinder}><Search size={18}/></button><button aria-label="Fullscreen player" onClick={openStage}><Maximize2 size={18}/></button>
 <button aria-label="Close player" onClick={()=>{active.current?.pause();setIndex(null);setPlaying(false);}}><X size={16}/></button></aside>}
 <dialog ref={stage} aria-label="Fullscreen music player" className="record-stage" onClose={dismissStage}>{expanded&&track&&<>
 <div className="record-atmosphere" aria-hidden="true" style={{backgroundImage:`url("${encodeURI(art).replace(/"/g,"%22")}")`,animationPlayState:playing?"running":"paused"}}/>
 <header><button aria-label="Minimize player" onClick={()=>stage.current?.close()}><ArrowDownLeft/></button><span>Now playing</span><button aria-label="Search music" onClick={openFinder}><Search/></button></header>
 <div className="stage-layout"><section className="stage-record"><Image className="stage-cover" src={art} width={520} height={520} alt={track.album+" cover"}/><h2>{track.title}</h2><p>{track.credit||track.artist}</p><small>{track.album} {track.year&&" · "+track.year}</small>
 <Timeline audio={active} playing={playing} time={time} duration={duration}/>{transport}{level}
 {error&&<p>Playback unavailable. {track.url&&<a href={track.url}>Open recording ↗</a>}</p>}</section>
 <LyricSheet key={track.src} track={track} time={time} seek={n=>{if(active.current&&duration)active.current.currentTime=Math.min(n,duration);}}/></div>
 {isLocal&&<BeatRing analyser={analyser} playing={playing}/>}</>}</dialog>
 </>;
}
