"use client";
import { useEffect, useRef, type RefObject } from "react";

type Point = [number, number, number];
const tau = 2 * Math.PI;
const fraction = (x: number) => x - Math.floor(x);
function destinations(i: number): Point[] {
  const u = fraction(i * 0.61803398875),
    v = fraction(i * 0.754877666),
    a = tau * v;
  const group = i % 4,
    phase = (group * tau) / 4,
    r = 0.065 + 0.13 * fraction(i * 0.3267);
  // Four client streams braid around one shared axis.
  const bend = (1 - u) * 1.15 + 0.1;
  const client: Point = [
    (u - 0.48) * 2.9,
    Math.sin(phase + u * 4.6) * bend * 0.66 + r * Math.sin(a),
    Math.cos(phase + u * 4.6) * bend + r * Math.cos(a),
  ];
  // Inventory facts and dimensions occupy separate relational planes.
  const layer = i % 3,
    col = (i % 41) / 40,
    row = fraction(i * 0.0399);
  const data: Point =
    i % 9 === 0
      ? [(group - 1.5) * 0.45, (u - 0.5) * 1.45, ((group % 2) - 0.5) * 0.88]
      : [(col - 0.5) * 2.45, (layer - 1) * 0.57, (row - 0.5) * 1.7];
  // Three document clusters and a stack of retrieved pages.
  const cluster = i % 3,
    lat = Math.acos(2 * u - 1),
    spread = 0.3 + 0.18 * fraction(i * 0.219);
  const ai: Point =
    i % 5 === 0
      ? [0.84 + v * 0.6, (u - 0.5) * 0.92, (i % 7) * 0.052]
      : [
          -0.65 +
            0.52 * Math.cos((cluster * tau) / 3) +
            spread * Math.sin(lat) * Math.cos(a),
          0.5 * Math.sin((cluster * tau) / 3) + spread * Math.cos(lat),
          spread * Math.sin(lat) * Math.sin(a),
        ];
  // Requests pass through three service boundaries along a single queue.
  const edge = i % 12,
    axis = edge % 3,
    s1 = edge & 4 ? 0.38 : -0.38,
    s2 = edge & 8 ? 0.38 : -0.38;
  const xyz: Point =
    axis === 0
      ? [(u - 0.5) * 0.76, s1, s2]
      : axis === 1
        ? [s1, (u - 0.5) * 0.76, s2]
        : [s1, s2, (u - 0.5) * 0.76];
  xyz[0] += ((Math.floor(i / 12) % 3) - 1) * 1.08;
  const software: Point =
    i % 5 === 0
      ? [(u - 0.5) * 3.4, 0.05 * Math.sin(a), 0.05 * Math.cos(a)]
      : xyz;
  const road: Point = [
    (u - 0.5) * 6.6,
    (group === 0 ? 0.07 : -0.07) + 0.015 * Math.sin(a),
    0,
  ];
  return [client, data, ai, software, road];
}
const vert = `
attribute vec3 client,dataGrid,retrieval,services,road;
attribute float seed;
uniform float profile,angle,aspect,dpr,roadFrom;
uniform vec2 pointer,center,scale;
varying float intensity,category;
void main(){
 vec3 p=mix(client,dataGrid,smoothstep(0.,1.,profile));
 p=mix(p,retrieval,smoothstep(1.,2.,profile));p=mix(p,services,smoothstep(2.,3.,profile));p=mix(p,road,smoothstep(3.,4.,profile));
 float roadMix=smoothstep(3.,4.,profile);
 if(roadFrom>=0.){vec3 source=roadFrom<.5?client:roadFrom<1.5?dataGrid:roadFrom<2.5?retrieval:services;roadMix=smoothstep(roadFrom,4.,profile);p=mix(source,road,roadMix);}
 float rot=angle*(1.-roadMix);
 float c=cos(rot),s=sin(rot);p.xz=mat2(c,-s,s,c)*p.xz;
 float tilt=.32*(1.-roadMix);p.yz=mat2(cos(tilt),-sin(tilt),sin(tilt),cos(tilt))*p.yz;
 vec2 xy=center+p.xy*scale*(3.8/(3.8-p.z*.40));xy.y-=roadMix*.77;
 vec2 delta=(xy-pointer)*vec2(aspect,1.);float dist=length(delta);
 float repel=(1.-smoothstep(0.,.24,dist))*(1.-roadMix);
 xy+=repel*(normalize(delta+vec2(.001))*.14+vec2(sin(seed*201.),cos(seed*183.))*.048)/vec2(aspect,1.);
 gl_Position=vec4(xy,0.,1.); gl_PointSize=dpr*(1.15+seed*1.55+p.z*.25+repel);
 intensity=.42+seed*.5+p.z*.09;category=seed;
}`;
const frag = `
precision mediump float;varying float intensity,category;uniform vec3 tone;
void main(){float d=length(gl_PointCoord-.5);if(d>.5)discard;
 gl_FragColor=vec4(mix(tone,vec3(.97,.99,1.),smoothstep(.48,.99,category)),intensity*(1.-smoothstep(.24,.50,d)));}`;
const colors = [
  [0.9, 0.57, 0.34],
  [0.99, 0.48, 0.37],
  [0.34, 0.82, 0.81],
  [0.57, 0.65, 0.99],
  [0.85, 0.93, 0.81],
];
// The low-power fallback draws the same geometry only when the profile or viewport changes.
function drawFallback(host: HTMLElement, progress: RefObject<number>) {
  const surface = document.createElement("canvas");
  surface.className = "swarm-canvas";
  surface.setAttribute("aria-hidden", "true");
  host.prepend(surface);
  const ctx = surface.getContext("2d"),
    shapes = Array.from({ length: 1500 }, (_, i) => destinations(i));
  function paint() {
    if (!ctx) return;
    const w = surface.clientWidth,
      h = surface.clientHeight;
    if (surface.width !== w || surface.height !== h) {
      surface.width = w;
      surface.height = h;
    }
    ctx.clearRect(0, 0, w, h);
    const t = progress.current,
      k = Math.min(3, Math.floor(t)),
      f = t - k;
    const size = w * (w >= 720 ? 0.19 : 0.255),
      road = Math.max(0, t - 3);
    ctx.fillStyle = ["#efb699", "#f3a58c", "#93dfda", "#c0c6ff"][k];
    for (const shape of shapes) {
      const source=Number(host.dataset.roadFrom??-1);
      const p = source>=0?shape[source].map((v,j)=>v+(shape[4][j]-v)*Math.max(0,(t-source)/(4-source))):shape[k].map((v, j) => v + (shape[k + 1][j] - v) * f);
      const x = p[0] + p[2] * 0.22 * (1 - road),
        y = p[1] + p[2] * 0.29 * (1 - road);
      ctx.fillRect(
        w * (w >= 720 ? 0.66 : 0.5) + x * size,
        h * (0.46 + 0.39 * road) - y * size,
        1.65,
        1.65,
      );
    }
  }
  const resize = new ResizeObserver(paint);
  resize.observe(surface);
  host.addEventListener("graph-turn", paint);
  paint();
  return () => {
    resize.disconnect();
    host.removeEventListener("graph-turn", paint);
    surface.remove();
  };
}
export function ParticleHero({
  progress,
  paused,
}: {
  progress: RefObject<number>;
  paused: boolean;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    pause = useRef(paused);
  useEffect(() => {
    pause.current = paused;
    canvas.current?.dispatchEvent(new Event("refresh"));
  }, [paused]);
  useEffect(() => {
    const el = canvas.current!,
      host = el.parentElement!,
      media = matchMedia("(prefers-reduced-motion: reduce)");
    const gl = el.getContext("webgl", {
      alpha: true,
      antialias: false,
      powerPreference: "low-power",
      depth: false,
    });
    if (!gl) return drawFallback(host, progress);
    const program = gl.createProgram()!,
      shaders = [gl.VERTEX_SHADER, gl.FRAGMENT_SHADER].map((t, i) => {
        const shader = gl.createShader(t)!;
        gl.shaderSource(shader, i ? frag : vert);
        gl.compileShader(shader);
        gl.attachShader(program, shader);
        return shader;
      });
    gl.linkProgram(program);
    if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
      gl.deleteProgram(program);
      shaders.forEach((s) => gl.deleteShader(s));
      return drawFallback(host, progress);
    }
    gl.useProgram(program);
    const count = el.clientWidth < 720 ? 4400 : 8400,
      vertices = new Float32Array(count * 16);
    for (let i = 0; i < count; i++) {
      vertices.set(destinations(i).flat(), i * 16);
      vertices[i * 16 + 15] = fraction(i * 0.6983);
    }
    const buffer = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
    gl.bufferData(gl.ARRAY_BUFFER, vertices, gl.STATIC_DRAW);
    ["client", "dataGrid", "retrieval", "services", "road", "seed"].forEach(
      (name, i) => {
        const loc = gl.getAttribLocation(program, name);
        gl.enableVertexAttribArray(loc);
        gl.vertexAttribPointer(
          loc,
          i === 5 ? 1 : 3,
          gl.FLOAT,
          false,
          64,
          i * 12,
        );
      },
    );
    const uniform = (s: string) => gl.getUniformLocation(program, s);
    const U = {
      profile: uniform("profile"),
        roadFrom:uniform("roadFrom"),
      angle: uniform("angle"),
      aspect: uniform("aspect"),
      center: uniform("center"),
      scale: uniform("scale"),
      dpr: uniform("dpr"),
      pointer: uniform("pointer"),
      tone: uniform("tone"),
    };
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.SRC_ALPHA, gl.ONE);
    let visible = true,
      frame = 0,
      prev = 0,
      spin = 0.23,
      value = progress.current,
      px = 9,
      py = 9;
    function draw(now: number) {
      frame = 0;
      if (!visible || document.hidden) return;
      if (prev && now - prev < 32) {
        request();
        return;
      }
      const dt = Math.min(60, now - prev || 16);
      prev = now;
      const goal = progress.current;
      value = media.matches
        ? goal
        : value + (goal - value) * (1 - Math.exp(-dt / 95));
      if (Math.abs(goal - value) < 0.002) value = goal;
      if (!media.matches && !pause.current) spin += dt * 0.00012;
      const base = Math.min(3, Math.floor(value)),
        f = value - base;
      gl!.clear(gl!.COLOR_BUFFER_BIT);
      gl!.uniform1f(U.profile, value);
      gl!.uniform1f(U.roadFrom,Number(host.dataset.roadFrom??-1));
      gl!.uniform1f(U.angle, 0.36 + Math.sin(spin) * 0.33);
      gl!.uniform2f(U.pointer, px, py);
      gl!.uniform3f(
        U.tone,
        ...(colors[base].map(
          (n, i) => n + (colors[base + 1][i] - n) * f,
        ) as Point),
      );
      gl!.drawArrays(gl!.POINTS, 0, count);
      if (value !== goal || (!media.matches && !pause.current && value < 3.998))
        request();
    }
    function request() {
      if (!frame && visible && !document.hidden)
        frame = requestAnimationFrame(draw);
    }
    function resize() {
      const w = el.clientWidth,
        h = el.clientHeight,
        d = Math.min(devicePixelRatio, 1.55);
      el.width = Math.round(w * d);
      el.height = Math.round(h * d);
      gl!.viewport(0, 0, el.width, el.height);
      const wide = w >= 720;
      gl!.uniform2f(U.center, wide ? 0.32 : 0, wide ? 0.06 : 0.09);
      gl!.uniform2f(
        U.scale,
        wide ? 0.38 : 0.51,
        ((wide ? 0.38 : 0.51) * w) / h,
      );
      gl!.uniform1f(U.aspect, w / h);
      gl!.uniform1f(U.dpr, d);
      request();
    }
    function pointer(e: PointerEvent) {
      if (media.matches) return;
      const r = el.getBoundingClientRect();
      px = ((e.clientX - r.left) * 2) / r.width - 1;
      py = 1 - ((e.clientY - r.top) * 2) / r.height;
      request();
    }
    function leave() {
      px = py = 9;
      request();
    }
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      request();
    });
    observer.observe(el);
    const ro = new ResizeObserver(resize);
    ro.observe(el);
    resize();
    el.addEventListener("pointermove", pointer);
    el.addEventListener("pointerdown", pointer);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointercancel", leave);
    el.addEventListener("refresh", request);
    host.addEventListener("graph-turn", request);
    document.addEventListener("visibilitychange", request);
    media.addEventListener("change", request);
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      ro.disconnect();
      el.removeEventListener("pointermove", pointer);
      el.removeEventListener("pointerdown", pointer);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointercancel", leave);
      el.removeEventListener("refresh", request);
      host.removeEventListener("graph-turn", request);
      document.removeEventListener("visibilitychange", request);
      media.removeEventListener("change", request);
      gl.deleteBuffer(buffer);
      gl.deleteProgram(program);
      shaders.forEach((s) => gl.deleteShader(s));
    };
  }, [progress]);
  return <canvas className="swarm-canvas" ref={canvas} aria-hidden="true" />;
}
