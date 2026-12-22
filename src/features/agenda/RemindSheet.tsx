import { useNavigate } from "@tanstack/react-router";
import { apiErrorMessage } from "../../api/instance";
import { useMarkReminded } from "../../api/mutations/useAgendaMutations";
import { Button } from "../../shared/components/ui/Button";
import { Sheet } from "../../shared/components/ui/Sheet";
import { toast } from "../../shared/components/ui/toast-store";
import { CheckCircle2, WhatsApp } from "../../shared/icons";
import { usePlan } from "../plan/usePlan";
import { reminderLink } from "./reminder";
import { type Booking, timeIn } from "./types";

/**
 * Lembrar os clientes do dia (Pro): uma fila. O botão grande abre o WhatsApp do próximo com a mensagem pronta e, na volta,
 * já aponta para o seguinte. Quem aperta enviar é sempre o dono: o Liame não dispara mensagens.
 */
export function RemindSheet({ bookings, timeZone, onClose }: { bookings: Booking[]; timeZone: string; onClose: () => void }) {
  const { locked } = usePlan();
  const navigate = useNavigate();
  const { mutate } = useMarkReminded();
  const next = bookings.find((b) => !b.remindedAt);
  const done = bookings.filter((b) => b.remindedAt).length;
  const mark = (b: Booking) => mutate(b.id, { onError: (err) => toast.error(apiErrorMessage(err, "Não foi possível marcar como lembrado.")) });

  if (locked) {
    return (
      <Sheet open title="Lembrar os clientes do dia" onClose={onClose} width="sm" footer={<Button size="lg" className="w-full" onClick={() => void navigate({ to: "/planos" })}>Ver os planos</Button>}>
        <p className="text-[14.5px] leading-snug text-text-secondary">
          No Pro, você lembra todos os clientes do dia em sequência, com a mensagem pronta para cada um. No Grátis, dá para lembrar um por um, abrindo a reserva.
        </p>
      </Sheet>
    );
  }

  return (
    <Sheet
      open
      title="Lembrar os clientes do dia"
      onClose={onClose}
      footer={
        next ? (
          <a href={reminderLink(next, timeZone)} target="_blank" rel="noopener noreferrer" onClick={() => mark(next)} className="nx-btn-primary flex h-12 w-full items-center justify-center gap-2 rounded-xl px-4 text-[15px] font-semibold">
            <WhatsApp size={18} className="shrink-0" /> <span className="truncate">Lembrar {next.customerName}</span>
          </a>
        ) : (
          <Button size="lg" className="w-full" onClick={onClose}>
            Pronto
          </Button>
        )
      }
    >
      <p className="text-[14px] leading-snug text-text-secondary" aria-live="polite">
        {next ? `${done} de ${bookings.length} lembrados. O WhatsApp abre com a mensagem pronta; é só enviar e voltar.` : "Todos os clientes do dia foram lembrados."}
      </p>
      <ul className="flex flex-col gap-1.5">
        {bookings.map((b) => (
          <li key={b.id} className={`flex min-h-12 items-center gap-3 rounded-xl border px-3 py-1.5 ${b.id === next?.id ? "border-primary/50 bg-primary/5" : "border-border-ui/70"}`}>
            <span className="text-[13px] font-bold tabular-nums text-text-primary">{timeIn(b.startsAt, timeZone)}</span>
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-[14.5px] font-semibold text-text-primary">{b.customerName}</span>
              <span className="truncate text-[12.5px] text-text-secondary">{b.serviceName}</span>
            </span>
            {b.remindedAt && <CheckCircle2 size={18} filled className="shrink-0 text-success" aria-label="Lembrado" />}
            <a href={reminderLink(b, timeZone)} target="_blank" rel="noopener noreferrer" onClick={() => mark(b)} aria-label={`${b.remindedAt ? "Lembrar de novo" : "Lembrar"} ${b.customerName}`} className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg text-text-secondary hover:bg-panel-hover hover:text-text-primary">
              <WhatsApp size={18} />
            </a>
          </li>
        ))}
      </ul>
    </Sheet>
  );
}
