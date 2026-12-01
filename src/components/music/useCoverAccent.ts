import {useEffect,useState} from "react";

type RGB=[number,number,number];
const fallback={accent:"#edc3ab",first:"#664856",second:"#3b465a",third:"#996749"};
const hex=(rgb:RGB,lift=0)=>"#"+rgb.map(v=>Math.round(v+(255-v)*lift).toString(16).padStart(2,"0")).join("");
function palette(pixels:Uint8ClampedArray){
 const bins=new Map<number,{count:number;sum:RGB}>();
 for(let i=0;i<pixels.length;i+=4){
  if(pixels[i+3]<128)continue;
  const r=pixels[i],g=pixels[i+1],b=pixels[i+2];
  const key=(r>>5)*64+(g>>5)*8+(b>>5);
  const bin=bins.get(key)??{count:0,sum:[0,0,0] as RGB};
  bin.count++;bin.sum[0]+=r;bin.sum[1]+=g;bin.sum[2]+=b;bins.set(key,bin);
 }
 const colors=Array.from(bins.values(),bin=>({rgb:bin.sum.map(v=>v/bin.count) as RGB,count:bin.count}));
 if(!colors.length)return fallback;
 const chosen:RGB[]=[];
 for(let n=0;n<3;n++){
  let best=colors[0],score=-1;
  for(const entry of colors){
   const rgb=entry.rgb,chroma=Math.max(...rgb)-Math.min(...rgb);
   const separation=chosen.length?Math.min(...chosen.map(c=>Math.hypot(c[0]-rgb[0],c[1]-rgb[1],c[2]-rgb[2]))):1;
   const weight=Math.sqrt(entry.count)*(1+chroma/60)*separation;
   if(weight>score){best=entry;score=weight;}
  }
  chosen.push(best.rgb);
 }
 return {accent:hex(chosen[0],.38),first:hex(chosen[0]),second:hex(chosen[1]),third:hex(chosen[2])};
}

export function useCoverAccent(url:string){
 const [colors,setColors]=useState(fallback);
 useEffect(()=>{
  let live=true;
  const img=new Image();img.crossOrigin="anonymous";
  img.onload=()=>{
   if(!live)return;
   const canvas=document.createElement("canvas");canvas.width=canvas.height=24;
   const ctx=canvas.getContext("2d");if(!ctx)return;
   try{ctx.drawImage(img,0,0,24,24);setColors(palette(ctx.getImageData(0,0,24,24).data));}
   catch{setColors(fallback);}
  };
  img.onerror=()=>{if(live)setColors(fallback);};
  img.src=url;return ()=>{live=false;};
 },[url]);
 return colors;
}
