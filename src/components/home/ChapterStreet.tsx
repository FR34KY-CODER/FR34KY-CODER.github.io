"use client";

import React from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight } from "lucide-react";
import { useCargo } from "./RideCargo";
import { useRole } from "@/context/RoleContext";
import { TransitionLink } from "@/components/chrome/TransitionLink";
import { useHorizontalScene } from "@/hooks/useHorizontalScene";
import { ScrollDrivenCyclist,type BicycleRig } from "./ScrollDrivenCyclist";

import { ProjectIndex } from "./ProjectIndex";
import { SceneIndex } from "./SceneIndex";

export function ChapterStreet() {
  const {bags,count,collect}=useCargo();
  const { activeRole, setDevMood, setStageMode, setHoverInfo, setDockVisible } = useRole();
  const bicycle=React.useRef<BicycleRig>(null);
  const { sectionRef, viewportRef, trackRef, advance, position, last } = useHorizontalScene({
    onTravel: (_travel, rotation) => {
      bicycle.current?.ride(rotation*2.1);
      const scene=sectionRef.current, rider=scene?.querySelector(".ride-wheel")?.closest("svg")?.getBoundingClientRect();
      if(!scene||!rider||scene.getBoundingClientRect().top>innerHeight*.75)return;
      const houses=Array.from(scene.querySelectorAll(".storefront"));
      const reached=houses.filter(h=>h.getBoundingClientRect().left<rider.right+35).length;
      if(reached>0)collect(reached);
    },
    onActiveChange: (active) => {
      if (active) {
        collect(1);setStageMode("street");
        setDockVisible(true);
        setDevMood("bicycle");
      }
    },
  });
  React.useEffect(()=>{
    if(!count||matchMedia("(prefers-reduced-motion:reduce)").matches)return;
    const scene=sectionRef.current;
    const tag=scene?.querySelectorAll<HTMLElement>(".house-skill")[count-1];
    const cargo=scene?.querySelector(".rider-cargo");
    if(!scene||!tag||!cargo)return;
    const from=tag.getBoundingClientRect(),to=cargo.getBoundingClientRect(),bounds=scene.getBoundingClientRect();
    const mark=document.createElement("span");mark.className="skill-in-flight";mark.textContent=tag.textContent;
    mark.setAttribute("aria-hidden","true");
    mark.style.left=from.left-bounds.left+"px";mark.style.top=from.top-bounds.top+"px";scene.append(mark);
    const dx=to.left-from.left,dy=to.top-from.top;
    const motion=mark.animate([{transform:"translate(0,0)"},{transform:`translate(${dx*.45}px,${dy*.4-38}px)`,offset:.45},{transform:`translate(${dx}px,${dy}px) scale(.7)`,opacity:0}],{duration:640,easing:"ease-in-out"});
    motion.onfinish=()=>mark.remove();
    return ()=>{motion.cancel();mark.remove();};
  },[count,sectionRef]);
  return (
    <>
    <section id="the-street" ref={sectionRef} data-paper="" className="motion-scene street-scene" aria-labelledby="street-title">
      <div className="street-sky ride-sky" aria-hidden="true"><span className="ride-sun"/><div className="ride-ridge"/><div className="ride-towers">{Array.from({length:32},(_,i)=><i key={i} style={{height:(22+(i*17)%67)+"%"}}/>)}</div><div className="ride-trees">{Array.from({length:22},(_,i)=><i key={i}/>)}</div><div className="city-birds"><i/><i/><i/></div></div>
      <div className="scene-heading">
        <p className="scene-eyebrow">Project archive</p>
        <h2 id="street-title">Project street<span>.</span></h2>
        <TransitionLink href="/work" className="underline underline-offset-4">Project archive ↗</TransitionLink>
        <div className="scene-controls">
          <button disabled={position === 0} onClick={() => advance(-1)} aria-label="Previous projects"><ArrowLeft size={18} /></button>
          <span>Project {position + 1} of {bags.length}</span>
          <button disabled={position === last} onClick={() => advance(1)} aria-label="Next projects"><ArrowRight size={18} /></button>
        </div>
      </div>
      <div ref={viewportRef} className="scene-viewport street-viewport" tabIndex={0} aria-label="Project storefronts">
        <div ref={trackRef} className="scene-track street-track">
          {bags.map(({project,house,skills},i) => (
            <div key={project.slug} className={"storefront-lot house-"+house} data-collected={count>i}>
              <TransitionLink
                href={`/work/${project.slug}`}
                data-scene-item=""
                data-shop=""
                data-cursor-label="VIEW" data-insight={project.summary}
                className={`storefront storefront--${project.shopTone}`}
                data-matching={activeRole !== "all" && project.roles.includes(activeRole)}
                onMouseEnter={() =>
                  setHoverInfo({
                    badge: project.isClientEngagement
                      ? "CLIENT ENGAGEMENT · IDEA & IMPACT"
                      : `${project.category.toUpperCase()}`,
                    title: project.title,
                    detail: `${project.headlineMetric.value} — ${project.summary}`,
                  })
                }
                onMouseLeave={() => setHoverInfo(null)}
              >
                <div className="house-roof" aria-hidden="true"/><div className="storefront-upper" aria-hidden="true"><i/><i/><i/></div>
                <div className="storefront-sign"><h3>{project.title}</h3><ArrowUpRight size={16}/></div>
                <div className="storefront-awning" aria-hidden="true"/>
                <div className="storefront-ground"><div className="storefront-window"><span className="house-skill">{skills.length ? skills.slice(0,2).join(" / ") : project.category}</span><small>{skills.length} skills</small></div><div className="storefront-door" aria-hidden="true"><i/><b/></div></div>
              </TransitionLink>
              <div className="street-lamp" aria-hidden="true"><i /></div>
            </div>
          ))}
        </div>
      </div>
      {/* Asphalt Street Road Strip */}
      <div className="street-road" aria-hidden="true" />

      {/* Anatomical 2D Anime Developer Cyclist — High z-index riding directly on the road */}
      <div
        className="pointer-events-none absolute bottom-[18px] z-30 w-[170px] sm:w-[210px] aspect-square drop-shadow-xl "
        style={{
          left: "calc(6% + var(--street-progress, 0) * 26%)",
        }}
        aria-label="Anime Developer riding commuter bicycle across The Street"
      >
        <div className="rider-cargo" aria-live="polite">{count>0 && count+" / "+bags.length+" bags"}</div><ScrollDrivenCyclist ref={bicycle} className="w-full h-full" />
      </div>
    </section>
    <SceneIndex title="Project index"><ProjectIndex /></SceneIndex>
    </>
  );
}

