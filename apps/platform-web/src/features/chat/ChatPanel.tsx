import { Copy, Plus, RotateCcw, Send, Trash2 } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type KeyboardEvent } from "react";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { api, type ConversationSummary, type StoredMessage } from "../../services/api";
import { ConfirmDialog } from "./ConfirmDialog";

const STARTERS = ["What can you tell me about the projects?", "How do I get in touch?", "Is this a trained model?"];
const msg = (e: unknown, fallback: string) => (e instanceof Error ? e.message : fallback);

/** Conversations are stored by the backend (SQLite), so they survive reloads and are listed per browser. */
export function ChatPanel() {
  const [list, setList] = useState<ConversationSummary[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [messages, setMessages] = useState<StoredMessage[]>([]);
  const [pending, setPending] = useState<string | null>(null); // user text being sent
  const [draft, setDraft] = useState("");
  const [busy, setBusy] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [lastFailed, setLastFailed] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<"clear" | "delete" | null>(null);
  const [copied, setCopied] = useState<number | null>(null);
  const [kind, setKind] = useState<string | null>(null);
  const logRef = useRef<HTMLDivElement>(null);

  const open = useCallback(async (id: string) => {
    setActiveId(id);
    setError(null);
    setLastFailed(null);
    try {
      const d = await api.conversation(id);
      setMessages(d.messages);
      const last = [...d.messages].reverse().find((m) => m.role === "assistant");
      setKind(last?.provider_kind ?? null);
    } catch (e) {
      setError(msg(e, "Could not load that conversation."));
    }
  }, []);

  const refresh = useCallback(async () => {
    const items = await api.conversations();
    setList(items);
    return items;
  }, []);

  useEffect(() => {
    let live = true;
    (async () => {
      try {
        const items = await refresh();
        if (live && items[0]) await open(items[0].id);
      } catch (e) {
        if (live) setError(msg(e, "Could not reach the API. Is the backend running?"));
      } finally {
        if (live) setLoading(false);
      }
    })();
    return () => { live = false; };
  }, [refresh, open]);

  useEffect(() => {
    const el = logRef.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [messages.length, busy, pending]);

  async function newChat() {
    setError(null);
    try {
      const c = await api.createConversation();
      setList((l) => [c, ...l]);
      setActiveId(c.id);
      setMessages([]);
      setKind(null);
    } catch (e) { setError(msg(e, "Could not start a conversation.")); }
  }

  async function send(text: string) {
    const clean = text.trim();
    if (!clean || busy) return;
    setBusy(true);
    setError(null);
    setLastFailed(null);
    setPending(clean);
    setDraft("");
    try {
      let id = activeId;
      if (!id) {
        const c = await api.createConversation();
        id = c.id;
        setActiveId(id);
        setList((l) => [c, ...l]);
      }
      const res = await api.sendMessage(id, clean);
      setMessages((m) => [...m, res.user_message, res.assistant_message]);
      setKind(res.provider.kind);
      setList((l) => [res.conversation, ...l.filter((c) => c.id !== res.conversation.id)]);
    } catch (e) {
      setError(msg(e, "The message could not be sent."));
      setLastFailed(clean);
    } finally {
      setPending(null);
      setBusy(false);
    }
  }

  async function doConfirm() {
    if (!activeId || !confirm) return;
    const kind = confirm;
    setConfirm(null);
    try {
      if (kind === "clear") {
        await api.clearConversation(activeId);
        setMessages([]);
        await refresh();
      } else {
        await api.deleteConversation(activeId);
        const items = await refresh();
        if (items[0]) await open(items[0].id);
        else { setActiveId(null); setMessages([]); }
      }
    } catch (e) { setError(msg(e, "That action failed.")); }
  }

  const onKey = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) { e.preventDefault(); void send(draft); }
  };

  const empty = messages.length === 0 && !pending;

  return (
    <div className="chat">
      <aside className="chat-side" aria-label="Conversations">
        <Button small onClick={newChat}><Plus size={16} aria-hidden /> New conversation</Button>
        {loading ? <p style={{ fontSize: "0.85rem", padding: 6 }}>Loading…</p> : list.length === 0 ? (
          <p style={{ fontSize: "0.85rem", padding: 6 }}>No conversations yet. They are saved by the backend and listed here.</p>
        ) : (
          <ul className="chat-list">
            {list.map((c) => (
              <li key={c.id}><button type="button" aria-current={c.id === activeId} onClick={() => void open(c.id)}>{c.title}</button></li>
            ))}
          </ul>
        )}
      </aside>

      <section className="chat-main" aria-label="David AI chat">
        <div className="chat-top">
          <div>
            <strong>David AI</strong>{" "}
            {kind === "in_house_model" ? <Badge kind="available">in house model</Badge> : kind === "external_llm" ? <Badge kind="prototype">AI model (external)</Badge> : <Badge kind="demo">demo provider</Badge>}
          </div>
          {activeId && (
            <div className="row">
              {messages.length > 0 && <Button small variant="ghost" onClick={() => setConfirm("clear")}><Trash2 size={15} aria-hidden /> Clear conversation</Button>}
              <Button small variant="ghost" onClick={() => setConfirm("delete")}>Delete</Button>
            </div>
          )}
        </div>

        <div className="chat-log" ref={logRef} role="log" aria-live="polite" aria-label="Messages">
          {empty && !error && (
            <div className="stack" style={{ margin: "auto", textAlign: "center", maxWidth: 440 }}>
              <h3>Ask David AI</h3>
              <p>This is the portfolio assistant. It answers from the notes David has published. Each reply is labelled with what produced it.</p>
              <div className="row" style={{ justifyContent: "center" }}>
                {STARTERS.map((s) => <Button key={s} small onClick={() => void send(s)}>{s}</Button>)}
              </div>
            </div>
          )}
          {messages.map((m) => (
            <div key={m.id} style={{ display: "flex", flexDirection: "column", alignItems: m.role === "user" ? "flex-end" : "flex-start" }}>
              <div className={`bubble ${m.role === "user" ? "user" : "assistant"}`}>{m.content}</div>
              {m.role === "assistant" && (
                <div className="bubble-meta">
                  <span>{m.provider_kind === "in_house_model" ? "trained model" : m.provider_kind === "external_llm" ? "AI model reply" : "demo reply"}</span>
                  <button type="button" aria-label="Copy response" onClick={async () => { await navigator.clipboard?.writeText(m.content).catch(() => undefined); setCopied(m.id); setTimeout(() => setCopied(null), 1400); }}>
                    <Copy size={13} aria-hidden /> {copied === m.id ? "Copied" : "Copy"}
                  </button>
                </div>
              )}
            </div>
          ))}
          {pending && <div className="bubble user" style={{ alignSelf: "flex-end" }}>{pending}</div>}
          {busy && <div className="bubble assistant" aria-label="David AI is replying"><span className="typing"><i /><i /><i /></span></div>}
          {error && (
            <div className="error-row" role="alert">
              <span>{error}</span>
              {lastFailed && <Button small onClick={() => void send(lastFailed)}><RotateCcw size={14} aria-hidden /> Retry</Button>}
            </div>
          )}
        </div>

        <form className="composer" onSubmit={(e) => { e.preventDefault(); void send(draft); }}>
          <label htmlFor="composer" className="sr-only">Message</label>
          <textarea id="composer" rows={1} value={draft} placeholder="Type a message. Enter to send, Shift+Enter for a new line." onChange={(e) => setDraft(e.target.value)} onKeyDown={onKey} maxLength={4000} />
          <Button variant="primary" type="submit" disabled={busy || !draft.trim()} aria-label="Send message"><Send size={16} aria-hidden /> Send</Button>
        </form>
      </section>

      {confirm && (
        <ConfirmDialog
          title={confirm === "clear" ? "Clear this conversation?" : "Delete this conversation?"}
          body={confirm === "clear" ? "All messages will be removed from the database. This cannot be undone." : "The conversation and its messages will be removed from the database. This cannot be undone."}
          confirmLabel={confirm === "clear" ? "Clear" : "Delete"}
          onCancel={() => setConfirm(null)}
          onConfirm={() => void doConfirm()}
        />
      )}
    </div>
  );
}
