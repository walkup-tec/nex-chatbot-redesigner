import { useEffect, useLayoutEffect, useRef, useState } from "react";
import {
  AlertCircle, ArrowDown, ArrowLeft, Bot, Calendar, CalendarClock, Check, CheckCheck, Clock, ExternalLink, FileSignature,
  FileText, FormInput, Image as ImageIcon, MessageSquareQuote, Mic, MoreHorizontal, MoreVertical, PanelRight, Paperclip,
  Pause, Pin, Play, Reply, SendHorizontal, Sparkles, Wrench, X, Palette, ScrollText, ArrowRightLeft, CircleCheck, Smartphone, UserRound,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipTrigger } from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { Avatar, IconBtn } from "./bits";
import { CHANNELS, QUICK_REPLIES, type Conversation, type Message, type MsgStatus } from "./data";

const PAGE = 12;

type Props = {
  c: Conversation;
  draft: string;
  onDraft: (v: string) => void;
  onSend: (text: string, replyTo?: Message["replyTo"]) => void;
  onRetry: (msgId: string) => void;
  onTransfer: () => void;
  onFinish: () => void;
  onTogglePin: () => void;
  onToggleBot: () => void;
  contactOpen: boolean;
  onToggleContact: () => void;
  onBack?: () => void;
};

export function ChatPanel(p: Props) {
  const { c } = p;
  const channel = CHANNELS.find((ch) => ch.id === c.channel);
  const [visible, setVisible] = useState(PAGE);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [atBottom, setAtBottom] = useState(true);
  const [replyTo, setReplyTo] = useState<Message | null>(null);
  const scroller = useRef<HTMLDivElement>(null);
  const prevHeight = useRef<number | null>(null);
  const textarea = useRef<HTMLTextAreaElement>(null);

  const total = c.messages.length;
  const shown = c.messages.slice(Math.max(0, total - visible));
  const hasOlder = visible < total;

  useEffect(() => {
    setVisible(PAGE);
    setReplyTo(null);
    requestAnimationFrame(() => {
      const el = scroller.current;
      if (el) el.scrollTop = el.scrollHeight;
    });
  }, [c.id]);

  // keep pinned to bottom when new messages arrive and the agent is already there
  useEffect(() => {
    const el = scroller.current;
    if (el && atBottom) el.scrollTop = el.scrollHeight;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [total]);

  // preserve position after older page loads
  useLayoutEffect(() => {
    const el = scroller.current;
    if (el && prevHeight.current !== null) {
      el.scrollTop = el.scrollHeight - prevHeight.current;
      prevHeight.current = null;
    }
  }, [visible]);

  const loadOlder = () => {
    if (loadingOlder || !hasOlder) return;
    setLoadingOlder(true);
    window.setTimeout(() => {
      prevHeight.current = scroller.current?.scrollHeight ?? null;
      setVisible((v) => v + PAGE);
      setLoadingOlder(false);
    }, 500);
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    setAtBottom(el.scrollHeight - el.scrollTop - el.clientHeight < 80);
    if (el.scrollTop < 40) loadOlder();
  };

  const send = () => {
    const text = p.draft.trim();
    if (!text) return;
    p.onSend(text, replyTo ? { author: replyTo.from === "in" ? c.name : "Você", text: replyTo.text ?? (replyTo.kind === "audio" ? "Áudio" : "Mídia") } : undefined);
    setReplyTo(null);
    setAtBottom(true);
  };

  const tool = (name: string) => toast(`${name}`, { description: "Disponível na versão conectada." });

  return (
    <section aria-label={`Conversa com ${c.name}`} className="flex h-full min-h-0 min-w-0 flex-1 flex-col overflow-hidden bg-surface md:rounded-2xl md:border md:shadow-soft">
      <header className="flex h-16 shrink-0 items-center gap-3 border-b px-4">
        {p.onBack && (
          <Button variant="ghost" size="sm" onClick={p.onBack} className="-ml-2 gap-1 px-2">
            <ArrowLeft className="size-4" /> Voltar
          </Button>
        )}
        <span className="relative"><Avatar name={c.name} size={40} /><span className="absolute right-0 bottom-0 size-2.5 rounded-full bg-success ring-2 ring-surface" /></span>
        <div className="min-w-0 flex-1">
          <h2 className="truncate text-[15px] leading-6 font-[650] tracking-tight">{c.name}</h2>
          <p className="flex min-w-0 items-center gap-3 text-[12px] leading-[18px] text-muted-foreground">
            <span className="inline-flex min-w-0 items-center gap-1"><Smartphone className="size-3.5 shrink-0 stroke-[1.75] text-cyan" /><span className="truncate">{channel?.name}</span></span>
            <span className="inline-flex min-w-0 items-center gap-1"><UserRound className="size-3.5 shrink-0 stroke-[1.75]" /><span className="truncate">{c.agent}</span></span>
            {c.finished && <span className="inline-flex items-center gap-1 text-success"><CircleCheck className="size-3.5" /> Finalizada</span>}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <Button variant="ghost" size="sm" className="hidden gap-1.5 rounded-xl bg-muted md:inline-flex" onClick={p.onTransfer}><ArrowRightLeft className="size-4 stroke-[1.75]" /> Transferir</Button>
          <Button size="sm" className="bg-brand hidden gap-1.5 rounded-xl text-primary-foreground shadow-soft hover:opacity-90 md:inline-flex" onClick={p.onFinish} disabled={c.finished}><CircleCheck className="size-4 stroke-[1.75]" /> Finalizar</Button>
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <button aria-label="Mais ações" className="inline-flex size-8 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                    <MoreVertical className="size-[18px] stroke-[1.5]" />
                  </button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>Mais ações</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="end" className="w-56 rounded-xl bg-elevated">
              <DropdownMenuItem className="md:hidden" onSelect={p.onTransfer}><ArrowRightLeft /> Transferir</DropdownMenuItem>
              <DropdownMenuItem className="md:hidden" disabled={c.finished} onSelect={p.onFinish}><CircleCheck /> Finalizar</DropdownMenuItem>
              <DropdownMenuSeparator className="md:hidden" />
              <DropdownMenuItem onSelect={() => toast.success("Retorno agendado para amanhã às 14:00")}><CalendarClock /> Agendar retorno</DropdownMenuItem>
              <DropdownMenuItem onSelect={() => toast.success("Convite de reunião enviado")}><Calendar /> Agendar reunião</DropdownMenuItem>
              <DropdownMenuItem onSelect={p.onToggleBot}><Bot /> Alternar robô</DropdownMenuItem>
              <DropdownMenuItem onSelect={p.onTogglePin}><Pin /> {c.pinned ? "Desafixar conversa" : "Fixar conversa"}</DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem onSelect={() => window.open(`https://wa.me/${c.phone.replace(/\D/g, "")}`, "_blank", "noopener")}><ExternalLink /> Abrir no WhatsApp</DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
          <IconBtn label="Dados do contato" active={p.contactOpen} onClick={p.onToggleContact} aria-expanded={p.contactOpen}>
            <PanelRight />
          </IconBtn>
        </div>
      </header>

      <div className="relative min-h-0 flex-1">
        <div ref={scroller} onScroll={onScroll} className="h-full overflow-y-auto bg-background/40 px-4 py-4 md:px-8" aria-live="polite">
          <div className="mx-auto flex max-w-[960px] flex-col">
            {hasOlder && (
              <div className="mb-3 flex justify-center">
                <Button variant="ghost" size="sm" onClick={loadOlder} disabled={loadingOlder} className="text-xs text-muted-foreground">
                  {loadingOlder ? "Carregando mensagens…" : "Carregar mensagens anteriores"}
                </Button>
              </div>
            )}
            {shown.map((msg, i) => {
              const prev = shown[i - 1];
              const newDay = !prev || prev.day !== msg.day;
              const grouped = !!prev && !newDay && prev.from === msg.from;
              return (
                <div key={msg.id}>
                  {newDay && (
                    <div className="my-4 flex justify-center">
                      <span className="inline-flex items-center gap-1.5 rounded-full border bg-surface px-3 py-1 text-[11px] font-medium text-subtle shadow-soft"><Calendar className="size-3" />{msg.day}</span>
                    </div>
                  )}
                  <Bubble msg={msg} grouped={grouped} onReply={() => { setReplyTo(msg); textarea.current?.focus(); }} onRetry={() => p.onRetry(msg.id)} />
                </div>
              );
            })}
          </div>
        </div>
        {!atBottom && (
          <button
            onClick={() => { const el = scroller.current; if (el) el.scrollTo({ top: el.scrollHeight, behavior: "smooth" }); }}
            className="absolute bottom-4 left-1/2 inline-flex -translate-x-1/2 items-center gap-1.5 rounded-full border bg-elevated px-3.5 py-2 text-xs font-medium shadow-soft backdrop-blur-sm"
          >
            <ArrowDown className="size-3.5" /> Ir para as mensagens recentes
          </button>
        )}
      </div>

      <footer className="shrink-0 px-3 pt-2 pb-3 md:px-4">
        {replyTo && (
          <div className="mb-2 flex items-start gap-2 rounded-xl border-l-2 border-primary bg-muted px-3 py-2">
            <div className="min-w-0 flex-1">
              <p className="text-xs font-medium text-primary-soft">Respondendo a {replyTo.from === "in" ? c.name : "você"}</p>
              <p className="truncate text-[13px] text-muted-foreground">{replyTo.text ?? "Mídia"}</p>
            </div>
            <IconBtn label="Cancelar resposta" onClick={() => setReplyTo(null)} className="size-6"><X /></IconBtn>
          </div>
        )}
        <div className="flex items-end gap-1 rounded-2xl border bg-background p-1.5 shadow-soft transition-colors focus-within:border-ring/50">
          <IconBtn label="Anexar" onClick={() => tool("Anexar arquivo")}><Paperclip /></IconBtn>
          <Popover>
            <Tooltip>
              <TooltipTrigger asChild>
                <PopoverTrigger asChild>
                  <button aria-label="Respostas rápidas" className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                    <MessageSquareQuote className="size-[18px] stroke-[1.5]" />
                  </button>
                </PopoverTrigger>
              </TooltipTrigger>
              <TooltipContent>Respostas rápidas</TooltipContent>
            </Tooltip>
            <PopoverContent align="start" side="top" className="w-80 rounded-xl bg-elevated p-1">
              <p className="px-2 py-1.5 text-xs font-medium text-muted-foreground">Respostas rápidas</p>
              {QUICK_REPLIES.map((q) => (
                <button key={q.title} onClick={() => { p.onDraft(q.text); textarea.current?.focus(); }} className="block w-full rounded-lg px-2 py-2 text-left hover:bg-muted">
                  <span className="block text-sm font-medium">{q.title}</span>
                  <span className="line-clamp-1 text-[13px] text-muted-foreground">{q.text}</span>
                </button>
              ))}
            </PopoverContent>
          </Popover>
          <DropdownMenu>
            <Tooltip>
              <TooltipTrigger asChild>
                <DropdownMenuTrigger asChild>
                  <button aria-label="Ferramentas" className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl text-muted-foreground transition-all hover:bg-muted hover:text-foreground">
                    <Wrench className="size-[18px] stroke-[1.5]" />
                  </button>
                </DropdownMenuTrigger>
              </TooltipTrigger>
              <TooltipContent>Ferramentas</TooltipContent>
            </Tooltip>
            <DropdownMenuContent align="start" side="top" className="w-56 rounded-xl bg-elevated">
              {[
                ["Bots", Sparkles], ["Artes", Palette], ["Proposta", FileText], ["Minuta", ScrollText], ["Formulário", FormInput], ["Assinatura de contrato", FileSignature],
              ].map(([label, Icon]) => {
                const I = Icon as typeof Sparkles;
                return <DropdownMenuItem key={label as string} onSelect={() => tool(label as string)}><I /> {label as string}</DropdownMenuItem>;
              })}
            </DropdownMenuContent>
          </DropdownMenu>
          <textarea
            ref={textarea}
            rows={1}
            value={p.draft}
            onChange={(e) => p.onDraft(e.target.value)}
            onKeyDown={(e) => { if (e.key === "Enter" && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="Escreva uma mensagem…"
            aria-label="Escreva uma mensagem"
            className="max-h-36 min-h-8 flex-1 resize-none bg-transparent px-2 py-1.5 text-sm leading-[21px] outline-hidden placeholder:text-subtle [field-sizing:content]"
          />
          <IconBtn label="Gravar áudio" onClick={() => tool("Gravar áudio")}><Mic /></IconBtn>
          <Button onClick={send} disabled={!p.draft.trim()} aria-label="Enviar" className="bg-brand size-9 rounded-xl p-0 text-primary-foreground shadow-soft transition-all hover:opacity-90 active:scale-95">
            <SendHorizontal className="size-[18px]" />
          </Button>
        </div>
      </footer>
    </section>
  );
}

const STATUS: Record<MsgStatus, { label: string; Icon: typeof Check; className?: string }> = {
  enviando: { label: "Enviando", Icon: Clock },
  enviada: { label: "Enviada", Icon: Check },
  entregue: { label: "Entregue", Icon: CheckCheck },
  lida: { label: "Lida", Icon: CheckCheck, className: "text-cyan" },
  falha: { label: "Falha ao enviar", Icon: AlertCircle, className: "text-destructive" },
};

function Bubble({ msg, grouped, onReply, onRetry }: { msg: Message; grouped: boolean; onReply: () => void; onRetry: () => void }) {
  const out = msg.from === "out";
  const st = msg.status ? STATUS[msg.status] : null;
  return (
    <div className={cn("group flex items-center gap-1", out ? "flex-row-reverse" : "", grouped ? "mt-1" : "mt-3")}>
      <div className={cn("max-w-[min(560px,82%)] rounded-2xl px-3.5 py-2.5 text-sm leading-[21px] shadow-soft", out ? (grouped ? "bg-bubble-out" : "rounded-tr-md bg-bubble-out") : (grouped ? "border bg-bubble-in" : "rounded-tl-md border bg-bubble-in"), msg.status === "falha" && "ring-1 ring-destructive/50")}>
        {msg.replyTo && (
          <div className="mb-1.5 rounded-md border-l-2 border-primary-soft bg-background/50 px-2 py-1">
            <p className="text-xs font-medium text-primary-soft">{msg.replyTo.author}</p>
            <p className="line-clamp-1 text-[13px] text-muted-foreground">{msg.replyTo.text}</p>
          </div>
        )}
        {msg.kind === "text" && <p className="whitespace-pre-wrap break-words">{msg.text}</p>}
        {msg.kind === "image" && (
          <figure>
            <div className="flex aspect-[4/3] w-60 items-center justify-center rounded-xl bg-muted text-subtle">
              <ImageIcon className="size-8 stroke-[1.5]" aria-hidden />
            </div>
            {msg.text && <figcaption className="mt-1.5">{msg.text}</figcaption>}
          </figure>
        )}
        {msg.kind === "audio" && <AudioPlayer duration={msg.duration ?? "0:00"} />}
        {msg.kind === "unavailable" && (
          <div className="flex items-center gap-2 text-[13px] text-muted-foreground">
            <AlertCircle className="size-4 text-destructive" /> Não foi possível carregar
            <button onClick={() => toast("Tentando carregar a mídia novamente…")} className="font-medium text-primary-soft underline-offset-2 hover:underline">Tentar novamente</button>
          </div>
        )}
        <div className="mt-1 flex items-center justify-end gap-1 text-xs text-subtle">
          <span className="tabular">{msg.time}</span>
          {st && <st.Icon aria-label={st.label} className={cn("size-3.5", st.className)} />}
        </div>
        {msg.status === "falha" && (
          <div className="mt-1 flex items-center justify-end gap-2 text-xs font-medium text-destructive">
            Falha ao enviar
            <button onClick={onRetry} className="underline underline-offset-2">Tentar novamente</button>
          </div>
        )}
      </div>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <button aria-label="Opções da mensagem" className="inline-flex size-7 items-center justify-center rounded-md text-subtle opacity-0 group-hover:opacity-100 hover:bg-muted focus-visible:opacity-100 data-[state=open]:opacity-100 [@media(hover:none)]:opacity-100">
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align={out ? "end" : "start"} className="rounded-xl bg-elevated">
          <DropdownMenuItem onSelect={onReply}><Reply /> Responder</DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  );
}

function AudioPlayer({ duration }: { duration: string }) {
  const [playing, setPlaying] = useState(false);
  const bars = [6, 12, 9, 16, 11, 7, 14, 18, 10, 6, 13, 9, 15, 8, 12, 6, 10, 14, 7, 11];
  return (
    <div className="flex w-60 items-center gap-2.5">
      <button onClick={() => setPlaying((v) => !v)} aria-label={playing ? "Pausar áudio" : "Reproduzir áudio"} className="bg-brand inline-flex size-9 shrink-0 items-center justify-center rounded-full text-primary-foreground shadow-soft hover:opacity-90">
        {playing ? <Pause className="size-4" /> : <Play className="size-4" />}
      </button>
      <div className="flex h-6 flex-1 items-center gap-[2px]" aria-hidden>
        {bars.map((h, i) => (
          <span key={i} style={{ height: h }} className={cn("w-[3px] rounded-full", playing && i < 8 ? "bg-primary-soft" : "bg-subtle/50")} />
        ))}
      </div>
      <span className="tabular text-xs text-muted-foreground">{duration}</span>
    </div>
  );
}
