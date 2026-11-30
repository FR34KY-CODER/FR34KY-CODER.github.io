"use client";
import {forwardRef,useImperativeHandle,useRef} from "react";

export type BicycleRig={ride:(degrees:number)=>void};
const art="/images/avatars/bicycle/";
const hip={x:74,y:89}, bottomBracket={x:107,y:173};
const thighLength=57, shinLength=55, crankLength=14;
const deg=(x:number)=>x*180/Math.PI;

function pose(angle:number){
  const crankX=bottomBracket.x+crankLength*Math.cos(angle);
  const crankY=bottomBracket.y+crankLength*Math.sin(angle);
  const ankleX=crankX-5,ankleY=crankY-7;
  const dx=ankleX-hip.x,dy=ankleY-hip.y,d=Math.hypot(dx,dy);
  const along=(d*d+thighLength**2-shinLength**2)/(2*d);
  const bend=Math.sqrt(Math.max(0,thighLength**2-along**2));
  const kneeX=hip.x+(dx*along+dy*bend)/d,kneeY=hip.y+(dy*along-dx*bend)/d;
  // The joint coordinates and resting angles refer to the cutout artwork.
  return {
    thigh:`translate(${hip.x} ${hip.y}) rotate(${deg(Math.atan2(kneeY-hip.y,kneeX-hip.x))-52.5}) scale(${thighLength/144}) translate(-40 -23)`,
    shin:`translate(${kneeX} ${kneeY}) rotate(${deg(Math.atan2(ankleY-kneeY,ankleX-kneeX))-100.5}) scale(${shinLength/139}) translate(-46 -25)`,
    shoe:`translate(${ankleX-5} ${ankleY-7})`,
    crank:`translate(${bottomBracket.x} ${bottomBracket.y}) rotate(${deg(angle)-90})`,
    pedal:`translate(${crankX-9} ${crankY-1})`,
  };
}
function RiderLeg({far=false}:{far?:boolean}){
  const p=pose(far?Math.PI:0),shade=far?"far-":"";
  return <g data-leg={far?"far":"near"}>
    <image data-part="crank" transform={p.crank} href={art+"crank.webp"} x="-2.3" y="-2" width="4.6" height="18" preserveAspectRatio="none"/>
    <image data-part="pedal" transform={p.pedal} href={art+"pedal.webp"} width="18" height="7"/>
    <image data-part="shin" transform={p.shin} href={art+shade+"shin.webp"} width="77" height="182" preserveAspectRatio="none"/>
    <image data-part="thigh" transform={p.thigh} href={art+shade+"thigh.webp"} width="161" height="172" preserveAspectRatio="none"/>
    <image data-part="shoe" transform={p.shoe} href={art+shade+"shoe.webp"} width="30" height="15"/>
  </g>;
}
export const ScrollDrivenCyclist=forwardRef<BicycleRig,{className?:string}>(function ScrollDrivenCyclist({className=""},ref){
  const root=useRef<SVGSVGElement>(null);
  useImperativeHandle(ref,()=>({ride(degrees){
    const el=root.current;if(!el)return;
    el.style.setProperty("--spin",degrees+"deg");
    for(const leg of el.querySelectorAll("[data-leg]")){
      const p=pose(degrees*Math.PI/180+(leg.getAttribute("data-leg")==="far"?Math.PI:0));
      for(const part of leg.querySelectorAll("[data-part]")){
        part.setAttribute("transform",p[part.getAttribute("data-part") as keyof typeof p]);
      }
    }
  }}),[]);
  return <svg className={className} ref={root} viewBox="0 -61 240 278" role="img" aria-label="Ojasvi riding a bicycle">
    {[49,188].map(x=><image key={x} className="ride-wheel" href={art+"wheel.webp"} x={x-43} y={128} width="86" height="86" style={{transformBox:"fill-box",transformOrigin:"center"}}/>)}
    <RiderLeg far/>
    <image href={art+"frame.webp"} x="43" y="71" width="151" height="104" preserveAspectRatio="none"/>
    <image className="ride-wheel" href={art+"chainring.webp"} x="96" y="162" width="22" height="22" style={{transformBox:"fill-box",transformOrigin:"center"}}/>
    <RiderLeg/>
    <image href={art+"torso.webp"} x="35" y="-52" width="140" height="145" preserveAspectRatio="none"/>
  </svg>;
});
