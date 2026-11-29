"use client";

/**
 * Conquistas (supabase/migrations/0042_achievements.sql). O banco tem as
 * métricas, os alvos e os prêmios; aqui ficam os textos e os ícones, na
 * mesma ordem.
 */
import type { IconName } from "@/components/ui/Icon";
import { supabase } from "@/lib/supabase/client";

export type AchievementText = { title: string; desc: string; icon: IconName; group: string };

export const ACHIEVEMENTS: AchievementText[] = [
  { title: "Estreia", desc: "Dispute seu primeiro jogo valendo pontos", icon: "whistle", group: "Em campo" },
  { title: "Primeira vitória", desc: "Vença um jogo de liga ou passe de fase numa copa", icon: "star", group: "Em campo" },
  { title: "Embalado", desc: "Some 10 vitórias", icon: "star", group: "Em campo" },
  { title: "Máquina de vencer", desc: "Some 50 vitórias", icon: "trophy", group: "Em campo" },
  { title: "Artilharia", desc: "Marque 50 gols", icon: "bolt", group: "Em campo" },
  { title: "Chuva de gols", desc: "Marque 200 gols", icon: "bolt", group: "Em campo" },
  { title: "Goleada", desc: "Vença por 3 gols de diferença", icon: "bolt", group: "Em campo" },
  { title: "Muralha", desc: "Termine 10 jogos sem sofrer gol", icon: "shield", group: "Em campo" },
  { title: "Dono do clássico", desc: "Vença um clássico da rodada", icon: "swap", group: "Em campo" },
  { title: "Subiu!", desc: "Conquiste um acesso", icon: "arrow-right", group: "Temporadas" },
  { title: "Campeão", desc: "Termine uma temporada em 1º lugar", icon: "trophy", group: "Temporadas" },
  { title: "Elite", desc: "Chegue à Série A", icon: "trophy", group: "Temporadas" },
  { title: "Lenda", desc: "Chegue à Liga das Lendas", icon: "star", group: "Temporadas" },
  { title: "Rei da copa", desc: "Seja campeão de uma copa", icon: "trophy", group: "Temporadas" },
  { title: "Primeiro arremate", desc: "Arremate uma carta no leilão", icon: "gavel", group: "Clube" },
  { title: "Colecionador", desc: "Arremate 10 cartas no leilão", icon: "cards", group: "Clube" },
  { title: "Obras no clube", desc: "Some 5 níveis de estrutura (estádio, lanchonete e loja)", icon: "home", group: "Clube" },
  { title: "Estádio dos sonhos", desc: "Leve uma estrutura ao nível máximo", icon: "home", group: "Clube" },
  { title: "Fiel ao clube", desc: "Abra o baú 7 dias seguidos", icon: "clock", group: "Clube" },
  { title: "Resenha", desc: "Jogue um amistoso com um amigo", icon: "swap", group: "Clube" },
];

export type AchievementDef = { metric: string; target: number; reward: number };
export type Achievements = { defs: AchievementDef[]; stats: Record<string, number>; claimed: number };

export type AchievementView = AchievementText & AchievementDef & { id: number; have: number; done: boolean; claimed: boolean };

export async function loadAchievements(): Promise<AchievementView[]> {
  const { data, error } = await supabase().rpc("my_achievements");
  if (error) throw error;
  const a = data as Achievements;
  const claimed = BigInt(a.claimed ?? 0);
  return a.defs.map((d, id) => {
    const have = Math.min(d.target, a.stats[d.metric] ?? 0);
    return { ...ACHIEVEMENTS[id], ...d, id, have, done: have >= d.target, claimed: (claimed & (BigInt(1) << BigInt(id))) !== BigInt(0) };
  });
}

export async function claimAchievement(id: number): Promise<number> {
  const { data, error } = await supabase().rpc("claim_achievement", { p_id: id });
  if (error) throw error;
  return data as number;
}
