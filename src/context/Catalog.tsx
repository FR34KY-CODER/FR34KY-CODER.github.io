"use client";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { PROJECTS, type ProjectCaseStudy } from "@/data/projects";
import {readImports} from "@/lib/deviceMusic";
import {library} from "@/lib/music";
type Catalog = {
  city: string;
  timezone: string;
  projects: ProjectCaseStudy[];
  movies: string[][];
  series: string[][];
  tracks: typeof library;
};
const empty: Catalog = {
  city: "Jaipur",
  timezone: "Asia/Kolkata",
  projects: [],
  movies: [],
  series: [],
  tracks: [],
};
const Context = createContext({
  ...empty,
  projects: PROJECTS,
  tracks: library,
  refresh: async () => {},
});
export function CatalogProvider({ children }: { children: ReactNode }) {
  const [imports,setImports]=useState<typeof library>([]);
  useEffect(()=>{
    let generation=0;
    function reload(){const id=++generation;void readImports().then(rows=>{if(id===generation)setImports(rows);}).catch(()=>{});}
    reload();window.addEventListener("portfolio:imports",reload);return ()=>{generation++;window.removeEventListener("portfolio:imports",reload);};
  },[]);
  const [data, setData] = useState(empty);
  const refresh = useCallback(async () => {
    if (process.env.NEXT_PUBLIC_STATIC_CONTACT === "true") return;
    const res = await fetch("/api/manage?action=catalog", { method: "POST" });
    if (res.ok) setData(await res.json());
  }, []);
  useEffect(() => {
    void refresh().catch(() => {});
  }, [refresh]);
  const tracks=useMemo(()=>{
    const edits=new Map(imports.map(t=>[t.src,t]));
    const catalog=[...library,...data.tracks].map(t=>{
      const edit=edits.get(t.src);
      if(!edit)return t;
      return {...t,title:edit.title,artist:edit.artist,credit:edit.credit,album:edit.album,year:edit.year};
    });
    return catalog.concat(imports.filter(t=>t.src.startsWith("device:")));
  },[data.tracks,imports]);
  const value = useMemo(
    () => ({
      ...data,
      projects: [...PROJECTS, ...data.projects],
      tracks,
      refresh,
    }),
    [data, refresh, tracks],
  );
  return <Context.Provider value={value}>{children}</Context.Provider>;
}
export const useCatalog = () => useContext(Context);
