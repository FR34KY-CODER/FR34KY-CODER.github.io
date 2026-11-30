"use client";

import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from "react";
import { useCatalog } from "@/context/Catalog";
import type { ProjectCaseStudy } from "@/data/projects";

const houses = ["archive", "exchange", "library", "observatory", "workshop"];
type Bag = { project: ProjectCaseStudy; skills: string[]; house: string };
const Cargo = createContext<{ bags: Bag[]; count: number; collect: (n: number) => void }>({
  bags: [], count: 0, collect: () => {},
});

export function RideCargo({ children }: { children: ReactNode }) {
  const { projects } = useCatalog();
  const [count, setCount] = useState(0);
  const collect = useCallback((n: number) => setCount(previous => Math.max(previous, n)), []);
  const bags = useMemo(() => projects.map((project, i) => {
    const tags = project.pills.filter(tag => tag !== "Client Engagement" && tag !== "Open Source");
    if (project.slug === "open-retail-data-model") {
      tags.push("Synthetic data generation", "SQL validation", "Use-case design", "DBML", "Mermaid");
    }
    return { project, skills: Array.from(new Set(tags)), house: houses[i % houses.length] };
  }), [projects]);
  return <Cargo.Provider value={{ bags, count: Math.min(count, bags.length), collect }}>{children}</Cargo.Provider>;
}
export const useCargo = () => useContext(Cargo);
