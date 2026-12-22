import { useQuery } from "@tanstack/react-query";
import { useWorkspaceStore } from "../../features/workspaces/store/workspace-store";
import { api } from "../instance";

export interface Billing {
  /** Dá para assinar agora. */
  open: boolean;
  plan: "free" | "pro" | "team";
  founder: { eligible: boolean; left: number };
  subscription: {
    plan: "pro" | "team";
    cycle: "MONTHLY" | "YEARLY";
    seats: number;
    priceCents: number;
    founder: boolean;
    status: "PENDING" | "ACTIVE" | "OVERDUE" | "CANCELLED";
    paidUntil: string | null;
  } | null;
}

/** Assinatura do negócio ativo. Esperando pagamento, confere sozinha até ele cair. */
export const useGetBilling = () => {
  const workspaceId = useWorkspaceStore((s) => s.activeWorkspaceId);
  return useQuery({
    queryKey: ["billing", workspaceId],
    queryFn: async () => (await api.get<Billing>("/billing")).data,
    refetchInterval: (query) => (query.state.data?.subscription?.status === "PENDING" ? 5000 : false),
  });
};
