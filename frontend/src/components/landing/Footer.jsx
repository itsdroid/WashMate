import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { container } from "./ui";

const product = [
  { label: "Home", hash: "home" },
  { label: "Features", hash: "features" },
  { label: "How It Works", hash: "how-it-works" },
  { label: "Contact", hash: "early-access" },
];

const linkClass = "text-sm text-muted-foreground transition-colors hover:text-foreground";

export function Footer() {
  return (
    <footer>
      <div className={cn(container, "grid gap-10 py-14 md:grid-cols-[minmax(0,1.4fr)_auto] md:gap-20")}>
        <div>
          <a href="#home" aria-label="WashMate home" className="text-navy">
            <Logo />
          </a>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Your Laundry Business, Simplified. Orders, billing, customers and your team in one
            simple place.
          </p>
        </div>

        <nav aria-label="Product">
          <h3 className="font-display text-sm font-bold text-navy">Product</h3>
          <ul className="mt-4 space-y-3">
            {product.map((item) => (
              <li key={item.hash}>
                <a href={`#${item.hash}`} className={linkClass}>
                  {item.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>
      </div>
      <div className="border-t border-border">
        <p className={cn(container, "py-6 text-xs text-muted-foreground")}>
          © 2026 WashMate. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
