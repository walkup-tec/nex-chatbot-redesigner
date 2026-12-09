import { useEffect, useState } from "react";
import { BadgeCheck, Briefcase, Building2, ChevronDown, CircleDollarSign, Copy, FolderOpen, Headset, Info, KanbanSquare, Mail, MapPin, NotebookPen, Package, Phone, Receipt, Tags, UserRound, UserRoundCheck, X, type LucideIcon } from "lucide-react";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { cn } from "@/lib/utils";
import { Avatar, IconBtn, TagChip } from "./bits";
import { AGENTS, CHANNELS, STAGES, TAGS, TAG_KEYS, type Conversation } from "./data";

export function ContactPanel({ c, onSave, onClose }: { c: Conversation; onSave: (c: Conversation) => void; onClose: () => void }) {
  const [form, setForm] = useState(c);
  useEffect(() => setForm(c), [c]);
  const dirty = JSON.stringify(form) !== JSON.stringify(c);
  const set = <K extends keyof Conversation>(k: K, v: Conversation[K]) => setForm((f) => ({ ...f, [k]: v }));
  const channel = CHANNELS.find((ch) => ch.id === c.channel);
  const copy = (v: string) => { void navigator.clipboard?.writeText(v); toast.success("Copiado"); };

  return (
    <aside aria-label="Dados do contato" className="flex h-full min-h-0 w-full flex-col bg-surface">
      <div className="flex h-16 shrink-0 items-center justify-between border-b px-4">
        <h2 className="flex items-center gap-2 text-sm font-semibold"><UserRound className="size-4 text-primary-soft" /> Dados do contato</h2>
        <IconBtn label="Fechar dados do contato" onClick={onClose}><X /></IconBtn>
      </div>
      <div className="min-h-0 flex-1 overflow-y-auto">
        <div className="relative flex flex-col items-center gap-1.5 border-b px-4 py-6 text-center">
          <div aria-hidden className="bg-brand absolute inset-x-0 top-0 h-16 opacity-15" />
          <span className="relative"><Avatar name={c.name} size={64} /></span>
          <p className="mt-1 text-base font-[650]">{c.name}</p>
          <button onClick={() => copy(c.phone)} className="tabular inline-flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-[13px] text-muted-foreground transition-colors hover:text-foreground">
            <Phone className="size-3.5 text-cyan" /> {c.phone} <Copy className="size-3.5" aria-label="Copiar telefone" />
          </button>
          {c.contractSigned && (
            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-tag-ativo-bg px-2 py-0.5 text-xs font-medium text-tag-ativo">
              <BadgeCheck className="size-3.5" /> Contrato assinado
            </span>
          )}
        </div>

        <Section title="Empresa" Icon={Building2}>
          <Field Icon={Receipt} label="CNPJ" value={form.cnpj} onChange={(v) => set("cnpj", v)} copyable onCopy={copy} />
          <Field Icon={Briefcase} label="Razão Social" value={form.razaoSocial} onChange={(v) => set("razaoSocial", v)} />
          <Field Icon={UserRoundCheck} label="Nome do Sócio" value={form.socio} onChange={(v) => set("socio", v)} />
          <Field Icon={MapPin} label="Endereço completo" value={form.endereco} onChange={(v) => set("endereco", v)} multiline />
          <Field Icon={Mail} label="E-mail" value={form.email} onChange={(v) => set("email", v)} copyable onCopy={copy} />
        </Section>

        <Section title="Atendimento" Icon={Headset}>
          <LabeledSelect Icon={UserRound} label="Responsável" value={form.agent} onChange={(v) => set("agent", v)} options={[...AGENTS, "Robô NEX"]} />
          <LabeledSelect Icon={KanbanSquare} label="Etapa do Kanban" value={form.stage} onChange={(v) => set("stage", v as Conversation["stage"])} options={[...STAGES]} />
          <div className="space-y-1.5">
            <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Tags className="size-3.5" /> Etiquetas</span>
            <div className="flex flex-wrap gap-1.5">
              {TAG_KEYS.map((t) => {
                const on = form.tags.includes(t);
                return (
                  <button key={t} aria-pressed={on} onClick={() => set("tags", on ? form.tags.filter((x) => x !== t) : [...form.tags, t])} className={cn("rounded-full", !on && "opacity-45 hover:opacity-80")}>
                    <TagChip tag={t} />
                  </button>
                );
              })}
            </div>
            <p className="sr-only">{form.tags.map((t) => TAGS[t].label).join(", ")}</p>
          </div>
        </Section>

        <Section title="Comercial" Icon={CircleDollarSign}>
          <Field Icon={Package} label="Produtos e serviços" value={form.products} onChange={(v) => set("products", v)} />
          <Field Icon={CircleDollarSign} label="Valor negociado" value={form.value} onChange={(v) => set("value", v)} />
          <div className="flex gap-2">
            <Flag on={form.leadRegistered} label="Lead cadastrado" onClick={() => set("leadRegistered", !form.leadRegistered)} />
            <Flag on={form.clientRegistered} label="Cliente cadastrado" onClick={() => set("clientRegistered", !form.clientRegistered)} />
          </div>
        </Section>

        <Section title="Observação" Icon={NotebookPen}>
          <textarea value={form.note} maxLength={300} onChange={(e) => set("note", e.target.value)} aria-label="Observação" rows={3} className="w-full resize-none rounded-xl border border-transparent bg-muted px-3 py-2 text-sm transition-colors focus:border-ring/40 focus:bg-background focus:outline-hidden" />
          <p className="tabular text-right text-xs text-subtle">{form.note.length}/300</p>
        </Section>

        <Expandable Icon={FolderOpen} title="Mídias salvas" count={2}>
          <div className="grid grid-cols-3 gap-2">
            {[0, 1].map((i) => <div key={i} className="aspect-square rounded-xl bg-muted" />)}
          </div>
        </Expandable>
        <Expandable Icon={Info} title="Outros dados">
          <dl className="space-y-2 text-[13px]">
            {[["Canal", `${channel?.name} · ${channel?.type}`], ["Conector", channel?.provider ?? ""], ["Cidade", c.city || "—"], ["ID externo", c.externalId], ["Criado em", c.createdAt]].map(([k, v]) => (
              <div key={k} className="grid grid-cols-[96px_minmax(0,1fr)] gap-2">
                <dt className="text-subtle">{k}</dt>
                <dd className="tabular break-all">{v}</dd>
              </div>
            ))}
          </dl>
        </Expandable>
      </div>
      {dirty && (
        <div className="flex shrink-0 gap-2 border-t p-3">
          <Button variant="ghost" className="flex-1" onClick={() => setForm(c)}>Descartar</Button>
          <Button className="bg-brand flex-1 rounded-xl text-primary-foreground hover:opacity-90" onClick={() => { onSave(form); toast.success("Alterações salvas"); }}>Salvar alterações</Button>
        </div>
      )}
    </aside>
  );
}

function Section({ title, Icon, children }: { title: string; Icon: LucideIcon; children: React.ReactNode }) {
  return (
    <section className="space-y-3 border-b px-4 py-4">
      <h3 className="flex items-center gap-2 text-[13px] font-semibold"><span className="flex size-6 items-center justify-center rounded-lg bg-accent text-primary-soft"><Icon className="size-3.5" /></span>{title}</h3>
      {children}
    </section>
  );
}

function Expandable({ title, Icon, count, children }: { title: string; Icon: LucideIcon; count?: number; children: React.ReactNode }) {
  return (
    <Collapsible className="border-b">
      <CollapsibleTrigger className="group flex w-full items-center justify-between px-4 py-3 text-sm font-semibold hover:bg-muted/50">
        <span className="flex items-center gap-2"><span className="flex size-6 items-center justify-center rounded-lg bg-accent text-primary-soft"><Icon className="size-3.5" /></span>{title}{count !== undefined && <span className="tabular ml-1.5 text-xs text-subtle">{count}</span>}</span>
        <ChevronDown className="size-4 transition-transform group-data-[state=open]:rotate-180" />
      </CollapsibleTrigger>
      <CollapsibleContent className="px-4 pb-4">{children}</CollapsibleContent>
    </Collapsible>
  );
}

function Field({ Icon, label, value, onChange, multiline, copyable, onCopy }: { Icon: LucideIcon; label: string; value: string; onChange: (v: string) => void; multiline?: boolean; copyable?: boolean; onCopy?: (v: string) => void }) {
  const cls = "w-full rounded-xl border border-transparent bg-muted px-3 py-1.5 text-sm transition-colors focus:border-ring/40 focus:bg-background focus:outline-hidden";
  return (
    <label className="block space-y-1">
      <span className="flex items-center justify-between text-xs font-medium text-muted-foreground">
        <span className="flex items-center gap-1.5"><Icon className="size-3.5" />{label}</span>
        {copyable && onCopy && <button type="button" onClick={() => onCopy(value)} aria-label={`Copiar ${label}`} className="hover:text-foreground"><Copy className="size-3.5" /></button>}
      </span>
      {multiline ? <textarea rows={2} value={value} onChange={(e) => onChange(e.target.value)} className={cn(cls, "resize-none")} /> : <input value={value} onChange={(e) => onChange(e.target.value)} className={cn(cls, "h-9")} />}
    </label>
  );
}

function LabeledSelect({ Icon, label, value, onChange, options }: { Icon: LucideIcon; label: string; value: string; onChange: (v: string) => void; options: string[] }) {
  return (
    <div className="space-y-1">
      <span className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground"><Icon className="size-3.5" />{label}</span>
      <Select value={value} onValueChange={onChange}>
        <SelectTrigger aria-label={label} className="h-9 w-full rounded-xl border-transparent bg-muted"><SelectValue /></SelectTrigger>
        <SelectContent>{options.map((o) => <SelectItem key={o} value={o}>{o}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );
}

function Flag({ on, label, onClick }: { on: boolean; label: string; onClick: () => void }) {
  return (
    <button aria-pressed={on} onClick={onClick} className={cn("flex flex-1 items-center justify-center gap-1 rounded-xl border px-2 py-2 text-xs font-medium transition-all", on ? "border-success/40 bg-tag-ativo-bg text-tag-ativo" : "text-subtle")}>
      {on && <BadgeCheck className="size-3.5" />}{label}
    </button>
  );
}
