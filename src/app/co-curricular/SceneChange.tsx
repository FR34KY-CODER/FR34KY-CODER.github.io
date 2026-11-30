"use client";
import Image from "next/image";
import { useEffect, useRef } from "react";

const chapters = ["studio", "listening", "anime"] as const;
type Chapter = (typeof chapters)[number];
const clamp = (n: number) => Math.min(1, Math.max(0, n));
const segment = (p: number, start: number, end: number) =>
  clamp((p - start) / (end - start));
const ease = (p: number) => p * p * (3 - 2 * p);

export function SceneChange() {
  const overlay = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = overlay.current!;
    const root = document.documentElement;
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");

    const actor = layer.querySelector<HTMLElement>(".guide-actor")!;
    const bubble = layer.querySelector<HTMLElement>(".guide-bubble")!;
    let scene: Chapter | null = null,
      target: HTMLElement | null = null,
      slot: HTMLDivElement | null = null;
    let progress = 0,
      desired = 0,
      frame = 0,
      last = 0,
      startY = 0,
      touchY = 0,
      guard = 0;
    let focusBefore: HTMLElement | null = null;
    const duration = { studio: 1050, listening: 2200, anime: 4700 };
    const nodes = chapters.map((id) => document.getElementById(id)!);
    const motion: Animation[] = [];
    function animate(
      el: Element | null,
      frames: Keyframe[],
      from: number,
      to: number,
    ) {
      if (!el) return;
      const a = el.animate(frames, {
        duration: (to - from) * 1000,
        delay: from * 1000,
        fill: "both",
        easing: "cubic-bezier(.22,.74,.25,1)",
      });
      a.pause();
      a.currentTime = 0;
      motion.push(a);
    }
    function paint() {
      for (const a of motion) a.currentTime = progress * 1000;
      if (scene !== "anime" || !target) return;
      const dock = target.querySelector(".guide-dock")!.getBoundingClientRect();
      const w = Math.min(innerWidth * 0.76, innerHeight * 0.48, 530);
      const slide = ease(segment(progress, 0.65, 0.85)),
        settle = ease(segment(progress, 0.8, 1));
      // The third illustration includes the legs. Register its head and belt
      // against the portrait poses before revealing the lower body on descent.
      const full = progress >= .49;
      const closeHeight = full ? 3.72 * w : 2 * w;
      const closeWidth = full ? closeHeight * 276 / 640 : w;
      const width = closeWidth + (dock.width - closeWidth) * settle;
      const height = closeHeight + (dock.height - closeHeight) * settle;
      const startX = (innerWidth - closeWidth) / 2;
      const x = startX + (dock.left - startX) * slide;
      const closeTop = innerHeight - 2 * w;
      const y = closeTop + (dock.top - closeTop) * settle;
      actor.style.width = width + "px";
      actor.style.height = height + "px";
      actor.style.transform = `translate3d(${x}px,${y}px,0)`;
      actor.dataset.pose =
        progress < 0.19
          ? "arrival"
          : progress < 0.49 ? "question" : "full";
      const line =
        progress < 0.19 || progress > 0.68
          ? ""
          : progress < 0.49
            ? "You still want to seee more?"
            : "Let’s go!";
      if (bubble.textContent !== line) bubble.textContent = line;
      bubble.hidden = !line;
    }
    function finish(land: boolean, focus = true) {
      if (!target || !slot) return;
      const section = target;
      cancelAnimationFrame(frame);
      frame = 0;
      motion.splice(0).forEach((a) => a.cancel());
      delete section.dataset.arriving;
      section.inert = false;
      slot.remove();
      slot = null;
      layer.hidden = true;
      root.classList.remove("in-chapter-cut");
      scene = null;
      target = null;
      bubble.textContent = "";
      if (land) {
        window.scrollTo({
          top: scrollY + section.getBoundingClientRect().top,
          behavior: "instant",
        });
        if (focus) {
          section.tabIndex = -1;
          section.focus({ preventScroll: true });
        }
        previous = scrollY;
        guard = performance.now() + 220;
      } else if (focus) focusBefore?.focus({ preventScroll: true });
    }
    function tick(now: number) {
      frame = 0;
      if (!scene) return;
      const elapsed = Math.min(48, now - last);
      last = now;
      const pace=elapsed/duration[scene];
      progress=Math.min(1,progress+pace*(desired>progress+.05?1.65:1));
      paint();
      if (progress >= 1) {
        finish(true);
        return;
      }
      frame = requestAnimationFrame(tick);
    }
    function queue(amount: number) {
      desired = clamp(desired + amount);
      if (!frame) {
        last = performance.now();
        frame = requestAnimationFrame(tick);
      }
    }
    function begin(id: Chapter, el: HTMLElement) {
      scene = id;
      target = el;
      progress = desired = 0;
      focusBefore = document.activeElement as HTMLElement;
      startY = scrollY + el.getBoundingClientRect().top - innerHeight;
      window.scrollTo({ top: startY, behavior: "instant" });
      slot = document.createElement("div");
      slot.style.height = el.offsetHeight + "px";
      el.before(slot);
      el.dataset.arriving = id;
      el.inert = true;
      root.classList.add("in-chapter-cut");
      layer.dataset.scene = id;
      layer.hidden = false;
      layer.focus({ preventScroll: true });
      const lift = [
        { transform: "translateY(60vh)", opacity: 0 },
        { transform: "translateY(0)", opacity: 1 },
      ];
      if (id === "studio") {
        animate(
          el,
          [
            { backgroundColor: "transparent", backgroundImage: "none" },
            { backgroundColor: "#392c35", backgroundImage: "none" },
          ],
          0.12,
          0.9,
        );
        animate(
          el.querySelector(".studio-phone"),
          [
            { transform: "translateY(-115vh) rotate(-9deg)" },
            { transform: "translateY(1.5vh) rotate(.6deg)", offset: 0.82 },
            { transform: "none" },
          ],
          0,
          1,
        );
        animate(el.querySelector(".studio-menu"), lift, 0.31, 0.95);
      } else if (id === "listening") {
        animate(el, [{ opacity: 0 }, { opacity: 1 }], 0, 0.22);
        el.querySelectorAll(".album-stack img").forEach((cover, i) => {
          animate(
            cover,
            [
              { translate: "0 -85vh", rotate: "-18deg", opacity: 0 },
              { translate: "0 0", rotate: "0deg", opacity: 1 },
            ],
            0.04 + i * 0.16,
            0.38 + i * 0.16,
          );
        });
        el.querySelectorAll(
          ".music-mast>div:last-child,:scope>.shelf-controls,.music-library",
        ).forEach((part, i) => animate(part, lift, 0.48 + i * 0.09, 1));
      } else {
        animate(
          el,
          [{ transform: "translateY(100dvh)" }, { transform: "translateY(0)" }],
          0.65,
          0.96,
        );
      }
      paint();
      queue(0);
    }
    function nested(target: EventTarget | null, delta: number) {
      if (!(target instanceof Element)) return false;
      const feed = target.closest(".phone-feed");
      return (
        !!feed &&
        (delta > 0
          ? feed.scrollTop + feed.clientHeight < feed.scrollHeight - 2
          : feed.scrollTop > 1)
      );
    }
    function handle(delta: number, source: EventTarget | null) {
      if (reduce.matches || document.querySelector("dialog:modal"))
        return false;
      if (scene) {
        if (delta < 0 && progress < 0.2) {
          finish(false);
          return true;
        }
        if (delta > 0) queue(Math.min(delta, 100) / 650);
        return true;
      }
      if (nested(source, delta) || delta <= 0) return false;
      if (performance.now() < guard) {
        guard = performance.now() + 100;
        return true;
      }
      for (let i = 0; i < nodes.length; i++) {
        const el = nodes[i],
          gap = el.getBoundingClientRect().top - innerHeight;
        if (gap >= -2 && gap <= delta + 2) {
          begin(chapters[i], el);
          return true;
        }
      }
      return false;
    }
    function wheel(e: WheelEvent) {
      if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
      const delta =
        e.deltaY *
        (e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? innerHeight : 1);
      if (handle(delta, e.target)) e.preventDefault();
    }
    function touchStart(e: TouchEvent) {
      touchY = e.touches[0]?.clientY ?? 0;
    }
    function touchMove(e: TouchEvent) {
      if (e.touches.length !== 1) return;
      const y = e.touches[0].clientY,
        delta = touchY - y;
      touchY = y;
      if (handle(delta, e.target) && e.cancelable) e.preventDefault();
    }
    function key(e: KeyboardEvent) {
      if (
        e.altKey ||
        e.ctrlKey ||
        e.metaKey ||
        (e.target instanceof Element &&
          e.target.closest("input,textarea,select,[contenteditable=true]"))
      )
        return;
      if (scene && e.key === "Tab") {
        e.preventDefault();
        return;
      }
      if (scene && e.key === "Escape") {
        e.preventDefault();
        finish(true);
        return;
      }
      if (
        e.key === " " &&
        e.target instanceof Element &&
        e.target.closest("button,a")
      )
        return;
      const delta =
        e.key === "ArrowDown"
          ? 60
          : e.key === "PageDown" || (e.key === " " && !e.shiftKey)
            ? innerHeight * 0.88
            : 0;
      if (delta && handle(delta, e.target)) e.preventDefault();
    }
    function onMotion() {
      if (reduce.matches) finish(true);
    }
    function resized() {
      if (scene) {
        finish(true);
      }
    }
    // Native momentum may cross a boundary after the last touchmove event.
    let previous = scrollY;
    function nativeScroll() {
      const y = scrollY,
        from = previous;
      previous = y;
      if (
        scene ||
        performance.now() < guard ||
        reduce.matches ||
        y <= from ||
        y - from > innerHeight ||
        document.querySelector("dialog:modal")
      )
        return;
      for (let i = 0; i < nodes.length; i++) {
        const boundary = y + nodes[i].getBoundingClientRect().top - innerHeight;
        if (
          from < boundary &&
          y > boundary &&
          y - boundary < innerHeight * 0.5
        ) {
          begin(chapters[i], nodes[i]);
          break;
        }
      }
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touchStart, { passive: true });
    window.addEventListener("touchmove", touchMove, { passive: false });
    window.addEventListener("keydown", key);
    window.addEventListener("scroll", nativeScroll, { passive: true });
    reduce.addEventListener("change", onMotion);
    window.addEventListener("orientationchange", resized);
    return () => {
      finish(false, false);
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touchStart);
      window.removeEventListener("touchmove", touchMove);
      window.removeEventListener("keydown", key);
      window.removeEventListener("scroll", nativeScroll);
      reduce.removeEventListener("change", onMotion);
      window.removeEventListener("orientationchange", resized);
    };
  }, []);
  return (
    <div className="chapter-director" hidden ref={overlay} tabIndex={-1}>
      <div className="guide-actor" aria-hidden="true">
        {["arrival", "question", "full"].map((p) => (
          <Image
            width={512}
            height={1024}
            loading="eager"
            key={p}
            className={"pose-" + p}
            src={p==="question"?"/images/story/question.webp":"/images/culture/goku-" + p + ".webp"}
            alt=""
          />
        ))}
      </div>
      <p className="guide-bubble" aria-live="polite" hidden />

    </div>
  );
}
