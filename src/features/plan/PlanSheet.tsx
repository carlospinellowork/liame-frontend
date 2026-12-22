import { useNavigate } from "@tanstack/react-router";
import { Button } from "../../shared/components/ui/Button";
import { Sheet } from "../../shared/components/ui/Sheet";
import { PlanFeatures } from "./PlanFeatures";
import { PAID_PLANS } from "./plan";
import { PLAN_NAME, usePlan } from "./usePlan";

/** Resumo dos planos pagos, aberto pelos cadeados e pela faixa de teste. A contratação fica em /planos. */
export function PlanSheet({ open, onClose }: { open: boolean; onClose: () => void }) {
  const { plan, trial, founder } = usePlan();
  const navigate = useNavigate();
  const goToPlans = () => {
    onClose();
    void navigate({ to: "/planos" });
  };
  return (
    <Sheet open={open} title={trial ? "Versão de teste" : "Planos"} onClose={onClose} width="sm" footer={<Button size="lg" className="w-full" onClick={goToPlans}>Ver os planos</Button>}>
      <div className="flex flex-col gap-5">
        <p className="text-[14px] text-text-secondary">
          Seu plano: <b className="text-text-primary">{PLAN_NAME[plan]}</b>
          {founder && " · preço de fundador garantido"}
        </p>
        {trial && (
          <p className="rounded-2xl bg-primary/10 px-4 py-3 text-[14.5px] leading-snug text-text-primary">
            O Liame está em testes: <b>os recursos do Pro e do Equipe estão liberados</b>, menos tirar o selo da bio. Quando a cobrança começar, quem já usa ganha o preço de fundador. Conte o que achou em <b>Dar opinião</b>.
          </p>
        )}
        {PAID_PLANS.map((p) => (
          <section key={p.id} className="flex flex-col gap-2 border-t border-border-ui pt-4">
            <h3 className="text-[15px] font-bold text-text-primary">
              {p.name} <span className="text-[14px] font-semibold text-text-secondary">· {p.price}</span>
            </h3>
            <PlanFeatures features={p.features} />
          </section>
        ))}
      </div>
    </Sheet>
  );
}
