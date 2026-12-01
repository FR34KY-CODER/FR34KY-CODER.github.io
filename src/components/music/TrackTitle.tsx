"use client";
import {useLayoutEffect,useRef} from "react";

export function TrackTitle({title}:{title:string}){
 const box=useRef<HTMLSpanElement>(null), text=useRef<HTMLSpanElement>(null);
 useLayoutEffect(()=>{
  const host=box.current!,label=text.current!;
  function measure(){
   const distance=Math.max(0,label.offsetWidth-host.clientWidth);
   host.dataset.scroll=String(distance>1);
   host.style.setProperty("--title-end",-distance+"px");
   host.style.setProperty("--title-time",Math.max(5,distance/32+2)+"s");
  }
  measure();const observer=new ResizeObserver(measure);observer.observe(host);observer.observe(label);
  return ()=>observer.disconnect();
 },[title]);
 return <span className="track-title-window" ref={box} title={title}><span key={title} ref={text}>{title}</span></span>;
}
