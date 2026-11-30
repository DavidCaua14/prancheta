"use client";

import { useState } from "react";
import { Icon } from "@/components/ui/Icon";

/** Botão de copiar o e-mail do suporte. */
export function CopyEmail({ email }: { email: string }) {
  const [ok, setOk] = useState(false);
  return (
    <button
      type="button"
      onClick={async () => {
        try {
          await navigator.clipboard.writeText(email);
          setOk(true);
          window.setTimeout(() => setOk(false), 2000);
        } catch {}
      }}
      className="btn btn-paper"
    >
      <Icon name={ok ? "check" : "copy"} className="h-5 w-5" /> {ok ? "Copiado!" : "Copiar e-mail"}
    </button>
  );
}
