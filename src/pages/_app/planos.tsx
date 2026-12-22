import { useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { apiErrorMessage } from "../../api/instance";
import { useCancelPlan, usePaymentLink } from "../../api/mutations/useBillingMutations";
import { useGetAgenda } from "../../api/queries/useGetAgenda";
import { type Billing, useGetBilling } from "../../api/queries/useGetBilling";
import { money } from "../../features/agenda/types";
import { PlanFeatures } from "../../features/plan/PlanFeatures";
import { FREE_PLAN, PAID_PLANS } from "../../features/plan/plan";
import { SubscribeSheet } from "../../features/plan/SubscribeSheet";
import { PLAN_NAME, usePlan } from "../../features/plan/usePlan";
import { Header } from "../../shared/components/layout/Header";
import { Badge } from "../../shared/components/ui/Badge";
import { Button } from "../../shared/components/ui/Button";
import { toast } from "../../shared/components/ui/toast-store";
import { Loader2 } from "../../shared/icons";

export const Route = createFileRoute("/_app/planos")({
  component: PlansPage,
});

const CARD = "flex flex-col gap-3 rounded-2xl border bg-panel p-4 shadow-card md:p-5";
// O vencimento é uma data, sem hora: lida em UTC para não voltar um dia no fuso do Brasil.
const day = (iso: string) => new Date(iso).toLocaleDateString("pt-BR", { timeZone: "UTC" });

/** Plano atual: o que paga, até quando vale e o que dá para fazer. */
function CurrentPlan({ billing, isOwner }: { billing: Billing; isOwner: boolean }) {
  const sub = billing.subscription;
  const cancel = useCancelPlan();
  const link = usePaymentLink();
  const live = sub && sub.status !== "CANCELLED";

  const pay = () =>
    link.mutateAsync().then(
      ({ paymentUrl }) => window.location.assign(paymentUrl),
      (err: unknown) => toast.error(apiErrorMessage(err, "Não foi possível abrir o pagamento.")),
    );
  const stop = async () => {
    const until = sub?.paidUntil ? ` Você continua com o plano até ${day(sub.paidUntil)}.` : "";
    if (!confirm(`Cancelar a assinatura?${until} Depois, a conta volta ao Grátis e nada é apagado.`)) return;
    try {
      await cancel.mutateAsync();
      toast.success("Assinatura cancelada. Você não será mais cobrado.");
    } catch (err) {
      toast.error(apiErrorMessage(err, "Não foi possível cancelar. Tente de novo."));
    }
  };

  return (
    <section aria-label="Seu plano" className={`${CARD} border-primary/30`}>
      <div className="flex flex-wrap items-center gap-2">
        <h2 className="text-[17px] font-bold text-text-primary">Seu plano: {PLAN_NAME[billing.plan]}</h2>
        {sub?.status === "PENDING" && <Badge tone="warning">Esperando o pagamento</Badge>}
        {sub?.status === "OVERDUE" && <Badge tone="warning">Pagamento atrasado</Badge>}
        {sub?.status === "ACTIVE" && <Badge tone="success">Em dia</Badge>}
      </div>
      {live && (
        <p className="text-[14px] leading-snug text-text-secondary">
          {PLAN_NAME[sub.plan]}
          {sub.plan === "team" && ` com ${sub.seats} pessoas`}, {money(sub.priceCents)} por {sub.cycle === "YEARLY" ? "ano" : "mês"}
          {sub.founder && " (preço de fundador)"}.{sub.status === "ACTIVE" && sub.paidUntil && ` Próximo vencimento em ${day(sub.paidUntil)}.`}
          {sub.status === "PENDING" && " O plano libera assim que o pagamento cair; no Pix, costuma ser na hora."}
          {sub.status === "OVERDUE" && " Pague para o plano continuar. Sem o pagamento, a conta volta ao Grátis e nada é apagado."}
        </p>
      )}
      {sub?.status === "CANCELLED" && billing.plan !== "free" && sub.paidUntil && <p className="text-[14px] text-text-secondary">Assinatura cancelada. O plano vale até {day(sub.paidUntil)}.</p>}
      {live && isOwner && (
        <div className="flex flex-wrap gap-2">
          {sub.status !== "ACTIVE" && (
            <Button size="lg" loading={link.isPending} onClick={() => void pay()}>
              Pagar agora
            </Button>
          )}
          <Button size="lg" variant="ghost" loading={cancel.isPending} onClick={() => void stop()}>
            Cancelar a assinatura
          </Button>
        </div>
      )}
    </section>
  );
}

function PlansPage() {
  const { data: billing, isLoading } = useGetBilling();
  const { data: agenda } = useGetAgenda();
  const { isOwner, trial } = usePlan();
  const [choosing, setChoosing] = useState<"pro" | "team" | null>(null);
  const queryClient = useQueryClient();
  // O pagamento caiu enquanto a tela estava aberta: o resto do painel libera junto.
  const plan = billing?.plan;
  useEffect(() => {
    if (plan) void queryClient.invalidateQueries({ queryKey: ["me"] });
  }, [plan, queryClient]);

  const team = agenda?.staff.filter((m) => m.active).length ?? 0;
  const sub = billing?.subscription;
  const active = sub?.status === "ACTIVE";

  const action = (id: "pro" | "team") => {
    if (!billing?.open || !isOwner || sub?.status === "OVERDUE") return null;
    if (active && sub.cycle === "YEARLY") return null;
    if (active && sub.plan === id) return id === "team" ? "Mudar o número de pessoas" : null;
    return active ? `Trocar para o ${PLAN_NAME[id]}` : `Assinar o ${PLAN_NAME[id]}`;
  };

  return (
    <div className="flex h-full flex-col overflow-y-auto">
      <Header title="Planos" subtitle="O básico é grátis para sempre" />
      <div className="mx-auto flex w-full max-w-5xl flex-col gap-3 px-3 py-4 md:gap-4 md:px-6 md:py-6">
        {isLoading && (
          <div className="flex justify-center py-8">
            <Loader2 className="animate-spin text-primary" />
          </div>
        )}
        {billing && <CurrentPlan billing={billing} isOwner={isOwner} />}
        {trial && (
          <p className="rounded-2xl bg-primary/10 px-4 py-3 text-[14.5px] leading-snug text-text-primary">
            O Liame está em testes e ninguém é cobrado: os recursos pagos estão liberados, menos tirar o selo da bio. Quando a cobrança começar, quem já usa ganha o preço de fundador.
          </p>
        )}
        {billing?.open && !isOwner && <p className="px-1 text-[14px] text-text-secondary">Só quem é dono da conta contrata ou troca o plano.</p>}
        {active && sub.cycle === "YEARLY" && <p className="px-1 text-[14px] text-text-secondary">O seu Pro é anual. Para mudar antes do vencimento, escreva em Dar opinião.</p>}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 md:gap-4">
          {[...PAID_PLANS, FREE_PLAN].map((p) => {
            const label = p.id === "free" ? null : action(p.id);
            return (
              <section key={p.id} className={`${CARD} ${p.id === "team" ? "border-primary/40" : "border-border-ui/70"}`}>
                <div>
                  <h3 className="flex flex-wrap items-center gap-2 text-[17px] font-bold text-text-primary">
                    {p.name}
                    {p.id === "team" && <Badge tone="primary">Para 2 pessoas ou mais</Badge>}
                  </h3>
                  <p className="text-[22px] font-bold tracking-tight text-text-primary">{p.price}</p>
                  {p.notes.map((n) => (
                    <p key={n} className="text-[12.5px] leading-snug text-text-secondary">
                      {n}
                    </p>
                  ))}
                  {p.id === "pro" && billing?.open && !active && billing.founder.left > 0 && <p className="mt-1 text-[12.5px] font-semibold text-accent-strong">Restam {billing.founder.left} vagas de fundador</p>}
                </div>
                <div className="flex-1">
                  <PlanFeatures features={p.features} />
                </div>
                {label && (
                  <Button size="lg" variant={p.id === "team" ? "primary" : "secondary"} className="w-full" onClick={() => setChoosing(p.id as "pro" | "team")}>
                    {label}
                  </Button>
                )}
              </section>
            );
          })}
        </div>
      </div>
      {choosing && billing && <SubscribeSheet plan={choosing} billing={billing} team={team} onClose={() => setChoosing(null)} />}
    </div>
  );
}
