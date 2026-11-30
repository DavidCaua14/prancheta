import type { Metadata } from "next";
import { GameShell } from "@/components/game/GameShell";
import { PacksScreen } from "@/components/packs/PacksScreen";

export const metadata: Metadata = { title: "Pacotes — Prancheta", robots: { index: false } };

export default function PacotesPage() {
  return (
    <GameShell bare>
      <PacksScreen />
    </GameShell>
  );
}
