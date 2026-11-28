import { Triangle } from "lucide-react";
import { Link, Outlet, useLocation } from "react-router-dom";
import { useEffect } from "react";
import { motion } from "motion/react";
import { Nav } from "../navigation/Nav";

export function Layout() {
  const { pathname } = useLocation();
  useEffect(() => window.scrollTo(0, 0), [pathname]);
  return (
    <>
      <a className="skip" href="#main">Skip to content</a>
      <header className="header">
        <div className="wrap header-inner">
          <Link to="/" className="brand" aria-label="Independent AI Lab, home">
            <span className="brand-mark" aria-hidden><Triangle size={15} /></span>
            Independent AI Lab
          </Link>
          <Nav />
        </div>
      </header>
      <motion.main id="main" key={pathname} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ duration: 0.25 }}>
        <Outlet />
      </motion.main>
      <footer className="footer">
        <div className="wrap footer-grid">
          <div>
            <strong>Independent AI Lab</strong>
            <p style={{ marginTop: 8, maxWidth: "38ch" }}>An independent research platform, built one measured step at a time. No trained model exists yet.</p>
          </div>
          <div>
            <strong>Explore</strong>
            <ul>
              <li><Link to="/research">Research</Link></li>
              <li><Link to="/models">Models</Link></li>
              <li><Link to="/playground">Playground</Link></li>
              <li><Link to="/background-studio">Background Studio</Link></li>
            </ul>
          </div>
          <div>
            <strong>Project</strong>
            <ul>
              <li><Link to="/docs">Documentation</Link></li>
              <li><Link to="/about">About</Link></li>
              <li><Link to="/dashboard">Dashboard (local dev)</Link></li>
              <li><Link to="/admin">Admin</Link></li>
            </ul>
            <p style={{ marginTop: 14 }}><small>MIT licence</small></p>
          </div>
        </div>
      </footer>
    </>
  );
}
