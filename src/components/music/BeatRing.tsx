"use client";
import {useEffect,useRef,type RefObject} from "react";

export function BeatRing({analyser,playing,spectrum=false,color}:{analyser:RefObject<AnalyserNode|null>;playing:boolean;spectrum?:boolean;color:string}){
 const canvas=useRef<HTMLCanvasElement>(null);
 useEffect(()=>{
  const el=canvas.current,ctx=el?.getContext("2d");
  if(!ctx||!el)return;
  const reduce=matchMedia("(prefers-reduced-motion:reduce)");
  const bins=new Uint8Array(512),levels=new Float32Array(48);
  let frame=0,last=-100,bassFloor=0,kick=0;
  function draw(now:number){
   if(document.hidden)return;
   if(now-last>=32){
    last=now;
    if(playing&&!reduce.matches)analyser.current?.getByteFrequencyData(bins);else bins.fill(0);
    levels.forEach((v,i)=>{
     const bin=Math.round(2*Math.pow(175,i/(levels.length-1)));
     const sample=(bins[bin-1]+bins[bin]+bins[bin+1])/765;
     levels[i]=v+(sample-v)*(sample>v?.72:.3);
    });
    const bass=(levels[1]+levels[4]+levels[8])/3;
    bassFloor+=(bass-bassFloor)*.075;
    kick=Math.max(kick*.72,Math.min(1,Math.max(0,bass-bassFloor)*3.8));
    const c=ctx!,w=el!.width,h=el!.height;
    c.clearRect(0,0,w,h);c.strokeStyle=color;c.fillStyle=color;
    if(spectrum){
     const step=w/(levels.length-1);
     const y=(i:number)=>h-3-levels[i]*h*.9;
     c.beginPath();c.moveTo(0,h);c.lineTo(0,y(0));
     levels.forEach((_,i)=>{if(i+1<levels.length)c.quadraticCurveTo(i*step,y(i),(i+.5)*step,(y(i)+y(i+1))/2);});
     c.lineTo(w,y(levels.length-1));c.lineTo(w,h);c.closePath();
     const gradient=c.createLinearGradient(0,0,0,h);gradient.addColorStop(0,color);gradient.addColorStop(1,color+"22");c.fillStyle=gradient;c.fill();
    }else{
     for(let layer=0;layer<5;layer++){
      c.globalAlpha=.26+layer*.14;c.lineWidth=1.35;c.beginPath();
      for(let i=0;i<=180;i++){
       const a=i*Math.PI/90, u=(1-Math.cos(a))*21;
       const j=Math.floor(u),v=levels[j]+(levels[j+1]-levels[j])*(u-j);
       const ripple=Math.sin(a*3+layer*.73+now*.0026);
       const r=46+layer*1.2+kick*8+v*v*(9+11*ripple)+bass*2;
       const x=80+r*Math.cos(a),y=80+r*Math.sin(a);if(i)c.lineTo(x,y);else c.moveTo(x,y);
      }
      c.closePath();c.stroke();
     }
     c.globalAlpha=1;
    }
   }
   if(playing&&!reduce.matches)frame=requestAnimationFrame(draw);
  }
  function restart(){cancelAnimationFrame(frame);last=-100;draw(performance.now());}
  restart();document.addEventListener("visibilitychange",restart);reduce.addEventListener("change",restart);
  return ()=>{cancelAnimationFrame(frame);document.removeEventListener("visibilitychange",restart);reduce.removeEventListener("change",restart);};
 },[analyser,playing,spectrum,color]);
 return <canvas aria-hidden="true" ref={canvas} className={spectrum?"record-spectrum":"beat-ring"} width={spectrum?600:160} height={spectrum?84:160}/>;
}
