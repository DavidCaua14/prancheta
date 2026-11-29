import type { Metadata } from "next";
import { AchievementsBoard } from "@/components/achievements/AchievementsBoard";
import { GameShell } from "@/components/game/GameShell";

export const metadata: Metadata = { title: "Conquistas — Prancheta", robots: { index: false } };

export default function ConquistasPage() {
  return (
    <GameShell bare>
      <AchievementsBoard />
    </GameShell>
  );
}
