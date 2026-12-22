import { Link } from "@tanstack/react-router";
import { Switch } from "../../shared/components/ui/Switch";
import { usePlan } from "./usePlan";

/** Selo "feito com Liame" da bio: só o plano pago tira, e o servidor confere ao mostrar a página. */
export function BadgeSwitch({ shown, onChange }: { shown: boolean; onChange: (shown: boolean) => void }) {
  const { paid } = usePlan();
  return (
    <div className="flex min-h-12 items-center gap-3 rounded-2xl border border-border-ui bg-panel px-3.5 py-2.5">
      <span className="flex min-w-0 flex-1 flex-col">
        <span className="text-[14px] font-semibold text-text-primary">Selo “feito com Liame”</span>
        <span className="text-[12.5px] leading-snug text-text-secondary">{paid ? "No rodapé da bio. Desligue para tirar." : "Fica no rodapé da bio grátis. No Pro, dá para tirar."}</span>
      </span>
      {paid ? (
        <Switch checked={shown} label="Mostrar o selo feito com Liame" onChange={onChange} />
      ) : (
        <Link to="/planos" className="flex h-11 shrink-0 items-center rounded-xl px-2 text-[13.5px] font-semibold text-primary-strong hover:bg-panel-hover md:h-9">
          Ver o Pro
        </Link>
      )}
    </div>
  );
}
