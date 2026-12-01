import React from "react";
import { ChapterRail } from "@/components/home/ChapterRail";
import { ChapterTwoSides } from "@/components/home/ChapterTwoSides";
import { RideCargo } from "@/components/home/RideCargo";
import { ChapterStreet } from "@/components/home/ChapterStreet";
import { ChapterFactory } from "@/components/home/ChapterFactory";
import { ChapterUnderHood } from "@/components/home/ChapterUnderHood";
import { ChapterFinale } from "@/components/home/ChapterFinale";

export default function HomePage() {
  return (
    <div className="home-stack relative">
      <ChapterRail />
      <ChapterTwoSides />
      <RideCargo><ChapterStreet />
      <ChapterFactory /></RideCargo>
      <ChapterUnderHood />

      <ChapterFinale />
    </div>
  );
}


