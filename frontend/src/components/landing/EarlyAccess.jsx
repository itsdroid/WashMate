import { Check } from "lucide-react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { btnPrimary, container, eyebrow, sectionLead, sectionTitle } from "./ui";

const perks = [
  "Keep customer orders organized.",
  "Track invoice payment status.",
  "Review your laundry business dashboard.",
];

export function EarlyAccess() {
  return (
    <section id="early-access" className="py-16 sm:py-24">
      <div className={cn(container, "grid items-start gap-12 lg:grid-cols-2 lg:gap-16")}>
        <Reveal>
          <p className={eyebrow}>Owner access</p>
          <h2 className={cn(sectionTitle, "mt-4")}>Start managing your laundry business.</h2>
          <p className={sectionLead}>
            Create an owner account to manage orders, invoices and daily work.
          </p>
          <ul className="mt-8 space-y-4">
            {perks.map((perk) => (
              <li key={perk} className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
                <span className="mt-0.5 inline-flex size-6 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                  <Check className="size-3.5" strokeWidth={2.5} />
                </span>
                <span className="text-[15px] leading-relaxed text-foreground">{perk}</span>
              </li>
            ))}
          </ul>
        </Reveal>

        <Reveal delay={120}>
          <div className="rounded-2xl border border-border bg-card p-6 shadow-soft sm:p-8">
            <div className="space-y-5">
              <h3 className="font-display text-xl font-bold text-navy">
                Create an owner account
              </h3>
              <p className="text-sm leading-relaxed text-muted-foreground">
                Register with your name, email and password to open your dashboard.
              </p>
              <Link to="/register" className={cn(btnPrimary, "w-full")}>
                Get started
              </Link>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
