import { ArrowRight } from "lucide-react";
import Link from "next/link";
import { Hero } from "@/components/home/Hero";
import { LearningProcess } from "@/components/home/LearningProcess";
import { StatsOverview } from "@/components/home/StatsOverview";
import { SectionHeader } from "@/components/ui/SectionHeader";
import { TopicTile } from "@/components/topics/TopicTile";
import { TOPICS } from "@/data/topics";

export default function HomePage() {
  return (
    <div className="space-y-8 md:space-y-10">
      <Hero />
      <StatsOverview />
      <section>
        <SectionHeader
          title="Тақырыптар"
          subtitle="Қай тақырыпты қайталағыңыз келеді?"
          action={
            <Link href="/topics" className="inline-flex items-center gap-1 text-sm font-bold text-brand-600 hover:text-brand-800">
              Барлығы <ArrowRight className="size-4" />
            </Link>
          }
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5 lg:gap-4">
          {TOPICS.map((t, i) => (
            <TopicTile key={t.id} topic={t} index={i} />
          ))}
        </div>
      </section>
      <LearningProcess />
    </div>
  );
}
