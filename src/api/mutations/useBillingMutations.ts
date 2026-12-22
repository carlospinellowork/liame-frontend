import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { Billing } from "../queries/useGetBilling";
import { api } from "../instance";

/** O plano muda o que o painel libera: atualiza a assinatura e a conta juntas. */
const useRefresh = () => {
  const queryClient = useQueryClient();
  return () => Promise.all([queryClient.invalidateQueries({ queryKey: ["billing"] }), queryClient.invalidateQueries({ queryKey: ["me"] })]);
};

export const useSubscribe = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async (data: { plan: "pro" | "team"; cycle: "MONTHLY" | "YEARLY"; seats: number; name: string; cpfCnpj: string }) => (await api.post<{ paymentUrl: string | null }>("/billing/subscribe", data)).data,
    onSettled: refresh,
  });
};

export const useChangePlan = () => {
  const refresh = useRefresh();
  return useMutation({
    mutationFn: async (data: { plan: "pro" | "team"; seats: number }) => (await api.post<Billing>("/billing/change", data)).data,
    onSettled: refresh,
  });
};

export const useCancelPlan = () => {
  const refresh = useRefresh();
  return useMutation({ mutationFn: async () => (await api.post<Billing>("/billing/cancel")).data, onSettled: refresh });
};

export const usePaymentLink = () => useMutation({ mutationFn: async () => (await api.post<{ paymentUrl: string }>("/billing/payment-link")).data });
