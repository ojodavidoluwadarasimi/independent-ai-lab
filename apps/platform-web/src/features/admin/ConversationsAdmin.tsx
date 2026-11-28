import { Trash2 } from "lucide-react";
import { useState } from "react";
import { ApiStatus } from "../../components/ui/ApiStatus";
import { Button } from "../../components/ui/Button";
import { Card } from "../../components/ui/Card";
import { EmptyState } from "../../components/ui/EmptyState";
import { useApi } from "../../hooks/useApi";
import { api, type ConversationDetail } from "../../services/api";

export function ConversationsAdmin() {
  const list = useApi(api.admin.conversations);
  const [open, setOpen] = useState<ConversationDetail | null>(null);
  const [error, setError] = useState<string | null>(null);

  return (
    <>
      <p>Stored visitor conversations. Visitors are shown only by the first characters of their anonymous id.</p>
      {error && <p className="error-row" role="alert">{error}</p>}
      <ApiStatus loading={list.loading} error={list.error} reload={list.reload}>
        {list.data && list.data.length > 0 ? (
          <div className="table-wrap"><table className="table"><thead><tr><th>Title</th><th>Visitor</th><th>Messages</th><th>Updated</th><th><span className="sr-only">Actions</span></th></tr></thead><tbody>
            {list.data.map((c) => (
              <tr key={c.id}>
                <td>{c.title}</td><td><code>{c.visitor}</code></td><td>{c.message_count}</td><td>{new Date(c.updated_at).toLocaleString()}</td>
                <td><div className="row" style={{ flexWrap: "nowrap" }}>
                  <Button small onClick={async () => { try { setError(null); setOpen(await api.admin.conversation(c.id)); } catch (e) { setError(e instanceof Error ? e.message : "Could not load."); } }}>View</Button>
                  <Button small variant="ghost" aria-label={`Delete ${c.title}`} onClick={async () => { if (window.confirm("Delete this conversation? This cannot be undone.")) { try { await api.admin.deleteConversation(c.id); if (open?.id === c.id) setOpen(null); list.reload(); } catch (e) { setError(e instanceof Error ? e.message : "Could not delete."); } } }}><Trash2 size={14} aria-hidden /></Button>
                </div></td>
              </tr>
            ))}
          </tbody></table></div>
        ) : <EmptyState title="No conversations yet">They appear here once visitors use the Playground.</EmptyState>}
      </ApiStatus>
      {open && (
        <Card>
          <h3>{open.title}</h3>
          <div className="stack" style={{ marginTop: 14 }}>
            {open.messages.map((m) => <p key={m.id}><strong style={{ color: "var(--text)" }}>{m.role}:</strong> {m.content}</p>)}
          </div>
        </Card>
      )}
    </>
  );
}
