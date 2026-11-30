import type { IconName } from "@/components/ui/Icon";
import { MedalArt } from "./MedalArt";

/**
 * Medalha de conquista, desenhada em SVG (MedalArt): fita na cor do grupo,
 * metal pela dificuldade e emblema próprio. Bloqueada: cinza, com cadeado.
 */
export function Medal({ slug, group, locked = false, className = "h-14 w-14" }: { slug: string; icon?: IconName; group: string; locked?: boolean; className?: string }) {
  return (
    <span className={`relative inline-block shrink-0 ${locked ? "" : "drop-shadow-[0_3px_0_var(--ink)]"} ${className}`}>
      <MedalArt slug={slug} group={group} locked={locked} />
    </span>
  );
}
