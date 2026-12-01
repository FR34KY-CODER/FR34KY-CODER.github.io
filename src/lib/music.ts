import seeds from "@/data/playback.json";
import downloads from "@/data/downloads.json";

export type Track=(typeof seeds)[number] & {disc?:number;number?:number};
export const sleeve="/images/record-sleeve.svg";
export const normalize=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLocaleLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
const identity=(t:Track)=>normalize(t.artist)+"|"+normalize(t.title);
const audioReleaseBase=(process.env.NEXT_PUBLIC_AUDIO_RELEASE_BASE||"").replace(/\/+$/,"");
export function resolveTrackSrc(src:string){
 if(audioReleaseBase && src.startsWith("/music/downloads/")){
  return `${audioReleaseBase}/${src.slice("/music/downloads/".length)}`;
 }
 return src;
}
const imported:Track[]=downloads.map(t=>({...t,src:resolveTrackSrc(t.src),art:t.art||sleeve}));
const identities=new Set(imported.map(identity)),urls=new Set(imported.map(t=>t.src));
export const library:Track[]=[...imported,...seeds.filter(t=>!urls.has(t.src)&&!identities.has(identity(t)))];
export const clock=(n:number)=>Math.floor(n/60)+":"+String(Math.floor(n%60)).padStart(2,"0");
export function playTrack(index:number,order:number[]){
 window.dispatchEvent(new CustomEvent("portfolio:play",{detail:{index,order}}));
}
