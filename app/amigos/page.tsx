import type { Metadata } from "next";
import { FriendsHub } from "@/components/friends/FriendsHub";
import { GameShell } from "@/components/game/GameShell";

export const metadata: Metadata = { title: "Amigos — Prancheta", robots: { index: false } };

export default function AmigosPage() {
  return (
    <GameShell bare>
      <FriendsHub />
    </GameShell>
  );
}
