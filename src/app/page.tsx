import type { Metadata } from "next";

import { AiSection } from "@/components/homepage/AiSection";
import { CtaSection } from "@/components/homepage/CtaSection";
import { Features } from "@/components/homepage/Features";
import { Footer } from "@/components/homepage/Footer";
import { Hero } from "@/components/homepage/Hero";
import { Navbar } from "@/components/homepage/Navbar";
import { Pricing } from "@/components/homepage/Pricing";

export const metadata: Metadata = {
  title: "DevStash - Stop Losing Your Developer Knowledge",
  description:
    "One fast, searchable home for your code snippets, AI prompts, commands, notes, files, images and links.",
};

export default function Home() {
  return (
    <>
      <Navbar />
      <main>
        <Hero />
        <Features />
        <AiSection />
        <Pricing />
        <CtaSection />
      </main>
      <Footer />
    </>
  );
}
