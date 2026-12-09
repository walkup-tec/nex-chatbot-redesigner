import type { ReactNode } from "react";
import type { LucideIcon } from "lucide-react";
import { Funnel } from "lucide-react";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { FUNNEL_STEPS, TAGS, funnelIndex, initials, type Stage, type TagKey } from "./data";

export function IconBtn({
  label,
  onClick,
  children,
  active,
  className,
  ...rest
}: {
  label: string;
  onClick?: () => void;
  children: ReactNode;
  active?: boolean;
  className?: string;
} & Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "onClick" | "children">) {
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        <button
          type="button"
          aria-label={label}
          onClick={onClick}
          className={cn(
            "inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all duration-200 hover:bg-muted hover:text-foreground active:scale-95 [&_svg]:size-[18px] [&_svg]:stroke-[1.5]",
            active && "bg-accent text-primary-soft",
            className,
          )}
          {...rest}
        >
          {children}
        </button>
      </TooltipTrigger>
      <TooltipContent>{label}</TooltipContent>
    </Tooltip>
  );
}

export function TagChip({ tag, className }: { tag: TagKey; className?: string }) {
  const t = TAGS[tag];
  return (
    <span className={cn("inline-flex h-[22px] items-center rounded-full px-2 text-xs font-medium whitespace-nowrap", t.className, className)}>
      {t.label}
    </span>
  );
}

// Etapa do funil: barra de progressão + nome. Não é etiqueta.
export function FunnelMeter({ stage, className }: { stage: Stage; className?: string }) {
  const idx = funnelIndex(stage);
  const lost = stage === "Perdido";
  const tone = lost ? "bg-destructive" : idx === 2 ? "bg-success" : idx === 1 ? "bg-primary-soft" : "bg-cyan";
  return (
    <span className={cn("inline-flex min-w-0 items-center gap-1.5", className)}>
      <Funnel className="size-3.5 shrink-0 stroke-[1.75] text-subtle" />
      <span aria-hidden className="flex items-center gap-[3px]">
        {FUNNEL_STEPS.map((s, i) => (
          <span key={s} className={cn("h-[3px] w-4 rounded-full", !lost && i <= idx ? tone : "bg-muted")} />
        ))}
      </span>
      <span className={cn("truncate text-[11px] font-medium", lost ? "text-destructive" : "text-muted-foreground")}>{stage}</span>
    </span>
  );
}

// Canal e responsável: ícone + nome, sem fundo de etiqueta (mesmo padrão do topo do chat).
export function MetaItem({ Icon, text, accent }: { Icon: LucideIcon; text: string; accent?: boolean }) {
  return (
    <span className="inline-flex min-w-0 items-center gap-1 text-xs text-muted-foreground">
      <Icon className={cn("size-3.5 shrink-0 stroke-[1.75]", accent && "text-cyan")} />
      <span className="truncate">{text}</span>
    </span>
  );
}

const AVATAR_TONES = ["bg-tag-alto-bg text-tag-alto", "bg-tag-entrante-bg text-tag-entrante", "bg-tag-suporte-bg text-tag-suporte", "bg-tag-ativo-bg text-tag-ativo", "bg-tag-lead-bg text-tag-lead"];

export function Avatar({ name, size = 36 }: { name: string; size?: number }) {
  const tone = AVATAR_TONES[name.length % AVATAR_TONES.length] ?? AVATAR_TONES[0];
  return (
    <span
      aria-hidden
      style={{ width: size, height: size, fontSize: size * 0.36 }}
      className={cn("inline-flex shrink-0 items-center justify-center rounded-full font-semibold ring-2 ring-surface", tone)}
    >
      {initials(name)}
    </span>
  );
}

export function NexWordmark({ logoSrc }: { logoSrc?: string }) {
  if (logoSrc) return <img src={logoSrc} alt="NEX" className="h-5 w-auto" />;
  return (
    <span className="inline-flex items-center gap-2">
      <span className="bg-brand flex size-7 items-center justify-center rounded-lg text-[11px] font-bold text-primary-foreground shadow-soft">N</span>
      <span className="text-[15px] font-bold uppercase tracking-[0.12em] text-foreground">NEX</span>
    </span>
  );
}
