import { BookOpen, LogOut, MessagesSquare, ShieldCheck } from "lucide-react";
import { useEffect, useState, type FormEvent } from "react";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { adminToken, api, ApiError } from "../../services/api";
import { ConversationsAdmin } from "./ConversationsAdmin";
import { KnowledgeAdmin } from "./KnowledgeAdmin";

type Tab = "knowledge" | "conversations";

function Login({ onDone }: { onDone: () => void }) {
  const [value, setValue] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  async function submit(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    adminToken.set(value.trim());
    try {
      await api.admin.session();
      onDone();
    } catch (err) {
      adminToken.clear();
      setError(err instanceof ApiError && err.status === 401 ? "That password is not correct." : err instanceof Error ? err.message : "Sign in failed.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Card style={{ maxWidth: 440, margin: "0 auto" }}>
      <ShieldCheck aria-hidden style={{ color: "var(--accent-strong)" }} />
      <h2 style={{ marginTop: 12, fontSize: "1.5rem" }}>Admin sign in</h2>
      <p style={{ marginTop: 8 }}>Enter the admin password set on the server as <code>AIL_ADMIN_TOKEN</code>.</p>
      <form onSubmit={submit} className="stack" style={{ marginTop: 18 }}>
        <div className="field">
          <label htmlFor="admin-pass">Admin password</label>
          <input id="admin-pass" type="password" autoComplete="current-password" value={value} onChange={(e) => setValue(e.target.value)} required style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--line-strong)", borderRadius: "var(--r-sm)", padding: "10px 12px", font: "inherit" }} />
        </div>
        {error && <p className="error-row" role="alert">{error}</p>}
        <Button variant="primary" type="submit" disabled={busy || !value.trim()}>{busy ? "Checking…" : "Sign in"}</Button>
      </form>
    </Card>
  );
}

export function AdminPortal() {
  const [signedIn, setSignedIn] = useState<boolean | null>(null);
  const [tab, setTab] = useState<Tab>("knowledge");

  useEffect(() => {
    if (!adminToken.get()) { setSignedIn(false); return; }
    api.admin.session().then(() => setSignedIn(true)).catch(() => { adminToken.clear(); setSignedIn(false); });
  }, []);

  if (signedIn === null) return <p role="status">Checking sign in…</p>;
  if (!signedIn) return <Login onDone={() => setSignedIn(true)} />;

  return (
    <div className="stack" style={{ ["--gap" as string]: "20px" }}>
      <div className="row" style={{ justifyContent: "space-between" }}>
        <div className="row">
          <Button small variant={tab === "knowledge" ? "primary" : "default"} onClick={() => setTab("knowledge")}><BookOpen size={15} aria-hidden /> Knowledge base</Button>
          <Button small variant={tab === "conversations" ? "primary" : "default"} onClick={() => setTab("conversations")}><MessagesSquare size={15} aria-hidden /> Conversations</Button>
        </div>
        <Button small variant="ghost" onClick={() => { adminToken.clear(); setSignedIn(false); }}><LogOut size={15} aria-hidden /> Sign out</Button>
      </div>
      {tab === "knowledge" ? <KnowledgeAdmin /> : <ConversationsAdmin />}
    </div>
  );
}
