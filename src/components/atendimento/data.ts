export type TagKey = "ativo" | "alto" | "baixo" | "morno" | "lead" | "entrante" | "suporte" | "matriz" | "mms" | "sucesso";

export type Tag = { label: string; className: string; outline?: boolean; derived?: boolean };

export const TAGS: Record<TagKey, Tag> = {
  ativo: { label: "Cliente ativo", className: "bg-tag-ativo-bg text-tag-ativo" },
  alto: { label: "Alto potencial", className: "bg-tag-alto-bg text-tag-alto" },
  baixo: { label: "Baixo potencial", className: "bg-tag-baixo-bg text-tag-baixo" },
  morno: { label: "Morno", className: "bg-tag-morno-bg text-tag-morno" },
  lead: { label: "Lead adicionado", className: "bg-tag-lead-bg text-tag-lead" },
  entrante: { label: "Entrante", className: "bg-tag-entrante-bg text-tag-entrante" },
  suporte: { label: "Suporte", className: "bg-tag-suporte-bg text-tag-suporte" },
  // Etiquetas derivadas de outros cadastros (canal, produto, etapa): mostradas na ficha, mas não editáveis nela.
  matriz: { label: "NEX Matriz", className: "border-tag-entrante/45 text-tag-entrante", outline: true, derived: true },
  mms: { label: "MMS Master", className: "border-tag-alto/45 text-tag-alto", outline: true, derived: true },
  sucesso: { label: "Sucesso", className: "border-cyan/45 text-cyan", outline: true, derived: true },
};
export const TAG_KEYS = Object.keys(TAGS) as TagKey[];
export const EDITABLE_TAG_KEYS = TAG_KEYS.filter((t) => !TAGS[t].derived);

export const STAGES = ["Atendimento", "Proposta", "Sucesso", "Perdido"] as const;
export type Stage = (typeof STAGES)[number];

export const AGENTS = ["Júlia Martins", "Pedro Alves", "Camila Rocha", "Bruno Teixeira"];

export const CHANNELS = [
  { id: "api", name: "NEX Matriz", type: "WhatsApp API Oficial", provider: "Meta" },
  { id: "qr", name: "NEX Filial Sul", type: "WhatsApp Business via QR Code", provider: "WAHA" },
] as const;
export type ChannelId = (typeof CHANNELS)[number]["id"];

export const QUICK_REPLIES = [
  { title: "Saudação", text: "Olá! Aqui é da NEX, tudo bem? Como posso ajudar você hoje?" },
  { title: "Proposta enviada", text: "Acabei de enviar a proposta no seu e-mail. Qualquer dúvida, estou por aqui." },
  { title: "Documentos", text: "Para seguir, preciso de RG, CPF e comprovante de residência atualizado." },
  { title: "Encerramento", text: "Obrigado pelo contato! Se precisar de algo mais, é só chamar." },
];

export type MsgStatus = "enviando" | "enviada" | "entregue" | "lida" | "falha";
export type Message = {
  id: string;
  from: "in" | "out";
  kind: "text" | "image" | "audio" | "unavailable";
  text?: string;
  duration?: string;
  time: string;
  day: "Ontem" | "Hoje";
  status?: MsgStatus;
  replyTo?: { author: string; text: string };
};

export type QueueTab = "atendimento" | "aguardando" | "robo";
export type Conversation = {
  id: string;
  name: string;
  phone: string;
  tab: QueueTab;
  finished: boolean;
  channel: ChannelId;
  agent: string;
  pinned: boolean;
  unread: number;
  tags: TagKey[];
  stage: Stage;
  products: string;
  value: string;
  leadRegistered: boolean;
  clientRegistered: boolean;
  contractSigned: boolean;
  note: string;
  email: string;
  cnpj: string;
  razaoSocial: string;
  socio: string;
  endereco: string;
  city: string;
  externalId: string;
  createdAt: string;
  messages: Message[];
};

let n = 0;
const m = (p: Omit<Message, "id">): Message => ({ id: `m${++n}`, ...p });

function olderHistory(): Message[] {
  const lines: [Message["from"], string][] = [
    ["in", "Boa tarde! Vi o anúncio de vocês no Instagram."],
    ["out", "Boa tarde, Marina! Que bom que chegou até nós. Em que posso ajudar?"],
    ["in", "Quero entender como funciona o crédito com garantia de imóvel."],
    ["out", "Claro. Você usa o imóvel como garantia e consegue taxas bem menores."],
    ["out", "O prazo pode chegar a 240 meses, dependendo da análise."],
    ["in", "E qual o valor mínimo?"],
    ["out", "A partir de R$ 50 mil, limitado a 60% do valor do imóvel."],
    ["in", "Entendi. Meu apartamento vale uns R$ 600 mil."],
    ["out", "Perfeito, então você poderia solicitar até R$ 360 mil."],
    ["in", "Ótimo, vou conversar com meu marido."],
    ["out", "Combinado! Fico no aguardo."],
    ["in", "Vocês atendem em Curitiba?"],
    ["out", "Atendemos todo o Brasil, com vistoria presencial na sua cidade."],
    ["in", "Show."],
    ["out", "Posso te ligar amanhã para tirar outras dúvidas?"],
    ["in", "Pode sim, depois das 14h."],
  ];
  return lines.map(([from, text], i) =>
    m({ from, kind: "text", text, day: "Ontem", time: `14:${String(2 + i * 3).padStart(2, "0")}`, ...(from === "out" ? { status: "lida" as const } : {}) }),
  );
}

const base = {
  finished: false,
  leadRegistered: true,
  clientRegistered: false,
  contractSigned: false,
  note: "",
  email: "contato@empresa.com.br",
  cnpj: "12.345.678/0001-90",
  razaoSocial: "Empresa Exemplo Ltda.",
  socio: "Nome do Sócio",
  endereco: "Rua Exemplo, 100 – Centro, São Paulo/SP, 01000-000",
  city: "",
  createdAt: "02/12/2026",
  products: "",
  value: "",
};

export const INITIAL_CONVERSATIONS: Conversation[] = [
  {
    ...base,
    id: "c1",
    name: "Marina Lopes",
    phone: "+55 41 99812-4470",
    tab: "atendimento",
    channel: "api",
    agent: "Júlia Martins",
    pinned: true,
    unread: 0,
    tags: ["alto", "lead"],
    stage: "Proposta",
    products: "Crédito com garantia de imóvel",
    value: "R$ 280.000,00",
    note: "Prefere contato depois das 14h. Marido participa da decisão.",
    email: "marina.lopes@email.com",
    cnpj: "34.567.890/0001-12",
    razaoSocial: "Lopes Comércio de Alimentos Ltda.",
    socio: "Marina Lopes",
    endereco: "Av. Sete de Setembro, 2450, sala 804 – Batel, Curitiba/PR, 80230-010",
    city: "Curitiba/PR",
    externalId: "9889a563-1274-4d91-80c9-f8de7cd2b29d",
    messages: [
      ...olderHistory(),
      m({ from: "in", kind: "text", text: "Oi Júlia, bom dia! Conversei com meu marido.", day: "Hoje", time: "09:12" }),
      m({ from: "in", kind: "text", text: "A gente quer seguir com uns R$ 280 mil.", day: "Hoje", time: "09:12" }),
      m({ from: "out", kind: "text", text: "Bom dia, Marina! Que ótima notícia 😊", day: "Hoje", time: "09:15", status: "lida" }),
      m({ from: "out", kind: "text", text: "Vou simular as condições e já te retorno.", day: "Hoje", time: "09:15", status: "lida" }),
      m({ from: "in", kind: "image", text: "Matrícula do imóvel", day: "Hoje", time: "09:21" }),
      m({ from: "in", kind: "audio", duration: "0:27", day: "Hoje", time: "09:22" }),
      m({ from: "in", kind: "unavailable", day: "Hoje", time: "09:23" }),
      m({ from: "out", kind: "text", text: "Recebi a matrícula, obrigada! O áudio também chegou.", replyTo: { author: "Marina Lopes", text: "Matrícula do imóvel" }, day: "Hoje", time: "09:30", status: "entregue" }),
      m({ from: "out", kind: "text", text: "Simulação: 180x de R$ 2.947,00 com taxa de 1,19% a.m.", day: "Hoje", time: "09:41", status: "falha" }),
      m({ from: "in", kind: "text", text: "Pode me enviar a proposta?", day: "Hoje", time: "09:48" }),
    ],
  },
  {
    ...base,
    id: "c2",
    name: "Aurora Crédito",
    phone: "+55 11 3456-7788",
    tab: "atendimento",
    channel: "api",
    agent: "Júlia Martins",
    pinned: true,
    unread: 0,
    tags: ["ativo"],
    stage: "Sucesso",
    clientRegistered: true,
    contractSigned: true,
    products: "Parceria corban",
    value: "R$ 1.200.000,00",
    externalId: "7a1e66cc-cd68-4d4f-9611-2fa130caaf8a",
    messages: [
      m({ from: "in", kind: "text", text: "Os contratos de novembro já foram pagos?", day: "Hoje", time: "08:40" }),
      m({ from: "out", kind: "text", text: "Sim, a comissão caiu hoje cedo.", day: "Hoje", time: "08:52", status: "lida" }),
    ],
  },
  {
    ...base,
    id: "c3",
    name: "Rafael Costa",
    phone: "+55 21 98877-1020",
    tab: "atendimento",
    channel: "qr",
    agent: "Pedro Alves",
    pinned: false,
    unread: 1,
    tags: ["morno"],
    stage: "Atendimento",
    externalId: "fbb2c0b3-d591-4e2b-8d3a-e106183f7b05",
    messages: [m({ from: "in", kind: "audio", duration: "0:27", day: "Hoje", time: "09:05" })],
  },
  {
    ...base,
    id: "c4",
    name: "Beatriz Nogueira",
    phone: "+55 31 99654-3321",
    tab: "aguardando",
    channel: "api",
    agent: "Camila Rocha",
    pinned: false,
    unread: 3,
    tags: ["entrante"],
    stage: "Atendimento",
    externalId: "d9c7dd26-d92c-4bee-a37f-0c690d70e66a",
    messages: [
      m({ from: "in", kind: "text", text: "Olá, quero saber sobre consignado.", day: "Hoje", time: "08:58" }),
      m({ from: "in", kind: "text", text: "Sou aposentada do INSS.", day: "Hoje", time: "08:58" }),
      m({ from: "in", kind: "text", text: "Alguém pode me atender?", day: "Hoje", time: "09:31" }),
    ],
  },
  {
    ...base,
    id: "c5",
    name: "Tiago Mendes",
    phone: "+55 47 99120-8812",
    tab: "aguardando",
    channel: "qr",
    agent: "Bruno Teixeira",
    pinned: false,
    unread: 0,
    tags: ["suporte"],
    stage: "Atendimento",
    externalId: "09dc6e0c-c48b-4aed-b69e-b2e26d0418d4",
    messages: [
      m({ from: "in", kind: "text", text: "O boleto não abriu aqui.", day: "Ontem", time: "17:20" }),
      m({ from: "out", kind: "text", text: "Vou gerar um novo e te envio.", day: "Ontem", time: "17:44", status: "entregue" }),
    ],
  },
  {
    ...base,
    id: "c6",
    name: "Luciana Prado",
    phone: "+55 51 98432-1190",
    tab: "robo",
    channel: "api",
    agent: "Robô NEX",
    pinned: false,
    unread: 0,
    tags: ["baixo"],
    stage: "Atendimento",
    leadRegistered: false,
    externalId: "44439356-991f-479e-9a02-daa510f8186e",
    messages: [
      m({ from: "out", kind: "text", text: "Escolha uma opção: 1) Consignado 2) Imóvel 3) Falar com atendente", day: "Hoje", time: "07:30", status: "lida" }),
      m({ from: "in", kind: "text", text: "1", day: "Hoje", time: "07:31" }),
    ],
  },
  {
    ...base,
    id: "c7",
    name: "Gustavo Ribeiro",
    phone: "+55 62 99701-4455",
    tab: "robo",
    channel: "qr",
    agent: "Robô NEX",
    pinned: false,
    unread: 1,
    tags: ["lead"],
    stage: "Atendimento",
    externalId: "6df48c58-0dfe-4671-840d-360a9f78edbb",
    messages: [m({ from: "in", kind: "text", text: "Quero simular um empréstimo", day: "Hoje", time: "06:55" })],
  },
  {
    ...base,
    id: "c8",
    name: "Edvan Pereira",
    phone: "+55 21 98123-0545",
    tab: "atendimento",
    channel: "api",
    agent: "Pedro Alves",
    pinned: true,
    unread: 0,
    tags: ["matriz", "mms", "lead", "ativo", "sucesso"],
    stage: "Sucesso",
    clientRegistered: true,
    contractSigned: true,
    products: "Google Ads, Meta Ads",
    value: "R$ 490,00",
    note: "Contrato assinado. Reunir para acompanhamento mensal.",
    email: "edvan.pereira@email.com",
    razaoSocial: "Edvan Pereira dos Santos Ltda.",
    socio: "Edvan Pereira dos Santos",
    city: "Rio de Janeiro/RJ",
    externalId: "9131568a-2155-4091-8e5a-3190570dce4f",
    messages: [
      m({ from: "in", kind: "text", text: "Bom dia! O contrato já está assinado por aqui.", day: "Hoje", time: "10:02" }),
      m({ from: "out", kind: "text", text: "Bom dia, Edvan! Vi aqui que está tudo certo 😊", day: "Hoje", time: "10:14", status: "lida" }),
      m({ from: "out", kind: "text", text: "Qualquer dúvida, é só chamar.", day: "Hoje", time: "10:14", status: "lida" }),
    ],
  },
];

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0] ?? "")
    .join("")
    .toUpperCase();
}

export function lastMessage(c: Conversation): Message | undefined {
  return c.messages[c.messages.length - 1];
}

export function previewText(msg: Message | undefined) {
  if (!msg) return "";
  if (msg.kind === "audio") return `Áudio · ${msg.duration ?? ""}`;
  if (msg.kind === "image") return `Imagem${msg.text ? ` · ${msg.text}` : ""}`;
  if (msg.kind === "unavailable") return "Mídia";
  return msg.text ?? "";
}

export type Filters = { channel: ChannelId | "all"; agent: string; tag: TagKey | "all" };
export const EMPTY_FILTERS: Filters = { channel: "all", agent: "all", tag: "all" };

export function filterConversations(list: Conversation[], tab: QueueTab | "todas", q: string, f: Filters) {
  const query = q.trim().toLowerCase();
  const digits = query.replace(/\D/g, "");
  return list
    .filter((c) => (tab === "todas" ? true : c.tab === tab && !c.finished))
    .filter((c) => !query || c.name.toLowerCase().includes(query) || (digits.length > 0 && c.phone.replace(/\D/g, "").includes(digits)))
    .filter((c) => f.channel === "all" || c.channel === f.channel)
    .filter((c) => f.agent === "all" || c.agent === f.agent)
    .filter((c) => f.tag === "all" || c.tags.includes(f.tag))
    .sort((a, b) => Number(b.pinned) - Number(a.pinned));
}
