import { type FormEvent, useState } from "react";
import { apiErrorMessage } from "../../api/instance";
import { useChangePlan, useSubscribe } from "../../api/mutations/useBillingMutations";
import type { Billing } from "../../api/queries/useGetBilling";
import { Button, IconButton } from "../../shared/components/ui/Button";
import { Segmented } from "../../shared/components/ui/Segmented";
import { Sheet } from "../../shared/components/ui/Sheet";
import { inputClass } from "../../shared/components/ui/styles";
import { toast } from "../../shared/components/ui/toast-store";
import { Minus, Plus } from "../../shared/icons";
import { money } from "../agenda/types";
import { PRICES, TEAM_INCLUDED_SEATS, TEAM_MAX_SEATS, teamPrice } from "./plan";

const field = `${inputClass} text-[16px] md:text-[14px]`;

/** Contratar um plano ou, com a assinatura em dia, trocar. O pagamento é na página do Asaas. */
export function SubscribeSheet({ plan, billing, team, onClose }: { plan: "pro" | "team"; billing: Billing; team: number; onClose: () => void }) {
  const current = billing.subscription;
  const changing = current?.status === "ACTIVE";
  const [cycle, setCycle] = useState<"MONTHLY" | "YEARLY">("MONTHLY");
  const minSeats = Math.max(TEAM_INCLUDED_SEATS, team);
  const [seats, setSeats] = useState(Math.max(minSeats, current?.plan === "team" ? current.seats : 0));
  const [name, setName] = useState("");
  const [cpfCnpj, setCpfCnpj] = useState("");
  const subscribe = useSubscribe();
  const change = useChangePlan();
  const busy = subscribe.isPending || change.isPending;

  const founder = billing.founder.eligible;
  const price = plan === "team" ? teamPrice(seats) : cycle === "YEARLY" ? PRICES.proYearly : founder ? PRICES.proFounder : PRICES.proMonthly;
  const per = plan === "pro" && cycle === "YEARLY" ? "por ano" : "por mês";

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    try {
      if (changing) {
        await change.mutateAsync({ plan, seats });
        toast.success("Plano trocado. O valor novo entra na próxima cobrança.");
        onClose();
        return;
      }
      const { paymentUrl } = await subscribe.mutateAsync({ plan, cycle: plan === "team" ? "MONTHLY" : cycle, seats, name: name.trim(), cpfCnpj });
      // Na mesma aba: depois de uma espera, o navegador do celular bloquearia uma aba nova.
      if (paymentUrl) window.location.assign(paymentUrl);
      else {
        toast.success("Assinatura criada. Toque em Pagar agora para abrir o pagamento.");
        onClose();
      }
    } catch (err) {
      toast.error(apiErrorMessage(err, "Não foi possível assinar. Tente de novo."));
    }
  };

  return (
    <Sheet
      open
      title={changing ? "Trocar de plano" : plan === "team" ? "Assinar o Equipe" : "Assinar o Pro"}
      onClose={onClose}
      busy={busy}
      onSubmit={(e) => void submit(e)}
      footer={
        <Button type="submit" size="lg" className="w-full" loading={busy} disabled={!changing && (name.trim().length < 3 || cpfCnpj.replace(/[^0-9a-z]/gi, "").length < 11)}>
          {changing ? "Confirmar a troca" : "Ir para o pagamento"}
        </Button>
      }
    >
      <div className="flex flex-col gap-4">
        {plan === "pro" && !changing && (
          <Segmented
            label="Período"
            value={cycle}
            onChange={setCycle}
            options={[
              { value: "MONTHLY", label: "Mensal" },
              { value: "YEARLY", label: "Anual" },
            ]}
          />
        )}
        {plan === "team" && (
          <div className="flex items-center justify-between gap-3">
            <span className="flex flex-col">
              <span className="text-[14.5px] font-semibold text-text-primary">Pessoas na agenda</span>
              <span className="text-[12.5px] text-text-secondary">3 já entram no preço; cada uma a mais, R$ 15.</span>
            </span>
            <span className="flex items-center gap-2">
              <IconButton type="button" icon={Minus} label="Menos uma pessoa" variant="outline" size={44} disabled={seats <= minSeats} onClick={() => setSeats(seats - 1)} />
              <b className="w-7 text-center text-[18px] tabular-nums text-text-primary" aria-live="polite">{seats}</b>
              <IconButton type="button" icon={Plus} label="Mais uma pessoa" variant="outline" size={44} disabled={seats >= TEAM_MAX_SEATS} onClick={() => setSeats(seats + 1)} />
            </span>
          </div>
        )}
        <p className="flex items-baseline justify-between rounded-2xl bg-primary/8 px-4 py-3">
          <span className="text-[14px] text-text-secondary">{plan === "pro" && founder && cycle === "MONTHLY" ? "Preço de fundador" : "Total"}</span>
          <span className="text-[14px] text-text-secondary">
            <b className="text-[22px] tabular-nums text-text-primary">{money(price)}</b> {per}
          </span>
        </p>
        {changing ? (
          <p className="text-[13.5px] leading-snug text-text-secondary">A troca vale agora. O que você já pagou não é cobrado de novo: o valor novo entra no próximo vencimento, com um novo link de pagamento.</p>
        ) : (
          <>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-text-secondary">Nome completo ou razão social</span>
              <input className={field} value={name} onChange={(e) => setName(e.target.value)} maxLength={100} autoComplete="name" required />
            </label>
            <label className="flex flex-col gap-1.5">
              <span className="text-[13px] font-semibold text-text-secondary">CPF ou CNPJ</span>
              <input className={field} value={cpfCnpj} onChange={(e) => setCpfCnpj(e.target.value)} maxLength={20} autoComplete="off" autoCapitalize="characters" required />
            </label>
            <p className="text-[12.5px] leading-snug text-text-secondary">
              Você paga na página do Asaas, com Pix, boleto ou cartão. O Liame não guarda o seu CPF nem vê o cartão. Renova {per === "por ano" ? "todo ano" : "todo mês"} até você cancelar, aqui mesmo, quando quiser.
            </p>
          </>
        )}
      </div>
    </Sheet>
  );
}
