"use client";

import {useState,useRef,useEffect,useCallback} from "react";
import Image from "next/image";
import Link from "next/link";
import {ArrowDownRight,ArrowUpRight,Workflow,Database,FlaskConical,Braces,Pause,Play} from "lucide-react";
import { SignalVolume, stringColors, type Thread } from "./SignalVolume";
import {useCatalog} from "@/context/Catalog";
import {PROJECTS} from "@/data/projects";
import {ROLES} from "@/data/roles";

const branches=[
 {label:"Client work",title:"Celebal Technologies",meta:"Current role · Dec 2025–present",role:"ai",icon:Workflow,detail:"AI & Data Science Engineer across four client engagements, from retail diagnostics and semantic discovery to autonomous transactions and data quality.",projects:PROJECTS.filter(p=>p.isClientEngagement)},
 {label:"Open source",title:"Databricks ORDM",meta:"Industry Solutions · Retail",role:"ds",icon:Database,detail:"I built the retail inventory model and margin use case, generated synthetic data, tested it, and developed 12 early metric views for the Open Retail Data Model.",projects:PROJECTS.filter(p=>p.slug==="open-retail-data-model")},
 {label:"AI & ML",title:"Applied intelligence",meta:"Research · Machine learning",role:"ml",icon:FlaskConical,detail:"Legal retrieval and summarization at LNMIIT’s LICAI Lab, vision-based traffic control, and predictive modeling across tabular and language data.",projects:PROJECTS.filter(p=>["lexnext-ai","adaptive-traffic","ml-predictive-suite","gyastro"].includes(p.slug))},
 {label:"Software",title:"Software systems",meta:"Backend · Developer tools",role:"backend",icon:Braces,detail:"An asynchronous booking engine, a rules-driven application marketplace, and a local GPU workspace for generating websites.",projects:PROJECTS.filter(p=>["async-booking-api","uniapply","site-engineer"].includes(p.slug))},
] as const;


const inventorySteps = [
 { title: "Inventory model", detail: "I co-developed the inventory model and documented how retail records relate to one another." },
 { title: "Synthetic data", detail: "I generated retail sample data for the Balancing Margin & Volume use case." },
 { title: "SQL validation", detail: "I tested the model with SQL assertions and validation notebooks." },
 { title: "12 metric views", detail: "I built 12 early metric views over 11 Gold tables for retail margin and volume analysis." },
];

export function ChapterTwoSides(){
 const {city,projects}=useCatalog();
 const section=useRef<HTMLElement>(null),stage=useRef<HTMLDivElement>(null);
 const progress=useRef(0),active=useRef(0);
 const [selected,setSelected]=useState(0),[paused,setPaused]=useState(false),[picked,setPicked]=useState<Thread|null>(null);
 const turn=useCallback((value:number)=>{
   const whole=Math.floor(value),fraction=value-whole;
   value=whole+Math.max(0,(fraction-.48)/.52);
   const previous=progress.current;
   progress.current=value;
   stage.current?.style.setProperty("--departure",String(Math.max(0,value-3)));
   const from=stage.current?.dataset.roadFrom;
   if(from!==undefined&&(value<Number(from)-.02||value<previous-.002))delete stage.current!.dataset.roadFrom;
   const index=stage.current?.dataset.roadFrom!==undefined?Number(stage.current.dataset.roadFrom):Math.min(3,Math.round(value));
   if(index!==active.current){active.current=index;setSelected(index);setPicked(null);}
   stage.current?.dispatchEvent(new Event("graph-turn"));
 },[]);
 function travel(){return (section.current?.offsetHeight??0)-(stage.current?.offsetHeight??0);}
 useEffect(()=>{
   let frame=0;
   function update(){frame=0;const length=travel();if(length>1 && section.current)turn(Math.min(4,Math.max(0,-section.current.getBoundingClientRect().top*4/length)));}
   function schedule(){if(!frame)frame=requestAnimationFrame(update);}
   function restore() {
     const match = /^#graph-([0-3])-([0-3])-(\d{1,4})$/.exec(location.hash);
     if (!match || !section.current) return;
     const index = Number(match[1]);
     const top = section.current.getBoundingClientRect().top + window.scrollY;
     window.scrollTo({top: top + Math.max(0,travel()) * index / 4, behavior:"instant"});
     turn(index);
     setPicked({arm:Number(match[2]),fiber:Number(match[3])});
   }
   const observer=new ResizeObserver(()=>{if(stage.current)stage.current.style.setProperty("--stage-height",stage.current.offsetHeight+"px");schedule();});
   if(stage.current)observer.observe(stage.current);
   update();restore();window.addEventListener("hashchange",restore);window.addEventListener("scroll",schedule,{passive:true});window.addEventListener("resize",schedule);
   return ()=>{observer.disconnect();window.removeEventListener("hashchange",restore);cancelAnimationFrame(frame);window.removeEventListener("scroll",schedule);window.removeEventListener("resize",schedule);};
 },[turn]);
 function choose(index:number){
   stopStreet();
   if(stage.current)delete stage.current.dataset.roadFrom;
   const distance=travel();
   if(distance>1 && section.current)window.scrollTo({top:window.scrollY+section.current.getBoundingClientRect().top+distance*index/4,behavior:"instant"});
   turn(index);setPicked(null);
 }
 // A route restoration or pin refresh can interrupt native smooth scrolling.
 // Follow the street's measured document position through the handoff.
 const streetFrame=useRef(0);
 const stopStreet=useCallback(()=>cancelAnimationFrame(streetFrame.current),[]);
 useEffect(()=>{
   window.addEventListener("wheel",stopStreet,{passive:true});
   window.addEventListener("touchstart",stopStreet,{passive:true});
   window.addEventListener("keydown",stopStreet);
   return ()=>{stopStreet();window.removeEventListener("wheel",stopStreet);window.removeEventListener("touchstart",stopStreet);window.removeEventListener("keydown",stopStreet);};
 },[stopStreet]);
 function rideToStreet(event:React.MouseEvent<HTMLAnchorElement>){
   const street=document.getElementById("the-street");
   if(!street || !stage.current || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)return;
   event.preventDefault();
   stopStreet();
   stage.current.dataset.roadFrom=String(selected);
   const start=scrollY, began=performance.now();
   const reduced=matchMedia("(prefers-reduced-motion: reduce)").matches;
   function advance(now:number){
     const anchor=street!.parentElement?.classList.contains("pin-spacer")?street!.parentElement:street!;
     const target=window.scrollY+anchor.getBoundingClientRect().top;
     const t=reduced?1:Math.min(1,(now-began)/700);
     const eased=t*t*(3-2*t);
     window.scrollTo({top:start+(target-start)*eased,behavior:"instant"});
     if(t<1)streetFrame.current=requestAnimationFrame(advance);
   }
   streetFrame.current=requestAnimationFrame(advance);
 }
 function pick(t:Thread){setPicked(t);}
 const current=branches[selected],role=ROLES[current.role];
 const extra=projects.filter(p=>!PROJECTS.some(base=>base.slug===p.slug)).filter(p=>
   selected===0?p.isClientEngagement:selected===1?Boolean(p.githubUrl):p.roles.includes(current.role));
 const group=[...current.projects,...extra];
 function evidence(t:Thread){
   if(selected===1 && t.fiber<10) return {...inventorySteps[t.arm],project:group[0]};
   const index=t.fiber>=10?t.fiber-10:t.arm;
   const project=group[index%group.length];
   return {title:project.title,detail:project.headlineMetric.label,project};
 }
 const insight=picked?evidence(picked):null;
 const signature=(thread:Thread)=>`#graph-${selected}-${thread.arm}-${thread.fiber}`;
 const caseHash=signature(picked??{arm:0,fiber:0});
 function remember(){window.history.replaceState(window.history.state,"",caseHash);}
 useEffect(()=>{
   function dismiss(e:KeyboardEvent){if(e.key==="Escape")setPicked(null);}
   window.addEventListener("keydown",dismiss);
   return ()=>window.removeEventListener("keydown",dismiss);
 },[]);
 return <section id="two-sides" data-night="" className="signal-journey" ref={section} aria-labelledby="hero-title">
 <div className="signal-stage swarm-stage" ref={stage} style={{"--signal":stringColors[selected]} as React.CSSProperties}>
 <SignalVolume stage={stage} progress={progress} paused={paused} picked={picked} nameFor={t=>evidence(t).title} onPick={pick}/>
 <header className="signal-identity"><p className="atlas-label">AI &amp; Data Science Engineer · Celebal · {city}</p><h1 id="hero-title">Ojasvi Goyal<span>.</span></h1>
 <Link href="/work">Work <ArrowUpRight size={14}/></Link> <a href="#the-street" onClick={rideToStreet}>Project Street <ArrowDownRight size={14}/></a> <a href="#under-the-hood">Experience <ArrowDownRight size={14}/></a><button className="orbit-toggle" onClick={()=>setPaused(!paused)} aria-label={paused?"Resume string motion":"Pause string motion"}>{paused?<Play size={14}/>:<Pause size={14}/>}</button></header>
 <nav className="signal-branches" aria-label="Portfolio branches">{branches.map(({label},i)=><button key={label} style={{"--node":stringColors[i]} as React.CSSProperties} aria-pressed={selected===i} aria-controls="atlas-evidence" onClick={()=>choose(i)}><span className="branch-key" aria-hidden="true">{String(i+1).padStart(2,"0")}</span>{label}</button>)}</nav>
 <div className="signal-foot"><Image className="graph-avatar" src={'/images/avatars/avatar-'+current.role+'.webp'} width={100} height={105} alt={role.title+" avatar"}/>
 <article id="atlas-evidence" aria-live="polite" aria-label={current.label}><p className="atlas-label">{current.meta}</p>
 <h2>{insight?insight.title:selected===0?<Image src="/images/celebal-wordmark.webp" width={155} height={52} alt={current.title} priority/>:current.title}</h2>
 <p className="signal-brief">{insight?insight.detail:current.detail}</p></article>
 <div className="signal-actions">
 {insight || selected===1 ? <Link className="signal-profile" onClick={remember} href={'/work/'+(insight?.project.slug??group[0].slug)+caseHash}>Open case study <ArrowUpRight size={15}/></Link>
 : <Link className="signal-profile" href={selected===0?'/work?role=client':'/work?role='+current.role}>{selected===0?'Explore client work':'Explore '+role.shortLabel+' work'} <ArrowUpRight size={15}/></Link>}
 <details key={selected} className="signal-cases"><summary>{selected===1?'Contribution details':'Projects ('+group.length+')'}</summary><ul>
 {(selected===1?[...inventorySteps.map((step,arm)=>({title:step.title,thread:{arm,fiber:0}})),...extra.map((p,i)=>({title:p.title,thread:{arm:0,fiber:11+i}}))]:
 group.map((p,i)=>({title:p.title,thread:{arm:i%4,fiber:i<4?0:10+i}}))).map(({title,thread})=><li key={title}><button onClick={e=>{const menu=e.currentTarget.closest("details");menu?.removeAttribute("open");menu?.querySelector("summary")?.focus();pick(thread);}}>{title}</button></li>)}</ul></details>
 {picked && <button className="atlas-dismiss" onClick={()=>setPicked(null)}>Close detail</button>}</div></div>
 </div></section>;
}
