"use client";

import { useEffect, type ReactNode } from "react";
import { MotionConfig } from "framer-motion";
import { useSettings } from "@/lib/storage/settings-store";
import { syncResultsFromServer } from "@/lib/storage/results-repository";
import { cn } from "@/lib/cn";
import { BottomNav } from "./BottomNav";
import { Sidebar } from "./Sidebar";
import { TopBar } from "./TopBar";

export function AppShell({ children }: { children: ReactNode }) {
  const [settings] = useSettings();
  useEffect(() => {
    void syncResultsFromServer();
  }, []);
  return (
    <MotionConfig reducedMotion={settings.animations ? "user" : "always"}>
      <div className={cn("min-h-dvh md:pl-[6.5rem] lg:pl-[17.5rem]", !settings.animations && "reduce-motion")}>
        <Sidebar />
        <main className="mx-auto w-full max-w-6xl px-4 pb-32 pt-4 sm:px-6 md:pb-12 md:pr-8 md:pt-5">
          <TopBar />
          {children}
        </main>
        <BottomNav />
      </div>
    </MotionConfig>
  );
}
