import { Bot, Filter, Headset, Hourglass, Inbox, MessageCircleDashed, Moon, Pin, Plus, Search, SlidersHorizontal, Smartphone, Sun, UserRound, type LucideIcon } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";
import { Avatar, IconBtn, MetaItem, NexWordmark, TagChip } from "./bits";
import {
  AGENTS,
  CHANNELS,
  EMPTY_FILTERS,
  TAGS,
  EDITABLE_TAG_KEYS,
  lastMessage,
  previewText,
  type Conversation,
  type Filters,
  type QueueTab,
} from "./data";

export type TabKey = QueueTab | "todas";
const TABS: { key: TabKey; label: string; Icon: LucideIcon }[] = [
  { key: "atendimento", label: "Atendendo", Icon: Headset },
  { key: "aguardando", label: "Aguardando", Icon: Hourglass },
  { key: "robo", label: "Robô", Icon: Bot },
  { key: "todas", label: "Todas", Icon: Inbox },
];

type Props = {
  all: Conversation[];
  items: Conversation[];
  loading: boolean;
  tab: TabKey;
  onTab: (t: TabKey) => void;
  query: string;
  onQuery: (q: string) => void;
  filters: Filters;
  onFilters: (f: Filters) => void;
  selectedId: string | null;
  onSelect: (id: string) => void;
  onNew: () => void;
  dark: boolean;
  onToggleTheme: () => void;
};

export function ConversationList(p: Props) {
  const count = (t: TabKey) => p.all.filter((c) => (t === "todas" ? true : c.tab === t && !c.finished)).length;
  const activeFilters = Object.values(p.filters).filter((v) => v !== "all").length;

  return (
    <div className="flex h-full min-h-0 flex-col bg-surface">
      <div className="flex h-16 shrink-0 items-center justify-between px-4">
        <div className="flex items-center gap-3">
          <NexWordmark />
          <span className="h-4 w-px bg-border" />
          <h1 className="text-[15px] font-[650] tracking-tight">Atendimento</h1>
        </div>
        <IconBtn label={p.dark ? "Usar modo claro" : "Usar modo escuro"} onClick={p.onToggleTheme}>
          {p.dark ? <Sun /> : <Moon />}
        </IconBtn>
      </div>

      <div className="space-y-3 px-4 pt-3">
        <div className="flex items-center justify-between">
          <h2 className="text-[13px] font-semibold text-muted-foreground">Conversas</h2>
          <div className="flex items-center gap-1">
            <IconBtn label="Nova conversa" onClick={p.onNew}>
              <Plus />
            </IconBtn>
            <Popover>
              <Tooltipless>
                <PopoverTrigger asChild>
                  <button
                    type="button"
                    aria-label="Filtrar conversas"
                    title="Filtrar conversas"
                    className={cn(
                      "relative inline-flex size-8 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-muted hover:text-foreground",
                      activeFilters > 0 && "bg-accent text-primary-soft",
                    )}
                  >
                    <SlidersHorizontal className="size-[18px] stroke-[1.5]" />
                    {activeFilters > 0 && (
                      <span className="tabular absolute -top-0.5 -right-0.5 flex size-4 items-center justify-center rounded-full bg-primary text-[10px] font-semibold text-primary-foreground">
                        {activeFilters}
                      </span>
                    )}
                  </button>
                </PopoverTrigger>
              </Tooltipless>
              <PopoverContent align="end" className="w-72 space-y-3 rounded-2xl border bg-elevated shadow-soft">
                <p className="flex items-center gap-2 text-sm font-semibold"><Filter className="size-4 text-primary-soft" /> Filtros</p>
                <FilterSelect label="Canal" value={p.filters.channel} onChange={(v) => p.onFilters({ ...p.filters, channel: v as Filters["channel"] })} options={CHANNELS.map((c) => ({ value: c.id, label: `${c.name} · ${c.type}` }))} />
                <FilterSelect label="Responsável" value={p.filters.agent} onChange={(v) => p.onFilters({ ...p.filters, agent: v })} options={[...AGENTS, "Robô NEX"].map((a) => ({ value: a, label: a }))} />
                <FilterSelect label="Etiqueta" value={p.filters.tag} onChange={(v) => p.onFilters({ ...p.filters, tag: v as Filters["tag"] })} options={EDITABLE_TAG_KEYS.map((t) => ({ value: t, label: TAGS[t].label }))} />
                <Button variant="ghost" size="sm" className="w-full" onClick={() => p.onFilters(EMPTY_FILTERS)}>
                  Limpar filtros
                </Button>
              </PopoverContent>
            </Popover>
          </div>
        </div>
        <label className="relative block">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-subtle" />
          <input
            value={p.query}
            onChange={(e) => p.onQuery(e.target.value)}
            placeholder="Buscar por nome ou WhatsApp"
            aria-label="Buscar por nome ou WhatsApp"
            className="h-10 w-full rounded-xl border border-transparent bg-muted pr-3 pl-9 text-sm transition-colors placeholder:text-subtle focus:border-ring/40 focus:bg-background focus:outline-hidden"
          />
        </label>
      </div>

      <div role="tablist" aria-label="Filas" className="mx-4 mt-3 grid grid-cols-4 gap-1 rounded-xl bg-muted p-1">
        {TABS.map((t) => (
          <button
            key={t.key}
            role="tab"
            aria-selected={p.tab === t.key}
            onClick={() => p.onTab(t.key)}
            className={cn(
              "flex min-w-0 flex-col items-center gap-0.5 rounded-lg py-1.5 text-[11px] font-medium transition-all duration-200",
              p.tab === t.key ? "bg-surface text-foreground shadow-soft" : "text-subtle hover:text-foreground",
            )}
          >
            <span className="flex items-center gap-1"><t.Icon className={cn("size-3.5 stroke-[1.75]", p.tab === t.key && "text-primary-soft")} /><span className="tabular text-[11px]">{count(t.key)}</span></span>
            <span className="truncate">{t.label}</span>
          </button>
        ))}
      </div>

      <div className="min-h-0 flex-1 overflow-y-auto px-2 py-2">
        {p.loading ? (
          Array.from({ length: 6 }, (_, i) => (
            <div key={i} className="flex gap-3 px-4 py-3">
              <Skeleton className="size-9 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-3.5 w-2/3" />
                <Skeleton className="h-3 w-full" />
              </div>
            </div>
          ))
        ) : p.items.length === 0 ? (
          <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
            <span className="flex size-12 items-center justify-center rounded-2xl bg-muted text-subtle"><MessageCircleDashed className="size-6 stroke-[1.5]" /></span>
            <p className="text-sm text-muted-foreground">Nenhuma conversa encontrada</p>
            <Button variant="outline" size="sm" onClick={() => { p.onFilters(EMPTY_FILTERS); p.onQuery(""); }}>
              Limpar filtros
            </Button>
          </div>
        ) : (
          <ul className="space-y-0.5">
            {p.items.map((c) => (
              <ConversationRow key={c.id} c={c} selected={c.id === p.selectedId} onSelect={() => p.onSelect(c.id)} />
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Tooltipless({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}

function ConversationRow({ c, selected, onSelect }: { c: Conversation; selected: boolean; onSelect: () => void }) {
  const last = lastMessage(c);
  const channel = CHANNELS.find((ch) => ch.id === c.channel);
  const unread = c.unread > 0;
  return (
    <li>
      <button
        onClick={onSelect}
        aria-current={selected ? "true" : undefined}
        className={cn(
          "relative grid w-full grid-cols-[auto_minmax(0,1fr)_auto] gap-3 rounded-xl px-3 py-2.5 text-left transition-all duration-200 hover:bg-muted/70",
          selected && "bg-selected hover:bg-selected",
        )}
      >
        <span className="relative h-fit"><Avatar name={c.name} size={40} />{c.tab === "robo" && <span className="bg-brand absolute -right-0.5 -bottom-0.5 flex size-4 items-center justify-center rounded-full text-primary-foreground ring-2 ring-surface"><Bot className="size-2.5" /></span>}</span>
        <div className="min-w-0">
          <div className="flex items-center gap-1.5">
            <span className={cn("truncate text-sm", unread ? "font-[650]" : "font-medium")}>{c.name}</span>
            {c.pinned && <Pin aria-label="Fixada" className="size-3.5 shrink-0 rotate-45 stroke-[1.75] text-subtle" />}
          </div>
          <p className={cn("truncate text-[13px] leading-[18px]", unread ? "font-medium text-foreground" : "text-muted-foreground")}>
            {last?.from === "out" ? "Você: " : ""}
            {previewText(last)}
          </p>
          <div className="mt-1.5 flex min-w-0 items-center gap-3">
            <MetaItem Icon={Smartphone} text={channel?.name ?? ""} accent />
            <MetaItem Icon={UserRound} text={c.agent} />
          </div>
          {c.tags.length > 0 && (
            <div className="mt-1.5 flex flex-wrap gap-1">
              {c.tags.map((t) => <TagChip key={t} tag={t} />)}
            </div>
          )}
        </div>
        <div className="flex flex-col items-end gap-1.5">
          <span className={cn("tabular text-xs font-medium", unread ? "text-primary-soft" : "text-subtle")}>
            {last?.day === "Ontem" ? "Ontem" : last?.time}
          </span>
          {unread && (
            <span aria-label={`${c.unread} não lidas`} className="bg-brand tabular flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] font-semibold text-primary-foreground">
              {c.unread}
            </span>
          )}
        </div>
      </button>
    </li>
  );
}

function FilterSelect({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: { value: string; label: string }[] }) {
  return (
    <div className="space-y-1">
      <span className="text-xs font-medium text-muted-foreground">{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="h-9 w-full rounded-xl">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="all">Todos</SelectItem>
          {options.map((o) => (
            <SelectItem key={o.value} value={o.value}>
              {o.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
