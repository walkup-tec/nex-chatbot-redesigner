import { useEffect, useMemo, useState } from "react";
import { TooltipProvider } from "@/components/ui/tooltip";
import { Sheet, SheetContent, SheetTitle } from "@/components/ui/sheet";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { Dialog, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { MessagesSquare } from "lucide-react";
import { ConversationList, type TabKey } from "./ConversationList";
import { ChatPanel } from "./ChatPanel";
import { ContactPanel } from "./ContactPanel";
import { AGENTS, EMPTY_FILTERS, INITIAL_CONVERSATIONS, filterConversations, type Conversation, type Filters, type Message, type MsgStatus } from "./data";

function useMedia(q: string) {
  const [m, setM] = useState(false);
  useEffect(() => {
    const mq = window.matchMedia(q);
    setM(mq.matches);
    const h = () => setM(mq.matches);
    mq.addEventListener("change", h);
    return () => mq.removeEventListener("change", h);
  }, [q]);
  return m;
}

const nowTime = () => new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });

export function AtendimentoScreen() {
  const [convs, setConvs] = useState(INITIAL_CONVERSATIONS);
  const [selectedId, setSelectedId] = useState<string | null>("c8");
  const [tab, setTab] = useState<TabKey>("atendimento");
  const [query, setQuery] = useState("");
  const [filters, setFilters] = useState<Filters>(EMPTY_FILTERS);
  const [drafts, setDrafts] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);
  const [mobileChat, setMobileChat] = useState(true);
  const [dark, setDark] = useState(true);
  const [transferOpen, setTransferOpen] = useState(false);
  const [transferTo, setTransferTo] = useState(AGENTS[1] ?? "");
  const [finishOpen, setFinishOpen] = useState(false);
  const isMobile = useMedia("(max-width: 767px)");
  const isWide = useMedia("(min-width: 1280px)");

  useEffect(() => {
    const saved = localStorage.getItem("nex-theme");
    if (saved) setDark(saved === "dark");
    const t = window.setTimeout(() => setLoading(false), 600);
    return () => window.clearTimeout(t);
  }, []);
  useEffect(() => {
    document.documentElement.classList.toggle("dark", dark);
    localStorage.setItem("nex-theme", dark ? "dark" : "light");
  }, [dark]);

  const items = useMemo(() => filterConversations(convs, tab, query, filters), [convs, tab, query, filters]);
  const selected = convs.find((c) => c.id === selectedId) ?? null;
  const update = (id: string, fn: (c: Conversation) => Conversation) => setConvs((cs) => cs.map((c) => (c.id === id ? fn(c) : c)));

  const setStatus = (cid: string, mid: string, status: MsgStatus) =>
    update(cid, (c) => ({ ...c, messages: c.messages.map((m) => (m.id === mid ? { ...m, status } : m)) }));
  const deliver = (cid: string, mid: string) => {
    window.setTimeout(() => setStatus(cid, mid, "enviada"), 600);
    window.setTimeout(() => setStatus(cid, mid, "entregue"), 1400);
  };

  const select = (id: string) => {
    setSelectedId(id);
    update(id, (c) => ({ ...c, unread: 0 }));
    setMobileChat(true);
  };

  const send = (text: string, replyTo?: Message["replyTo"]) => {
    if (!selected) return;
    const id = `local-${Date.now()}`;
    const msg: Message = { id, from: "out", kind: "text", text, day: "Hoje", time: nowTime(), status: "enviando", ...(replyTo ? { replyTo } : {}) };
    update(selected.id, (c) => ({ ...c, messages: [...c.messages, msg] }));
    setDrafts((d) => ({ ...d, [selected.id]: "" }));
    deliver(selected.id, id);
  };

  const contact = selected && <ContactPanel c={selected} onClose={() => setContactOpen(false)} onSave={(n) => update(n.id, () => n)} />;
  const showList = !isMobile || !mobileChat || !selected;
  const showChat = !isMobile || (mobileChat && !!selected);

  return (
    <TooltipProvider delayDuration={300}>
      <div className="flex h-dvh gap-2 overflow-hidden bg-background p-0 text-foreground md:p-2">
        {showList && (
          <div className="h-full w-full shrink-0 overflow-hidden md:w-[340px] md:rounded-2xl md:border md:shadow-soft">
            <ConversationList
              all={convs} items={items} loading={loading} tab={tab} onTab={setTab} query={query} onQuery={setQuery}
              filters={filters} onFilters={setFilters} selectedId={selectedId} onSelect={select}
              onNew={() => toast("Nova conversa", { description: "Escolha um contato para iniciar." })}
              dark={dark} onToggleTheme={() => setDark((d) => !d)}
            />
          </div>
        )}
        {showChat && selected && (
          <ChatPanel
            c={selected}
            draft={drafts[selected.id] ?? ""}
            onDraft={(v) => setDrafts((d) => ({ ...d, [selected.id]: v }))}
            onSend={send}
            onRetry={(mid) => { setStatus(selected.id, mid, "enviando"); deliver(selected.id, mid); }}
            onTransfer={() => setTransferOpen(true)}
            onFinish={() => setFinishOpen(true)}
            onTogglePin={() => update(selected.id, (c) => ({ ...c, pinned: !c.pinned }))}
            onToggleBot={() => { update(selected.id, (c) => ({ ...c, tab: c.tab === "robo" ? "atendimento" : "robo", agent: c.tab === "robo" ? "Júlia Martins" : "Robô NEX" })); toast.success(selected.tab === "robo" ? "Robô desativado" : "Robô ativado"); }}
            contactOpen={contactOpen}
            onToggleContact={() => setContactOpen((o) => !o)}
            {...(isMobile ? { onBack: () => setMobileChat(false) } : {})}
          />
        )}
        {!isMobile && !selected && <div className="flex flex-1 flex-col items-center justify-center gap-3 rounded-2xl border bg-surface text-sm text-muted-foreground"><span className="flex size-14 items-center justify-center rounded-2xl bg-accent text-primary-soft"><MessagesSquare className="size-6 stroke-[1.5]" /></span>Selecione uma conversa</div>}
        {isWide && contactOpen && contact && <div className="h-full w-[340px] shrink-0 overflow-hidden rounded-2xl border shadow-soft">{contact}</div>}
      </div>

      <Sheet open={!isWide && contactOpen} onOpenChange={setContactOpen}>
        <SheetContent side="right" className="w-[340px] max-w-full border-l p-0 [&>button]:hidden">
          <SheetTitle className="sr-only">Dados do contato</SheetTitle>
          {contact}
        </SheetContent>
      </Sheet>

      <Dialog open={transferOpen} onOpenChange={setTransferOpen}>
        <DialogContent className="rounded-xl bg-elevated sm:max-w-sm">
          <DialogHeader><DialogTitle>Transferir conversa</DialogTitle></DialogHeader>
          <Select value={transferTo} onValueChange={setTransferTo}>
            <SelectTrigger aria-label="Atendente"><SelectValue /></SelectTrigger>
            <SelectContent>{AGENTS.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}</SelectContent>
          </Select>
          <DialogFooter>
            <Button variant="ghost" onClick={() => setTransferOpen(false)}>Cancelar</Button>
            <Button className="bg-brand rounded-xl text-primary-foreground hover:opacity-90" onClick={() => { if (selected) update(selected.id, (c) => ({ ...c, agent: transferTo })); setTransferOpen(false); toast.success(`Conversa transferida para ${transferTo}`); }}>Transferir</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <AlertDialog open={finishOpen} onOpenChange={setFinishOpen}>
        <AlertDialogContent className="rounded-xl bg-elevated">
          <AlertDialogHeader>
            <AlertDialogTitle>Finalizar atendimento?</AlertDialogTitle>
            <AlertDialogDescription>A conversa com {selected?.name} sai da fila e fica disponível em “Todas”.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={() => { if (selected) update(selected.id, (c) => ({ ...c, finished: true })); toast.success("Atendimento finalizado"); }}>Finalizar</AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </TooltipProvider>
  );
}
