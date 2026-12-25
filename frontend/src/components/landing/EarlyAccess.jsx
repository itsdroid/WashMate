import { Check } from "lucide-react";
import { cn } from "@/lib/utils";
import { Reveal } from "./Reveal";
import { btnPrimary, container, eyebrow, sectionLead, sectionTitle } from "./ui";

const perks = [
  "Be among the first laundry businesses to try WashMate.",
  "Tell us how your shop works, so we build what you need.",
  "Sign-in for owners opens together with early access.",
];

export function EarlyAccess() {
  return (
    <section id="early-access" className="py-16 sm:py-24">
      <div className={cn(container, "grid items-start gap-12 lg:grid-cols-2 lg:gap-16")}>
        <Reveal>
          <p className={eyebrow}>Early access</p>
          <h2 className={cn(sectionTitle, "mt-4")}>WashMate is opening soon.</h2>
          <p className={sectionLead}>
            Owner accounts are not open yet. Leave your details and tell us a little about your
            laundry business.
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
              <h3 className="font-display text-xl font-bold text-navy">Request early access</h3>
              <div className="space-y-2">
                <label htmlFor="ea-name" className="text-sm font-medium leading-none">
                  Your name
                </label>
                <input
                  id="ea-name"
                  name="name"
                  maxLength={80}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="ea-business" className="text-sm font-medium leading-none">
                  Business name
                </label>
                <input
                  id="ea-business"
                  name="business"
                  maxLength={120}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <div className="space-y-2">
                <label htmlFor="ea-email" className="text-sm font-medium leading-none">
                  Email
                </label>
                <input
                  id="ea-email"
                  name="email"
                  type="email"
                  maxLength={160}
                  className="flex h-11 w-full rounded-md border border-input bg-background px-3 py-2 text-sm shadow-sm transition-colors placeholder:text-muted-foreground focus-visible:outline-hidden focus-visible:ring-1 focus-visible:ring-ring"
                />
              </div>
              <button type="button" className={cn(btnPrimary, "w-full")}>
                Request early access
              </button>
            </div>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
