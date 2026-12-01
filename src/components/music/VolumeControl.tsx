"use client";
import {useId,useRef} from "react";
import {Volume,Volume1,Volume2,VolumeX} from "lucide-react";

export function VolumeControl({value,onChange}:{value:number;onChange:(next:number)=>void}){
 const button=useRef<HTMLButtonElement>(null),id=useId();
 const Icon=value===0?VolumeX:value<.33?Volume:value<.67?Volume1:Volume2;
 return <div className="volume-control"><button ref={button} popoverTarget={id} aria-label={"Volume, "+Math.round(value*100)+" percent"}><Icon size={18}/></button>
 <div popover="auto" id={id} className="volume-popup" onBeforeToggle={e=>{
  if(e.newState!=="open"||!button.current)return;
  const r=button.current.getBoundingClientRect();
  e.currentTarget.style.left=Math.max(8,Math.min(innerWidth-170,r.left+r.width/2-78))+"px";
  e.currentTarget.style.top=Math.max(8,r.top-62)+"px";
 }}><label>Volume <output>{Math.round(value*100)}%</output><input type="range" aria-label="Volume" min="0" max="1" step=".01" value={value} onChange={e=>onChange(+e.target.value)}/></label></div></div>;
}
