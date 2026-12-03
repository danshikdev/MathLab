"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { Clock } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Illustration } from "@/components/ui/Illustration";
import { QUESTIONS } from "@/data/questions";
import type { Topic } from "@/lib/types";
import { cn } from "@/lib/cn";

/** Compact topic tile used for quick access on the home page. */
export function TopicTile({ topic, index = 0 }: { topic: Topic; index?: number }) {
  const available = topic.status === "available";
  const n = QUESTIONS.filter((q) => q.topicId === topic.id).length;
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.05 * index, duration: 0.35 }}
      whileHover={{ y: -4 }}
    >
      <Link
        href={available ? `/tests/${topic.id}` : `/topics#${topic.id}`}
        className={cn("card group flex h-full flex-col items-center p-3 pb-4 text-center transition-shadow hover:shadow-lift", !available && "opacity-90")}
      >
        <div className={cn("grid aspect-[4/3] w-full place-items-center rounded-2xl bg-gradient-to-br", topic.accent)}>
          <Illustration
            name={topic.image}
            className={cn("max-h-[62%] w-auto max-w-[62%] transition-transform duration-300 group-hover:scale-110", !available && "grayscale-[35%]")}
            sizes="120px"
          />
        </div>
        <h3 className="mt-3 text-[15px] font-extrabold text-ink">{topic.title}</h3>
        <div className="mt-1.5">
          {available ? (
            <Badge tone="success">{n} сұрақ</Badge>
          ) : (
            <Badge tone="muted" icon={<Clock className="size-3" />}>
              Жақында
            </Badge>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
