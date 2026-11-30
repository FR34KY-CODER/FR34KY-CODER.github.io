import {seedFilms,seedSeries} from "@/app/co-curricular/screen";
import cast from "@/data/screen-cast.json";
import ratings from "@/data/anime-ratings.json";
import playback from "@/data/playback.json";
import {chapters,guides} from "@/data/life";

const words=(s:string)=>s.normalize("NFKD").replace(/\p{M}/gu,"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim();
type Entry={title:string; text:string; href:string; kind:string; aliases?:string[]};
export function archiveIndex(movies:string[][],series:string[][],tracks:typeof playback){
  const entries:Entry[]=[];
  for(const t of [...seedFilms,...movies,...seedSeries,...series]){
    const actors=(cast as Record<string,string>)[t[2]];
    entries.push({title:t[0],kind:"screen",href:"https://www.imdb.com/title/"+t[2]+"/",
      text:[t[0]+" ("+t[3]+")",t[4],t[5],actors&&"Cast: "+actors].filter(Boolean).join(". ")});
  }
  for(const t of tracks)entries.push({title:t.title,kind:"music",href:t.url||"/co-curricular#listening",aliases:[t.artist,t.album].filter(Boolean),
    text:[t.title+" by "+(t.credit||t.artist),t.album,t.year,t.seconds&&Math.floor(t.seconds/60)+":"+String(t.seconds%60).padStart(2,"0")].filter(Boolean).join(" · ")});
  for(const a of [...ratings.highest,...ratings.ovas])entries.push({title:a.title,kind:"anime",href:a.url,
    text:[a.title,a.format,a.year,a.episodes&&a.episodes+" episodes",a.genres.join(", "),"Ojasvi’s score: "+a.score+"/100"].filter(Boolean).join(" · ")});
  chapters.forEach((c,i)=>entries.push({title:c.name,kind:"life",aliases:[["celebal","team outings"],["bike","bikes","motorcycle"],["college","lnmiit"],["graduation","convocation"]][i],text:guides[i][1],href:"/life#album-"+i}));
  return entries;
}
export function archiveAnswer(input:string,entries:Entry[]){
  const q=words(input), padded=" "+q+" ";
  const kind=/\b(anime|ova)\b/.test(q)?"anime":/\b(song|album|track|singer)\b/.test(q)?"music":/\b(film|movie|series|cast|starred)\b/.test(q)?"screen":"";
  const matches=entries.filter(e=>!kind||e.kind===kind).map(e=>{
    const title=words(e.title), keys=[title,...(e.aliases||[]).map(words)];
    const scores=keys.map((k,i)=>{
      if(!k)return 0;
      if(k===q)return 1000+k.length;
      if(padded.includes(" "+k+" ") && !(["from","it","one","you","dark"].includes(k)&&!kind&&q!==k))return k.length+(i===0?20:0);
      return 0;
    });
    return {entry:e,score:Math.max(...scores)};
  }).filter(m=>m.score>0).sort((a,b)=>b.score-a.score);
  if(!matches.length)return;
  const top=matches.filter(m=>m.score===matches[0].score).slice(0,3).map(m=>m.entry);
  return {text:top.map(e=>e.text).join("\n"),links:top.map(e=>({label:e.title,href:e.href}))};
}
