"use client";
import Image from "next/image";
import {useCallback,useEffect,useMemo,useRef,useState} from "react";
import {ArrowDownLeft,MessageSquareQuote,Heart,ListMusic,Maximize2,Pause,Play,Search,SkipBack,SkipForward,X} from "lucide-react";
import {useCatalog} from "@/context/Catalog";
import {readAudio} from "@/lib/deviceMusic";
import {sleeve} from "@/lib/music";
import {MusicBrowser} from "@/components/music/MusicBrowser";
import {VolumeControl} from "@/components/music/VolumeControl";
import {Timeline} from "@/components/music/Timeline";
import {TrackTitle} from "@/components/music/TrackTitle";
import {createPortal} from "react-dom";
import {useRoomAura} from "@/components/music/roomAura";
import {BeatRing} from "@/components/music/BeatRing";
import {LyricSheet} from "@/components/music/LyricSheet";
import {readLibrary,updateLibrary,useMusicLibrary} from "@/lib/musicCollections";
import {useCoverAccent} from "@/components/music/useCoverAccent";
export {playTrack,clock} from "@/lib/music";

export function PortfolioPlayer(){
 const {tracks}=useCatalog();
 const [lyrics,setLyrics]=useState(true);
 const aura=useRoomAura();
 useEffect(()=>{
  const key=()=> "portfolio.scroll:"+location.pathname+location.search;
  const remember=()=>{try{sessionStorage.setItem(key(),String(scrollY));}catch{}};
  window.addEventListener("pagehide",remember);
  let observer:ResizeObserver|undefined,timer=0,frame=0;
  function stop(){observer?.disconnect();clearTimeout(timer);cancelAnimationFrame(frame);}
  const nav=performance.getEntriesByType("navigation")[0] as PerformanceNavigationTiming|undefined;
  if(nav?.type==="reload"){
   let y=0;try{y=Number(sessionStorage.getItem(key()));}catch{}
   if(y>0){
    const restore=()=>{if(document.documentElement.scrollHeight-innerHeight>=y-1)window.scrollTo({top:y,behavior:"instant"});};
    observer=new ResizeObserver(restore);observer.observe(document.body);frame=requestAnimationFrame(restore);timer=window.setTimeout(stop,1800);
   }
  }
  const events=["pointerdown","wheel","touchstart","keydown"];
  events.forEach(event=>window.addEventListener(event,stop,{once:true,passive:true}));
  return ()=>{stop();events.forEach(event=>window.removeEventListener(event,stop));window.removeEventListener("pagehide",remember);};
 },[]);
 const saved=useMusicLibrary();
 const resumeAfter=useRef<string|null>(null);
 const [queueOpen,setQueueOpen]=useState(false);
 const queueDialog=useRef<HTMLDialogElement>(null);
 const local=useRef<HTMLAudioElement>(null),remote=useRef<HTMLAudioElement>(null);
 const graph=useRef<AudioContext|null>(null),analyser=useRef<AnalyserNode|null>(null);
 const finder=useRef<HTMLDialogElement>(null),stage=useRef<HTMLDialogElement>(null);
 const order=useRef<string[]>([]),ownsFullscreen=useRef(false);
 const [source,setSource]=useState<string|null>(null),[playing,setPlaying]=useState(false),[volume,setVolume]=useState(.8);
 const [time,setTime]=useState(0),[duration,setDuration]=useState(0),[error,setError]=useState(false);
 const [browse,setBrowse]=useState(false),[expanded,setExpanded]=useState(false);
 const track=tracks.find(t=>t.src===source);
 const personal=!!source?.startsWith("device:");
 const [media,setMedia]=useState<{src:string;url:string}|null>(null);
 const playable=personal?(media?.src===source?media.url:undefined):track?.src;
 const isLocal=personal||track?.src.startsWith("/");
 const pendingSeek=useRef(0),wantsPlay=useRef(false),ready=useRef(false);
 const [loaded,setLoaded]=useState(false);
 const sessionKey="portfolio.playback.v2";
 useEffect(()=>{
  try{
   const state=JSON.parse(localStorage.getItem(sessionKey)||"null");
   if(state?.src){setSource(state.src);pendingSeek.current=Number(state.time)||0;wantsPlay.current=!!state.playing;
    setTime(pendingSeek.current);setVolume(state.volume??.8);setLyrics(state.lyrics??true);
    order.current=Array.isArray(state.order)?state.order:[state.src];resumeAfter.current=state.resume??null;
    if(state.expanded){setExpanded(true);stage.current?.showModal();}
   }
  }catch{}
  ready.current=true;setLoaded(true);
 },[]);
 useEffect(()=>{
  if(!loaded||!ready.current)return;
  function persist(){try{
   if(!source){localStorage.removeItem(sessionKey);return;}
   const audio=isLocal?local.current:remote.current;
   localStorage.setItem(sessionKey,JSON.stringify({src:source,time:pendingSeek.current||audio?.currentTime||time,volume,lyrics,expanded,playing:wantsPlay.current,order:order.current,resume:resumeAfter.current}));
  }catch{}}
  const timer=setTimeout(persist,150);window.addEventListener("pagehide",persist);
  return ()=>{clearTimeout(timer);window.removeEventListener("pagehide",persist);};
 },[source,time,volume,lyrics,expanded,playing,isLocal,loaded]);
 useEffect(()=>{
  if(!personal||!source)return;
  let alive=true,url="";
  void readAudio(source).then(blob=>{if(!alive)return;if(!blob)throw Error();url=URL.createObjectURL(blob);setMedia({src:source,url});}).catch(()=>{if(alive)setError(true);});
  return ()=>{alive=false;if(url)URL.revokeObjectURL(url);};
 },[source,personal]);
 const active=isLocal?local:remote;
 const enableMeter=useCallback(async()=>{
  const media=local.current;if(!media||!window.AudioContext)return;
  try{
   const ctx=graph.current??(graph.current=new AudioContext());
   if(ctx.state!=="running")await ctx.resume();
   if(!analyser.current&&ctx.state==="running"&&media===local.current){
    const node=ctx.createAnalyser();node.fftSize=1024;node.smoothingTimeConstant=.34;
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
  if(a.paused){if(isLocal)void enableMeter();void a.play().catch(()=>setError(true));}else {wantsPlay.current=false;a.pause();}
 }
 function select(src:string){
  if(!tracks.some(t=>t.src===src))return;
  active.current?.pause();pendingSeek.current=0;wantsPlay.current=true;setTime(0);setDuration(0);setError(false);
  if(src===source&&active.current){active.current.currentTime=0;void active.current.play().catch(()=>setPlaying(false));}
  else {setPlaying(false);setSource(src);}
 }
 function advance(step:number){
  if(!source)return;
  const list=order.current.length?order.current:[source];
  let next=list[(list.indexOf(source)+step+list.length)%list.length];
  if(step>0){
   const queue=readLibrary().queue;
   const pos=queue.findIndex(src=>tracks.some(t=>t.src===src));
   if(pos>=0){resumeAfter.current??=next;next=queue[pos];}
   else if(resumeAfter.current){next=resumeAfter.current;resumeAfter.current=null;}
   if(queue.length)updateLibrary(state=>({...state,queue:pos<0?[]:state.queue.slice(pos+1)}));
  }
  select(next);
 }
 useEffect(()=>{
  function start(event:Event){
   const data=(event as CustomEvent<{index:number;order:number[]}>).detail;
   const next=tracks[data.index];if(!next)return;
   resumeAfter.current=null;order.current=data.order.map(i=>tracks[i]?.src).filter(Boolean);
   if(next.src.startsWith("/")||next.src.startsWith("device:"))void enableMeter();
   if(next.src===source)toggle();else select(next.src);
  }
  function removed(e:Event){
   const src=(e as CustomEvent<string>).detail;
   order.current=order.current.filter(id=>id!==src);
   if(resumeAfter.current===src)resumeAfter.current=null;
   if(source===src){active.current?.pause();wantsPlay.current=false;pendingSeek.current=0;setSource(null);setPlaying(false);stage.current?.close();}
  }
  window.addEventListener("portfolio:removed-track",removed);
  window.addEventListener("portfolio:play",start);return ()=>{window.removeEventListener("portfolio:play",start);window.removeEventListener("portfolio:removed-track",removed);};
 });
 useEffect(()=>{for(const a of [local.current,remote.current])if(a)a.volume=volume;},[volume]);
 const art=track?.art||sleeve;
 const {accent,first,second,third}=useCoverAccent(art);
 const theme={"--record-accent":accent,"--aura-first":first,"--aura-second":second,"--aura-third":third} as React.CSSProperties;
 const favourite=track&&(<button aria-label="Favourite track" aria-pressed={saved.favourites.includes(track.src)} onClick={()=>updateLibrary(v=>({...v,favourites:v.favourites.includes(track.src)?v.favourites.filter(src=>src!==track.src):[...v.favourites,track.src]}))}><Heart size={20} fill={saved.favourites.includes(track.src)?"currentColor":"none"}/></button>);
 const transport=(visible:boolean)=><div className="record-transport"><button aria-label="Previous track" onClick={()=>advance(-1)}><SkipBack/></button><button className="record-play" aria-label={playing?"Pause track":"Play track"} onClick={toggle}>{visible&&isLocal&&<BeatRing analyser={analyser} playing={playing} color={accent}/>}{playing?<Pause/>:<Play/>}</button><button aria-label="Next track" onClick={()=>advance(1)}><SkipForward/></button></div>;
 const level=<VolumeControl value={volume} onChange={setVolume}/>;
 function openQueue(){setQueueOpen(true);queueDialog.current?.showModal();}
 const nextContext=resumeAfter.current||order.current[(order.current.indexOf(source||"")+1)%order.current.length];
 const position=order.current.indexOf(nextContext);
 const remaining=queueOpen&&position>=0?order.current.slice(position).filter(src=>src!==source||resumeAfter.current===src):[];
 const trackMap=useMemo(()=>new Map(tracks.map(t=>[t.src,t])),[tracks]);
 function audioEvents(which:"local"|"remote"){
  const chosen=!!track&&(which==="local")===isLocal;
  return {onLoadedMetadata:(e:React.SyntheticEvent<HTMLAudioElement>)=>{if(!chosen)return;
   const audio=e.currentTarget,length=Number.isFinite(audio.duration)?audio.duration:track!.seconds;setDuration(length);
   if(pendingSeek.current){audio.currentTime=Math.min(pendingSeek.current,length);pendingSeek.current=0;}
   if(wantsPlay.current)void audio.play().catch(()=>setPlaying(false));},
  onTimeUpdate:(e:React.SyntheticEvent<HTMLAudioElement>)=>{if(chosen)setTime(e.currentTarget.currentTime);},
  onPlay:()=>{if(chosen){if(which==="local")void enableMeter();setPlaying(true);wantsPlay.current=true;setError(false);}},onPause:()=>{if(chosen)setPlaying(false);},
  onEnded:()=>{if(chosen)advance(1);},onError:()=>{if(chosen){setPlaying(false);setError(true);}}};
 }
 return <>
 {aura&&!expanded&&createPortal(<BeatRing analyser={analyser} playing={!!isLocal&&playing} color={accent}/>,aura)}
 <audio ref={local} src={track&&isLocal?playable:undefined} preload="metadata" {...audioEvents("local")}/>
 <audio ref={remote} src={track&&!isLocal?track.src:undefined} preload="metadata" {...audioEvents("remote")}/>
 <dialog ref={queueDialog} onClose={()=>setQueueOpen(false)} className="record-finder up-next" aria-label="Playback queue"><header><h2>Up next</h2><button aria-label="Close queue" onClick={()=>queueDialog.current?.close()}><X/></button></header>
 {saved.queue.length===0&&!remaining.length&&<p>Your queue is empty.</p>}{queueOpen&&saved.queue.map(src=>{const t=trackMap.get(src);return t&&<div key={src}><button onClick={()=>{resumeAfter.current??=nextContext;updateLibrary(v=>({...v,queue:v.queue.slice(v.queue.indexOf(src)+1)}));select(src);queueDialog.current?.close();}}><Image src={t.art||sleeve} alt="" width={40} height={40}/><span>{t.title}<small>{t.artist}</small></span></button><button aria-label={"Remove "+t.title} onClick={()=>updateLibrary(v=>({...v,queue:v.queue.filter(id=>id!==src)}))}><X size={16}/></button></div>;})}{remaining.length>0&&<section className="context-queue"><h3>From this selection</h3>{remaining.map((src,i)=>{const t=trackMap.get(src);return t&&<button key={src+i} onClick={()=>{resumeAfter.current=null;updateLibrary(v=>({...v,queue:[]}));select(src);queueDialog.current?.close();}}><Image src={t.art||sleeve} alt="" width={40} height={40} loading="lazy"/><span>{t.title}<small>{t.artist}</small></span></button>;})}</section>}</dialog>
 <dialog ref={finder} aria-label="Find music" className="record-finder" onClose={()=>setBrowse(false)}><header><h2>Music library</h2><button aria-label="Close music library" onClick={()=>finder.current?.close()}><X/></button></header>{browse&&<MusicBrowser compact onChoose={()=>finder.current?.close()}/>}</dialog>
 {!track?<div className="record-launch idle-player"><button onClick={()=>openFinder()}><Search size={17}/> Find music <kbd>⌘ / Ctrl K</kbd></button><button aria-label="Open queue" onClick={openQueue}><ListMusic size={17}/></button></div>:<aside style={theme} className="music-dock record-dock" aria-label="Now playing">
 <button className="dock-art" aria-label="Expand player" onClick={openStage}><Image src={art} width={54} height={54} alt=""/></button>
 <button className="mini-title" onClick={openStage}><TrackTitle title={track.title}/><small>{error?"Playback unavailable":track.artist}</small></button>
 {transport(!expanded)}<Timeline audio={active} time={time} duration={duration} playing={playing}/>{level}

 {favourite}<button aria-label="Open queue" onClick={openQueue}><ListMusic size={18}/></button><button className="mini-find" aria-label="Search songs" onClick={()=>openFinder()}><Search size={18}/></button><button aria-label="Fullscreen player" onClick={openStage}><Maximize2 size={18}/></button>
 <button aria-label="Close player" onClick={()=>{active.current?.pause();wantsPlay.current=false;setSource(null);setPlaying(false);}}><X size={16}/></button></aside>}
 <dialog ref={stage} aria-label="Fullscreen music player" style={theme} className="record-stage" onClose={dismissStage}>{expanded&&track&&<>
 <div className="record-atmosphere" aria-hidden="true" style={{backgroundImage:`url("${encodeURI(art).replace(/"/g,"%22")}")`,animationPlayState:playing?"running":"paused"}}/>
 <header><button aria-label="Minimize player" onClick={()=>stage.current?.close()}><ArrowDownLeft/></button><span>Now playing</span><button aria-label="Search music" onClick={()=>openFinder()}><Search/></button></header>
 <div className={"stage-layout"+(lyrics&&!personal?"":" stage-solo")}><section className="stage-record"><Image className="stage-cover" src={art} width={520} height={520} alt={track.album+" cover"}/><h2><TrackTitle title={track.title}/></h2><p>{track.credit||track.artist}</p><small>{track.album} {track.year&&" · "+track.year}</small>
 <Timeline audio={active} playing={playing} time={time} duration={duration}/><div className="stage-command">{favourite}
 {transport(true)}<button aria-label="Show lyrics" disabled={personal} aria-pressed={lyrics} onClick={()=>setLyrics(!lyrics)}><MessageSquareQuote size={20}/></button><button aria-label="Open queue" onClick={openQueue}><ListMusic size={20}/></button></div>{level}
 {error&&<p>Playback unavailable. {track.url&&<a href={track.url}>Open recording ↗</a>}</p>}</section>
 {lyrics&&!personal&&<div className="lyrics-glass"><LyricSheet key={track.src} track={track} time={time} seek={n=>{if(active.current&&duration)active.current.currentTime=Math.min(n,duration);}}>{isLocal&&<BeatRing analyser={analyser} playing={playing} spectrum color={accent}/>}</LyricSheet></div>}</div>
 </>}</dialog>
 </>;
}
