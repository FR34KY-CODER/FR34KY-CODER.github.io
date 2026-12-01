"use client";

import Image from "next/image";
import {ChevronLeft, ChevronRight, Play} from "lucide-react";
import {useEffect, useRef, useState, type CSSProperties} from "react";
import {normalize, playTrack, sleeve, type Track} from "@/lib/music";

function drawAlbums(tracks:Track[]) {
  const albums=new Set<string>(), covers=new Set<string>(), pool:Track[]=[];
  for (const track of tracks) {
    const name=normalize(track.album);
    if (!name || /^(untitled|unfiled|unknown)( |$)/.test(name) || !track.art || track.art===sleeve) continue;
    if (albums.has(name) || covers.has(track.art)) continue;
    albums.add(name);
    covers.add(track.art);
    pool.push(track);
  }
  const count=Math.min(5,pool.length);
  for (let i=0;i<count;i++) {
    const pick=i+Math.floor(Math.random()*(pool.length-i));
    [pool[i],pool[pick]]=[pool[pick],pool[i]];
  }
  return pool.slice(0,count);
}

export function FeaturedAlbums({tracks}:{tracks:Track[]}) {
  const [selection,setSelection]=useState<string[]>([]), [slide,setSlide]=useState(0);
  const [interacting,setInteracting]=useState(false);
  const albums=selection.flatMap(src=>{const t=tracks.find(row=>row.src===src);return t?[t]:[];});
  const touch=useRef<{x:number;y:number}|null>(null),swiped=useRef(false);
  const deck=useRef<HTMLElement>(null);
  useEffect(()=>{
    // Catalog refreshes should not interrupt the sleeves already on stage.
    setSelection(previous=>previous.length&&previous.every(src=>tracks.some(t=>t.src===src))?previous:drawAlbums(tracks).map(t=>t.src));
  },[tracks]);
  useEffect(()=>{
    if (albums.length<2 || interacting || !deck.current) return;
    const motion=matchMedia("(prefers-reduced-motion: reduce)");
    let visible=false, timer=0;
    function schedule(){
      window.clearInterval(timer);
      if (visible && !document.hidden && !motion.matches)
        timer=window.setInterval(()=>setSlide(i=>(i+1)%albums.length),5300);
    }
    const observer=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule();});
    observer.observe(deck.current);
    document.addEventListener("visibilitychange",schedule);
    motion.addEventListener("change",schedule);
    return ()=>{observer.disconnect();clearInterval(timer);document.removeEventListener("visibilitychange",schedule);motion.removeEventListener("change",schedule);};
  },[albums.length,interacting]);

  const current=albums[slide];
  function play(){
    const order=tracks.flatMap((track,i)=>normalize(track.album)===normalize(current.album)?[i]:[]);
    if (order.length) playTrack(order[0],order);
  }
  function interaction(){
    const el=deck.current;
    setInteracting(!!el && (el.matches(":focus-within") || (matchMedia("(hover:hover)").matches && el.matches(":hover"))));
  }
  return <section ref={deck} className="featured-deck" aria-label="Featured albums"
    onPointerEnter={interaction} onPointerLeave={interaction} onFocus={()=>setInteracting(true)}
    onBlur={()=>requestAnimationFrame(interaction)}>
    <div className="featured-covers" onTouchStart={e=>{const p=e.touches[0];touch.current={x:p.clientX,y:p.clientY};swiped.current=false;}}
     onTouchEnd={e=>{const p=e.changedTouches[0],start=touch.current;touch.current=null;if(!start||!albums.length)return;
      const dx=p.clientX-start.x;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(p.clientY-start.y)){swiped.current=true;setSlide(i=>(i+(dx<0?1:-1)+albums.length)%albums.length);}
     }} onClickCapture={e=>{if(swiped.current){swiped.current=false;e.stopPropagation();e.preventDefault();}}}>{albums.map((album,i)=>{
      const count=albums.length, offset=(i-slide+count+Math.floor(count/2))%count-Math.floor(count/2);
      const style={"--offset":offset,"--distance":Math.abs(offset),"--arrival":i*115+"ms",zIndex:count-Math.abs(offset)} as CSSProperties;
      return <button key={album.src} style={style} aria-label={(offset?"Feature ":"Play ")+album.album}
        onClick={()=>offset?setSlide(i):play()}><Image src={album.art} width={330} height={330} loading="eager" alt={album.album}/>{!offset&&<span className="on-cover"><span><strong>{album.album}</strong><small>{album.artist}</small></span><i><Play size={21}/></i></span>}</button>;
    })}</div>
    {current&&<div className="featured-caption"><div><small>Featured album</small><h2>{current.album}</h2><p>{current.artist}</p></div>
      <button aria-label="Previous album" onClick={()=>setSlide((slide+albums.length-1)%albums.length)}><ChevronLeft/></button>
      
      <button aria-label="Next album" onClick={()=>setSlide((slide+1)%albums.length)}><ChevronRight/></button></div>}
  </section>;
}
