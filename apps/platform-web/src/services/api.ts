export type Status = "planned" | "prototype" | "available";
export interface ModelEntry { id: string; name: string; status: Status; description: string; parameters?: string | null; notes?: string | null }
export interface ExperimentEntry { id: string; title: string; status: Status; question: string; result?: string | null }
export interface ChatMessage { role: "user" | "assistant" | "system"; content: string }
export interface ProviderInfo { id: string; kind: "demo" | "in_house_model" | "external_llm"; is_trained_model: boolean; note: string }
export interface ChatResponse { message: ChatMessage; provider: ProviderInfo }

export interface StoredMessage { id: number; role: "user" | "assistant" | "system"; content: string; provider_id?: string | null; provider_kind?: "demo" | "in_house_model" | "external_llm" | null; is_trained_model?: boolean | null; created_at: string }
export interface ConversationSummary { id: string; title: string; created_at: string; updated_at: string; message_count: number }
export interface ConversationDetail extends ConversationSummary { messages: StoredMessage[] }
export interface SendMessageResponse { conversation: ConversationSummary; user_message: StoredMessage; assistant_message: StoredMessage; provider: ProviderInfo }

const CLIENT_KEY = "ail.client-id";
/** Anonymous per browser id. It separates visitors' stored conversations; it is not a login. */
export function clientId(): string {
  try {
    let id = window.localStorage.getItem(CLIENT_KEY);
    if (!id || !/^[A-Za-z0-9_-]{16,64}$/.test(id)) {
      id = (crypto.randomUUID?.() ?? `${Date.now()}${Math.random()}`).replace(/[^A-Za-z0-9_-]/g, "").padEnd(16, "x").slice(0, 36);
      window.localStorage.setItem(CLIENT_KEY, id);
    }
    return id;
  } catch {
    return "anonymous-session-id-0000";
  }
}

export interface KnowledgeEntry { id: string; title: string; topic: string; content: string; published: boolean; created_at: string; updated_at: string }
export interface AdminStats { conversations: number; messages: number; knowledge_total: number; knowledge_published: number }
export interface AdminConversation { id: string; title: string; created_at: string; updated_at: string; visitor: string; message_count: number }

const ADMIN_KEY = "ail.admin-token";
export const adminToken = {
  get: (): string => { try { return window.sessionStorage.getItem(ADMIN_KEY) ?? ""; } catch { return ""; } },
  set: (t: string): void => { try { window.sessionStorage.setItem(ADMIN_KEY, t); } catch { /* ignore */ } },
  clear: (): void => { try { window.sessionStorage.removeItem(ADMIN_KEY); } catch { /* ignore */ } },
};

export class ApiError extends Error {
  constructor(message: string, public status = 0, public code = "network_error") {
    super(message);
    this.name = "ApiError";
  }
}

export const apiBase = (): string => (import.meta.env.VITE_API_BASE_URL ?? "http://localhost:8000").replace(/\/$/, "");

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  let res: Response;
  try {
    res = await fetch(`${apiBase()}${path}`, { headers: { "Content-Type": "application/json", "X-Client-Id": clientId(), ...(adminToken.get() ? { Authorization: `Bearer ${adminToken.get()}` } : {}) }, ...init });
  } catch {
    throw new ApiError("Could not reach the API. Is the backend running?");
  }
  if (!res.ok) {
    let message = `The API returned an error (${res.status}).`;
    let code = "http_error";
    try {
      const body = await res.json();
      if (body?.error?.message) message = body.error.message;
      if (body?.error?.code) code = body.error.code;
    } catch { /* keep the generic message */ }
    throw new ApiError(message, res.status, code);
  }
  if (res.status === 204) return undefined as T;
  return (await res.json()) as T;
}

export const api = {
  health: () => request<{ status: string; chat_provider: string }>("/health"),
  models: () => request<ModelEntry[]>("/api/v1/models"),
  experiments: () => request<ExperimentEntry[]>("/api/v1/experiments"),
  conversations: () => request<ConversationSummary[]>("/api/v1/conversations"),
  createConversation: () => request<ConversationSummary>("/api/v1/conversations", { method: "POST", body: "{}" }),
  conversation: (id: string) => request<ConversationDetail>(`/api/v1/conversations/${id}`),
  sendMessage: (id: string, content: string) =>
    request<SendMessageResponse>(`/api/v1/conversations/${id}/messages`, { method: "POST", body: JSON.stringify({ content }) }),
  clearConversation: (id: string) => request<void>(`/api/v1/conversations/${id}/messages`, { method: "DELETE" }),
  deleteConversation: (id: string) => request<void>(`/api/v1/conversations/${id}`, { method: "DELETE" }),
  admin: {
    session: () => request<{ ok: boolean }>("/api/v1/admin/session"),
    stats: () => request<AdminStats>("/api/v1/admin/stats"),
    knowledge: () => request<KnowledgeEntry[]>("/api/v1/admin/knowledge"),
    createKnowledge: (b: { title: string; topic: string; content: string; published: boolean }) =>
      request<KnowledgeEntry>("/api/v1/admin/knowledge", { method: "POST", body: JSON.stringify(b) }),
    updateKnowledge: (id: string, b: Partial<{ title: string; topic: string; content: string; published: boolean }>) =>
      request<KnowledgeEntry>(`/api/v1/admin/knowledge/${id}`, { method: "PATCH", body: JSON.stringify(b) }),
    deleteKnowledge: (id: string) => request<void>(`/api/v1/admin/knowledge/${id}`, { method: "DELETE" }),
    conversations: () => request<AdminConversation[]>("/api/v1/admin/conversations"),
    conversation: (id: string) => request<ConversationDetail>(`/api/v1/admin/conversations/${id}`),
    deleteConversation: (id: string) => request<void>(`/api/v1/admin/conversations/${id}`, { method: "DELETE" }),
  },
  chat: (messages: ChatMessage[]) =>
    request<ChatResponse>("/api/v1/chat", { method: "POST", body: JSON.stringify({ messages, assistant: "david-ai" }) }),
};
