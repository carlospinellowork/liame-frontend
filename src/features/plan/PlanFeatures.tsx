import { Check } from "../../shared/icons";
import type { PlanFeature } from "./plan";

/** O que o plano traz, com "em breve" no que ainda não existe. */
export function PlanFeatures({ features }: { features: PlanFeature[] }) {
  return (
    <ul className="flex flex-col gap-2.5">
      {features.map((f) => (
        <li key={f.title} className="flex gap-2">
          <Check size={16} className={`mt-0.5 shrink-0 ${f.soon ? "text-text-secondary/60" : "text-success"}`} />
          <span className="flex min-w-0 flex-col">
            <span className="text-[14px] font-semibold leading-snug text-text-primary">
              {f.title}
              {f.soon && <span className="ml-1.5 inline-block whitespace-nowrap rounded-full bg-panel-hover px-2 py-px align-middle text-[11px] font-bold text-text-secondary">em breve</span>}
            </span>
            {f.detail && <span className="text-[13px] leading-snug text-text-secondary">{f.detail}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
