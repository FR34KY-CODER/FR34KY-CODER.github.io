"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { PROFILE } from "@/data/profile";

const chapters = [
  ["First steps","Childhood","My route to engineering began in Kota, before college and work took me to Jaipur.","",""],
  ["DAV School","School years","I studied at DAV Public School in Kota before moving to Jaipur for engineering.","",""],
  ["LNMIIT, Jaipur","B.Tech. · 2022–2026","At LNMIIT, I studied engineering and led hands-on Unity workshops for other students.","/work","Project archive"],
  ["Building projects","Software & machine learning","I built systems for adaptive traffic control and asynchronous appointment booking.","/work/adaptive-traffic","Traffic control"],
  ["LICAI Lab","Research at LNMIIT","I worked on LexNext.AI, retrieving relevant Indian cases and summarizing judgments for legal research.","/work/lexnext-ai","LexNext.AI"],
  ["Celebal Technologies","Client work","At Celebal, I work on four client engagements covering retail diagnostics, semantic discovery, autonomous commerce and data quality.","/work?role=client","Client engagements"],
  ["Open Retail Data Model","Databricks contribution","I co-developed the inventory model, generated sample data, tested it and built 12 early metric views.","/work/open-retail-data-model","Open contribution"],
  ["Graduation","LNMIIT convocation","My B.Tech. ended with a day worth keeping on film.","/life#album-3","Convocation album"],
  ["Next adventures","The road ahead","There is more to build.","/contact","Get in touch"],
];

import {Walker,JourneyLandscape} from "./JourneyArt";
export function ChapterUnderHood() {
  const scene=useRef<HTMLElement>(null);
  const [age,setAge]=useState(0);

  useEffect(()=>{
    const el=scene.current;
    if(!el)return;
    let frame=0;
    function draw(){
      frame=0;
      const distance=el!.offsetHeight-innerHeight;
      const p=Math.max(0,Math.min(1,-el!.getBoundingClientRect().top/Math.max(1,distance)));
      el!.style.setProperty("--journey",String(p));
      el!.style.setProperty("--stride",Math.round(21*Math.sin(p*110))+"deg");
      el!.style.setProperty("--walk-offset",((Math.floor(p*176)%8)*100/7)+"%");
      setAge(Math.round(p*(chapters.length-1)));
    }
    const update=()=>{if(!frame)frame=requestAnimationFrame(draw);};
    draw();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
    return ()=>{cancelAnimationFrame(frame);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
  },[]);
  const [title,detail,story,href,label]=chapters[age];
  return <><section ref={scene} id="under-the-hood" className="journey" data-night="">
    <div className="journey-world">
      <div className="road-heading"><p className="studio-kicker">Experience</p><h2>Along the way.</h2></div>
      <article className="road-story"><small>{detail}</small><h3>{title}</h3><p>{story}</p>{href&&<Link href={href}>{label} ↗</Link>}</article>
      <div className="journey-land"><JourneyLandscape/><div className="journey-road"/><div className="walker-position"><Walker/></div></div>
    </div>
    </section>
    <details className="journey-credits"><summary>Achievements &amp; contributions</summary>{PROFILE.achievements.map(a=><p key={a.id}><strong>{a.href?<a href={a.href}>{a.shortTitle} ↗</a>:a.shortTitle}</strong> {a.subtitle}</p>)}</details>
  </>;
}
