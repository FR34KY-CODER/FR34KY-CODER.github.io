"use client";
import {useEffect,useRef,type RefObject} from "react";
import {clock} from "@/lib/music";

export function Timeline({audio,playing,time,duration}:{audio:RefObject<HTMLAudioElement|null>;playing:boolean;time:number;duration:number}){
 const slider=useRef<HTMLInputElement>(null);
 useEffect(()=>{
  let frame=0;
  function paint(){
   const el=slider.current,a=audio.current;if(!a||!el)return;
   const value=Number.isFinite(a.currentTime)?Math.min(duration,a.currentTime):0;
   el.parentElement?.style.setProperty("--played",(duration?value/duration*100:0)+"%");
   el.value=String(value);el.style.setProperty("--fill",(duration?value/duration*100:0)+"%");
   if(playing&&!document.hidden)frame=requestAnimationFrame(paint);
  }
  const restart=()=>{cancelAnimationFrame(frame);paint();};
  paint();document.addEventListener("visibilitychange",restart);return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",restart);};
 },[audio,duration,playing]);
 return <label className="record-timeline" data-playing={playing}><i aria-hidden="true" className="seek-wave"><i/><i/><i/></i><input ref={slider} type="range" aria-label="Seek track" aria-valuetext={clock(time)+" of "+clock(duration)} min="0" max={duration||1} defaultValue={time} step=".1" disabled={!duration} onChange={e=>{if(audio.current){audio.current.currentTime=+e.target.value;e.target.style.setProperty("--fill",(+e.target.value/duration*100)+"%");}}}/><span>{clock(time)}</span><span>−{clock(Math.max(0,duration-time))}</span></label>;
}
