/**
 * Planos do Liame. Fonte: liame/docs/ETAPAS.md, "Plano para vender" (decidido em 07/11/2026). O site mostra a mesma tabela
 * em liame/liame-site/src/pricing.ts: mudou aqui, mude lá. O valor cobrado é o do servidor (liame-backend/src/domain/plan.ts).
 * Princípio: o que custa quase nada é grátis para sempre; o pago é para quem cresceu. `soon` marca o que ainda não existe.
 */

/** Telas do Pro (o menu e o cabeçalho mostram o cadeado). */
export const PRO_ROUTES = ["/landing-pages", "/flow-builder"];

export const isProRoute = (to: string) => PRO_ROUTES.some((r) => to === r || to.startsWith(`${r}/`));

export const TEAM_INCLUDED_SEATS = 3;
export const TEAM_MAX_SEATS = 30;
export const PRICES = { proMonthly: 2900, proYearly: 29000, proFounder: 1490, team: 7900, teamExtraSeat: 1500 } as const;
export const teamPrice = (seats: number) => PRICES.team + Math.max(0, seats - TEAM_INCLUDED_SEATS) * PRICES.teamExtraSeat;

export interface PlanFeature {
  title: string;
  detail?: string;
  soon?: boolean;
}

export interface PlanInfo {
  id: "free" | "pro" | "team";
  name: string;
  price: string;
  notes: string[];
  features: PlanFeature[];
}

export const FREE_PLAN: PlanInfo = {
  id: "free",
  name: "Grátis",
  price: "R$ 0",
  notes: ["para sempre"],
  features: [
    { title: "Bio com todos os temas, fotos e Pix" },
    { title: "Conversa na bio com modelos prontos" },
    { title: "Agenda com reservas sem limite" },
    { title: "WhatsApp com a mensagem pronta" },
    { title: "QR Codes, contatos e resultados" },
    { title: "Aviso no celular a cada cliente" },
  ],
};

export const PAID_PLANS: PlanInfo[] = [
  {
    id: "team",
    name: "Equipe",
    price: "R$ 79/mês",
    notes: ["com 3 pessoas, mais R$ 15 por pessoa"],
    features: [
      { title: "Tudo do Pro" },
      { title: "Várias pessoas na agenda", detail: "Cada profissional com os seus serviços e horários. O cliente escolhe com quem marcar." },
      { title: "Acesso de dono e de atendente", detail: "Cada um entra com a própria conta. Atendente não muda serviços nem configurações." },
      { title: "Resultados por pessoa", detail: "Quantas reservas cada profissional recebeu." },
    ],
  },
  {
    id: "pro",
    name: "Pro",
    price: "R$ 29/mês",
    notes: ["ou R$ 290 por ano", "Fundador: R$ 14,90 por mês para sempre, para os 100 primeiros assinantes"],
    features: [
      { title: "Lembrar os clientes do dia", detail: "Uma fila com todos os horários: um toque abre o WhatsApp de cada um com o lembrete pronto." },
      { title: "Sem o selo do Liame", detail: "Tirar o “feito com Liame” do rodapé da bio." },
      { title: "Mais de uma bio", detail: "Um espaço para cada negócio, trocados pelo seletor." },
      { title: "Páginas extras e editor de conversa", detail: "Landing pages além da bio e a conversa montada bloco a bloco." },
      { title: "Domínio próprio", detail: "A bio no endereço do seu negócio.", soon: true },
      { title: "Resultados de 12 meses por origem", detail: "Quantos clientes vieram do Instagram, do Google, do QR.", soon: true },
    ],
  },
];
