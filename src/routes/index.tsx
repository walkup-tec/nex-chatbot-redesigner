import { createFileRoute } from "@tanstack/react-router";
import { AtendimentoScreen } from "@/components/atendimento/AtendimentoScreen";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Atendimento · NEX" },
      { name: "description", content: "Tela de atendimento do chatbot NEX para WhatsApp." },
      { property: "og:title", content: "Atendimento · NEX" },
      { property: "og:description", content: "Tela de atendimento do chatbot NEX para WhatsApp." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: AtendimentoScreen,
});
