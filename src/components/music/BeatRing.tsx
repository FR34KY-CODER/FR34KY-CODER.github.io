"use client";
import {useEffect,useRef,type RefObject} from "react";

export function BeatRing({analyser,playing}:{analyser:RefObject<AnalyserNode|null>;playing:boolean}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext("2d");if(!ctx||!el)return;
  const reduced=matchMedia("(prefers-reduced-motion:reduce)");
  const bands=new Uint8Array(512);
  let frame=0,last=0;
  function draw(now:number){
   frame=0;if(document.hidden)return;
   if(now-last>=32||!last){
    last=now;const node=analyser.current;
    if(playing&&node&&!reduced.matches)node.getByteFrequencyData(bands);else bands.fill(0);
    const bass=(bands[2]+bands[3]+bands[4])/765;
    ctx!.clearRect(0,0,160,160);ctx!.lineWidth=2.8;ctx!.strokeStyle="rgba(255,244,237,.92)";
    ctx!.beginPath();
    for(let i=0;i<=128;i++){
     const theta=i*Math.PI/64;
     const band=Math.round(3+Math.pow(Math.abs(Math.sin(theta/2)),1.8)*106);
     const radius=45+7*bass+bands[band]/255*18;const x=80+radius*Math.cos(theta),y=80+radius*Math.sin(theta);
     if(i)ctx!.lineTo(x,y);else ctx!.moveTo(x,y);
    }
    ctx!.closePath();ctx!.stroke();
   }
   if(playing&&!reduced.matches)frame=requestAnimationFrame(draw);
  }
  const restart=()=>{cancelAnimationFrame(frame);last=0;draw(performance.now());};
  restart();document.addEventListener("visibilitychange",restart);reduced.addEventListener("change",restart);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",restart);reduced.removeEventListener("change",restart);};
 },[analyser,playing]);
 return <canvas className="beat-ring" width={160} height={160} ref={canvas} aria-hidden="true"/>;
}
