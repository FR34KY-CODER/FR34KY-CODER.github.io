"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { ArrowUp, X } from "lucide-react";
import { usePathname } from "next/navigation";
import Link from "next/link";
import { resolveDevBotQuery } from "@/lib/devbotEngine";

import {archiveIndex,archiveAnswer} from "@/lib/archiveGuide";
import {useCatalog} from "@/context/Catalog";
export function DeterministicDevBotCompanion() {
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [answers, setAnswers] = useState<{ question: string; reply: ReturnType<typeof resolveDevBotQuery> }[]>([]);
  const trigger = useRef<HTMLButtonElement>(null);
  const field = useRef<HTMLInputElement>(null);
  const transcript = useRef<HTMLDivElement>(null);
  const pathname = usePathname();
  const {movies,series,tracks}=useCatalog();
  const index=useMemo(()=>archiveIndex(movies,series,tracks),[movies,series,tracks]);
  useEffect(()=>{
    function grow(){const p=Math.min(1,scrollY/Math.max(1,document.documentElement.scrollHeight-innerHeight));trigger.current?.style.setProperty("--growth",String(p));}
    grow();window.addEventListener("scroll",grow,{passive:true});return ()=>window.removeEventListener("scroll",grow);
  },[pathname]);

  useEffect(() => { setOpen(false); }, [pathname]);
  useEffect(() => { if (open) field.current?.focus({ preventScroll: true }); }, [open]);
  useEffect(() => {
    if (transcript.current) transcript.current.scrollTop = transcript.current.scrollHeight;
  }, [answers, open]);

  const close = () => { setOpen(false); trigger.current?.focus({ preventScroll: true }); };
  const ask = (question: string) => {
    const query = question.trim();
    if (!query) return;
    setAnswers(previous => [...previous, { question: query, reply: archiveAnswer(query,index) ?? resolveDevBotQuery(query, pathname ?? "/") }]);
    setInput("");
  };

  return <aside className="fixed bottom-4 right-4 z-50 text-[#191916] sm:right-6">
    {open && <section id="portfolio-guide" role="dialog" aria-label="Portfolio guide"
      onKeyDown={event => { if (event.key === "Escape") close(); }}
      className="absolute bottom-14 right-0 flex max-h-[min(510px,72dvh)] w-[min(360px,calc(100vw-32px))] flex-col overflow-hidden rounded-2xl border border-black/20 bg-[#fffdf8] shadow-xl">
      <header className="flex items-center justify-between border-b border-black/10 px-4 py-3">
        <h2 className="font-bold">Portfolio guide</h2>
        <button onClick={close} aria-label="Close guide" className="p-2"><X size={16} /></button>
      </header>
      <div ref={transcript} role="log" className="space-y-4 overflow-y-auto px-4 py-4 text-sm">
        {!answers.length && <p>What would you like to explore?</p>}
        {answers.map(({question, reply}, index) => <div key={index} className="space-y-2">
          <p className="font-bold">{question}</p><p>{reply.text}</p>
          {reply.links?.map(link => <Link key={link.href + link.label} href={link.href} onClick={close} className="mr-3 inline-block underline underline-offset-4">{link.label}</Link>)}
        </div>)}
      </div>
      {!answers.length && <div className="flex flex-wrap gap-2 px-4 pb-3">{["Projects", "Life", "Co-curricular", "Contact"].map(q =>
        <button key={q} onClick={() => ask(q)} className="rounded-full border border-black/20 px-3 py-1 text-sm">{q}</button>)}</div>}
      <form className="flex items-center gap-2 border-t border-black/15 p-3" onSubmit={event => { event.preventDefault(); ask(input); }}>
        <input ref={field} aria-label="Your question" placeholder="Ask a question…" value={input} onChange={event => setInput(event.target.value)} className="min-w-0 flex-1 px-2 py-2 text-sm" />
        <button aria-label="Send question" disabled={!input.trim()} className="rounded-full bg-black p-2 text-white disabled:opacity-40"><ArrowUp size={18} /></button>
      </form>
    </section>}
    <button id="knowledge-plant" aria-label="Ask the portfolio guide" ref={trigger} aria-expanded={open} aria-controls={open ? "portfolio-guide" : undefined} onClick={() => open ? close() : setOpen(true)}
      className="flex items-center gap-2 rounded-full border border-black/20 bg-[#fffdf8] px-4 py-2.5 text-sm font-semibold shadow-sm"><svg viewBox="0 0 64 76" aria-hidden="true"><g className="plant-stem"><path d="M32 57Q38 35 29 12" fill="none" stroke="#476d40" strokeWidth="3"/><path d="M32 34Q11 35 8 17Q27 14 32 34" fill="#78a869"/><path d="M34 43Q37 21 55 22Q57 40 34 43" fill="#426b42"/><path d="M30 19Q19 15 23 4Q35 6 30 19" fill="#abbf79"/></g><path d="M19 53H47L42 71H24Z" fill="#ab6247"/><path d="M17 51H49V56H17Z" fill="#cd8e69"/></svg><span className="sr-only sm:not-sr-only">Portfolio guide</span></button>
  </aside>;
}
