import { FileUp, Pencil, Trash2 } from "lucide-react";
import { useState, type ChangeEvent, type FormEvent } from "react";
import { ApiStatus } from "../../components/ui/ApiStatus";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { useApi } from "../../hooks/useApi";
import { api, type KnowledgeEntry } from "../../services/api";

const blank = { title: "", topic: "general", content: "", published: false };
const MAX_IMPORT = 8000;

export function KnowledgeAdmin() {
  const list = useApi(api.admin.knowledge);
  const stats = useApi(api.admin.stats);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<KnowledgeEntry | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const refresh = () => { list.reload(); stats.reload(); };
  const fail = (e: unknown) => setError(e instanceof Error ? e.message : "Something went wrong.");

  async function save(e: FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    try {
      if (editing) await api.admin.updateKnowledge(editing.id, form);
      else await api.admin.createKnowledge(form);
      setForm(blank);
      setEditing(null);
      refresh();
    } catch (err) { fail(err); } finally { setBusy(false); }
  }

  async function onFile(e: ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (!/\.(txt|md|markdown)$/i.test(file.name) && !file.type.startsWith("text/")) { setError("Import a .txt or .md file."); return; }
    const text = (await file.text()).trim();
    if (text.length > MAX_IMPORT) { setError(`That file is longer than ${MAX_IMPORT} characters. Split it into several entries.`); return; }
    const first = text.split("\n")[0].replace(/^#+\s*/, "").slice(0, 120);
    setError(null);
    setForm((f) => ({ ...f, title: f.title || first, content: text }));
  }

  return (
    <>
      <div className="grid cols-3">
        <Card><span className="eyebrow">Entries</span><h3 style={{ marginTop: 10 }}>{stats.data?.knowledge_total ?? "…"}</h3></Card>
        <Card><span className="eyebrow">Published</span><h3 style={{ marginTop: 10 }}>{stats.data?.knowledge_published ?? "…"}</h3><p>Only published entries are used by David AI.</p></Card>
        <Card><span className="eyebrow">Conversations</span><h3 style={{ marginTop: 10 }}>{stats.data?.conversations ?? "…"}</h3></Card>
      </div>

      <Card>
        <h3>{editing ? "Edit entry" : "Add to the knowledge base"}</h3>
        <p style={{ marginTop: 6 }}>Add or change entries whenever you like. Nothing needs to be uploaded or redeployed. Drafts stay private until published.</p>
        <form onSubmit={save} className="stack" style={{ marginTop: 16 }}>
          <div className="grid cols-2">
            <div className="field"><label htmlFor="k-title">Title</label><input id="k-title" type="text" required maxLength={160} value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} /></div>
            <div className="field"><label htmlFor="k-topic">Topic</label><input id="k-topic" type="text" required maxLength={60} value={form.topic} onChange={(e) => setForm({ ...form, topic: e.target.value })} placeholder="projects, services, contact…" /></div>
          </div>
          <div className="field">
            <label htmlFor="k-content">Content<span>{form.content.length} / 8000</span></label>
            <textarea id="k-content" required maxLength={8000} rows={6} value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} style={{ background: "var(--surface)", color: "var(--text)", border: "1px solid var(--line-strong)", borderRadius: "var(--r-sm)", padding: "10px 12px", font: "inherit", resize: "vertical" }} />
          </div>
          <label style={{ display: "flex", gap: 8, alignItems: "center", color: "var(--text-dim)" }}>
            <input type="checkbox" checked={form.published} onChange={(e) => setForm({ ...form, published: e.target.checked })} /> Publish now (David AI may use it)
          </label>
          {error && <p className="error-row" role="alert">{error}</p>}
          <div className="row">
            <Button variant="primary" type="submit" disabled={busy}>{editing ? "Save changes" : "Add entry"}</Button>
            <label className="btn small" style={{ cursor: "pointer" }}><FileUp size={15} aria-hidden /> Import .txt or .md<input type="file" accept=".txt,.md,.markdown,text/plain,text/markdown" className="sr-only" onChange={onFile} /></label>
            {editing && <Button variant="ghost" onClick={() => { setEditing(null); setForm(blank); }}>Cancel</Button>}
          </div>
        </form>
      </Card>

      <ApiStatus loading={list.loading} error={list.error} reload={list.reload}>
        {list.data && list.data.length > 0 ? (
          <div className="table-wrap"><table className="table"><thead><tr><th>Title</th><th>Topic</th><th>Status</th><th>Updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {list.data.map((k) => (
              <tr key={k.id}>
                <td>{k.title}<div style={{ color: "var(--text-faint)", fontSize: "0.82rem", marginTop: 4, maxWidth: 420, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{k.content}</div></td>
                <td>{k.topic}</td>
                <td><Badge kind={k.published ? "available" : "planned"}>{k.published ? "published" : "draft"}</Badge></td>
                <td>{new Date(k.updated_at).toLocaleDateString()}</td>
                <td><div className="row" style={{ flexWrap: "nowrap" }}>
                  <Button small onClick={async () => { try { await api.admin.updateKnowledge(k.id, { published: !k.published }); refresh(); } catch (e) { fail(e); } }}>{k.published ? "Unpublish" : "Publish"}</Button>
                  <Button small variant="ghost" aria-label={`Edit ${k.title}`} onClick={() => { setEditing(k); setForm({ title: k.title, topic: k.topic, content: k.content, published: k.published }); window.scrollTo({ top: 0, behavior: "smooth" }); }}><Pencil size={14} aria-hidden /></Button>
                  <Button small variant="ghost" aria-label={`Delete ${k.title}`} onClick={async () => { if (window.confirm(`Delete "${k.title}"? This cannot be undone.`)) { try { await api.admin.deleteKnowledge(k.id); refresh(); } catch (e) { fail(e); } } }}><Trash2 size={14} aria-hidden /></Button>
                </div></td>
              </tr>
            ))}
          </tbody></table></div>
        ) : <EmptyState title="The knowledge base is empty">Add your first entry above. Until entries are published, David AI has nothing approved to answer from.</EmptyState>}
      </ApiStatus>
    </>
  );
}
