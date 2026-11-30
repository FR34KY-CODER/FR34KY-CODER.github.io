"use client";

import React, { useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Cog, Code2 } from "lucide-react";
import { FACTORY_CRATES } from "@/data/factory";
import { ROLES } from "@/data/roles";
import { useRole } from "@/context/RoleContext";
import { useHorizontalScene } from "@/hooks/useHorizontalScene";

import { ModuleLibrary } from "./ModuleLibrary";
import {useCargo} from "./RideCargo";
import { SceneIndex } from "./SceneIndex";

export function ChapterFactory() {
  const {count,bags}=useCargo();
  const { activeRole, setDevMood, setStageMode, setHoverInfo, setDockVisible } = useRole();
  const { sectionRef, viewportRef, trackRef, advance, position, last } = useHorizontalScene({
    onActiveChange: (active) => {
      if (active) {
        setStageMode("factory");
        setDockVisible(true);
        setDevMood("graduation");
      }
    },
  });
  const [processed, setProcessed] = useState(0);

  useEffect(() => {
    const viewport = viewportRef.current;
    const track = trackRef.current;
    const section = sectionRef.current;
    if (!viewport || !track || !section) return;
    const media = window.matchMedia("(min-width: 1024px) and (min-height: 760px) and (prefers-reduced-motion: no-preference)");
    const items = Array.from(track.querySelectorAll<HTMLElement>(".factory-crate"));
    let centers: number[] = [];
    let previous = 0;
    const update = () => {
      let count = 0;
      items.forEach((item, index) => {
        const done = !media.matches || centers[index] - viewport.scrollLeft <= viewport.clientWidth / 2;
        if (item.dataset.processed !== String(done)) item.dataset.processed = String(done);
        if (done) count++;
      });
      if (count !== previous) {
        if (media.matches && count > previous) {
          section.querySelector(".factory-press-head")?.animate([{transform: "translateY(0)"}, {transform: "translateY(22px)", offset: 0.4}, {transform: "translateY(0)"}], {duration: 350, easing: "ease-out"});
        }
        previous = count;
        setProcessed(count);
      }
    };
    const measure = () => {
      centers = items.map(item => item.offsetLeft + item.offsetWidth / 2);
      update();
    };
    const resize = new ResizeObserver(measure);
    resize.observe(track);
    resize.observe(viewport);
    measure();
    viewport.addEventListener("scroll", update, {passive: true});
    media.addEventListener("change", update);
    return () => {
      viewport.removeEventListener("scroll", update);
      resize.disconnect();
      media.removeEventListener("change", update);
    };
  }, [sectionRef, viewportRef, trackRef]);

  const stamped = Math.ceil(processed / FACTORY_CRATES.length * count);
  return (
    <>
    <section id="the-factory" ref={sectionRef} data-night="" className="motion-scene factory-scene" aria-labelledby="factory-title">
      <div className="factory-windows" aria-hidden="true">{Array.from({length: 6}, (_, i) => <div key={i}>{Array.from({length: 15}, (_, j) => <i key={j} className={(i + j) % 7 === 0 ? "lit" : ""} />)}</div>)}</div>
      <div className="scene-heading">
        <p className="scene-eyebrow">Skills & tools</p>
        <h2 id="factory-title">The skills <em>factory.</em></h2>
        <div className="scene-controls">
          <button disabled={position === 0} onClick={() => advance(-1)} aria-label="Previous modules"><ArrowLeft size={18} /></button><span>Module {position + 1} of {FACTORY_CRATES.length}</span><button disabled={position === last} onClick={() => advance(1)} aria-label="Next modules"><ArrowRight size={18} /></button>
        </div>
      </div>
      <div className="factory-agents" aria-hidden="true"><span>Build</span><span>Inspect</span></div>
      <div className="factory-gantry" aria-hidden="true"><div className="factory-press"><div className="factory-press-head"><i /><i /><i /><div className="factory-piston" /><div className="factory-press-plate" /></div></div></div>
      <div className="factory-motor" aria-hidden="true"><Cog /><Cog /></div>
      <div ref={viewportRef} className="scene-viewport factory-viewport" tabIndex={0} aria-label="Skills and modules conveyor belt">
        <div ref={trackRef} className="scene-track factory-track">
          {FACTORY_CRATES.map(crate => (
            <a
              key={crate.slug}
              href={crate.githubUrl}
              target="_blank"
              rel="noreferrer"
              className="factory-crate"
              data-scene-item=""
              data-processed="false"
              data-matching={activeRole === crate.role}
              data-cursor-label="REPO" data-insight={crate.summary}
              style={{"--crate-accent": ROLES[crate.role].accentNight} as React.CSSProperties}
              onMouseEnter={() =>
                setHoverInfo({
                  badge: `GRAD GUIDE · ${crate.roleLabel} ${crate.kind.toUpperCase()}`,
                  title: crate.name,
                  detail: crate.summary,
                  accent: ROLES[crate.role].accentNight,
                })
              }
              onMouseLeave={() => setHoverInfo(null)}
            >
              <div className="crate-spark" />
              <div className="crate-blueprint" aria-hidden="true"><Code2 size={52} /><span>{crate.tag}</span></div>
              <div className="crate-package">
                <div className="crate-tape" />
                <div className="crate-content"><p className="crate-role">{crate.roleLabel} / {crate.kind}</p><h3>{crate.name}</h3><p>{crate.summary}</p></div>
                <div className="crate-footer"><span>GitHub</span><ArrowUpRight size={18} /></div>
                <span className="crate-stamp">Built</span>
              </div>
              <span className="sr-only">{crate.name}. {crate.summary}. View on GitHub.</span>
            </a>
          ))}
        </div>
      </div>
      <div className="factory-belt" aria-hidden="true">{Array.from({length: 30}, (_, i) => <i key={i} />)}</div>
      <div className="factory-receipt" aria-label="Skills from Project Street"><span data-stamped={stamped>0}>{stamped} / {count} project bags stamped</span></div>
      <div className="factory-status"><span>{String(processed).padStart(2, "0")} / {FACTORY_CRATES.length} assembled</span></div>
    </section>
    <SceneIndex title="Skills by project">
      <div className="bag-ledger">
        {bags.map(({project, skills}, index) => <article key={project.slug}>
          <small>{index<stamped ? "Stamped" : index<count ? "Collected" : "On the street"}</small>
          <h3><a href={`/work/${project.slug}`}>{project.title}</a></h3>
          <p>{skills.join(" / ") || project.category}</p>
        </article>)}
        <article><small>Additional practice</small><h3>CAD &amp; game development</h3>
          <p>CAD. Unity and game development through GDG workshops.</p></article>
      </div>
    </SceneIndex>
    <SceneIndex title="Browse skills by discipline"><ModuleLibrary /></SceneIndex>
    </>
  );
}

