import { useEffect, useState } from "react";
import {
  BadgeCheck, Briefcase, Building2, CalendarClock, CalendarDays, Check, ChevronRight, CircleDollarSign, Copy, FolderOpen,
  Info, Funnel, Mail, MapPin, MessageCircle, NotebookPen, Package, Receipt, RefreshCw, FileText, Smartphone, Tags, UserRound,
  UserRoundCheck, Video, X, type LucideIcon,
} from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Avatar, FunnelMeter, IconBtn, MetaItem, TagChip } from "./bits";
import { AGENTS, CHANNELS, STAGES, TAGS, TAG_KEYS, type Conversation } from "./data";

const PRODUCT_OPTIONS = ["Google Ads", "Meta Ads"];
const splitProducts = (s: string) => s.split(",").map((x) => x.trim()).filter(Boolean);

export function ContactPanel({ c, onSave, onClose }: { c: Conversation; onSave: (c: Conversation) => void; onClose: () => void }) {
  const [form, setForm] = useState(c);
  const [meeting, setMeeting] = useState(true);
  useEffect(() => setForm(c), [c]);
  const dirty = JSON.stringify(form) !== JSON.stringify(c);
  const set = <K extends keyof Conversation>(k: K, v: Conversation[K]) => setForm((f) => ({ ...f, [k]: v }));
  const channel = CHANNELS.find((ch) => ch.id === c.channel);
  const copy = (v: string) => { void navigator.clipboard?.writeText(v); toast.success("Copiado"); };
  const products = splitProducts(form.products);
  const productOptions = Array.from(new Set([...PRODUCT_OPTIONS, ...splitProducts(c.products)]));
  const toggleProduct = (p: string) => set("products", (products.includes(p) ? products.filter((x) => x !== p) : [...products, p]).join(", "));

  return (
    <aside aria-label="Dados do contato" className="flex h-full min-h-0 w-full flex-col bg-surface">
      <div className="flex h-12 shrink-0 items-center justify-between px-4">
        <h2 className="text-xs font-semibold tracking-wide text-subtle uppercase">Ficha do contato</h2>
        <IconBtn label="Fechar dados do contato" onClick={onClose}><X /></IconBtn>
      </div>

      <div className="min-h-0 flex-1 space-y-3 overflow-y-auto px-3 pb-3">
        {/* Identificação */}
        <div className="relative overflow-hidden rounded-2xl border bg-elevated p-4">
          <div aria-hidden className="bg-brand absolute inset-x-0 top-0 h-14 opacity-20" />
          <div className="relative flex items-center gap-3">
            <Avatar name={c.name} size={52} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-base font-[650] tracking-tight">{c.name}</p>
              {c.contractSigned ? (
                <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-tag-ativo-bg px-2 py-0.5 text-[11px] font-medium text-tag-ativo">
                  <BadgeCheck className="size-3" /> Contrato assinado
                </span>
              ) : (
                <span className="mt-0.5 inline-flex items-center gap-1 rounded-full bg-muted px-2 py-0.5 text-[11px] font-medium text-subtle">Sem contrato</span>
              )}
            </div>
          </div>
          <div className="relative mt-3 flex min-w-0 items-center gap-3">
            <MetaItem Icon={Smartphone} text={channel?.name ?? ""} accent />
            <MetaItem Icon={UserRound} text={c.agent} />
          </div>
          <div className="relative mt-3 rounded-xl border border-success/25 bg-tag-ativo-bg/50 px-3 py-2">
            <div className="flex items-center justify-between gap-2">
              <span className="flex items-center gap-1.5 text-[10px] font-semibold tracking-wider text-subtle uppercase">
                <FileText className="size-3" /> ID do contrato
              </span>
              <button
                onClick={() => copy(c.externalId)}
                aria-label="Copiar ID do contrato"
                title="Copiar ID do contrato"
                className="flex size-6 shrink-0 items-center justify-center rounded-lg border border-success/25 bg-background/60 text-success transition-colors hover:bg-background"
              >
                <Copy className="size-3.5" />
              </button>
            </div>
            <p className="tabular mt-1 break-all font-mono text-[11px] leading-4 font-medium text-success">{c.externalId}</p>
          </div>
        </div>

        {/* WhatsApp */}
        <Card title="WhatsApp" Icon={MessageCircle}>
          <div className="flex items-center justify-between gap-2">
            <span className="tabular text-[15px] font-medium">{c.phone}</span>
            <IconBtn label="Copiar WhatsApp" onClick={() => copy(c.phone)}><Copy /></IconBtn>
          </div>
        </Card>

        {/* Observação */}
        <Card title="Observação" Icon={NotebookPen} aside={<span className="tabular text-[11px] text-subtle">{form.note.length}/300</span>}>
          <textarea value={form.note} maxLength={300} onChange={(e) => set("note", e.target.value)} placeholder="Escreva uma observação…" aria-label="Observação" rows={3} className={cn(inputCls, "resize-none py-2")} />
        </Card>

        {/* Reuniões */}
        <Card title="Reuniões" Icon={CalendarDays}>
          {meeting ? (
            <div className="space-y-3 rounded-xl border bg-background/50 p-3">
              <div>
                <p className="text-sm leading-5 font-semibold">Suporte · {c.name.toUpperCase()}</p>
                <p className="mt-0.5 flex items-center gap-1.5 text-xs text-muted-foreground"><UserRound className="size-3.5" /> {c.agent}</p>
                <p className="tabular mt-1 flex items-center gap-1.5 text-xs text-muted-foreground"><CalendarClock className="size-3.5" /> 10/12/2026 · 14:00–14:30</p>
              </div>
              <div className="flex gap-2">
                <a href="https://meet.google.com" target="_blank" rel="noopener" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent py-1.5 text-xs font-medium text-primary-soft hover:opacity-90"><Video className="size-3.5" /> Meet</a>
                <a href="https://calendar.google.com" target="_blank" rel="noopener" className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-lg bg-accent py-1.5 text-xs font-medium text-primary-soft hover:opacity-90"><CalendarDays className="size-3.5" /> Calendar</a>
              </div>
              <div className="flex gap-2">
                <Button variant="ghost" size="sm" className="flex-1 gap-1.5 rounded-lg bg-muted" onClick={() => toast("Escolha um novo horário")}><RefreshCw className="size-3.5" /> Reagendar</Button>
                <Button variant="ghost" size="sm" className="flex-1 rounded-lg text-destructive hover:text-destructive" onClick={() => { setMeeting(false); toast.success("Reunião cancelada"); }}>Cancelar</Button>
              </div>
            </div>
          ) : (
            <Button variant="ghost" size="sm" className="w-full gap-1.5 rounded-xl border border-dashed" onClick={() => { setMeeting(true); toast.success("Reunião agendada"); }}><CalendarClock className="size-4" /> Agendar reunião</Button>
          )}
        </Card>

        {/* Produtos e serviços */}
        <Card title="Produtos e serviços" Icon={Package}>
          <div className="space-y-1.5">
            {productOptions.map((p) => {
              const on = products.includes(p);
              return (
                <button key={p} role="checkbox" aria-checked={on} onClick={() => toggleProduct(p)} className={cn("flex w-full items-center gap-2.5 rounded-xl border px-3 py-2 text-sm transition-all", on ? "border-primary/40 bg-accent" : "hover:bg-muted")}>
                  <span className={cn("flex size-[18px] items-center justify-center rounded-md border transition-colors", on && "bg-brand border-transparent text-primary-foreground")}>{on && <Check className="size-3" strokeWidth={3} />}</span>
                  {p}
                </button>
              );
            })}
          </div>
        </Card>

        {/* Etiquetas */}
        <Card title="Etiquetas" Icon={Tags}>
          <div className="flex flex-wrap gap-1.5">
            {form.tags.map((t) => (
              <button key={t} aria-pressed onClick={() => set("tags", form.tags.filter((x) => x !== t))} className="rounded-full transition-opacity hover:opacity-70">
                <TagChip tag={t} />
              </button>
            ))}
            {TAG_KEYS.filter((t) => !form.tags.includes(t)).map((t) => (
              <button key={t} aria-pressed={false} onClick={() => set("tags", [...form.tags, t])} className="rounded-full opacity-40 transition-opacity hover:opacity-80">
                <TagChip tag={t} />
              </button>
            ))}
          </div>
          <p className="sr-only">{form.tags.map((t) => TAGS[t].label).join(", ")}</p>
        </Card>

        <SectionDivider Icon={Funnel} label="Funil de atendimento" />

        {/* Funil de atendimento */}
        <section className="space-y-2.5 rounded-2xl border bg-elevated p-3.5">
          <FunnelMeter stage={form.stage} className="px-0.5" />
          <Select value={form.stage} onValueChange={(v) => set("stage", v as Conversation["stage"])}>
            <SelectTrigger aria-label="Etapa do funil" className="h-9 w-full rounded-xl border-transparent bg-muted"><SelectValue /></SelectTrigger>
            <SelectContent>{STAGES.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
          </Select>
        </section>

        {/* Valor negociado */}
        <Card title="Valor negociado" Icon={CircleDollarSign}>
          <input value={form.value} onChange={(e) => set("value", e.target.value)} placeholder="R$ 0,00" aria-label="Valor negociado" className={cn(inputCls, "tabular h-10 text-[15px] font-medium")} />
        </Card>

        <Button disabled={!dirty} className="bg-brand h-10 w-full rounded-xl text-primary-foreground shadow-soft hover:opacity-90" onClick={() => { onSave(form); toast.success("Ficha atualizada"); }}>
          Atualizar
        </Button>

        {/* Outros dados */}
        <Expandable title="Outros dados" Icon={Info} count={8}>
          <div className="space-y-3">
            <Field Icon={Receipt} label="CNPJ" value={form.cnpj} onChange={(v) => set("cnpj", v)} onCopy={copy} />
            <Field Icon={Building2} label="Razão Social" value={form.razaoSocial} onChange={(v) => set("razaoSocial", v)} />
            <Field Icon={UserRoundCheck} label="Nome do Sócio" value={form.socio} onChange={(v) => set("socio", v)} />
            <Field Icon={MapPin} label="Endereço completo" value={form.endereco} onChange={(v) => set("endereco", v)} multiline />
            <Field Icon={Mail} label="E-mail" value={form.email} onChange={(v) => set("email", v)} onCopy={copy} />
            <div className="space-y-1">
              <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Briefcase className="size-3.5" />Responsável</span>
              <Select value={form.agent} onValueChange={(v) => set("agent", v)}>
                <SelectTrigger aria-label="Responsável" className="h-9 w-full rounded-xl border-transparent bg-muted"><SelectValue /></SelectTrigger>
                <SelectContent>{[...AGENTS, "Robô NEX"].map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <dl className="space-y-1.5 rounded-xl bg-muted p-3 text-xs">
              {[["Canal", `${channel?.name} · ${channel?.type}`], ["Conector", channel?.provider ?? ""], ["Criado em", c.createdAt]].map(([k, v]) => (
                <div key={k} className="grid grid-cols-[80px_minmax(0,1fr)] gap-2">
                  <dt className="text-subtle">{k}</dt>
                  <dd className="tabular break-all">{v}</dd>
                </div>
              ))}
            </dl>
          </div>
        </Expandable>

        {/* Mídias salvas */}
        <Expandable title="Mídias salvas" Icon={FolderOpen} count={2}>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1].map((i) => <div key={i} className="aspect-square rounded-xl bg-muted" />)}
          </div>
        </Expandable>

        {/* Cadastro */}
        <div className="grid grid-cols-2 gap-2">
          <Flag on={form.leadRegistered} label="Lead cadastrado" onClick={() => set("leadRegistered", !form.leadRegistered)} />
          <Flag on={form.clientRegistered} label="Cliente cadastrado" onClick={() => set("clientRegistered", !form.clientRegistered)} />
        </div>
      </div>
    </aside>
  );
}

const inputCls = "w-full rounded-xl border border-transparent bg-muted px-3 text-sm transition-colors placeholder:text-subtle focus:border-ring/40 focus:bg-background focus:outline-hidden";

// Marca a fronteira entre o bloco de etiquetas e o bloco do funil.
function SectionDivider({ Icon, label }: { Icon: LucideIcon; label: string }) {
  return (
    <div className="flex items-center gap-2 px-1 pt-1">
      <span aria-hidden className="h-px flex-1 bg-border" />
      <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold tracking-[0.14em] text-subtle uppercase">
        <Icon className="size-3.5 stroke-[1.75] text-cyan" /> {label}
      </span>
      <span aria-hidden className="h-px flex-1 bg-border" />
    </div>
  );
}

function Card({ title, Icon, aside, children }: { title: string; Icon: LucideIcon; aside?: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="space-y-2.5 rounded-2xl border bg-elevated p-3.5">
      <div className="flex items-center justify-between">
        <h3 className="flex items-center gap-2 text-[13px] font-semibold">
          <span className="flex size-6 items-center justify-center rounded-lg bg-accent text-primary-soft"><Icon className="size-3.5" /></span>
          {title}
        </h3>
        {aside}
      </div>
      {children}
    </section>
  );
}

function Expandable({ title, Icon, count, children }: { title: string; Icon: LucideIcon; count?: number; children: React.ReactNode }) {
  return (
    <Collapsible className="rounded-2xl border bg-elevated">
      <CollapsibleTrigger className="group flex w-full items-center justify-between rounded-2xl px-3.5 py-3 text-[13px] font-semibold transition-colors hover:bg-muted/50">
        <span className="flex items-center gap-2">
          <span className="flex size-6 items-center justify-center rounded-lg bg-accent text-primary-soft"><Icon className="size-3.5" /></span>
          {title}
          {count !== undefined && <span className="bg-brand tabular flex h-[18px] min-w-[18px] items-center justify-center rounded-full px-1 text-[11px] text-primary-foreground">{count}</span>}
        </span>
        <ChevronRight className="size-4 text-subtle transition-transform group-data-[state=open]:rotate-90" />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-3.5 pb-3.5">{children}</CollapsibleContent>
    </Collapsible>
  );
}

function Field({ Icon, label, value, onChange, multiline, onCopy }: { Icon: LucideIcon; label: string; value: string; onChange: (v: string) => void; multiline?: boolean; onCopy?: (v: string) => void }) {
  return (
    <label className="block space-y-1">
      <span className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5"><Icon className="size-3.5" />{label}</span>
        {onCopy && <button type="button" onClick={() => onCopy(value)} aria-label={`Copiar ${label}`} className="hover:text-foreground"><Copy className="size-3.5" /></button>}
      </span>
      {multiline ? <textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "resize-none py-1.5")} /> : <input value={value} onChange={(e) => onChange(e.target.value)} className={cn(inputCls, "h-9")} />}
    </label>
  );
}

function Flag({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button role="checkbox" aria-checked={on} onClick={onClick} className={cn("flex items-center gap-2 rounded-2xl border p-3 text-left text-xs font-medium transition-all", on ? "border-success/40 bg-tag-ativo-bg text-tag-ativo" : "bg-elevated text-subtle hover:bg-muted")}>
      <span className={cn("flex size-5 shrink-0 items-center justify-center rounded-full border", on && "border-transparent bg-success text-background")}>{on && <Check className="size-3" strokeWidth={3} />}</span>
      {label}
    </button>
  );
}
