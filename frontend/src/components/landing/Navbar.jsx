import { Menu, X } from "lucide-react";
import { useEffect, useState } from "react";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";
import { btnPrimary, container } from "./ui";
import { Link } from "react-router-dom";

const links = [
  { label: "Home", hash: "#home" },
  { label: "Features", hash: "#features" },
  { label: "How It Works", hash: "#how-it-works" },
  { label: "About", hash: "#about" },
];

export function Navbar() {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const signedIn = Boolean(localStorage.getItem("washmate-token"));
  const accountButtonClass = signedIn
    ? cn(btnPrimary, "h-10 px-5 text-sm")
    : "rounded-lg px-4 py-2 text-sm font-semibold text-navy transition-opacity hover:opacity-70";
  const mobileAccountButtonClass = signedIn
    ? cn(btnPrimary, "col-span-2")
    : "inline-flex h-12 items-center justify-center rounded-full border border-border bg-card text-[15px] font-semibold text-navy";

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-50 border-b transition-colors duration-300",
        scrolled || open
          ? "border-border bg-background/90 backdrop-blur-md"
          : "border-transparent bg-transparent",
      )}
    >
      <div className={cn(container, "flex h-16 items-center justify-between gap-6")}>
        <a href="#home" aria-label="WashMate home" className="text-navy">
          <Logo />
        </a>

        <nav aria-label="Main" className="hidden items-center gap-8 md:flex">
          {links.map((link) => (
            <a
              key={link.hash}
              href={`/${link.hash}`}
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-navy"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="hidden items-center gap-2 md:flex">
          <Link
            to={signedIn ? "/dashboard" : "/login"}
            className={accountButtonClass}
          >
            {signedIn ? "Dashboard" : "Login"}
          </Link>
          {!signedIn ? (
            <Link to="/register" className={cn(btnPrimary, "h-10 px-5 text-sm")}>
              Sign up
            </Link>
          ) : null}
        </div>

        <button
          type="button"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          onClick={() => setOpen((value) => !value)}
          className="inline-flex size-11 items-center justify-center rounded-lg text-navy transition-colors hover:bg-muted md:hidden"
        >
          {open ? <X className="size-5" /> : <Menu className="size-5" />}
        </button>
      </div>

      <div
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-300 ease-out md:hidden",
          open ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="overflow-hidden">
          <nav aria-label="Mobile" className={cn(container, "flex flex-col gap-1 pb-6 pt-2")}>
            {links.map((link) => (
              <a
                key={link.hash}
                href={`/${link.hash}`}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-3 text-base font-medium text-navy transition-colors hover:bg-muted"
              >
                {link.label}
              </a>
            ))}
            <div className="mt-3 grid grid-cols-2 gap-3">
              <Link
                to={signedIn ? "/dashboard" : "/login"}
                onClick={() => setOpen(false)}
                className={mobileAccountButtonClass}
              >
                {signedIn ? "Dashboard" : "Login"}
              </Link>
              {!signedIn ? (
                <Link
                  to="/register"
                  onClick={() => setOpen(false)}
                  className={btnPrimary}
                >
                  Sign up
                </Link>
              ) : null}
            </div>
          </nav>
        </div>
      </div>
    </header>
  );
}
