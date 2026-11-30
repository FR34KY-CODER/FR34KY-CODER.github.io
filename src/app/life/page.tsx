"use client";

import Image from "next/image";
import {useEffect,useRef,useState} from "react";
import {chapters,guides} from "@/data/life";

const notes=[
  [["Dinner with the team","An evening around a long table with colleagues from Celebal."],["The other end of the table","A group selfie between courses."]],
  [["Parked by the gate","The bike from the rear, helmet resting above the tail light."],["From the front wheel","A low angle on the tyre and headlight, with trees crowding the edge of the frame."],["A roadside stop","A bend in the road, a rocky hillside and a moment off the bike."],["Under the trees","Helmet on, one foot planted, with the road disappearing into the greenery."],["Mountain light","The ridgeline and pale evening sky behind the bike."]],
  [["Around the table","An evening out with friends from college."]],
  [["Before the ceremony","A view toward the stage from among the rows of seats."],["The ceremony","A recording from LNMIIT’s twentieth convocation."],["Outside the hall","A group photograph on the lawn after the ceremony."],["Graduation portrait","Holding my certificate on campus in convocation colours."],["One last angle","A short clip from the day, filmed looking up at the group."]],
  [["Hawa Mahal","A city illustration of the Pink City’s latticed palace façade."],["Jantar Mantar","A study of the observatory’s sweeping stone curves against an orange sky."]]
];
type Spread={chapter:number;item:number};
const spreads:Spread[]=[{chapter:-1,item:-1},...chapters.flatMap((c,i)=>[{chapter:i,item:-1},...c.files.map((_,j)=>({chapter:i,item:j}))])];
const chapterStarts=chapters.map((_,i)=>spreads.findIndex(s=>s.chapter===i));

function Paper({page,side,preview=false}:{page:number;side:"left"|"right";preview?:boolean}){
 const {chapter,item}=spreads[page],left=side==="left";
 if(chapter<0)return <div className={"leaf-face cover-face "+side}>{left?<><small>Personal archive</small><h1>Life in<br/>frames.</h1><p>Ojasvi Goyal</p></>:<><small>Contents</small><nav>{chapters.map((c,i)=><a key={c.name} href={"#album-"+i} tabIndex={preview?-1:0}><em>{String(i+1).padStart(2,"0")}</em>{c.name}</a>)}</nav></>}</div>;
 const c=chapters[chapter];
 if(item<0)return <div className={"leaf-face divider-face "+side}>{left?<><small>Chapter</small><strong>{String(chapter+1).padStart(2,"0")}</strong></>:<><h2>{c.name}</h2><p>{guides[chapter][1]}</p></>}</div>;
 const file=c.files[item],video=file.endsWith(".mp4"),[title,caption]=notes[chapter][item];
 return <div className={"leaf-face memory-face "+side}>{left?<figure>{video&&!preview?<video controls playsInline preload="metadata" poster={file.replace(".mp4",".jpg")} aria-label={title}><source src={file.replace(".mp4",".webm")} type="video/webm"/><source src={file} type="video/mp4"/></video>:<Image src={video?file.replace(".mp4",".jpg"):file} alt={preview?"":caption} width={720} height={900} sizes="(max-width:700px) 46vw, 520px"/>}</figure>:<><small>{video?"Film":"Plate"} {String(item+1).padStart(2,"0")}</small><h2>{title}</h2><p>{caption}</p></>}<footer>{left?c.name:String(page).padStart(2,"0")}</footer></div>;
}

export default function Life(){
 const track=useRef<HTMLElement>(null);
 const [page,setPage]=useState(0),[from,setFrom]=useState<number|null>(null);
 const current=useRef(0);
 useEffect(()=>{
   let frame=0,timer=0;
   function read(){
     frame=0;const root=track.current;if(!root)return;
     const step=(root.offsetHeight-innerHeight)/(spreads.length-1);
     const next=Math.max(0,Math.min(spreads.length-1,Math.round(-root.getBoundingClientRect().top/step)));
     if(next===current.current)return;
     const last=current.current;current.current=next;setPage(next);clearTimeout(timer);
     const animate=Math.abs(next-last)===1&&!matchMedia("(prefers-reduced-motion:reduce)").matches;
     setFrom(animate?last:null);
     if(animate)timer=window.setTimeout(()=>setFrom(null),580);
   }
   const update=()=>{if(!frame)frame=requestAnimationFrame(read);};
   read();window.addEventListener("scroll",update,{passive:true});window.addEventListener("resize",update);
   return ()=>{cancelAnimationFrame(frame);clearTimeout(timer);window.removeEventListener("scroll",update);window.removeEventListener("resize",update);};
 },[]);
 function jump(next:number){const root=track.current;if(!root)return;window.scrollTo({top:scrollY+root.getBoundingClientRect().top+next*(root.offsetHeight-innerHeight)/(spreads.length-1),behavior:"instant"});}
 const forward=from===null||page>from;
 const left=from===null||!forward?page:from,right=from===null||forward?page:from;
 return <article className="notebook-track" ref={track} style={{height:`calc(100vh + ${(spreads.length-1)*64}svh)`}}>
 {chapterStarts.map((n,i)=><i key={i} id={"album-"+i} className="chapter-anchor" style={{top:n*64+"svh"}}/>)}
 <div className="notebook-desk"><div className="spiral-book" aria-label="Life in frames">
   <Paper page={left} side="left"/><Paper page={right} side="right"/>
   {from!==null&&<div key={from+"-"+page} className={"turning-leaf "+(forward?"advance":"rewind")} aria-hidden="true" inert><div className="leaf-front"><Paper page={forward?from:page} side="right" preview/></div><div className="leaf-back"><Paper page={forward?page:from} side="left" preview/></div></div>}
   <div className="wire-binding" aria-hidden="true">{Array.from({length:14},(_,i)=><i key={i}/>)}</div>
 </div><nav className="book-pagination" aria-label="Notebook pages"><button aria-label="Previous spread" disabled={!page} onClick={()=>jump(page-1)}>←</button><span aria-live="polite">{page+1} / {spreads.length}</span><button aria-label="Next spread" disabled={page===spreads.length-1} onClick={()=>jump(page+1)}>→</button></nav></div>
 </article>;
}
