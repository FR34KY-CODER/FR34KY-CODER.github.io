"use client";
import {useSyncExternalStore} from "react";

// Publish the room's canvas host after its route subtree has hydrated.
let host:HTMLDivElement|null=null;
const listeners=new Set<()=>void>();
export function registerRoomAura(node:HTMLDivElement|null){
 host=node;
 for(const notify of listeners)notify();
}
function subscribe(notify:()=>void){
 listeners.add(notify);
 return ()=>{listeners.delete(notify);};
}
export function useRoomAura(){
 return useSyncExternalStore(subscribe,()=>host,()=>null);
}
