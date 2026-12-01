"use client";

import { useEffect, useRef, type RefObject } from "react";

import {sculpturePoint,filamentColor} from "./stringSculptures";
const tau=Math.PI*2;
export const stringColors = [
  "#b6a2ff",
  "#f0a8c1",
  "#93aaff",
  "#dad8ff",
] as const;

const samples=97, perArm=10;
const wires = Array.from({ length: 4 * perArm }, (_, i) => {
  const arm = Math.floor(i / perArm),
    fiber = i % perArm;
  const poses = Array.from({ length: 5 }, (_, shape) =>
    Float32Array.from(
      Array.from({ length: samples }, (_, j) =>
        sculpturePoint(shape, arm, fiber, j / (samples - 1)),
      ).flat(),
    ),
  );
  const colors=poses.map((_,shape)=>{
    const rgb=parseInt(filamentColor(shape,i).slice(1),16);
    return [rgb>>16,(rgb>>8)&255,rgb&255];
  });
  return { arm, fiber, poses,colors };
});
const wobble = wires.map(({ arm, fiber }) =>
  Array.from({ length: samples }, (_, j) => {
    const t = j / (samples - 1),
      a = t * tau * (1.55 + 0.12 * arm) + fiber * 0.55 + arm;
    return [Math.sin(a), Math.cos(a), 0.055 * Math.sin(Math.PI * t)];
  }),
);
export type Thread = { arm: number; fiber: number };
export function SignalVolume({
  stage,
  progress,
  paused,
  picked,
  nameFor,
  onPick,
}: {
  stage: RefObject<HTMLDivElement | null>;
  progress: RefObject<number>;
  paused: boolean;
  picked: Thread | null;
  nameFor: (thread: Thread) => string;
  onPick: (thread: Thread) => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const tooltip = useRef<HTMLOutputElement>(null);
  const interaction = useRef({ picked, nameFor, onPick });
  useEffect(() => {
    interaction.current = { picked, nameFor, onPick };
    stage.current?.dispatchEvent(new Event("graph-turn"));
  }, [picked, nameFor, onPick, stage]);
  const pausedRef = useRef(paused);
  useEffect(() => {
    pausedRef.current = paused;
    stage.current?.dispatchEvent(new Event("graph-turn"));
  }, [paused, stage]);

  useEffect(() => {
    const surface = canvas.current,
      host = stage.current;
    const ctx = surface?.getContext("2d");
    if (!surface || !host || !ctx) return;
    const motion = matchMedia("(prefers-reduced-motion: reduce)");

    let width = 0,
      height = 0,
      frame = 0,
      orbit = 0,
      lastDraw = 0;
    let visible = true;
    let hovered: Thread | null = null,
      phase = 0,
      position = progress.current,
      pointerX = -1e4,
      pointerY = -1e4;
    const paths = wires.map(() => new Float32Array(samples * 2));
    function hit(e: PointerEvent | MouseEvent) {
      if (position > 3.75) return null;
      const rect = surface!.getBoundingClientRect(),
        x = e.clientX - rect.left,
        y = e.clientY - rect.top;
      let best =
          e instanceof PointerEvent && e.pointerType === "mouse" ? 49 : 169,
        result: Thread | null = null;
      for (let i = 0; i < paths.length; i++) {
        const points = paths[i];
        for (let j = 2; j < points.length; j += 2) {
          const a = points[j - 2],
            b = points[j - 1],
            dx = points[j] - a,
            dy = points[j + 1] - b;
          const t = Math.max(
            0,
            Math.min(
              1,
              ((x - a) * dx + (y - b) * dy) / (dx * dx + dy * dy || 1),
            ),
          );
          const d = (x - a - t * dx) ** 2 + (y - b - t * dy) ** 2;
          if (d < best) {
            best = d;
            result = wires[i];
          }
        }
      }
      return result;
    }
    function leave() {
      pointerX = pointerY = -1e4;
      hovered = null;
      tooltip.current!.hidden = true;
      schedule();
    }
    function move(e: PointerEvent) {
      const bounds = surface!.getBoundingClientRect();
      pointerX = e.clientX - bounds.left;
      pointerY = e.clientY - bounds.top;
      if (e.pointerType === "touch") {
        schedule();
        return;
      }
      hovered = hit(e);
      const tip = tooltip.current!;
      tip.hidden = !hovered;
      if (hovered) {
        tip.textContent = interaction.current.nameFor(hovered);
        const rect = surface!.getBoundingClientRect();
        tip.style.left =
          Math.min(
            width - tip.offsetWidth - 8,
            Math.max(8, e.clientX - rect.left + 14),
          ) + "px";
        tip.style.top =
          surface!.offsetTop + Math.max(8, e.clientY - rect.top - tip.offsetHeight - 12) + "px";
      }
      schedule();
    }
    let pluck: {x:number;y:number;at:number} | null=null;
    function pick(e: MouseEvent) {
      const target = hit(e);
      if (target) {
        const rect=surface!.getBoundingClientRect();
        pluck={x:e.clientX-rect.left,y:e.clientY-rect.top,at:performance.now()};
        leave();
        interaction.current.onPick(target);
      }
    }
    surface.addEventListener("pointermove", move);
    surface.addEventListener("pointerleave", leave);
    surface.addEventListener("click", pick);
    surface.addEventListener("pointerdown", move);
    function draw(now: number) {
      frame = 0;
      if (!ctx || !host || !visible || document.hidden || !width) return;
      const animate = !pausedRef.current && !motion.matches;
      const dt = Math.min(70, lastDraw ? now - lastDraw : 34);
      if (animate && lastDraw && now - lastDraw < 32) {
        schedule();
        return;
      }
      lastDraw = now;
      position =
        motion.matches || pausedRef.current
          ? progress.current
          : position +
            (progress.current - position) * (1 - Math.exp(-dt / 105));
      if (Math.abs(position - progress.current) < 0.002)
        position = progress.current;
      if (animate) {
        phase += dt * 0.00135;
        if (!hovered && !interaction.current.picked) orbit += dt * 0.00017;
      }
      const source = Number(host.dataset.roadFrom ?? -1);
      const k = source >= 0 ? source : Math.min(3, Math.floor(position)),
        next = source >= 0 ? 4 : k + 1;
      const fraction = Math.max(
        0,
        Math.min(1, source >= 0 ? (position - k) / (4 - k) : position - k),
      );
      const blend = fraction * fraction * (3 - 2 * fraction),
        road = next === 4 ? blend : 0;
      const compact = width < 720,
        scale = Math.min(
          width * (compact ? 0.31 : 0.22),
          height * (compact ? 0.65 : 0.37),
        );
      const cx = width * (compact ? 0.5 : 0.665),
        cy = height * (compact ? 0.52 : 0.46) * (1 - road) + (height - 43) * road;
      const turn = (0.10 + 0.21 * Math.sin(orbit) + 0.32*Math.sin(Math.PI*fraction)) * (1 - road),
        co = Math.cos(turn),
        si = Math.sin(turn);
      const plant=road>0?document.querySelector("#knowledge-plant svg")?.getBoundingClientRect():null;
      const bounds=plant?surface!.getBoundingClientRect():null;
      // On phones the canvas sits between the title and branch controls.
      // Carry that drawing surface down as the last strands leave its bounds.
      const prior=Number(surface!.dataset.carry||0);
      const carry=compact&&plant&&bounds?road*Math.max(0,plant.top+plant.height*.52-(bounds.bottom-prior)+18):0;
      if(carry!==prior){surface!.style.translate="0 "+carry+"px";surface!.dataset.carry=String(carry);}
      const sinkX=plant&&bounds?plant.left+plant.width*.5-bounds.left:width-38;
      const sinkY=plant&&bounds?plant.top+plant.height*.52-bounds.top+prior-carry:height-38;
      const selected = interaction.current.picked;
      ctx.clearRect(0, 0, width, height);
      const timeSin = Math.sin(phase),
        timeCos = Math.cos(phase);
      const waveGain=(1-road)*(.12+.65*Math.sin(Math.PI*blend));
      for (let i = 0; i < wires.length; i++) {
        const { arm, fiber, poses,colors } = wires[i],
          a = poses[k],
          b = poses[next],
          points = paths[i];
        const chosen = selected?.arm === arm && selected.fiber === fiber;
        const over = hovered?.arm === arm && hovered.fiber === fiber;
        ctx.strokeStyle = chosen || over ? "#fcf9ff" : blend===0 ? filamentColor(k,i) : blend===1 ? filamentColor(next,i) : `rgb(${colors[k].map((channel,j)=>Math.round(channel+(colors[next][j]-channel)*blend)).join(",")})`;
        ctx.globalAlpha =
          chosen || over ? 1 : selected ? 0.17 : 0.48 + fiber * 0.042;
        ctx.lineWidth = chosen ? 2.4 : over ? 1.9 : compact ? 1.1 : 1.3;
        ctx.beginPath();
        for (let j = 0; j < samples; j++) {
          const h = j * 3,
            n = j * 2;
          // Travelling transverse waves leave shared junctions and end points pinned.
          const wave = wobble[i][j],
            amp = waveGain * wave[2];
          const x = a[h] + (b[h] - a[h]) * blend;
          const y =
            a[h + 1] +
            (b[h + 1] - a[h + 1]) * blend +
            amp * (wave[0] * timeCos - wave[1] * timeSin);
          const z =
            a[h + 2] +
            (b[h + 2] - a[h + 2]) * blend +
            amp * (wave[1] * timeCos + wave[0] * timeSin);
          const depth = z * co - x * si,
            perspective = 3.9 / (3.9 - depth * 0.47);
          let px = cx + (x * co + z * si) * scale * perspective,
            py = cy - (y + depth * 0.34) * scale * perspective;
          const dx = px - pointerX,
            dy = py - pointerY;
          if (animate && Math.abs(dx) < 65 && Math.abs(dy) < 65) {
            const d = Math.hypot(dx, dy),
              pull = Math.max(0, 1 - d / 65);
            // Keep the strand reachable under the pointer.
            px += dx * pull * 0.19;
            py += dy * pull * 0.19;
          }
          if(road>0){
            const t=Math.pow(road,1.3+.8*j/samples);
            px+=(sinkX-px)*t;py+=(sinkY-py)*t-Math.sin(t*Math.PI)*scale*.4;
          }
          points[n] = px;
          points[n + 1] = py;
          if (j) ctx.lineTo(px, py);
          else ctx.moveTo(px, py);
        }
        ctx.stroke();
        if(k===3 && i<30 && !selected){
          ctx.save();ctx.fillStyle=filamentColor(3,i);ctx.globalAlpha=(1-blend)*.86;
          ctx.beginPath();ctx.arc(points[0],points[1],compact?1.4:2,0,tau);ctx.fill();ctx.restore();
        }
        if(k===2 && i>=28 && !selected && blend<.2){
          ctx.save();ctx.lineWidth=5;ctx.globalAlpha=.10*(1-5*blend);ctx.stroke();ctx.restore();
        }
        if (chosen) {
          const j = 2 * Math.floor((animate ? (phase * 0.45) % 1 : 0.58) * (samples - 1));
          ctx.fillStyle = "#fff4df";
          ctx.beginPath();
          ctx.arc(points[j], points[j + 1], 3, 0, tau);
          ctx.fill();
        }
      }
      if(animate && pluck){
        const age=(now-pluck.at)/460;
        if(age>=1)pluck=null;
        else{
          ctx.globalAlpha=1-age;ctx.fillStyle="#ffd6a8";
          for(let i=0;i<12;i++){
            const angle=i*tau/12,dist=age*(16+i%4*8);
            ctx.fillRect(pluck.x+Math.cos(angle)*dist,pluck.y+Math.sin(angle)*dist,2,2);
          }
        }
      }
      ctx.globalAlpha = 1;
      if ((animate && road < 0.999) || position !== progress.current)
        schedule();
    }
    function schedule() {
      if (!frame && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function resume() {
      lastDraw = 0;
      schedule();
    }
    const visibility = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      resume();
    });
    visibility.observe(host);
    const resize = new ResizeObserver(() => {
      width = surface.clientWidth;
      height = surface.clientHeight;
      const ratio = Math.min(devicePixelRatio, 1.5);
      surface.width = Math.round(width * ratio);
      surface.height = Math.round(height * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      schedule();
    });
    resize.observe(surface);
    host.addEventListener("graph-turn", schedule);
    motion.addEventListener("change", resume);
    document.addEventListener("visibilitychange", resume);
    return () => {
      surface.removeEventListener("pointermove", move);
      surface.removeEventListener("pointerleave", leave);
      surface.removeEventListener("click", pick);
      surface.removeEventListener("pointerdown", move);
      resize.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(frame);
      motion.removeEventListener("change", resume);
      document.removeEventListener("visibilitychange", resume);
      host.removeEventListener("graph-turn", schedule);
    };
  }, [stage, progress]);
  return (
    <>
      <canvas ref={canvas} className="signal-volume" aria-hidden="true" />
      <output hidden ref={tooltip} className="thread-tip" aria-hidden="true" />
    </>
  );
}
