"use client";
import Image from "next/image";
import {useEffect,useRef,useState} from "react";

export function PosterDrum({titles,paused,onOpen,posterSource}:{titles:string[][];paused:boolean;onOpen:(title:string[], trigger:HTMLElement)=>void;posterSource:(key:string)=>string}){
  const host=useRef<HTMLDivElement>(null);
  const drive=useRef<(delta:number)=>void>(()=>{});
  const pausedRef=useRef(paused);
  useEffect(()=>{pausedRef.current=paused;drive.current(0);},[paused]);
  const [center,setCenter]=useState(0);
  useEffect(()=>{
    const el=host.current;
    if(!el || !titles.length)return;
    const reduced=matchMedia("(prefers-reduced-motion: reduce)");
    let pos=0,target=0,frame=0,last=0,visible=false,drag:number|null=null,start=0,origin=0,moved=false;
    const paint=(now:number)=>{
      frame=0;
      const dt=Math.min(50,now-(last||now));last=now;
      const drift=!pausedRef.current&&!reduced.matches&&drag===null;
      if(drift)target+=dt/4200;
      pos=reduced.matches?target:pos+(target-pos)*(1-Math.exp(-dt/65));
      if(Math.abs(pos-target)<.001)pos=target;
      const nearest=Math.round(pos);
      setCenter(nearest);
      el.style.setProperty("--drum-pos",String(pos));
      if(visible&&!document.hidden&&(drift||pos!==target))schedule();
    };
    function schedule(){if(!frame && visible&&!document.hidden)frame=requestAnimationFrame(paint);}
    drive.current=(delta)=>{target+=delta;last=0;schedule();};
    function wheel(e:WheelEvent){
      if(pausedRef.current || e.ctrlKey || e.metaKey)return;
      const delta=Math.abs(e.deltaX)>Math.abs(e.deltaY)?e.deltaX:e.deltaY;
      if(!delta)return;
      e.preventDefault();target+=delta*(e.deltaMode===1?16:e.deltaMode===2?el!.clientWidth:1)/210;schedule();
    }
    const leave=()=>schedule();
    function down(e:PointerEvent){drag=e.pointerId;start=e.clientX;origin=target;moved=false;}
    function move(e:PointerEvent){if(drag!==e.pointerId)return;const dx=e.clientX-start;if(Math.abs(dx)>6){moved=true;el!.setPointerCapture(e.pointerId);target=origin-dx/160;schedule();}}
    function up(){drag=null;schedule();}
    function click(e:MouseEvent){if(moved){e.preventDefault();e.stopPropagation();moved=false;}}
    const io=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible){last=0;schedule();}});io.observe(el);
    el.addEventListener("wheel",wheel,{passive:false});el.addEventListener("pointerleave",leave);
    el.addEventListener("pointerdown",down);el.addEventListener("pointermove",move);el.addEventListener("pointerup",up);el.addEventListener("pointercancel",up);el.addEventListener("click",click,true);
    el.addEventListener("focusout",schedule); document.addEventListener("visibilitychange",schedule);
    return ()=>{io.disconnect();cancelAnimationFrame(frame);el.removeEventListener("wheel",wheel);el.removeEventListener("pointerleave",leave);el.removeEventListener("pointerdown",down);el.removeEventListener("pointermove",move);el.removeEventListener("pointerup",up);el.removeEventListener("pointercancel",up);el.removeEventListener("click",click,true);el.removeEventListener("focusout",schedule);document.removeEventListener("visibilitychange",schedule);};
  },[titles.length]);
  return <div className="drum-shell"><div className="poster-drum" ref={host} tabIndex={0} role="region" aria-label="Rotating poster gallery" onKeyDown={e=>{
    if(e.key==="ArrowLeft"||e.key==="ArrowRight"){e.preventDefault();drive.current(e.key==="ArrowLeft"?-1:1);}
  }}><div className="drum-axis">{Array.from({length:9},(_,i)=>{
    const slot=center+i-4, title=titles[((slot%titles.length)+titles.length)%titles.length];
    return <button key={slot} className="drum-panel" style={{"--slot":slot} as React.CSSProperties} tabIndex={slot===center?0:-1} onClick={e=>{drive.current(slot-Number(host.current?.style.getPropertyValue("--drum-pos")||0));onOpen(title,e.currentTarget);}}>
      <Image src={posterSource(title[1])} width={240} height={360} alt="" draggable={false}/><strong>{title[0]}</strong><small>{title[3]} · {title[4]}</small>
      <span className="drum-note">{title[5]}</span></button>;
  })}</div></div><div className="drum-controls"><button aria-label="Previous poster" onClick={()=>drive.current(-1)}>←</button><button aria-label="Next poster" onClick={()=>drive.current(1)}>→</button></div></div>;
}
