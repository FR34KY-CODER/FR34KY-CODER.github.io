"use client";
import Image from "next/image";
import {useState} from "react";

const forms=[
  ["Goku","/images/culture/goku-full.webp","#ee8b35","#24180f"],
  ["Super Saiyan","/images/story/ssj.webp","#ffeb65","#aa8331"],
  ["Super Saiyan 3","/images/story/ssj3.webp","#ffe978","#a67421"],
  ["Super Saiyan 4","/images/story/ssj4.webp","#e85568","#65172c"],
  ["Super Saiyan God","/images/story/god.webp","#ff473b","#a22626"],
  ["Super Saiyan Blue","/images/story/blue.webp","#4de6ff","#125576"],
  ["Ultra Instinct","/images/story/ultra.webp","#daeaff","#4b5579"],
] as const;
const thresholds=[0,4,10,18,28,40,54];
export function Saiyan(){
  const [taps,setTaps]=useState(0);
  const level=thresholds.filter(t=>t<=taps).length-1;
  const [name,src,color,field]=forms[level];
  return <button className="guide-dock saiyan" data-level={level} aria-label={name+(level<6?", charge transformation":"")} title={name} onClick={e=>{
    const next=Math.min(54,taps+1),rank=thresholds.filter(t=>t<=next).length-1;
    const section=e.currentTarget.closest("section");section?.style.setProperty("--anime-field",forms[rank][3]);section?.style.setProperty("--aura",forms[rank][2]);section?.closest<HTMLElement>(".culture")?.style.setProperty("--charged-field",forms[rank][3]);setTaps(next);
  }} style={{"--aura":color,"--field":field} as React.CSSProperties}>
    <i className="ki" aria-hidden="true"/><Image src={src} alt="" width={285} height={620}/>
    <span aria-live="polite">{name}</span>
  </button>;
}
