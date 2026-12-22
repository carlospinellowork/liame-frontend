import { useGetMe } from "../../api/queries/useGetMe";

export type PlanId = "free" | "pro" | "team";
export const PLAN_NAME: Record<PlanId, string> = { free: "Grátis", pro: "Pro", team: "Equipe" };

/**
 * O plano do negócio ativo. `trial`: a cobrança está desligada e os recursos pagos estão liberados. `locked`: a cobrança
 * está ligada e a conta é Grátis. Quem decide de verdade é o servidor; aqui é só o que a tela mostra.
 */
export function usePlan() {
  const { data: me } = useGetMe();
  const plan: PlanId = me?.workspace.plan ?? "free";
  const billing = Boolean(me?.workspace.billing);
  return { plan, billing, founder: Boolean(me?.workspace.planFounder), paid: plan !== "free", trial: !billing, locked: billing && plan === "free", isOwner: me?.workspace.role === "OWNER" };
}
