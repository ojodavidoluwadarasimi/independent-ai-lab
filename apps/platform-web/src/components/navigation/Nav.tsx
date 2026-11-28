import { Menu, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { NavLink, useLocation } from "react-router-dom";
import { NAV_ITEMS } from "./nav-items";

export function Nav() {
  const [open, setOpen] = useState(false);
  const loc = useLocation();
  const toggleRef = useRef<HTMLButtonElement>(null);

  useEffect(() => setOpen(false), [loc.pathname]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") { setOpen(false); toggleRef.current?.focus(); }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open]);

  return (
    <nav aria-label="Main" style={{ display: "contents" }}>
      <button
        ref={toggleRef}
        type="button"
        className="btn icon ghost nav-toggle"
        aria-expanded={open}
        aria-controls="site-links"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen((o) => !o)}
      >
        {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
      </button>
      <div id="site-links" className="nav-links" data-open={open}>
        {NAV_ITEMS.map((i) => (
          <NavLink key={i.to} to={i.to} end={"end" in i ? i.end : false}>{i.label}</NavLink>
        ))}
        <NavLink to="/dashboard">Dashboard</NavLink>
      </div>
    </nav>
  );
}
