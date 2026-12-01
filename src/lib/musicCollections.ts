"use client";
import {useSyncExternalStore} from "react";

type Collection = {name:string; songs:string[]};
export type Mood={id:string;name:string;genre:string;tone:string;songs:string[]};
type Library = {moods?:Mood[];queue:string[]; favourites:string[]; playlists:Collection[]};
const key="portfolio.music.collections.v1";
const empty:Library={queue:[],favourites:[],playlists:[]};
let cached=empty, serialized:string|null=null;

export function readLibrary():Library {
  try {
    const raw=localStorage.getItem(key);
    if(raw!==serialized){
      const value=raw?JSON.parse(raw):empty;
      cached=Array.isArray(value.queue)&&Array.isArray(value.favourites)&&Array.isArray(value.playlists)?value:empty;
      serialized=raw;
    }
  } catch { /* Keep the in-memory library when storage is unavailable. */ }
  return cached;
}
export function updateLibrary(change:(library:Library)=>Library){
  cached=change(readLibrary());
  try {const raw=JSON.stringify(cached);localStorage.setItem(key,raw);serialized=raw;} catch {}
  window.dispatchEvent(new Event(key));
}
function subscribe(listener:()=>void){
  window.addEventListener(key,listener);window.addEventListener("storage",listener);
  return ()=>{window.removeEventListener(key,listener);window.removeEventListener("storage",listener);};
}
export function useMusicLibrary(){return useSyncExternalStore(subscribe,readLibrary,()=>empty);}
