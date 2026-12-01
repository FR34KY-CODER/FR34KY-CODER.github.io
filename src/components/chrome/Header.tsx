"use client";

import React, { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { HexMark } from "./HexMark";
import {useCatalog} from "@/context/Catalog";
import { TransitionLink } from "./TransitionLink";
import { PROFILE } from "@/data/profile";
import { CORE_ROLES, RoleId } from "@/data/roles";
import { useRole } from "@/context/RoleContext";
import { Menu, X } from "lucide-react";

function useCityClock(timezone:string) {
  const [timeStr, setTimeStr] = useState("--:--");

  useEffect(() => {
    const update = () => {
      try {
        const formatted = new Intl.DateTimeFormat("en-IN", {
          timeZone: timezone,
          hour: "2-digit",
          minute: "2-digit",
          hour12: false,
        }).format(new Date());
        setTimeStr(formatted);
      } catch {
        setTimeStr("IST");
      }
    };
    update();
    const id = window.setInterval(update, 15000);
    return () => window.clearInterval(id);
  }, [timezone]);

  return timeStr;
}

const NAV_LINKS = [
  { href: "/work", label: "Work" },
  { href: "/co-curricular", label: "Co-curricular" },
  { href: "/listening", label: "Listening Room" },
  { href: "/life", label: "Life" },
  { href: "/contact", label: "Contact" },
];

export function Header() {
  const pathname = usePathname() ?? "/";
  const { activeRole, setActiveRole } = useRole();
  const {city,timezone}=useCatalog();
  const jaipurTime = useCityClock(timezone);

  const [mobileOpen, setMobileOpen] = useState(false);

  const selectRole = (role: RoleId) => {
    setActiveRole(role);
    if (pathname === "/work") {
      const url = new URL(window.location.href);
      if (role === "all") url.searchParams.delete("role");
      else url.searchParams.set("role", role);
      if (url.href !== window.location.href) window.history.pushState(null, "", url);
    }
  };

  // Close mobile menu when route changes
  useEffect(() => {
    setMobileOpen(false);
  }, [pathname]);

  return (
    <>
      <header className="masthead"><div className="masthead-inner">
        <TransitionLink className="masthead-signature" href="/" aria-label="Ojasvi Goyal, home" aria-current={pathname==="/"?"page":undefined}><HexMark size={22}/>{PROFILE.name}</TransitionLink>
        <nav aria-label="Primary navigation">{NAV_LINKS.map(link=><TransitionLink key={link.href} href={link.href} aria-current={pathname.startsWith(link.href)?"page":undefined}>{link.label}</TransitionLink>)}</nav>
        <TransitionLink className="masthead-city" href="/jaipur">{city} <time>{jaipurTime}</time></TransitionLink>
        <button className="masthead-menu" aria-label={mobileOpen?"Close menu":"Open menu"} aria-controls="mobile-directory" aria-expanded={mobileOpen} onClick={()=>setMobileOpen(!mobileOpen)}>{mobileOpen?<X size={20}/>:<Menu size={20}/>}</button>
      </div></header>

      {/* Mobile Fullscreen Clip-Path Overlay */}
      <div
        data-night=""
        id="mobile-directory" inert={!mobileOpen}
        className={`mmenu fixed inset-0 z-40 flex flex-col justify-between bg-[#0f1217] text-[#f4f1ea] p-6 pt-24 pb-8 transition-[clip-path,opacity] duration-500 ease-in-out md:hidden ${
          mobileOpen
            ? "pointer-events-auto opacity-100"
            : "pointer-events-none opacity-0"
        }`}
        style={{
          clipPath: mobileOpen
            ? "circle(150% at 92% 4%)"
            : "circle(0% at 92% 4%)",
        }}
      >
        <div className="space-y-6">
          <div className="font-mono text-[12px] tracking-[0.22em] text-[#f4f1ea]/75 uppercase">
            Directory
          </div>
          <nav className="flex flex-col gap-3">
            {NAV_LINKS.map((link, idx) => (
              <TransitionLink
                key={link.href}
                href={link.href}
                onClick={() => setMobileOpen(false)}
                className="flex items-baseline justify-between border-b border-[#f4f1ea]/10 pb-3 text-4xl font-black tracking-tight uppercase"
              >
                <span>{link.label}</span>
                <span className="font-mono text-xs text-[var(--role-accent-night)]">
                  0{idx + 1}
                </span>
              </TransitionLink>
            ))}
          </nav>

          <div className="pt-4">
            <div className="mb-3 font-mono text-[12px] tracking-[0.2em] text-[#f4f1ea]/75 uppercase">
              Active Role Lens
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                aria-pressed={activeRole === "all"}
                onClick={() => selectRole("all")}
                className={`rounded-full border px-3 py-1.5 font-mono text-[12px] uppercase transition ${
                  activeRole === "all"
                    ? "border-[#f4f1ea] bg-[#f4f1ea] text-[#0f1217]"
                    : "border-[#f4f1ea]/20 text-[#f4f1ea]/75"
                }`}
              >
                All 4 Roles
              </button>
              {CORE_ROLES.map((role) => (
                <button
                  key={role.id}
                  type="button"
                  aria-pressed={activeRole === role.id}
                  onClick={() => selectRole(role.id)}
                  className="rounded-full border px-3 py-1.5 font-mono text-[12px] uppercase transition"
                  style={{
                    borderColor:
                      activeRole === role.id
                        ? role.accentNight
                        : "rgba(244,241,234,0.2)",
                    backgroundColor:
                      activeRole === role.id ? role.accentNight : "transparent",
                    color: activeRole === role.id ? "#0f1217" : "#f4f1ea",
                  }}
                >
                  {role.shortLabel}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#f4f1ea]/12 pt-4 font-mono text-xs text-[#f4f1ea]/75">
          <TransitionLink href="/jaipur" onClick={()=>setMobileOpen(false)}>{city} · {jaipurTime} ↗</TransitionLink>
          <a
            href={
              PROFILE.socials.find((s) => s.label === "GitHub")?.href ||
              "https://github.com/FR34KY-CODER"
            }
            target="_blank"
            rel="noreferrer"
            className="underline decoration-[#f4f1ea]/30 underline-offset-4 hover:text-[#f4f1ea]"
          >
            GitHub
          </a>
        </div>
      </div>
    </>
  );
}



